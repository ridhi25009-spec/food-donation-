require("dotenv").config();
const mongoose=require("mongoose");const bcrypt=require("bcryptjs");
const User=require("mongoose").model("User",new mongoose.Schema({name:String,email:{type:String,unique:true},password:String,role:String,organization:String,phone:String},{timestamps:true}));
const Donation=require("mongoose").model("Donation",new mongoose.Schema({title:String,foodType:String,quantity:String,expiry:String,pickupAddress:String,description:String,donor:{type:mongoose.Schema.Types.ObjectId,ref:"User"},status:String},{timestamps:true}));
const Request=require("mongoose").model("Request",new mongoose.Schema({donation:{type:mongoose.Schema.Types.ObjectId,ref:"Donation"},ngo:{type:mongoose.Schema.Types.ObjectId,ref:"User"},status:String},{timestamps:true}));
const Task=require("mongoose").model("Task",new mongoose.Schema({title:String,taskCode:String,pickupAddress:String,deliveryAddress:String,donorName:String,ngoName:String,foodDetails:String,volunteer:{type:mongoose.Schema.Types.ObjectId,ref:"User"},request:{type:mongoose.Schema.Types.ObjectId,ref:"Request"},status:String,scheduledAt:String},{timestamps:true}));
(async()=>{try{
 await mongoose.connect(process.env.MONGO_URI||"mongodb://127.0.0.1:27017/food_donation");
 await Promise.all([User.deleteMany({}),Donation.deleteMany({}),Request.deleteMany({}),Task.deleteMany({})]);
 const hash=await bcrypt.hash("Demo@123",10);
 const [admin,donor,ngo,volunteer]=await User.create([
 {name:"FoodShare Admin",email:"admin@foodshare.com",password:await bcrypt.hash("Admin@123",10),role:"Admin"},
 {name:"Aarav Sharma",email:"donor@foodshare.com",password:await bcrypt.hash("Donor@123",10),role:"Donor"},
 {name:"Helping Hands NGO",email:"ngo@foodshare.com",password:await bcrypt.hash("Ngo@123",10),role:"NGO",organization:"Helping Hands NGO"},
 {name:"Riya Verma",email:"volunteer@foodshare.com",password:await bcrypt.hash("Volunteer@123",10),role:"Volunteer"}
 ]);
 const ds=await Donation.create([
 {title:"Fresh vegetable meal boxes",foodType:"Cooked meals",quantity:"25 meal boxes",expiry:"Today, 8:00 PM",pickupAddress:"Sector ива 45, Gurugram",description:"Freshly prepared surplus meals",donor:donor._id,status:"Available"},
 {title:"Bakery bread and buns",foodType:"Bakery",quantity:"40 packets",expiry:"Today, 9:00 PM",pickupAddress:"Sector 56, Gurugram",description:"Packed bakery items",donor:donor._id,status:"Requested"},
 {title:"Fresh fruits",foodType:"Fruits",quantity:"15 kg",expiry:"Tomorrow, 10:00 AM",pickupAddress:"Sohna Road, Gurugram",description:"Fresh seasonal fruits",donor:donor._id,status:"Completed"}
 ]);
 const reqs=await Request.create([
 {donation:ds[1]._id,ngo:ngo._id,status:"Approved"},
 {donation:ds[2]._id,ngo:ngo._id,status:"Delivered"}
 ]);
 await Task.create([
 {title:"Collect meal boxes",taskCode:"FS-1001",pickupAddress:"Sector 45, Gurugram",deliveryAddress:"Helping Hands NGO",donorName:"Aarav Sharma",ngoName:"Helping Hands NGO",foodDetails:"25 fresh meal boxes",volunteer:volunteer._id,status:"Pending",scheduledAt:"Today, 4:30 PM"},
 {title:"Pick up bakery items",taskCode:"FS-1002",pickupAddress:"Sector 56, Gurugram",deliveryAddress:"Helping Hands NGO",donorName:"Aarav Sharma",ngoName:"Helping Hands NGO",foodDetails:"40 bread packets",volunteer:volunteer._id,status:"Assigned",scheduledAt:"Today, 5:00 PM"},
 {title:"Deliver fruit donation",taskCode:"FS-1003",pickupAddress:"Sohna Road, Gurugram",deliveryAddress:"Helping Hands NGO",donorName:"Aarav Sharma",ngoName:"Helping Hands NGO",foodDetails:"15 kg fresh fruits",volunteer:volunteer._id,status:"In Progress",scheduledAt:"Today, 5:30 PM"},
 {title:"Deliver grocery kits",taskCode:"FS-1004",pickupAddress:"Sector 14, Gurugram",deliveryAddress:"Community Kitchen",donorName:"Aarav Sharma",ngoName:"Community Kitchen",foodDetails:"10 grocery kits",volunteer:volunteer._id,status:"Completed",scheduledAt:"Yesterday, 3:00 PM"},
 {title:"Collect packaged snacks",taskCode:"FS-1005",pickupAddress:"Sector 29, Gurugram",deliveryAddress:"Helping Hands NGO",donorName:"Aarav Sharma",ngoName:"Helping Hands NGO",foodDetails:"30 snack packs",volunteer:volunteer._id,status:"Completed",scheduledAt:"Yesterday, 6:00 PM"}
 ]);
 console.log("Demo data created successfully.");
 console.log("Admin: admin@foodshare.com / Admin@123");
 console.log("Donor: donor@foodshare.com / Donor@123");
 console.log("NGO: ngo@foodshare.com / Ngo@123");
 console.log("Volunteer: volunteer@foodshare.com / Volunteer@123");
 process.exit(0);
}catch(e){console.error(e);process.exit(1)}})();
