// Ink and gouache coda. All coordinates are in the moving bird's drawing plane.
const {sin,cos,PI}=Math;
const layer=document.createElement('canvas');
document.querySelector('canvas').after(layer);
layer.hidden=true;
const c=layer.getContext('2d');
const ink='#1e2130',ivory='#fff1cf',honey='#f3ad44';
function gradient(x,y,a,b,...colors){
 const g=c.createLinearGradient(x,y,a,b);
 colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
 return g;
}
function fill(path,color,stroke,width=1){
 const p=new Path2D(path);c.fillStyle=color;c.fill(p);
 if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
 return p;
}
function line(path,color,width=1){
 c.strokeStyle=color;c.lineWidth=width;c.stroke(new Path2D(path));
}
function dot(x,y,r,color){
 c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=color;c.fill();
}
function cloudscape(t,w,h){
 c.fillStyle=gradient(0,0,0,h,'#456288','#a4b8c8','#ffdeb2','#ffa362','#c97653');
 c.fillRect(0,0,w,h);
 const x=w*.29+t*w*.022,y=h*.55,r=Math.min(w,h)*.126;
 const halo=c.createRadialGradient(x,y,r,x,y,r*4.8);
 halo.addColorStop(0,'#ffedb8df');halo.addColorStop(1,'#ffac5800');
 c.fillStyle=halo;c.fillRect(0,0,w,h);dot(x,y,r,'#fff9d9');
 for(let i=1;i<48;i++){
  const a=((i*377.7+t*(10+i%8))%(w+440))-240,b=h*(.15+.49*(1+sin(i*67))*.5);
  c.fillStyle=i%3?'#fff8df42':'#f8b88e55';
  c.beginPath();c.moveTo(a,b);c.bezierCurveTo(a+96,b-2,a+105,b-i%11,a+223,b-4);
  c.quadraticCurveTo(a+108,b+2,a,b);c.fill();
 }
 for(let i=0;i<5;i++){
  c.beginPath();c.moveTo(0,h);
  for(let j=0;j<=w+2;j+=2){
   const u=(j-t*h*(.03+i*i*.018))/h+i*17;
   const a=h*(.691+i*.077+.064*sin(6*u)+.026*sin(15*u)+.016*cos(39*u)+.006*sin(130*u)+.003*sin(487*u));
   c.lineTo(j,a);
   if(i>1)c.lineTo(j,a-h*.002*i*(1+sin(j*19)));
  }
  c.lineTo(w,h);c.fillStyle=['#d39173','#ad7370','#77586a','#43405a','#25293f'][i];c.fill();
 }
}
// Each flight feather is drawn from its own shaft, with curved bars and vanes.
function plume(x,y,tx,ty,w,tone,barred){
 const d=Math.hypot(tx-x,ty-y);
 c.save();c.translate(x,y);c.rotate(Math.atan2(ty-y,tx-x));c.scale(d/100,w/10);
 const shape=fill('M0 0 Q25 -10 70 -8 L68 -6 L72 -8 Q93 -7 100 0 Q96 7 79 8 L75 6 L76 8 Q37 11 0 0',
 gradient(0,-9,0,10,tone,ink,tone),'#211f2b99',.55);
 c.clip(shape);
 if(barred)for(let i=31;i<97;i+=15)
  line('M'+i+' -10 q10 11 0 20','#e3c49e66',6);
 for(let i=40;i<100;i+=4)line('M'+i+' -10 l-9 10 10 10','#ffdfac2a',.48);
 line('M0 1 Q48 -2 99 0','#ffd99f85',.47);
 line('M72 -8 Q94 -7 100 0 L97 5','#ffdc9dac',1.7);
 c.restore();
}
function wing(phase,k,far){
 c.save();c.translate(-61,-14);
 const lift=.47+k*.81*sin(phase),tip=.44+k*1.03*sin(phase-.73);
 if(far){c.scale(-.63,.84);c.translate(14,0)}
 const elbow=[69, -76*lift],wrist=[-24,-152*lift];
 const joint=(a,b,t)=>a+(b-a)*t;
 const color=far?'#62545a':'#826e66';
 for(let i=0;i<11;i++){
  const t=i/10;
  plume(wrist[0]+t*55,wrist[1]+t*34*lift,
   -33+202*t+47*k*cos(phase)*(.3+t),wrist[1]-tip*(161-137*t*t)-26*sin(t*PI),19-3*t,color,true);
 }
 for(let i=0;i<13;i++){
  const t=i/12;
  plume(3+60*t,joint(wrist[1],elbow[1],t),160+39*sin(t*PI)-55*t,
   joint(wrist[1]-tip*42,12,t),22,color,true);
 }
 fill(`M-21 10 Q46 25 119 -7 L110 ${elbow[1]} L39 ${wrist[1]} Q-63 ${wrist[1]-10} -37 ${elbow[1]}Z`,gradient(0,0,0,wrist[1],ink,'#705e5a'));
 for(let row=0;row<3;row++)for(let j=0;j<16;j++){
  const t=j/15,u=(1-row*.27),y=wrist[1]*(1-t);
  plume(-29+14*t,y*.82,(-28+151*sin(t*2.1)+29*t)*u,y-(1-t)*tip*57*u+15*t,17-row*2,['#968274','#766768','#544954'][row],row===0);
 }
 line(`M-21 10 Q-39 ${elbow[1]} -41 ${wrist[1]*.79} Q-44 ${wrist[1]} -23 ${wrist[1]}`,'#ffe4ae',2);
 c.restore();
}
function bunny(phase){
 c.save();c.translate(5,86);c.rotate(.07*sin(phase-.9)+.08);
 const fur=gradient(-10,-2,8,75,'#5d4140','#ad7047','#d79f68','#ffebc5');
 fill('M-50 41 Q-70 76 -60 93 Q-50 99 -50 88 L-51 76 L-29 45 M22 38 Q0 73 33 91 L58 107 Q72 110 63 99 L40 75 L56 36','#765048');
 fill('M-68 18 Q-49 -13 -31 -8 Q-49 -28 -61 -26 Q-73 -24 -68 18','#8f5947');
 fill('M-68 18 Q-45 -19 -6 -15 Q-18 2 -61 26','#cb8b58',ink);
 fill('M-62 14 Q-40 -12 -12 -13 Q-27 -2 -62 14','#7d4940');
 fill('M-21 -14 L-6 -15 L-16 -7',ink);
 dot(64,22,14,ivory);
 const body=fill('M-96 39 Q-88 24 -74 15 Q-64 9 -46 15 Q-35 8 -25 4 Q4 -8 31 0 C74 2 79 48 45 60 L51 74 L81 94 Q88 106 74 103 L35 87 Q26 83 15 60 Q-8 64 -34 51 L-40 77 L-27 97 Q-26 105 -37 102 L-53 82 L-55 48 L-74 49 Q-95 52 -96 39',fur,'#573f39',1.3);
 c.save();c.clip(body);
 fill('M-100 38 Q-72 50 -55 36 L-28 51 Q7 68 12 49 Q18 69 47 84 L88 94 L87 110 H-100',ivory);
 for(let i=0;i<1600;i++){
  const x=sin(i*51.2)*87,y=35+41*cos(i*6.76);
  line(`M${x} ${y} l${2+2*sin(x)} ${1+2*cos(y*.1)}`,i%3?'#49252636':'#ffefc054',.83);
 }
 c.restore();
 dot(-70,29,5.6,'#e9b276');dot(-70,29,4.6,ink);dot(-72,27,1.4,'white');dot(-95,39,2.6,ink);
 for(let j=-2;j<=2;j++)line(`M-86 42 q-9 ${j} -22 ${j*3}`,'#583a33bb',.62);
 c.restore();
}
function goshawk(t,miss){
 const p=t*12.1+.85,k=.06+.94*(1/(1+Math.exp(8*(t-1.4))));
 c.translate(0,6*k*cos(p));
 wing(p+.1,k,true);
 c.save();c.translate(62,4);c.rotate(.04*sin(p-.8));
 for(let i=-5;i<=5;i++)plume(0,i*2,207-i*i*.96,4*i-6,19,'#907563',true);
 c.restore();
 if(!miss){
  line('M32 32 L25 81 Q34 81 40 91','#9d562e',7);
  bunny(p);
  line('M25 81 Q35 78 41 91','#d89846',5);
  fill('M38 90 Q45 94 42 100 Q49 95 43 89Z',ink);
 }
 const body=fill('M-160 -21 Q-152 -61 -94 -43 L-19 -52 Q43 -51 130 4 Q86 7 56 24 L15 57 Q1 74 -18 50 Q-102 42 -126 11 L-160 3Z',
 gradient(0,-48,0,64,ink,'#775f56','#fff0cf','#dfb58e'),ink,1.4);
 c.save();c.clip(body);
 for(let j=0;j<21;j++){
  c.save();c.translate(-135+j*12,-12+j*1.12);c.rotate(-.36);
  for(let i=0;i<6;i++)line(`M0 ${i*13} q8 4 15 -2`,'#4e3834b8',3.3);
  c.restore();
 }
 c.restore();
 if(!miss){
  line('M0 55 L-7 81 Q-13 80 -23 89 M-8 81 Q2 78 9 89 M-6 81 Q14 72 21 83','#86482b',10);
  line('M0 55 L-7 81 Q-13 80 -23 89 M-8 81 Q2 78 9 89 M-6 81 Q14 72 21 83',honey,7);
  for(const [x,y] of [[-23,89],[9,89],[21,83]])fill(`M${x-4} ${y} q7 3 5 12 q5 -5 2 -13Z`,ink);
  for(let i=0;i<5;i++)line(`M${-5-i} ${61+i*4} l7 2`,'#925538',1.2);
 }else line('M0 52 q14 6 34 -7',honey,5);
 fill('M-166 -17 C-160 -67 -107 -60 -68 -35 L-36 -4 L-99 1 L-128 16 L-155 5Z',gradient(0,-59,0,12,'#55505a','#212434','#a89985'));
 fill('M-154 -2 Q-131 8 -88 -2 Q-121 22 -139 13Z',ivory);
 for(let j=0;j<26;j++)line(`M${-130+j*2} ${-46+j*.5} l${12+j*.3} ${j*.25}`,'#c6a77d5c',1.1);
 fill('M-156 -25 Q-191 -27 -185 6 Q-178 -8 -159 -5 L-145 -17Z',ink);
 fill('M-165 -25 Q-187 -24 -185 -8 Q-178 -18 -167 -17Z','#bbaba0');
 fill('M-167 -23 L-151 -24 L-158 -7 L-169 -8 Q-162 -15 -167 -23',honey);
 dot(-160,-17,2.5,ink);dot(-135,-23,11,ink);dot(-135,-23,8.2,'#f18b27');dot(-136,-23,5.3,'#130f19');dot(-138,-26,1.9,'#fff');
 fill('M-159 -31 Q-123 -39 -80 -27 L-107 -26 L-94 -21 Q-130 -30 -159 -27',ivory);
 line('M-182 -16 Q-171 -26 -160 -25 Q-144 -66 -83 -41','#ffdc99',1.8);
 wing(p,k,false);
}
export function flight(t,miss){
 layer.hidden=t<0;
 if(layer.hidden)return;
 const w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio,2);
 if(layer.width!==Math.round(w*d)||layer.height!==Math.round(h*d)){
  layer.width=Math.round(w*d);layer.height=Math.round(h*d);
  layer.style.width=w+'px';layer.style.height=h+'px';
 }
 c.setTransform(d,0,0,d,0,0);cloudscape(t,w,h);
 c.save();c.translate(w*(.59-.078*t),h*(.635-.064*t));
 const scale=Math.min(w/691,h/840)*(1.13-.125*t);
 c.scale(scale,scale);c.rotate(.045+.045*t);c.translate(-30,0);
 goshawk(t,miss);c.restore();
 layer.style.opacity=Math.min(1,(3-t)*4);
}
