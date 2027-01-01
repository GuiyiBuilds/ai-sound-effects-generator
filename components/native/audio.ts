export const rate=32000
export type Take={scene:string,index:number,loop:boolean,pcm:Float32Array,id:string}
export function render(scene:string,seconds:number,loop:boolean,index:number,seed:number):Take{
 let x=seed+index*8191;for(const ch of scene)x=Math.imul(x,31)+ch.charCodeAt(0)|0
 const rand=()=>((x=Math.imul(1664525,x)+1013904223|0)>>>0)/4294967296
 const s=scene.toLowerCase().replace(/(?:no|without) [a-z]+/g,''),has=(r:RegExp)=>r.test(s)
 const rain=has(/rain|drip|water|splash|river|pour|shower/),wind=has(/wind|air|storm|breeze|forest|room|hum|night|sea|ocean|waves/),fire=has(/fire|crackl|ember/),step=has(/step|walk|run|boot|foot/),sweep=has(/whoosh|swoosh|swish|transition|pass|sweep/),bell=has(/chime|coin|bell|reward|ping|spark|pickup|pick up|collect|magic|level|unlock|notification/),tech=has(/laser|sci|electr|robot|beep|digital|power/),wood=has(/wood|door|floor|knock|desk/),metal=has(/tin|metal|glass|steel|chain/),bass=has(/boom|thunder|deep|rumble|expl|heavy|bass/),soft=has(/soft|light|gentle|quiet|faint|distant/),creak=has(/creak|squeak|hinge/)
 const n=rate*seconds,overlap=loop?Math.round(rate*.08):0,a=new Float32Array(n+overlap),tau=Math.PI*2, pitch=(.82+rand()*.36)*(bass?.62:1)*(metal?1.45:1),speed=has(/fast|quick|run/)?1.65:has(/slow/)? .67:1
 let low=0,sub=0,prev=0,phase=0
 for(let i=0;i<a.length;i++){
 const t=i/rate,u=i/n,w=rand()*2-1;low+=(w-low)*(soft?.09:.28);sub+=(low-sub)*.018;phase+=tau*pitch*(tech?260+1450*Math.exp(-6*u):creak?330+90*Math.sin(16*u)+60*Math.sin(t*53):58)/rate
 const swell=.67+.22*Math.sin(9*u+index)+.1*Math.sin(t*4)
 a[i]=(wind?(sub*2+low*.12)*swell:0)+(rain||fire?(low*.32+w*.033)*swell:0)+(sweep?(low+.45*sub)*Math.exp(-((u-.44)**2)*32):0)+(tech||creak?(.3*Math.sin(phase)+.12*Math.sin(phase*2.01)+low*.16)*Math.sin(Math.PI*u)**2:0)+(bass&&!step?sub*4*Math.exp(-3*u):0)
 prev=w
 }
 function hit(start:number,freq:number,decay:number,gain:number,noise:number){let lp=0;const pos=Math.floor(start*rate);for(let i=0;i<rate*decay*6&&i+pos<a.length;i++){let t=i/rate;lp+=(2*rand()-1-lp)*(metal?.8:.42);a[pos+i]+=gain*Math.min(1,t*900)*Math.exp(-t/decay)*(noise*lp+(1-noise)*(Math.sin(tau*freq*t)+.34*Math.sin(2.71*tau*freq*t)))}}
 if(rain||fire)for(let t=0;t<seconds+.08;t+=.001+rand()*(fire?.12:soft?.043:.012))hit(t,(fire?200:wood?380:950)*pitch*(.5+rand()),.004+rand()*(metal?.042:.016),.04+rand()**3*.4,fire?.94:metal?.54:.82)
 if(step)for(let t=.06;t<seconds;t+=(.42+rand()*.16)/speed){hit(t,105*pitch,.065,.85,.65);hit(t+.09,180*pitch,.042,.45,.89)}
 if(bell)for(const m of [1,2.012,3.89,5.22])hit(.04,(520+rand()*35)*pitch*m,.38/m,1/m,.012)
 if(!step&&!sweep&&!rain&&!wind&&!fire&&!tech&&!creak&&!bell||has(/slam|impact|thunder|knock/)){for(let i=0;i<(has(/knock|tap/)?3:1);i++)hit(.04+.25*i/speed,(bass?63:wood?165:metal?530:110+rand()*400)*pitch,bass?.43:metal?.23:.085,1,bass?.76:metal?.22:.58)}
 let peak=.001;for(let i=0;i<n;i++){if(i<overlap){let k=i/overlap;a[i]=a[i]*k+a[n+i]*(1-k)}else if(!loop)a[i]*=Math.min(1,i/100,(n-i)/600);peak=Math.max(peak,Math.abs(a[i]))}
 const pcm=a.slice(0,n);for(let i=0;i<n;i++)pcm[i]*=(soft?.52:.86)/peak
 return {scene,index,loop,pcm,id:`${seed}-${index}`}
}
function samples(a:Float32Array){return Int16Array.from(a,x=>x*32767)}
export function wav(a:Float32Array){const b=new ArrayBuffer(44),v=new DataView(b);for(const [i,c] of Array.from('RIFF    WAVEfmt                 data').entries())v.setUint8(i,c.charCodeAt(0));for(const [i,x] of [[4,36+a.length*2],[16,16],[20,65537],[24,rate],[28,rate*2],[32,1048578],[40,a.length*2]])v.setUint32(i,x,true);return new Blob([b,samples(a)],{type:'audio/wav'})}
export async function mp3(a:Float32Array,lib:typeof import('../../lib/encoder/lame')){const encoder=new lib.Mp3Encoder(1,rate,128),data=samples(a),chunks:Uint8Array<ArrayBuffer>[]=[];for(let i=0;i<data.length;i+=1152){chunks.push(new Uint8Array(encoder.encodeBuffer(data.subarray(i,i+1152))));if(i%(1152*40)===0)await new Promise(r=>setTimeout(r,0))}chunks.push(new Uint8Array(encoder.flush()));return new Blob(chunks,{type:'audio/mpeg'})}
