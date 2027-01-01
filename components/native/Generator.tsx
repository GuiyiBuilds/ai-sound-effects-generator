'use client'
import {track} from "../../lib/shipsite-events"
import {useState,useRef,useEffect} from 'react'
import type {UiStrings} from '../../lib/ui-strings'
import {render,Take,rate} from './audio'
import Player from './Player'
export default function Generator({u}:{u:UiStrings}){
 const scenes=u.scenes.split('|'),names=u.sounds.split('|')
 const [form,set]=useState({scene:scenes[0],duration:'3',loop:'on',preset:0}),[undo,remember]=useState<typeof form>(),[takes,show]=useState<Take[]>([]),[saved,store]=useState<Take[]>([]),[open,toggle]=useState(false),[step,progress]=useState(0),[error,warn]=useState(''),[samples,fill]=useState<Take[]>([])
 const stop=useRef(false),prompt=useRef<HTMLTextAreaElement>(null),duration=useRef<HTMLInputElement>(null)
 const n=Number(form.duration),invalid=!/[a-z]/i.test(form.scene)||!Number.isInteger(n)||n<1||n>30
 useEffect(()=>{fill(u.scenes.split('|').map((s,i)=>render(s,3,true,1,301+i)));storage().then(db=>db.getAll('takes')).then(store).catch(()=>{})},[u])
 function load(scene:string,preset:number,duration='3',loop='on'){remember(form);set({scene,preset,duration,loop});warn('');prompt.current?.focus()}
 async function save(t:Take,remove=false){try{const db=await storage();if(remove)await db.delete('takes',t.id);else {await db.put('takes',t,t.id);track('draft_kept')}store(await db.getAll('takes'));warn('')}catch{warn(u.soundStorage)}}
 const pending=useRef<{form:typeof form,ms:number,outcome:string}|null>(null)
 function report(next:string){
   const job=pending.current
   if(!job)return
   pending.current=null
   track('tool_job',{outcome:job.outcome,ms:job.ms,lane:'device',next,...(job.outcome==='error'?{reason:'render'}:{})})
 }
 useEffect(()=>{const leave=()=>report('leave');window.addEventListener('pagehide',leave);return()=>window.removeEventListener('pagehide',leave)},[])
 async function generate(){if(step){stop.current=true;return}warn('');if(invalid){warn(u.soundBad);return (/[a-z]/i.test(form.scene)?duration:prompt).current?.focus()}
 if(/voice clon|clon.*voice|celebrity|imitate|sound like|soundtrack|theme song|copyrighted|replica of|exact.*(film|movie|song)/i.test(form.scene))return warn(u.soundBlocked)
 const key='sets:'+new Date().toDateString();let count=0;try{count=Number(localStorage.getItem(key));if(count>=3)return warn(u.soundQuota);localStorage.setItem(key,String(count))}catch{return warn(u.soundStorage)}
 const prior=pending.current?.form
 report(prior?.scene!==form.scene?'another':prior.duration!==form.duration||prior.loop!==form.loop?'adjust':'retry')
 const start=performance.now();let outcome='stopped'
 track('task_start',{duration:n,loop:form.loop==='on'});stop.current=false;const next:Take[]=[],seed=crypto.getRandomValues(new Uint32Array(1))[0];try{for(let i=1;i<=4;i++){progress(i);await new Promise(r=>setTimeout(r,60));if(stop.current)return;const t=render(form.scene,n,form.loop==='on',i,seed);if(!t.pcm.some(x=>Math.abs(x)>.01))throw Error();next.push(t)}localStorage.setItem(key,String(count+1));show(next);outcome='ok';track('task_complete',{duration:n,loop:form.loop==='on'})}catch{outcome='error';track('task_error',{reason:'render'});warn(u.soundError)}finally{pending.current={form,outcome,ms:Math.round(performance.now()-start)};progress(0)}}
 return <div data-tool="sound-takes" className="ss-tool" id="generator">
 <label className="ss-field">{u.promptSound}<textarea ref={prompt} data-tool-input="scene" rows={3} value={form.scene} disabled={!!step} onChange={e=>{set({...form,scene:e.target.value});warn('')}}/></label>
 <div className="ss-fields" data-columns="3"><label className="ss-field">{u.sceneLabel}<select disabled={!!step} value={form.preset} onChange={e=>load(scenes[+e.target.value],+e.target.value)}>{names.map((v,i)=><option key={v} value={i}>{v}</option>)}</select></label><label className="ss-field">{u.secs}<input disabled={!!step} ref={duration} type="number" min={1} max={30} data-tool-input="duration" value={form.duration} onChange={e=>{set({...form,duration:e.target.value});warn('')}}/></label><label className="ss-field">{u.loopSound}<select disabled={!!step} data-tool-input="loop" value={form.loop} onChange={e=>set({...form,loop:e.target.value})}><option value="on">{u.loopYes}</option><option value="off">{u.loopNo}</option></select></label></div>
 <div className="ss-repel"><button className="ss-primary" aria-disabled={invalid||undefined} data-tool-run onClick={generate}>{step?u.cancelSound:u.runSound}</button>{undo&&<button disabled={!!step} onClick={()=>{set(undo);remember(undefined)}}>{u.undoSound}</button>}<button aria-expanded={open} onClick={()=>toggle(!open)}>{u.savedSounds}</button></div>
 <small>{invalid?u.soundBad:u.soundMethod}</small><div role="status">{error}{step>0&&<>{u.soundBusy} {step} {u.ofFour} <progress value={step-1} max={4}/></>}</div>
 {open&&<div>{!saved.length&&u.soundEmpty}{saved.map(t=><div key={t.id}>{t.scene}<Player t={t} u={u} reuse={()=>load(t.scene,0,String(t.pcm.length/rate),t.loop?'on':'off')}/><button onClick={()=>save(t,true)}>{u.removeSound}</button></div>)}</div>}
 <div data-tool-output>{!!takes.length&&<><strong>{u.soundDone}</strong> · {takes[0].scene}{takes.map(t=><Player key={t.id} t={t} u={u} report={report} saved={saved.some(x=>x.id===t.id)} save={()=>save(t)}/>)}</>}</div>
 {!takes.length&&<div data-shipsite-sample><h2>{u.samplesTitle}</h2>{samples.map((t,i)=><article key={i}><b>{names[i]}</b> · {t.scene}<Player t={t} u={u}/><button disabled={!!step} onClick={()=>load(t.scene,i)}>{u.soundUse}</button></article>)}</div>}
 </div>}
function storage(){
 return new Promise<{getAll:(s:string)=>Promise<Take[]>;put:(s:string,t:Take,key:string)=>Promise<unknown>;delete:(s:string,key:string)=>Promise<unknown>}>((resolve,reject)=>{
 const req=indexedDB.open('sound-library',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('takes')
 req.onerror=()=>reject(req.error)
 req.onsuccess=()=>{
 function run<T>(s:string,fn:(store:IDBObjectStore)=>IDBRequest<T>){return new Promise<T>((ok,fail)=>{
 const tx=req.result.transaction(s,'readwrite'),op=fn(tx.objectStore(s));tx.oncomplete=()=>ok(op.result);tx.onabort=()=>fail(tx.error)
 })}
 resolve({getAll:s=>run(s,b=>b.getAll()),put:(s,t,k)=>run(s,b=>b.put(t,k)),delete:(s,k)=>run(s,b=>b.delete(k))})
 }
 })
}
