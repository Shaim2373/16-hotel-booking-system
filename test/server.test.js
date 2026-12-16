const test=require('node:test');const assert=require('node:assert/strict');const {app,validate}=require('../server');const resource="rooms",sample={"name":"test-name","occupancy":"test-occupancy","nightlyRate":"test-nightlyRate"};let server,base;test.before(async()=>{server=app.listen(0);await new Promise(resolve=>server.once('listening',resolve));base='http://127.0.0.1:'+server.address().port});test.after(async()=>{if(server){server.closeAllConnections?.();await new Promise((resolve,reject)=>server.close(e=>e?reject(e):resolve()))}});test('health endpoint responds',async()=>{const r=await fetch(base+'/api/health');assert.equal(r.status,200);assert.equal((await r.json()).ok,true)});test('valid and invalid records are validated',()=>{assert.equal(validate(sample),null);assert.match(validate({}),/Missing field/);assert.match(validate({unexpected:true}),/Unknown field/)});test('REST API creates, reads and deletes a record',async()=>{const c=await fetch(base+'/api/'+resource,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(sample)});assert.equal(c.status,201);const d=await c.json();assert.ok(d.data.id);const g=await fetch(base+'/api/'+resource+'/'+d.data.id);assert.equal(g.status,200);assert.equal((await g.json()).data.id,d.data.id);const x=await fetch(base+'/api/'+resource+'/'+d.data.id,{method:'DELETE'});assert.equal(x.status,200)});

test('REST API supports update, search, invalid JSON and missing records',async()=>{
 const created=await fetch(base+'/api/'+resource,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(sample)});
 assert.equal(created.status,201);const item=(await created.json()).data;
 const field=Object.keys(sample)[0],updatedValue='updated-'+Date.now();
 const changed=await fetch(base+'/api/'+resource+'/'+item.id,{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({[field]:updatedValue})});
 assert.equal(changed.status,200);assert.equal((await changed.json()).data[field],updatedValue);
 const searched=await fetch(base+'/api/'+resource+'?q='+encodeURIComponent(updatedValue));
 assert.equal(searched.status,200);assert.ok((await searched.json()).count>=1);
 const invalid=await fetch(base+'/api/'+resource,{method:'POST',headers:{'content-type':'application/json'},body:'{'});
 assert.equal(invalid.status,400);
 const missing=await fetch(base+'/api/'+resource+'/missing-record-id');
 assert.equal(missing.status,404);
 await fetch(base+'/api/'+resource+'/'+item.id,{method:'DELETE'});
});
test('authentication rejects malformed tokens and invalid email registration',async()=>{
 const me=await fetch(base+'/api/auth/me',{headers:{authorization:'Bearer malformed.token'}});
 assert.equal(me.status,401);
 const registration=await fetch(base+'/api/auth/register',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email:'not-an-email',password:'long-enough-password'})});
 assert.equal(registration.status,400);
});
