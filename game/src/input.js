import {W,H,GRID} from './config.js';
import {World} from './world.js';

export const tools=['Beam','Plank','Ball','Wheel','Rope','Bolt','Eraser','Select'];
export const actions=['RUN','STEP','QUAKE','MAG','WIND','GRAVITY','FIRE','MOTOR','LAUNCH','RESET','HELP'];
const snap=n=>Math.round(n/GRID)*GRID;
export function installInput(canvas,state){
 const pos=e=>{const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}};
 function reset(scene=state.world.scene){state.world=new World(scene,state.seed);state.drag=null;}
 function action(name){const w=state.world;
  if(name==='RUN')w.paused=!w.paused;
  if(name==='STEP'){w.paused=true;w.tick();}
  if(name==='QUAKE')w.startQuake();
  if(name==='MAG')w.magnitude=w.magnitude%3+1;
  if(name==='WIND'){if(w.wind===0){w.wind=1;w.windDir=1}else if(w.wind===1){w.wind=2}else if(w.windDir===1){w.wind=1;w.windDir=-1}else{w.wind=0;w.windDir=1}}
  if(name==='GRAVITY')w.gravity=(w.gravity+1)%4;
  if(name==='FIRE')state.tool='Cannon';
  if(name==='MOTOR')w.drive();
  if(name==='LAUNCH')w.launch();
  if(name==='RESET')reset();
  if(name==='HELP')state.screen=state.screen==='help'?'play':'help';
 }
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 canvas.addEventListener('pointerdown',e=>{const p=pos(e);state.mx=p.x;state.my=p.y;
  if(state.screen==='title'){state.screen='play';return}
  if(state.screen==='help'){state.screen='play';return}
  const w=state.world;
  if(p.y<48&&p.x>=420&&p.x<780){reset(Math.floor((p.x-420)/120));return}
  if(p.y<48&&p.x>1160){w.sound=!w.sound;return}
  if(p.y>=576&&p.y<622){const i=Math.floor((p.x-20)/112);if(i>=0&&i<actions.length)action(actions[i]);return}
  if(p.y>=635){if(p.x>=20&&p.x<724){state.tool=tools[Math.floor((p.x-20)/88)];return}if(p.x<830){w.undo();return}if(p.x<940){reset();return}return}
  if(e.button===2||state.tool==='Eraser'){w.remove(p.x,p.y);return}
  if(state.tool==='Select'){w.select(p.x,p.y);return}
  if(w.wreck&&Math.hypot(p.x-w.wreck.x,p.y-w.wreck.y)<35){state.drag={wreck:w.wreck};canvas.setPointerCapture(e.pointerId);return}
  if(state.tool==='Cannon'){w.fire(p.x,p.y);return}
  if(state.tool==='Ball'||state.tool==='Wheel'||state.tool==='Bolt'){w.add(state.tool,snap(p.x),snap(p.y));return}
  state.drag={x:snap(p.x),y:snap(p.y)};canvas.setPointerCapture(e.pointerId);
 });
 canvas.addEventListener('pointermove',e=>{const p=pos(e);state.mx=p.x;state.my=p.y;if(state.drag?.wreck){const q=state.drag.wreck;q.x=q.px=p.x;q.y=q.py=p.y;}});
 canvas.addEventListener('pointerup',e=>{if(!state.drag)return;const p=pos(e),w=state.world;if(state.drag.wreck){w.paused=false}else if(Math.hypot(p.x-state.drag.x,p.y-state.drag.y)>10){w.add(state.tool,state.drag.x,state.drag.y,snap(p.x),snap(p.y))}state.drag=null;});
 window.addEventListener('keydown',e=>{if(state.screen==='title'){state.screen='play';return}const k=e.key.toLowerCase();if(k===' ') {e.preventDefault();action('RUN')}else if(k==='h')action('HELP');else if(k==='q')action('QUAKE');else if(k==='[')action('MAG');else if(k==='g')action('GRAVITY');else if(k==='w')action('WIND');else if(k==='f')action('FIRE');else if(k==='d')action('MOTOR');else if(k==='l')action('LAUNCH');else if(k==='v')state.tool='Select';else if(k==='e')state.world.explode(state.mx,state.my);else if(k==='u')state.world.undo();else if(k==='m')state.world.sound=!state.world.sound;else if('123'.includes(k)&&k.length===1)reset(Number(k)-1);});
}
