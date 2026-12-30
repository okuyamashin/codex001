import * as T from '../stoop/three.js';
const {sin,cos,PI}=Math;
export function hawk(){
 const bird=new T.Group(),wings=[];
 function part(parent,geo,color,x=0,y=0,z=0){
  const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,side:T.DoubleSide,vertexColors:!!geo.attributes.color}));
  parent.add(m);m.position.set(x,y,z);return m;
 }
 function oval(parent,color,x,y,z,a,b,c){
  const o=part(parent,new T.SphereGeometry(1,28,20),color,x,y,z);o.scale.set(a,b,c);return o;
 }
 function sheet(parent,n,m,fn){
  const p=[],c=[],indices=[];
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const [x,y,z,col]=fn(i/n,j/m);
   p.push(x,y,z);c.push(col.r,col.g,col.b);
   const k=p.length/3-1;
   if(i*j)indices.push(k-n-2,k-1,k,k-n-2,k,k-n-1);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(c,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  return part(parent,geo,0xffffff);
 }
 const dark=0x403833,buff=0xe6d4b6;
 // Barred breast, slate mantle, neck and crown
 sheet(bird,52,84,(u,t)=>{
  const a=2*PI*u,r=sin(PI*t)**.53*(.72+.46*t),b=sin(a);
  const col=new T.Color(b<-.08?buff:dark);
  if(b<-.08&&t<.82)col.multiplyScalar(.32+.68*(sin(t*115+3*b)>.04?1:.12));
  return [.088*r*cos(a),.099*r*b+.035*t,.45*t-.216,col];
 });
 oval(bird,0x342f2c,0,.055,.199,.067,.066,.089);
 oval(bird,buff,0,.024,.219,.061,.046,.073);
 oval(bird,0xc99b43,0,.051,.275,.033,.023,.039);
 sheet(bird,18,16,(u,t)=>{
  const a=2*PI*u,w=.031*(1-t)**.7;
  return [w*cos(a),.05-.031*t*t+.009*sin(PI*t)+w*sin(a)*.68,.283+.042*sin(2*t),new T.Color(0x302c2a)];
 });
 for(const s of [-1,1]){
  oval(bird,dark,s*.048,.053,.216,.019,.032,.048);
  oval(bird,0xd57d1a,s*.065,.063,.235,.006,.012,.012);
  oval(bird,0x100f0e,s*.070,.063,.237,.003,.008,.007);
  oval(bird,0xfff4d9,s*.072,.066,.239,.002,.002,.002);
  oval(bird,0xf5e2bf,s*.058,.082,.213,.009,.008,.067).rotation.x=.12;
  sheet(bird,28,32,(u,t)=>{
   const a=2*PI*u,w=.045*sin(t*PI)**.58*(1.25-t*.68);
   const hue=new T.Color(0xcdb596).multiplyScalar(sin(t*31+.8*cos(a))<-.18?.34:.86);
   return [s*.043+w*cos(a),-.018-.125*t,-.06+.042*t+w*sin(a),hue];
  });
  const wing=new T.Group();wing.position.set(.05*s,.044,.075);bird.add(wing);
  const hand=new T.Group();hand.position.set(.298*s,.045,.035);wing.add(hand);
  wings.push({wing,hand,s});
  // Rounded primaries, layered secondaries and coverts
  for(let tier=0;tier<3;tier++){
   const count=22+tier*5;
   for(let i=0;i<count;i++){
    const f=i/(count-1),q=Math.max(0,(f-.54)/.46);
    const outer=f>.54,scale=[1,.68,.4][tier];
    const mount=outer?hand:wing;
    const rootX=outer?q*.118:f*.55;
    const sweep=(outer?.055+.249*sin(q*1.68):.015+.062*f)*scale;
    const length=(outer?.32*cos(q*1.53)+.028:.254+.083*f)*scale;
    sheet(mount,6,32,(u,t)=>{
     const w=(u-.5)*(.066-tier*.007)*(.55+.45*sin(t*2.5))*Math.min(1,Math.sqrt(12*(1-t)));
     const col=new T.Color(tier===0?0x524940:tier===1?0x756657:0x463f39);
     const bar=sin(t*29+f*3+Math.abs(w)*26);
     col.multiplyScalar((bar<-.25?.51:1)*(u===.5?1.6:1)*(t>.94?1.48:1));
     return [s*(rootX+sweep*t+w*cos(q*1.44)),(outer?-.048*q:f*.083)+tier*.008-.055*t*t+.026*sin(t*PI)-Math.abs(w)*.36+.003*i/count,
      (outer?-.045*q:.065*f)-length*t+w*sin(q*1.44),col];
    });
   }
  }
  oval(wing,0x514941,.167*s,.022,.012,.215,.037,.076).rotation.z=.13*s;
 }
 for(let i=-6;i<=6;i++){
  const a=i*.047;
  sheet(bird,6,40,(u,t)=>{
   const w=(u-.5)*.055*Math.min(1,Math.sqrt((1-t)*9));
   return [w+a*.42*t,-.006-.023*t*t+Math.abs(a)*.038,-.132-.31*t*(1-a*a),
    new T.Color(t>.95?buff:cos(t*23)<0?0x342f2c:0x73665a)];
  });
 }
 return {bird,fly(t){
  const beat=t*11.6,k=.14+.86*(.5+.5*cos(t*2.2))**2;
  wings.forEach(({wing,hand,s})=>{
   wing.rotation.z=s*(.29+k*.58*sin(beat));
   hand.rotation.z=s*(-.19+k*.56*sin(beat-.97));
   hand.rotation.y=s*.15*k*sin(beat+.7);
  });
  bird.rotation.z=.18*sin(.85*t)-.12;
  bird.rotation.x=-.05+.04*sin(beat)*k;
 }};
}
