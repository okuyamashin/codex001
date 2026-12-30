import * as T from '../stoop/three.js';
const {sin,cos,abs}=Math;
export function valley(scene){
 const geo=new T.PlaneGeometry(18000,18000,384,384);
 geo.rotateX(-Math.PI/2);
 const p=geo.attributes.position,colors=[];
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i);
  let h=0;
  for(let k=1;k<120;k*=2.14){
   h+=sin(k*x*.0021+.76*cos(k*z*.0019))*cos(k*z*.0026+sin(k*x*.0011))*530/k;
  }
  const river=x+300*sin(.002*z)+110*sin(.004*z);
  const slope=Math.min(1,abs(river)/1800);
  const y=Math.max(0,(470+h)*slope-35);
  p.setY(i,y-6);
  const col=new T.Color(0x314c3e).lerp(new T.Color(0xcdb078),Math.max(0,1-y/220));
  if(y>520)col.lerp(new T.Color(0xaeaba1),Math.min(1,(y-520)/260));
  col.multiplyScalar(.91+.09*sin(x*.02+z*.06)+.13*sin(z*.016+x*.028));
  colors.push(...col.toArray());
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
 const map=new T.TextureLoader().load('field.jpg');map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(35,35);
 const land=new T.Mesh(geo,new T.MeshLambertMaterial({map,vertexColors:true}));
 scene.add(land);return land;
}
