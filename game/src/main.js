import {W,H,DT} from './config.js';
import {World} from './world.js';
import {stage} from './shots.js';
import {render} from './render.js';
import {installInput} from './input.js';

const canvas=document.querySelector('canvas');
canvas.width=W; canvas.height=H;
const ctx=canvas.getContext('2d');
const query=new URLSearchParams(location.search);
const shot=query.get('shot');
const seed=Number(query.get('seed'))||1;
const state={world:new World(shot==='play'?1:shot==='end'?2:0,seed),screen:shot==='start'?'title':shot?'play':'title',tool:'Beam',mx:640,my:300,drag:null,seed};
if(shot){
 stage(state.world,shot);
 render(ctx,state);
 window.__shotReady=true;
}else{
 installInput(canvas,state);
 let previous=performance.now(),accumulator=0;
 function frame(now){
  accumulator+=Math.min(.1,(now-previous)/1000); previous=now;
  while(accumulator>=DT){if(!state.world.paused)state.world.tick(); accumulator-=DT;}
  render(ctx,state); requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
}
