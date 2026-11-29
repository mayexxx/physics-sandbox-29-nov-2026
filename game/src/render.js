import {W,H,COLORS,SCENES} from './config.js';
import {tools,actions} from './input.js';

function box(c,x,y,w,h,color,r=8){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function text(c,s,x,y,size,color='#fff',align='left',weight='700'){c.fillStyle=color;c.font=`${weight} ${size}px system-ui, sans-serif`;c.textAlign=align;c.fillText(s,x,y)}
function line(c,x,y,a,b,color,width){c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()}
function circle(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
export function render(c,state){const w=state.world;
 const sky=c.createLinearGradient(0,0,0,570);sky.addColorStop(0,'#83c9d0');sky.addColorStop(1,'#d7e6c4');c.fillStyle=sky;c.fillRect(0,0,W,H);
 circle(c,1080,115,53,'#ffe4a1');circle(c,1080,115,40,'#fff0be');
 for(let i=0;i<5;i++){let x=(i*300+40+w.time*3)%1500-100,y=115+(i%2)*44;c.globalAlpha=.5;box(c,x,y,125,17,'#f5f5d9',12);circle(c,x+36,y,22,'#f5f5d9');circle(c,x+78,y-7,27,'#f5f5d9');c.globalAlpha=1;}
 c.fillStyle='#a7c6b4';c.beginPath();c.moveTo(0,450);for(let x=0;x<=1280;x+=80)c.lineTo(x,405+Math.sin(x*.006)*35+Math.cos(x*.013)*15);c.lineTo(1280,560);c.lineTo(0,560);c.fill();
 c.fillStyle='#7fa89a';c.beginPath();c.moveTo(0,490);for(let x=0;x<=1280;x+=80)c.lineTo(x,461+Math.sin(x*.008+2)*28);c.lineTo(1280,560);c.lineTo(0,560);c.fill();
 // Foundry silhouettes in the distance.
 c.globalAlpha=.28;for(let x=170;x<1250;x+=310){line(c,x,470,x,300,'#487b78',5);line(c,x-45,310,x+75,310,'#487b78',5);line(c,x-35,310,x+60,410,'#487b78',3);line(c,x+60,310,x-35,410,'#487b78',3);}c.globalAlpha=1;
 for(const p of w.platforms){c.fillStyle='#745b47';c.fillRect(p.x,p.y,p.w,p.h);c.fillStyle='#b78b60';c.fillRect(p.x,p.y,p.w,13);c.fillStyle='#ddbd83';c.fillRect(p.x,p.y,p.w,4);for(let x=p.x+14;x<p.x+p.w;x+=46){c.fillStyle='#8c6c50';c.fillRect(x,p.y+35+(x%3)*8,18,3)}}
 if(w.scene===0){for(const x of [370,890]){c.save();c.beginPath();c.rect(x,505,20,15);c.clip();c.fillStyle='#f6c45b';c.fillRect(x,505,20,15);for(let d=-20;d<40;d+=12)line(c,x+d,520,x+d+12,505,'#38454a',5);c.restore()}}
 // Crane and cannon are part of the yard.
 line(c,75,520,75,150,'#52686a',13);line(c,75,150,180,150,'#52686a',13);line(c,75,230,150,150,'#52686a',7);box(c,49,510,54,12,'#394d50',3);
 if(w.scene===2||state.tool==='Cannon'){circle(c,105,496,22,'#394b4d');line(c,105,485,132,468,'#394b4d',20);circle(c,105,500,10,'#e6b759');}
 if(state.tool==='Cannon'){let dx=state.mx-105,dy=state.my-480,d=Math.hypot(dx,dy)||1;for(let i=1;i<14;i++){let t=i*3;circle(c,105+dx/d*15*t,480+dy/d*15*t+950/3600*t*t/2,3,'#fff5c9')}}
 for(const s of w.sticks){if(s.broken)continue;let width=s.type==='Plank'?13:s.type==='Rope'?4:s.type==='Cart'?7:9,color=COLORS[s.type]||'#577a7a';if(w.selected?.sticks.includes(s))line(c,s.a.x,s.a.y,s.b.x,s.b.y,'#fff8c0',width+12);if(s.stress>.08){color=s.stress>.25?'#fa5d45':'#ffcf50';c.shadowColor=color;c.shadowBlur=14}line(c,s.a.x,s.a.y,s.b.x,s.b.y,'#394b4a',width+4);line(c,s.a.x,s.a.y,s.b.x,s.b.y,color,width);c.shadowBlur=0;}
 for(const p of w.points){if(p.kind){if(w.selected?.points.includes(p))circle(c,p.x,p.y,p.r+7,'#fff8c0');circle(c,p.x,p.y,p.r+2,'#374a4c');circle(c,p.x,p.y,p.r-1,p.kind==='Wheel'?'#536d70':p.kind==='Wreck'?'#53606a':p.kind==='Target'?'#dc7952':'#a7bbc0');circle(c,p.x-p.r*.25,p.y-p.r*.3,p.r*.22,'#d5e3da');if(p.kind==='Wheel'){circle(c,p.x,p.y,p.r*.48,'#eabf70');line(c,p.x-p.r*.7,p.y,p.x+p.r*.7,p.y,'#34494b',3);line(c,p.x,p.y-p.r*.7,p.x,p.y+p.r*.7,'#34494b',3)}}else if(p.anchor||p.pin){circle(c,p.x,p.y,8,'#354b4c');circle(c,p.x,p.y,4,'#ffe094')}else if(w.sticks.some(s=>!s.broken&&(s.a===p||s.b===p))){circle(c,p.x,p.y,4,'#f9dc99')}}
 for(const d of w.dust){c.globalAlpha=Math.max(0,Math.min(.8,d.life));circle(c,d.x,d.y,d.size,'#efd5a0')}c.globalAlpha=1;
 if(state.drag&&!state.drag.wreck)line(c,state.drag.x,state.drag.y,state.mx,state.my,'#fff0a8',4);
 // Persistent status and scene selector.
 box(c,14,12,385,81,'#263f43');text(c,'THE FOUNDRY / '+SCENES[w.scene].name,28,37,17,'#ffdb91');text(c,SCENES[w.scene].goal,28,61,13,'#e6eee1','left','500');text(c,`${'★'.repeat(w.stars)}${'☆'.repeat(3-w.stars)}  SCORE ${Math.floor(w.score)}  ${w.scene===2?'HITS '+w.toppled:'BREAKS '+w.collapses}  ${w.time.toFixed(1)}s`,28,81,12,'#a8c4bb');
 ['BRIDGE','TOWER','CATAPULT'].forEach((s,i)=>{box(c,420+i*120,12,112,35,i===w.scene?'#e7a952':'#36595a',5);text(c,s,476+i*120,35,12,i===w.scene?'#243e40':'#e4eee5','center')});
 box(c,1015,12,245,54,'#263f43');text(c,`WIND ${['CALM','BREEZE','GALE'][w.wind]} ${w.wind? w.windDir>0?'→':'←':''}`,1028,33,12,'#d6e6d6');text(c,`GRAVITY ${['NORMAL','LOW','ZERO-G','FLIPPED'][w.gravity]}`,1028,52,12,'#d6e6d6');text(c,w.sound?'♫ ON':'♫ OFF',1245,35,12,'#ffda8e','right');
 box(c,12,568,1256,58,'#203c40',10);actions.forEach((a,i)=>{let x=20+i*112;box(c,x,577,106,40,a==='FIRE'&&state.tool==='Cannon'?'#d47a4c':'#426362',5);let label=a==='RUN'?(w.paused?'▶ RUN':'Ⅱ PAUSE'):a==='MAG'?`MAG ${w.magnitude}`:a==='MOTOR'?`MOTOR ${w.motor===0?'OFF':w.motor>0?'→':'←'}`:a;text(c,label,x+53,602,11,'#f5eed7','center')});
 box(c,12,630,1256,80,'#1d3439',10);tools.forEach((t,i)=>{let x=20+i*88;box(c,x,639,82,59,state.tool===t?'#f4c16c':'#385459',6);text(c,t.toUpperCase(),x+41,676,11,state.tool===t?'#253b3c':'#e1ece2','center');circle(c,x+41,651,4,COLORS[t]||'#edc47e')});
 box(c,725,639,100,59,'#385459',6);text(c,'UNDO',775,674,12,'#e1ece2','center');box(c,835,639,100,59,'#385459',6);text(c,'CLEAR',885,674,12,'#e1ece2','center');text(c,'PARTS',981,661,11,'#a6c1b5');text(c,String(w.parts.length).padStart(2,'0'),981,687,25,'#ffdb91');text(c,'DRAG TO BUILD',1110,665,12,'#e1ece2');text(c,'RIGHT CLICK TO ERASE',1110,684,10,'#9ebcb2');
 if(state.screen==='title'){box(c,236,174,808,250,'rgba(29,55,57,.92)',18);text(c,'A LITTLE YARD FOR BIG IDEAS',640,218,13,'#a5c7bb','center');text(c,'CRUMBLEWORKS',640,281,59,'#ffe2a0','center','900');text(c,'G R A V I T Y   F O U N D R Y',640,317,20,'#f3b668','center');line(c,460,339,820,339,'#759b90',2);text(c,'CLICK TO BUILD',640,383,18,'#f8f3d8','center');}
 if(state.screen==='help'){box(c,230,115,820,390,'rgba(29,55,57,.97)',15);text(c,'WELCOME TO THE FOUNDRY',640,157,25,'#ffdc92','center');['Drag beams, planks and ropes. Click to place balls and wheels.','Bolt pins a joint. Select highlights a piece; right click erases.','For a launcher: bolt one end of a plank and place a ball at the other.','Select the plank, then press LAUNCH to release its spring.','MOTOR cycles forward / reverse / off. MAG sets quake strength.','Space: run   Q: quake   [ : magnitude   D: motor   L: launch','V: select   W: wind   G: gravity   1–3: yard   H: help'].forEach((s,i)=>text(c,s,640,200+i*37,15,'#e6eee1','center','500'));text(c,'CLICK OR PRESS H TO CLOSE',640,477,12,'#f3be71','center');}
}
