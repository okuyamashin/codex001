import * as T from './three.js';
import {GLTFLoader} from './GLTFLoader.js';
import {OrbitControls} from './OrbitControls.js';
const canvas=document.querySelector('canvas'), note=document.querySelector('#note');
const slider=document.querySelector('#grip'),play=document.querySelector('#play');
const scene=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.05,160);
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
const orbit=new OrbitControls(camera,canvas);
orbit.minDistance=3;
orbit.maxDistance=60;
scene.add(new T.HemisphereLight(0xfff4e4,0xabbcd7,1.25));
function light(x,y,z,c,i){
 const lamp=new T.DirectionalLight(c,i);
 lamp.position.set(x,y,z);scene.add(lamp);
}
light(4,6,4,0xffebd4,2);
light(-3,2,-3,0xffd8a4,3);
light(-4,0,2,0xc3e0ff,.65);
let model,playing=false,phase=0,view=0;
function draw(){renderer.render(scene,camera)}
function pose(){
 const p=slider.value/250;
 model?.traverse(child=>child.morphTargetInfluences?.forEach((_,i,a)=>a[i]=Math.max(0,1-Math.abs(p-i-1))));
 draw();
}
function reset(i){
 view=i;
 const [x,y,z,h]=[[22,8,22,3.5],[32,3,0,3.5],[2,-17,4,0],[11,6,14,-.6]][i];
 orbit.target.set(0,h,0);
 camera.position.set(x,y,z).multiplyScalar(Math.max(1.12,innerHeight/Math.max(220,innerHeight-190),.72/camera.aspect)).add(orbit.target);
 orbit.update();draw();
}
function resize(){
 camera.setViewOffset(innerWidth,innerHeight,0,Math.min(55,innerHeight*.07),innerWidth,innerHeight);
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);
 reset(view);
}
orbit.addEventListener('change',draw);
window.onresize=resize;resize();
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>reset(+b.dataset.view));
let frame;
function tick(time){
 if(!playing)return;
 slider.value=500-500*Math.cos((time-phase)*.0014);
 pose();frame=requestAnimationFrame(tick);
}
function run(on){
 cancelAnimationFrame(frame);playing=on;play.textContent=on?'Ⅱ 停止':'▶ 動かす';
 if(on){
   phase=performance.now()-Math.acos(1-slider.value/500)/.0014;
   frame=requestAnimationFrame(tick);
 }
}
slider.oninput=()=>{run(false);pose()};
play.onclick=()=>run(!playing);
new GLTFLoader().load('foot.glb',g=>{
 model=g.scene;
 model.traverse(m=>{
   if(!m.isMesh)return;
   const feather=m.material.name==='Plumage';
   m.material.onBeforeCompile=s=>{
     const vars='varying vec3 localPos; varying vec2 vane;\n';
     s.vertexShader=vars+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       localPos=position;
       vane=uv;
     `);
     s.fragmentShader=vars+s.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       float grain=fract(sin(dot(floor(localPos*90.),vec3(34.51,12.98,7.4)))*4853.);
       diffuseColor.rgb*=0.93+0.13*grain;
       ${feather ? `
         float shaft=abs(vane.x);
         float barbs=vane.y*520.-shaft*42.+sin(vane.y*32.)*1.6;
         float fine=1.-smoothstep(1.,5.,fwidth(barbs));
         diffuseColor.rgb*=.95+fine*(.25*sin(barbs)+.17*cos(barbs*1.35));
         diffuseColor.rgb+=.14*(1.-smoothstep(.0,.035,shaft));
       `:''}
     `);
   };
   m.material.customProgramCacheKey=()=>m.material.name;
 });
 scene.add(model);pose();
 note.textContent='ドラッグで回転　ピンチ・ホイールで拡大';
},undefined,()=>note.textContent='読み込みに失敗しました。再読み込みしてください。');
