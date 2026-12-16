// 16-hotel-booking-system: lightweight REST API using Node.js built-ins.
// Local JSON persistence for development. Add authentication and a production DB before deployment.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const Database = require('better-sqlite3');
const PORT = Number(process.env.PORT || 3000);
const ENTITY = "rooms";
const FIELDS = ["name","occupancy","nightlyRate"];
const SEED = [{"id":"r1","name":"City View King","occupancy":2,"nightlyRate":129}];
const FILE = path.join(__dirname, 'data', ENTITY + '.json');
fs.mkdirSync(path.join(__dirname,"data"),{recursive:true});const db=new Database(path.join(__dirname,"data","app.sqlite"));db.pragma("journal_mode = WAL");db.exec("CREATE TABLE IF NOT EXISTS records(id TEXT PRIMARY KEY,payload TEXT NOT NULL); CREATE TABLE IF NOT EXISTS app_meta(key TEXT PRIMARY KEY,value TEXT NOT NULL); CREATE TABLE IF NOT EXISTS schema_migrations(version INTEGER PRIMARY KEY,applied_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP); INSERT OR IGNORE INTO schema_migrations(version) VALUES(1); INSERT OR IGNORE INTO app_meta(key,value) VALUES('seeded','0')");
function readAll(){let rows=db.prepare("SELECT payload FROM records ORDER BY rowid DESC").all().map(x=>JSON.parse(x.payload));const seeded=db.prepare("SELECT value FROM app_meta WHERE key='seeded'").get();if(seeded.value==="0"){if(SEED.length)writeAll(SEED);db.prepare("UPDATE app_meta SET value='1' WHERE key='seeded'").run();rows=db.prepare("SELECT payload FROM records ORDER BY rowid DESC").all().map(x=>JSON.parse(x.payload))}return rows}
function writeAll(rows){const tx=db.transaction(()=>{db.prepare("DELETE FROM records").run();const ins=db.prepare("INSERT INTO records(id,payload) VALUES(?,?)");for(const row of rows)ins.run(row.id,JSON.stringify(row))});tx()}
function send(res,status,payload) {
  res.writeHead(status,{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'});
  res.end(JSON.stringify(payload));
}
function parseBody(req) {
  return new Promise((resolve,reject)=>{
    let raw='';
    req.on('data',chunk=>{raw+=chunk;if(raw.length>1e6){reject(new Error('Payload too large'));req.destroy();}});
    req.on('end',()=>{try{resolve(raw?JSON.parse(raw):{});}catch{reject(new Error('Invalid JSON'));}});
    req.on('error',reject);
  });
}
const AUTH_REQUIRED=process.env.AUTH_REQUIRED==="true", USERS=path.join(__dirname,"data","users.json");
const SECRET=process.env.SESSION_SECRET||(AUTH_REQUIRED?"":crypto.randomBytes(32).toString("hex"));
if(AUTH_REQUIRED&&SECRET.length<32){console.error("SESSION_SECRET must be set to a random value of at least 32 characters when AUTH_REQUIRED=true");process.exit(1)}
function getUsers(){fs.mkdirSync(path.dirname(USERS),{recursive:true});if(!fs.existsSync(USERS))fs.writeFileSync(USERS,"[]");return JSON.parse(fs.readFileSync(USERS,"utf8"))}
function makeToken(user){const p=Buffer.from(JSON.stringify({sub:user.id,email:user.email,exp:Date.now()+86400000})).toString("base64url");return p+"."+crypto.createHmac("sha256",SECRET).update(p).digest("base64url")}
function getUser(req){const h=req.headers.authorization||"",p=h.startsWith("Bearer ")?h.slice(7).split("."):[];if(p.length!==2)return null;const sig=crypto.createHmac("sha256",SECRET).update(p[0]).digest("base64url"),provided=Buffer.from(p[1]);if(provided.length!==Buffer.byteLength(sig)||!crypto.timingSafeEqual(Buffer.from(sig),provided))return null;try{const v=JSON.parse(Buffer.from(p[0],"base64url").toString());return v.exp>Date.now()?v:null}catch{return null}}
function validate(value,partial=false) {
  if(!value||typeof value!=='object'||Array.isArray(value)) return 'Body must be a JSON object';
  for(const key of Object.keys(value)) if(!FIELDS.includes(key)) return 'Unknown field: '+key;
  if(!partial) for(const key of FIELDS) if(!(key in value)) return 'Missing field: '+key;
  for(const [key,v] of Object.entries(value)) {
    if(typeof v==='string'&&!v.trim()) return key+' cannot be empty';
    if(typeof v==='number'&&(!Number.isFinite(v)||v<0)) return key+' must be non-negative';
    if(!['string','number','boolean'].includes(typeof v)) return key+' has invalid type';
  }
  return null;
}
const app=http.createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost');if(req.method==="GET"&&(url.pathname==="/"||url.pathname==="/index.html")){const page=fs.readFileSync(path.join(__dirname,"index.html"));res.writeHead(200,{"content-type":"text/html; charset=utf-8","x-content-type-options":"nosniff"});return res.end(page)}
  if(req.method==="POST"&&url.pathname==="/api/auth/register"){try{const b=await parseBody(req),email=String(b.email||"").trim().toLowerCase(),password=String(b.password||"");if(!/^\\S+@\\S+\\.\\S+$/.test(email)||password.length<10)return send(res,400,{error:"Valid email and password (10+ chars) required"});const all=getUsers();if(all.some(x=>x.email===email))return send(res,409,{error:"Email already registered"});const salt=crypto.randomBytes(16),hash=crypto.scryptSync(password,salt,64),user={id:crypto.randomUUID(),email,salt:salt.toString("hex"),hash:hash.toString("hex")};all.push(user);fs.writeFileSync(USERS,JSON.stringify(all,null,2));return send(res,201,{token:makeToken(user),user:{id:user.id,email}})}catch{return send(res,400,{error:"Invalid registration request"})}}
  if(req.method==="POST"&&url.pathname==="/api/auth/login"){try{const b=await parseBody(req),email=String(b.email||"").trim().toLowerCase(),password=String(b.password||""),user=getUsers().find(x=>x.email===email);if(!user)return send(res,401,{error:"Invalid credentials"});const actual=crypto.scryptSync(password,Buffer.from(user.salt,"hex"),64);if(!crypto.timingSafeEqual(actual,Buffer.from(user.hash,"hex")))return send(res,401,{error:"Invalid credentials"});return send(res,200,{token:makeToken(user),user:{id:user.id,email}})}catch{return send(res,400,{error:"Invalid login request"})}}
  if(req.method==="GET"&&url.pathname==="/api/auth/me"){const who=getUser(req);return who?send(res,200,{user:{id:who.sub,email:who.email}}):send(res,401,{error:"Unauthorized"})}

  if(AUTH_REQUIRED&&url.pathname.startsWith("/api/"+ENTITY)&&!getUser(req))return send(res,401,{error:"Authentication required"});
  if(req.method==='GET'&&url.pathname==='/api/health') return send(res,200,{ok:true,service:"16-hotel-booking-system",time:new Date().toISOString()});
  if(!url.pathname.startsWith('/api/'+ENTITY)) return send(res,404,{error:'Route not found'});
  let rows; try{rows=readAll();}catch{return send(res,500,{error:'Could not read data store'});}
  const id=url.pathname.split('/')[3];
  try {
    if(req.method==='GET'&&!id) {
      const q=(url.searchParams.get('q')||'').toLowerCase();
      const data=q?rows.filter(row=>Object.values(row).some(v=>String(v).toLowerCase().includes(q))):rows;
      return send(res,200,{data,count:data.length});
    }
    if(req.method==='GET'&&id) {
      const item=rows.find(row=>row.id===id);
      return item?send(res,200,{data:item}):send(res,404,{error:'Record not found'});
    }
    if(req.method==='POST'&&!id) {
      const input=await parseBody(req),error=validate(input);
      if(error)return send(res,400,{error});
      const item={id:crypto.randomUUID(),...input}; rows.unshift(item);writeAll(rows);
      return send(res,201,{data:item});
    }
    if(req.method==='PATCH'&&id) {
      const index=rows.findIndex(row=>row.id===id);
      if(index<0)return send(res,404,{error:'Record not found'});
      const input=await parseBody(req),error=validate(input,true);
      if(error)return send(res,400,{error});
      rows[index]={...rows[index],...input,id};writeAll(rows);
      return send(res,200,{data:rows[index]});
    }
    if(req.method==='DELETE'&&id) {
      const next=rows.filter(row=>row.id!==id);
      if(next.length===rows.length)return send(res,404,{error:'Record not found'});
      writeAll(next);return send(res,200,{deleted:true,id});
    }
    return send(res,405,{error:'Method not allowed'});
  } catch(error) { return send(res,error.message==='Invalid JSON'?400:500,{error:error.message}); }
});
if(require.main===module) app.listen(PORT,()=>console.log(ENTITY+' API listening at http://localhost:'+PORT));
module.exports={app,validate};
