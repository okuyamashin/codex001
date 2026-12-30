import * as T from '../stoop/three.js';
export const height=(x,z)=>.31*Math.sin(.29*z+.17*x)+.19*Math.cos(.6*x-.19*z)+.11*Math.sin(.62*z);
export function meadow(scene){
 let seed=215;
 const rand=()=> (seed=seed*16807%2147483647)/2147483647;
 const {sin,cos,abs}=Math;
 const fog=new T.Color(0xffdead);
 scene.background=fog;scene.fog=new T.FogExp2(fog,.022);
 const hemi=new T.HemisphereLight(0xffeed1,0xd7c3a4,1.55);
 scene.add(hemi);
 const sun=new T.DirectionalLight(0xffe1b0,2.4);
 sun.position.set(-5,5,3);scene.add(sun);
 const fill=new T.DirectionalLight(0xfff4db,.65);fill.position.set(1,2,-4);scene.add(fill);
 const sky=new T.Mesh(new T.SphereGeometry(180,48,32),new T.ShaderMaterial({
 side:T.BackSide,vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 v;void main(){vec3 d=normalize(v);float sun=distance(d,normalize(vec3(-.44,.155,1.)));
 gl_FragColor=vec4(mix(vec3(1.,.86,.65),vec3(.28,.58,.72),smoothstep(.0,.63,d.y))+vec3(1.,.63,.27)*(.35*exp(-sun*5.)+1.-smoothstep(.026,.029,sun)),1.);}`
 }));
 scene.add(sky);
 const ground=new T.Mesh(new T.PlaneGeometry(320,320,440,440),new T.MeshBasicMaterial({map:new T.TextureLoader().load('field.jpg')}));
 ground.material.map.colorSpace=T.SRGBColorSpace;
 ground.material.map.wrapS=ground.material.map.wrapT=T.RepeatWrapping;
 ground.material.map.repeat.set(8,8);
 const gp=ground.geometry.attributes.position;
 for(let i=0;i<gp.count;i++)gp.setZ(i,height(gp.getX(i),-gp.getY(i)));
 ground.rotation.x=-Math.PI/2;scene.add(ground);
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 function batch(build){
  const p=[],c=[];
  function tri(a,b,d,col,v=1){p.push(...a,...b,...d);c.push(...col,...col,...col.map(x=>x*v))}
  build(tri);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(c,3));
  geo.computeVertexNormals();const mesh=new T.Mesh(geo,mat);scene.add(mesh);return mesh;
 }
 batch(tri=>{
  for(let j=0;j<3;j++){
   let last;
   for(let i=0;i<=360;i++){
    const a=i*Math.PI/180,r=52+14*j+4*sin(7*a);
    const point=[r*sin(a),4+4*j+3*sin(a*8+j)+sin(a*23)+rand(),r*cos(a)+32];
    if(last){
     const col=[.075,.12,.11];
     tri(last,[last[0],0,last[2]],point,col);
     tri([last[0],0,last[2]],[point[0],0,point[2]],point,col);
    }
    last=point;
   }
  }
 });
 batch(tri=>{
  for(let i=0;i<550;i++){
   const z=rand()*156-54,x=(rand()<.5?-1:1)*(8+rand()*50+3*sin(z*.19));
   const h=2+rand()*11,r=h*.19;
   for(let j=0;j<6;j++){
    const y=j*h*.125+height(x,z),w=r*(1-j*.12);
    for(let k=0;k<10;k++){
     const a=k*.62832;
     const v=t=>[x+w*cos(t),y+rand()*.27,z+w*sin(t)];
     for(let l=0;l<2;l++){
       const q=a+.31*l,rr=w*(1+rand()*.41);
       tri([x+cos(q)*rr,y-rand()*w*.39,z+sin(q)*rr],
           [x+cos(q+.4)*w*.85,y+.13*w,z+sin(q+.4)*w*.85],
           [x+cos(q)*w*.52,y+w*.96,z+sin(q)*w*.52],[.058,.087,.034],1.46);
     }
     tri(v(a+.63),v(a),[x,y+h*.36,z],[.045,.073,.033],1.65);
    }
   }
  }
 });
 // Short grass on the game trail, taller tufts on either side.
 const grass=batch(tri=>{
  for(let i=0;i<41000;i++){
   const x=(rand()-.5)*20,z=rand()*71-12;
   const h=(.055+rand()**3*.24)*(abs(x)<2.4?.59:1)*(.9+.3*sin(x*3+z));
   const a=rand()*.24+.09;
   for(let j=0;j<4;j++){
    const t=rand()*6.28,w=.008+rand()*.015;
    const dx=cos(t)*w,dz=sin(t)*w;
    const base=height(x,z)-.008;
    tri([x-dx,base,z-dz],[x+dx,base,z+dz],[x+.04+dx*4,base+h*(.6+.7*rand()),z+dz*4],[a,a*.75,.027],3.2);
   }
  }
 });
 grass.material=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
 grass.material.onBeforeCompile=s=>{s.uniforms.clock=clock;s.vertexShader='uniform float clock;\n'+s.vertexShader.replace('#include <begin_vertex>',`
 #include <begin_vertex>
 transformed.x+=position.y*.24*sin(clock*2.+position.z*.85+position.x);
 `)};
 const clock={value:0};
 const shade=new T.Mesh(new T.PlaneGeometry(.55,.78),new T.ShaderMaterial({transparent:true,depthWrite:false,
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec2 v;void main(){gl_FragColor=vec4(.09,.045,.02,.68*(1.-smoothstep(.05,.5,length(v-.5))));}'}));
 shade.rotation.x=-Math.PI/2;scene.add(shade);
 const local=scene.children.filter(m=>m.isMesh&&m!==sky);
 return (t,cam,hare,lift,wide)=>{
  for(const m of local)m.visible=!wide||(m===ground&&cam.fov<3);
  const {x,z}=hare.position;
  const normal=new T.Vector3(height(x-.1,z)-height(x+.1,z),.2,height(x,z-.1)-height(x,z+.1)).normalize();
  shade.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),normal);
  shade.rotateX(-Math.PI/2);
  sky.scale.setScalar(wide?70:1);
  sky.position.copy(cam.position);clock.value=t;
  shade.position.set(hare.position.x+.061,height(x+.061,z-.04)+.032,hare.position.z-.04);
  shade.visible=lift<.4;
 };
}
