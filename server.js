const http=require("http"),fs=require("fs"),path=require("path"),ROOT=__dirname,DATA=path.join(ROOT,"data"),PORT=process.env.PORT||3000;
const mime={".html":"text/html",".css":"text/css",".js":"text/javascript"};
const read=n=>{try{return JSON.parse(fs.readFileSync(path.join(DATA,n),"utf8"))}catch{return []}};
const write=(n,v)=>fs.writeFileSync(path.join(DATA,n),JSON.stringify(v,null,2));
const send=(r,s,d,t="application/json")=>{r.writeHead(s,{"Content-Type":t});r.end(t==="application/json"?JSON.stringify(d):d)};
const body=req=>new Promise((ok,no)=>{let s="";req.on("data",c=>s+=c);req.on("end",()=>{try{ok(JSON.parse(s||"{}"))}catch(e){no(e)}})});
http.createServer(async(req,res)=>{
 const u=new URL(req.url,`http://${req.headers.host}`),p=u.pathname;
 if(req.method==="OPTIONS"){res.writeHead(204,{"Access-Control-Allow-Methods":"GET,POST,DELETE,OPTIONS","Access-Control-Allow-Headers":"Content-Type"});return res.end()}
 if(p==="/api/opportunities"&&req.method==="GET")return send(res,200,read("opportunities.json"));
 if(p==="/api/registrations"&&req.method==="GET")return send(res,200,read("registrations.json"));
 if(p==="/api/opportunities"&&req.method==="POST"){try{let b=await body(req);if(!b.title||!b.organization||!b.location||!b.date)return send(res,400,{error:"Complete all required fields"});let a=read("opportunities.json"),o={id:Date.now().toString(),title:b.title.trim(),organization:b.organization.trim(),category:b.category||"Community",location:b.location.trim(),date:b.date,time:b.time||"To be confirmed",spots:Math.max(1,Number(b.spots)||1),description:b.description||"",skills:b.skills||"No experience needed",createdAt:new Date().toISOString()};a.unshift(o);write("opportunities.json",a);return send(res,201,o)}catch{return send(res,400,{error:"Invalid request"})}}
 if(p==="/api/registrations"&&req.method==="POST"){try{let b=await body(req);if(!b.opportunityId||!b.name||!b.email)return send(res,400,{error:"Name and email are required"});let o=read("opportunities.json").find(x=>x.id===b.opportunityId);if(!o)return send(res,404,{error:"Opportunity not found"});let a=read("registrations.json");if(a.some(x=>x.opportunityId===o.id&&x.email.toLowerCase()===b.email.trim().toLowerCase()))return send(res,409,{error:"You already registered"});if(a.filter(x=>x.opportunityId===o.id).length>=o.spots)return send(res,409,{error:"All volunteer spots are filled"});let r={id:Date.now().toString(),opportunityId:o.id,opportunityTitle:o.title,name:b.name.trim(),email:b.email.trim(),registeredAt:new Date().toISOString()};a.unshift(r);write("registrations.json",a);return send(res,201,r)}catch{return send(res,400,{error:"Invalid request"})}}
 let f=path.resolve(ROOT,"public",p==="/"? "index.html":"."+p);if(!f.startsWith(path.resolve(ROOT,"public")+path.sep))return send(res,403,"Forbidden","text/plain");
 fs.readFile(f,(e,d)=>e?send(res,404,"Not found","text/plain"):send(res,200,d,mime[path.extname(f)]||"application/octet-stream"));
}).listen(PORT,()=>console.log(`VolunteerHub running at http://localhost:${PORT}`));
