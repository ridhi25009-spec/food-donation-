export const API_URL = "http://localhost:5000/api";
export async function api(path, options={}) {
 const token=localStorage.getItem("token");
 const headers={"Content-Type":"application/json",...(options.headers||{})};
 if(token) headers.Authorization=`Bearer ${token}`;
 let response;
 try { response=await fetch(`${API_URL}${path}`,{...options,headers}); }
 catch(e){ throw new Error("Cannot reach backend. Keep backend running on port 5000 and check CORS."); }
 const data=await response.json().catch(()=>({}));
 if(!response.ok) throw new Error(data.message||"Request failed");
 return data;
}
