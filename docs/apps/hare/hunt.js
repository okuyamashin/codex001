import * as T from '../stoop/three.js';
import {load,rabbit} from './animal.js';
import {meadow} from './meadow.js';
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
const [hare,foot]=await Promise.all([load('hare.glb'),load('../stoop/foot.glb')]).catch(err=>{
 label.textContent='読み込みに失敗しました';throw err;
});
const run=rabbit(hare);
hare.scale.setScalar(.01);scene.add(hare);
const feet=[foot,foot.clone()];
feet.forEach((obj,i)=>{
 scene.add(obj);
 obj.scale.set(i?.018:-.018,.018,.018);
 // Continue the feathered thigh out of the near field.
 const geo=new T.SphereGeometry(1,42,48),p=geo.attributes.position,colors=[];
 for(let k=0;k<p.count;k++){
   const y=p.getY(k),a=Math.atan2(p.getZ(k),p.getX(k));
   const band=Math.sin(24*y+1.7*Math.sin(a*12)),r=(1+.06*band+.026*Math.cos(a*34));
   p.setXYZ(k,p.getX(k)*r,y,p.getZ(k)*r);
   const c=.76+.27*band+.16*Math.cos(a*56)+.23*y;
   colors.push(.15*c,.094*c,.055*c);
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const leg=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:1}));
 leg.position.set(0,20,-2);leg.scale.set(4.3,13,4.2);obj.add(leg);
});
const {sin,cos,max,min}=Math;
function ease(a,b,t){
 const x=min(1,max(0,(t-a)/(b-a)));return x*x*(3-2*x);
}
function render(elapsed){
 const t=elapsed%21,miss=Math.floor(elapsed/21)%2===1;
 const step=(a,b)=>ease(a,b,t);
 const dive=step(4,9.7),close=step(12,15.6),strike=step(14.45,15.85),release=step(16.3,18.7);
 const lift=miss?0:step(16,20)*4;
 // Slow the final bound, keeping the chase and gait on the same clock.
 const d=max(0,t-6);
 const z=4.7*(d-.5*max(0,t-13)-.43*max(0,t-15))+max(0,t-16)*(miss?3.55:1.85);
 const trail=u=>1.42*sin(.46*u)*ease(0,4,u)*(1-ease(29,37,u));
 const x=trail(z)+(miss?step(15.52,16.58)*1.5+sin(t*3)*step(16,17):0);
 const gait=step(5.9,6.5)*(miss?1:1-step(15.65,16.1));
 run(t,gait,z*3.35);
 hare.position.set(x,lift,z);
 hare.rotation.y=Math.atan2(trail(z+.12)-trail(z-.12),.24)+(miss?step(15.35,15.9)*(1-step(15.9,16.6))*1.26:0);
 const turn=1-step(0,3.5),behind=1.6+16*(1-dive)+1.65*(1-step(9,13))-1.15*close;
 const spread=miss?release:0;
 camera.position.set(
    trail(z*.94)*.72+turn*6*sin(1.9*turn)+1.25*sin(t*1.45)*step(6,9)*(1-close)+spread*1.3,
    1.07+21*(1-dive)-.46*close+lift+spread*5,
    z-behind+turn*10-spread*4);
 camera.fov=57-46*step(1.4,3.6)*(1-step(4.4,7))+9*dive+8*strike+(camera.aspect<.85?10:0);
 camera.updateProjectionMatrix();
 camera.lookAt(x*(1-.45*spread)+turn*5,.19+lift+1.1*turn+.075*step(9,12),z+turn*10+.33*dive*(1-close)+release*.18);
 camera.rotateZ(.15*turn+.09*sin(t*1.66)*dive*(1-close));
 const reach=strike*(1-(miss?step(15.88,16.6):0));
 const grip=step(15.72,16.23);
 feet.forEach((obj,i)=>{
   const s=i?1:-1;
   obj.visible=reach>.01;
   obj.position.set((miss?.48*step(15.35,16.15):0)+s*(.52-.444*reach),lift+.12+.14*reach,z-.55+.5*reach);
   obj.rotation.set(-1.48+.18*grip,-s*.13,-s*(.52-.14*grip));
   obj.traverse(o=>o.morphTargetInfluences?.forEach((_,j,a)=>a[j]=max(0,1-Math.abs(grip*3.2-j-1))));
 });
 field(t,camera,hare,lift);
 label.textContent=t<2.4?'草原の急降下':t>18?(miss?'逃走':'捕獲'):'';
 canvas.style.opacity=min(step(0,.55),1-step(20,21));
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
