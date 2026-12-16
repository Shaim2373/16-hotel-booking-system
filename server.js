// 16-hotel-booking-system: lightweight REST API using Node.js built-ins.
// Local JSON persistence for development. Add authentication and a production DB before deployment.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const PORT = Number(process.env.PORT || 3000);
const ENTITY = "rooms";
const FIELDS = ["name","occupancy","nightlyRate"];
const SEED = [{"id":"r1","name":"City View King","occupancy":2,"nightlyRate":129}];
const FILE = path.join(__dirname, 'data', ENTITY + '.json');
function readAll() {
  fs.mkdirSync(path.dirname(FILE), {recursive:true});
  if (!fs.existsSync(FILE)) fs.writeFileSync(FILE, JSON.stringify(SEED,null,2));
  return JSON.parse(fs.readFileSync(FILE,'utf8'));
}
function writeAll(rows) {
  const tmp = FILE + '.tmp';
  fs.writeFileSync(tmp,JSON.stringify(rows,null,2));
  fs.renameSync(tmp,FILE);
}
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
  const url=new URL(req.url,'http://localhost');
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
