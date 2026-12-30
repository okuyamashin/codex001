import * as T from '../stoop/three.js';
import {load,rabbit} from './animal.js';
import {OrbitControls} from '../stoop/OrbitControls.js';
const canvas=document.querySelector('canvas'), note=document.querySelector('#note');
const slider=document.querySelector('#grip'),play=document.querySelector('#play');
const scene=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.05,450);
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
const orbit=new OrbitControls(camera,canvas);
orbit.minDistance=3;
orbit.maxDistance=300;
scene.add(new T.HemisphereLight(0xfff4e4,0xabbcd7,1.25));
function light(x,y,z,c,i){
 const lamp=new T.DirectionalLight(c,i);
 lamp.position.set(x,y,z);scene.add(lamp);
}
light(4,6,4,0xffebd4,2);
light(-3,2,-3,0xffd8a4,3);
light(-4,0,2,0xc3e0ff,.65);
let playing=false,view=0;
function draw(){renderer.render(scene,camera)}
function reset(i){
 view=i;
 const [x,y,z,h]=[[70,22,64,21],[99,12,0,21],[18,45,-105,21],[40,9,47,25]][i];
 orbit.target.set(0,h,i===3?19:0);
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
let animate,cycle=0,last=0;
function tick(ms){
 const rate=slider.value/1000;
 cycle+=Math.min(.06,(ms-last)/1000)*rate*15;last=ms;
 animate(ms/1000,Math.min(1,rate*4),cycle);
 draw();frame=requestAnimationFrame(tick);
}
play.onclick=()=>{
 if(!animate)return;
 if(!+slider.value)slider.value=500;
 playing=!playing;
 play.textContent=playing?'Ⅱ 停止':'▶ 動かす';
 if(playing)frame=requestAnimationFrame(tick);else cancelAnimationFrame(frame);
};
slider.oninput=()=>{if(!animate)return;if(!+slider.value){if(playing)play.click();animate(0,0,0);draw()}else if(!playing)play.click()};
load('hare.glb').then(root=>{
 scene.add(root);animate=rabbit(root);animate(0,0,0);draw();
 note.textContent='ドラッグで回転　ピンチ・ホイールで拡大';
}).catch(()=>note.textContent='読み込みに失敗しました');
