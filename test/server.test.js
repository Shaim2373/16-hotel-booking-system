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

test('registration, login and current-user authentication work',async()=>{
 const email='ci-'+Date.now()+'-'+Math.random().toString(16).slice(2)+'@example.test';
 const password='CI-test-password-2026';
 const registered=await fetch(base+'/api/auth/register',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email,password})});
 assert.equal(registered.status,201);const registration=await registered.json();assert.ok(registration.token);
 const duplicate=await fetch(base+'/api/auth/register',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email,password})});
 assert.equal(duplicate.status,409);
 const login=await fetch(base+'/api/auth/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email,password})});
 assert.equal(login.status,200);const session=await login.json();assert.ok(session.token);
 const me=await fetch(base+'/api/auth/me',{headers:{authorization:'Bearer '+session.token}});
 assert.equal(me.status,200);assert.equal((await me.json()).user.email,email);
 const tampered=await fetch(base+'/api/auth/me',{headers:{authorization:'Bearer '+session.token+'.tampered'}});
 assert.equal(tampered.status,401);
});

test('protected deployment fails closed without SESSION_SECRET',()=>{
 const {spawnSync}=require('node:child_process');
 const result=spawnSync(process.execPath,['-e',"process.env.AUTH_REQUIRED='true';delete process.env.SESSION_SECRET;require('./server')"],{cwd:process.cwd(),encoding:'utf8'});
 assert.equal(result.status,1);
 assert.match(result.stderr,/SESSION_SECRET must be set/);
});

test('AUTH_REQUIRED protects CRUD routes and accepts a valid bearer token',()=>{
 const {spawnSync}=require('node:child_process');
 const script=`
  process.env.AUTH_REQUIRED='true';
  process.env.SESSION_SECRET='ci-only-session-secret-which-is-long-enough-123456';
  const {app}=require('./server');
  const server=app.listen(0,async()=>{
   const base='http://127.0.0.1:'+server.address().port;
   try{
    const denied=await fetch(base+'/api/rooms');
    if(denied.status!==401)throw new Error('Unauthenticated CRUD should return 401; got '+denied.status);
    const malformed=await fetch(base+'/api/rooms',{headers:{authorization:'Bearer a.b'}});
    if(malformed.status!==401)throw new Error('Malformed bearer token should return 401; got '+malformed.status);
    const registration=await fetch(base+'/api/auth/register',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email:'auth-check-'+Date.now()+'@example.test',password:'CI-test-password-2026'})});
    if(registration.status!==201)throw new Error('Registration failed: '+registration.status);
    const session=await registration.json();
    const allowed=await fetch(base+'/api/rooms',{headers:{authorization:'Bearer '+session.token}});
    if(allowed.status!==200)throw new Error('Valid bearer token should allow CRUD; got '+allowed.status);
    server.close(()=>process.exit(0));
   }catch(error){console.error(error);server.close(()=>process.exit(1))}
  });
 `;
 const result=spawnSync(process.execPath,['-e',script],{cwd:process.cwd(),encoding:'utf8',timeout:15000});
 assert.equal(result.status,0,result.stderr||result.stdout||'Protected API subprocess failed');
});

test('homepage serves the connected application UI',async()=>{
 const response=await fetch(base+'/');
 assert.equal(response.status,200);
 assert.match(response.headers.get('content-type')||'',/text\/html/);
 const html=await response.text();
 assert.match(html,/API_BASE/);
 assert.match(html,/\/api\//);
 assert.match(html,/rooms/);
});
