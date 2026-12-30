import * as T from '../stoop/three.js';
import {GLTFLoader} from '../stoop/GLTFLoader.js';
export const load=async path=>(await new GLTFLoader().loadAsync(path)).scene;
export function rabbit(root){
 const parts={};
 root.traverse(o=>{
  parts[o.name]=o;
  if(o.material)o.material.side=T.DoubleSide;
 });
 const {Spine,Head}=parts;
 return (time,run,phase,carried=false)=>{
  const wave=Math.sin(phase);
  Spine.position.y=15.7+run*(1.8+4*wave*wave)+.18*Math.sin(4*time);
  Spine.rotation.x=run*.18*Math.sin(phase*2);
  Head.rotation.x=(carried?.32:-.13)+.08*Math.sin(time*2)-Spine.rotation.x*.65;
  Head.rotation.y=(1-run)*.35*Math.sin(time*1.4);
  for(const s of ['L','R']){
   const off=s==='L'?.18:-.18;
   const ear=parts['Ear'+s];
   ear.rotation.x=(carried?-1.1:-.12)-run*(.95+.14*wave)+.11*Math.sin(time*3+off*9);
   ear.rotation.z=off*(1.1+.43*Math.sin(time*2+off));
   for(const hind of [true,false]){
    const key=(hind?'Hind':'Front')+s;
    const swing=Math.sin(phase+off)*(hind?-1:1)*run;
    const thigh=carried?(hind?.11:.28)+.09*Math.sin(4*time+off):(hind?.52:-.22)+swing*1.09;
    const shin=carried?(hind?-.36:.21):(hind?-1.05:.39)*(1-.48*run+.34*swing);
    parts[key].rotation.x=thigh;
    parts[key+'Shin'].rotation.x=shin;
    parts[key+'Paw'].rotation.x=carried?1.28:-thigh-shin+run*(.86-.76*swing);
   }
  }
 };
}
