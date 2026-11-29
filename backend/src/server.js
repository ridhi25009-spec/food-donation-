require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();
app.use(cors({ origin: (origin, cb) => {
  if (!origin || /^http:\/\/localhost:(517[3-9]|5180)$/.test(origin)) return cb(null, true);
  return cb(new Error("Origin not allowed by CORS"));
}}));
app.use(express.json());

const User = mongoose.model("User", new mongoose.Schema({
  name: String, email: {type:String, unique:true}, password: String,
  role: {type:String, enum:["Donor","NGO","Volunteer","Admin"]},
  organization: String, phone: String
}, {timestamps:true}));

const Donation = mongoose.model("Donation", new mongoose.Schema({
  title:String, foodType:String, quantity:String, expiry:String, pickupAddress:String,
  description:String, donor:{type:mongoose.Schema.Types.ObjectId,ref:"User"},
  status:{type:String,enum:["Available","Requested","Collected","Completed"],default:"Available"}
}, {timestamps:true}));

const Request = mongoose.model("Request", new mongoose.Schema({
  donation:{type:mongoose.Schema.Types.ObjectId,ref:"Donation"},
  ngo:{type:mongoose.Schema.Types.ObjectId,ref:"User"},
  status:{type:String,enum:["Pending","Approved","Rejected","Delivered"],default:"Pending"}
}, {timestamps:true}));

const Task = mongoose.model("Task", new mongoose.Schema({
  title:String, taskCode:String, pickupAddress:String, deliveryAddress:String,
  donorName:String, ngoName:String, foodDetails:String,
  volunteer:{type:mongoose.Schema.Types.ObjectId,ref:"User"},
  request:{type:mongoose.Schema.Types.ObjectId,ref:"Request"},
  status:{type:String,enum:["Pending","Assigned","In Progress","Completed"],default:"Pending"},
  scheduledAt:String
}, {timestamps:true}));

const Feedback = mongoose.model("Feedback", new mongoose.Schema({
  user:{type:mongoose.Schema.Types.ObjectId,ref:"User"}, message:String, rating:Number
}, {timestamps:true}));

function auth(req,res,next){
  const token=(req.headers.authorization||"").replace(/^Bearer\s+/,"");
  if(!token) return res.status(401).json({message:"Please log in first"});
  try { req.user=jwt.verify(token,process.env.JWT_SECRET || "dev_secret_change_me"); next(); }
  catch(e){ return res.status(401).json({message:"Invalid or expired token"}); }
}
const allow=(...roles)=>(req,res,next)=>roles.includes(req.user.role)?next():res.status(403).json({message:"Access denied"});
const wrap=fn=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);

app.get("/api/health",(req,res)=>res.json({success:true,message:"FoodShare API is running"}));

app.post("/api/auth/register",wrap(async(req,res)=>{
  const {name,email,password,role,organization,phone}=req.body;
  if(!name||!email||!password||!role) return res.status(400).json({message:"Name, email, password and role are required"});
  if(!["Donor","NGO","Volunteer"].includes(role)) return res.status(400).json({message:"Choose Donor, NGO or Volunteer"});
  if(await User.findOne({email:email.toLowerCase()})) return res.status(409).json({message:"Email already registered"});
  const user=await User.create({name,email:email.toLowerCase(),password:await bcrypt.hash(password,10),role,organization,phone});
  const token=jwt.sign({id:user._id,role:user.role},process.env.JWT_SECRET || "dev_secret_change_me",{expiresIn:"7d"});
  res.status(201).json({token,user:{id:user._id,name:user.name,email:user.email,role:user.role}});
}));
app.post("/api/auth/login",wrap(async(req,res)=>{
  const user=await User.findOne({email:(req.body.email||"").toLowerCase()});
  if(!user||!await bcrypt.compare(req.body.password||"",user.password)) return res.status(401).json({message:"Invalid email or password"});
  const token=jwt.sign({id:user._id,role:user.role},process.env.JWT_SECRET || "dev_secret_change_me",{expiresIn:"7d"});
  res.json({token,user:{id:user._id,name:user.name,email:user.email,role:user.role}});
}));
app.get("/api/auth/me",auth,wrap(async(req,res)=>{const u=await User.findById(req.user.id).select("-password");res.json({user:u});}));

app.get("/api/donations",auth,wrap(async(req,res)=>{
  const filter=req.user.role==="Donor"?{donor:req.user.id}:{};
  res.json({donations:await Donation.find(filter).populate("donor","name email").sort({createdAt:-1})});
}));
app.post("/api/donations",auth,allow("Donor","Admin"),wrap(async(req,res)=>{
  const d=await Donation.create({...req.body,donor:req.user.id});res.status(201).json({donation:d});
}));
app.get("/api/requests",auth,wrap(async(req,res)=>{
  const filter=req.user.role==="NGO"?{ngo:req.user.id}:{};
  res.json({requests:await Request.find(filter).populate("donation").populate("ngo","name organization").sort({createdAt:-1})});
}));
app.post("/api/requests",auth,allow("NGO"),wrap(async(req,res)=>{
  const donation=await Donation.findById(req.body.donationId);
  if(!donation||donation.status!=="Available") return res.status(400).json({message:"Donation is not available"});
  const request=await Request.create({donation:donation._id,ngo:req.user.id});
  donation.status="Requested"; await donation.save();
  res.status(201).json({request});
}));
app.patch("/api/requests/:id/status",auth,allow("Admin"),wrap(async(req,res)=>{
  const request=await Request.findById(req.params.id); if(!request)return res.status(404).json({message:"Request not found"});
  if(!["Approved","Rejected"].includes(req.body.status))return res.status(400).json({message:"Invalid status"});
  request.status=req.body.status;await request.save();res.json({request});
}));
app.get("/api/tasks",auth,allow("Volunteer","Admin"),wrap(async(req,res)=>{
  const filter=req.user.role==="Volunteer"?{volunteer:req.user.id}:{};
  res.json({tasks:await Task.find(filter).sort({createdAt:-1})});
}));
app.patch("/api/tasks/:id/status",auth,allow("Volunteer","Admin"),wrap(async(req,res)=>{
  const task=await Task.findById(req.params.id);if(!task)return res.status(404).json({message:"Task not found"});
  if(req.user.role==="Volunteer"&&String(task.volunteer)!==req.user.id)return res.status(403).json({message:"This task is not assigned to you"});
  if(!["In Progress","Completed"].includes(req.body.status))return res.status(400).json({message:"Invalid task status"});
  task.status=req.body.status;await task.save();res.json({task});
}));
app.get("/api/admin/users",auth,allow("Admin"),wrap(async(req,res)=>res.json({users:await User.find().select("-password")})));
app.get("/api/admin/stats",auth,allow("Admin"),wrap(async(req,res)=>{
  const [users,donations,requests,tasks]=await Promise.all([User.countDocuments(),Donation.countDocuments(),Request.countDocuments(),Task.aggregate([{$group:{_id:"$status",count:{$sum:1}}}])]);
  res.json({users,donations,requests,tasks:Object.fromEntries(tasks.map(x=>[x._id,x.count]))});
}));
app.post("/api/tasks/assign",auth,allow("Admin"),wrap(async(req,res)=>{
  const {requestId,volunteerId}=req.body;const request=await Request.findById(requestId).populate("donation").populate("ngo");
  const volunteer=await User.findOne({_id:volunteerId,role:"Volunteer"});
  if(!request||!volunteer)return res.status(400).json({message:"Valid request and volunteer are required"});
  const task=await Task.create({title:"Food pickup & delivery",taskCode:"FS-"+Date.now().toString().slice(-6),pickupAddress:request.donation.pickupAddress,deliveryAddress:request.ngo.organization||request.ngo.name,donorName:"Food donor",ngoName:request.ngo.organization||request.ngo.name,foodDetails:request.donation.title,volunteer:volunteer._id,request:request._id,status:"Assigned"});
  res.status(201).json({task});
}));
app.post("/api/feedback",auth,wrap(async(req,res)=>res.status(201).json({feedback:await Feedback.create({user:req.user.id,message:req.body.message,rating:req.body.rating})})));
app.use((req,res)=>res.status(404).json({success:false,message:`Route not found: ${req.method} ${req.originalUrl}`}));
app.use((err,req,res,next)=>{console.error(err);res.status(500).json({message:err.message||"Server error"});});

const PORT=process.env.PORT||5000;
mongoose.connect(process.env.MONGO_URI||"mongodb://127.0.0.1:27017/food_donation")
.then(()=>{console.log("MongoDB connected");app.listen(PORT,()=>console.log(`Backend running at http://localhost:${PORT}`));})
.catch(err=>{console.error("MongoDB connection failed:",err.message);process.exit(1);});
