import * as T from '../stoop/three.js';
import {load,rabbit} from './animal.js?v=3';
import {flight} from './flight.js';
import {valley} from './valley.js';
import {meadow,height} from './meadow.js?v=3';
const canvas=document.querySelector('canvas'),label=document.querySelector('p'),nav=document.querySelector('nav'),toggle=document.querySelector('button');
const scene=new T.Scene(),camera=new T.PerspectiveCamera(55,1,.018,260);
const renderer=new T.WebGLRenderer({canvas,antialias:true});
function size(){
 camera.aspect=innerWidth/innerHeight;
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.4,Math.sqrt(1600000/(innerWidth*innerHeight))));
 renderer.setSize(innerWidth,innerHeight);
}
size();window.onresize=size;
const field=meadow(scene);
const hare=await load('hare.glb').catch(err=>{
 label.textContent='読み込みに失敗しました';throw err;
});
const run=rabbit(hare);
hare.scale.setScalar(.01);scene.add(hare);

const land=valley(scene);
const {sin,cos,max,min}=Math;
function ease(a,b,t){
 const x=min(1,max(0,(t-a)/(b-a)));return x*x*(3-2*x);
}
function render(elapsed){
 const t=elapsed%30,miss=Math.floor(elapsed/30)%2===1;
 flight(t-27,miss);
 if(t>=27){canvas.style.opacity=0;label.textContent='';return}
 const step=(a,b)=>ease(a,b,t);
 const wide=t<12.8;
 const portrait=camera.aspect<.85;
 camera.near=wide?18:.022;camera.far=wide?16000:260;
 scene.fog.density=wide?.00024:.021;
 land.visible=wide;

 const d=max(0,t-17),z=d*4.55;
 const trail=u=>1.42*sin(.46*u)*ease(0,4,u)*(1-ease(33,42,u));
 const x=trail(z)+(miss?step(25.95,26.7)*1.9:0);
 run(t,step(16.8,17.5),z*3.35);
 hare.position.set(x,height(x,z),z);
 hare.rotation.set(0,Math.atan2(trail(z+.12)-trail(z-.12),.24)+(miss?step(25.95,26.6)*1.4:0),0);
 if(wide){
  // One circling ascent, ending at a slant range of 2,000 m.
  const a=(step(-2,10)-1)*Math.PI*2;
  const zoom=step(8.6,12.1),lock=step(5,9);
  camera.position.set(390*(cos(a)-1),800+300*step(0,9),390*sin(a)-Math.sqrt(2000**2-1100**2));
  camera.lookAt(-1450*sin(a)*(1-lock),.22, (camera.position.z+1450*cos(a))*(1-lock));
  camera.rotateZ(.32*(1-lock));
  camera.fov=61*Math.pow(.0026,zoom);
 }else{
  const approach=1-step(12.8,19.8),close=step(22,26.55),up=step(26.4,26.91);
  const cx=trail(z*.94)*.7+1.16*sin(t*1.4)*step(17,20)*(1-close);
  const cz=z-3.15-44*approach+2.84*close;
  camera.position.set(cx,height(cx,cz)+1.11+31*approach-.53*close+up*.42,cz);
  camera.fov=5+step(15.4,20)*(58+(portrait?10:0))+10*close;
  camera.lookAt(x,height(x,z)+.20,z+.23*(1-approach)*(1-close));
  camera.rotateZ(.085*sin(t*1.5)*(1-close));
  camera.rotateX(1.85*up);
 }
 camera.updateProjectionMatrix();
 field(t,camera,hare,0,wide);
 label.textContent=t<2.5?'草原の急降下':t>8.85&&t<11.7?'約 2 km 先':'';
 canvas.style.opacity=min(step(0,.8),1-step(12.45,12.8)+step(12.8,13.15));
 renderer.render(scene,camera);
}
let elapsed=0,last=performance.now(),paused=false,show=last+2600;
function frame(now){
 const dt=min(.12,(now-last)/1000);last=now;
 if(!paused){elapsed+=dt;render(elapsed)}
 nav.style.opacity=paused||now<show?1:0;
 nav.style.pointerEvents=paused||now<show?'auto':'none';
 requestAnimationFrame(frame);
}
toggle.onclick=()=>{paused=!paused;toggle.textContent=paused?'再生':'一時停止'};
window.onpointermove=window.onpointerdown=()=>show=performance.now()+3000;
document.addEventListener('visibilitychange',()=>last=performance.now());
requestAnimationFrame(frame);
