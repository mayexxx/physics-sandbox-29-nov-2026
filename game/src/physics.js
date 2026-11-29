import {DT} from './config.js';
export function point(x,y,r=5,m=1,pin=false){return {x,y,px:x,py:y,r,m,pin}}
export function stick(a,b,type='Beam',length=Math.hypot(b.x-a.x,b.y-a.y)){return {a,b,type,length,stress:0,broken:false}}
export function step(world){
 const gravity=[950,280,0,-700][world.gravity], wind=[0,90,300][world.wind]*world.windDir;
 for(const p of world.points){if(p.pin)continue;let vx=(p.x-p.px)*.997,vy=(p.y-p.py)*.997;p.px=p.x;p.py=p.y;p.x+=vx+(wind+(world.quake>0?(world.rng()-.5)*900*world.magnitude:0))*DT*DT;p.y+=vy+gravity*DT*DT;}
 for(let k=0;k<6;k++){
  for(const s of world.sticks){if(s.broken)continue;let dx=s.b.x-s.a.x,dy=s.b.y-s.a.y,d=Math.hypot(dx,dy)||1,err=(d-s.length)/d;s.stress=Math.max(s.stress*.97,Math.abs(d-s.length)/s.length);if(k===0&&s.type!=='Rope'&&s.stress>.48){s.broken=true;world.snap(s);continue}let wa=s.a.pin?0:1/s.a.m,wb=s.b.pin?0:1/s.b.m,sum=wa+wb;if(!sum)continue;let stiffness=s.type==='Rope'&&err<0?0:.85;let ox=dx*err*stiffness,oy=dy*err*stiffness;s.a.x+=ox*wa/sum;s.a.y+=oy*wa/sum;s.b.x-=ox*wb/sum;s.b.y-=oy*wb/sum;}
  for(const p of world.points){if(p.pin)continue;for(const platform of world.platforms){if(p.x+p.r>platform.x&&p.x-p.r<platform.x+platform.w&&p.y+p.r>platform.y&&p.py+p.r<=platform.y+18&&p.y<platform.y+platform.h){let vx=p.x-p.px,vy=p.y-p.py;p.y=platform.y-p.r;p.py=p.y+vy*.18;p.px=p.x-vx*.94;if(p.motor)p.px-=world.motor*.3;}}if(p.x<p.r)p.x=p.r;if(p.x>1280-p.r)p.x=1280-p.r;if(p.y>740){p.y=740;p.py=p.y}}
 }
 for(const p of world.points)if(!p.pin&&p.r>=10){
  for(const s of world.sticks){if(s.broken||s.type==='Rope'||s.a===p||s.b===p||(p.cartWheel&&s.type==='Cart'))continue;let dx=s.b.x-s.a.x,dy=s.b.y-s.a.y,len=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((p.x-s.a.x)*dx+(p.y-s.a.y)*dy)/len)),x=s.a.x+t*dx,y=s.a.y+t*dy,nx=p.x-x,ny=p.y-y,d=Math.hypot(nx,ny)||1,overlap=p.r+4-d;if(overlap>0){let push=overlap*.7;p.x+=nx/d*push;p.y+=ny/d*push;if(p.motor&&ny<0)p.px-=world.motor*.4;if(!s.a.pin){s.a.x-=nx/d*push*(1-t)*.3;s.a.y-=ny/d*push*(1-t)*.3}if(!s.b.pin){s.b.x-=nx/d*push*t*.3;s.b.y-=ny/d*push*t*.3}}}
  for(const q of world.points){if(q===p||q.r<10)continue;let dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy)||1,min=p.r+q.r;if(d<min){if(q.pin&&q.kind==='Target'&&p.kind==='Ball'&&Math.hypot(p.x-p.px,p.y-p.py)>1){q.pin=false;q.px=q.x-(p.x-p.px)*.7;q.py=q.y-(p.y-p.py)*.7}if(q.pin)continue;let n=(min-d)/d*.25;p.x-=dx*n;p.y-=dy*n;q.x+=dx*n;q.y+=dy*n}}
 }
 world.quake=Math.max(0,world.quake-DT);world.time+=DT;for(const d of world.dust){d.x+=d.vx;d.y+=d.vy;d.vy+=.08;d.life-=DT}world.dust=world.dust.filter(d=>d.life>0);
}
