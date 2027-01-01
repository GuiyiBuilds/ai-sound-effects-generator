export async function contact(request, env){
 const fail=(error='invalid_request',status=400)=>Response.json({error},{status})
 if(request.method!=='POST')return fail('method_not_allowed',405)
 if(!request.headers.get('content-type')?.startsWith('application/json'))return fail()
 let data
 try{const raw=await request.arrayBuffer();if(raw.byteLength>24576)return fail('payload_too_large',413);data=JSON.parse(new TextDecoder().decode(raw))}catch{return fail()}
 if(!data||Object.keys(data).some(k=>!['request_id','email','name','message'].includes(k)||typeof data[k]!=='string'))return fail()
 const id=data.request_id,name=data.name?.trim()||null,email=data.email?.trim(),msg=data.message?.trim()
 if(!/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(id)||!email||email.length>254||!/^\S+@[^@\s]+\.[^@\s]+$/.test(email)||!msg||msg.length>4000||name?.length>100)return fail()
 try{
 await env.DB.prepare('INSERT INTO shipsite_contact_messages(id,name,email,message) VALUES(?,?,?,?) ON CONFLICT(id) DO NOTHING').bind(id,name,email,msg).run()
 const row=await env.DB.prepare('SELECT name,email,message FROM shipsite_contact_messages WHERE id=?').bind(id).first()
 if(row.name!==name||row.email!==email||row.message!==msg)return fail('request_id_conflict',409)
 return Response.json({ok:true})
 }catch{return fail('storage_unavailable',503)}
}
