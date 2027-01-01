'use client'
import {useState,useRef} from 'react'
import type {UiStrings} from '../../lib/ui-strings'
export default function Message({u}:{u:UiStrings}){
const [status,set]=useState(''),last=useRef({key:'',id:''})
return <form data-shipsite-contact="" className="ss-tool ss-fields" onSubmit={async e=>{e.preventDefault();const f=e.currentTarget, data=Object.fromEntries(new FormData(f)),key=JSON.stringify(data);set(u.msgWait);try{if(key!==last.current.key)last.current={key,id:crypto.randomUUID()};const r=await fetch('/api/_site/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,request_id:last.current.id})});if(!r.ok||!(await r.json()).ok)throw Error();set(u.msgDone);f.reset();last.current.key=''}catch{set(u.contactFailure)}}}>
<label className="ss-field">{u.msgEmail}<input name="email" type="email" autoComplete="email" required maxLength={254}/></label><label className="ss-field">{u.msgText}<textarea required name="message" rows={6} maxLength={4000}/></label><button className="ss-primary" disabled={status===u.msgWait}>{u.msgSend}</button><span role="status" data-shipsite-status="">{status}</span></form>}
