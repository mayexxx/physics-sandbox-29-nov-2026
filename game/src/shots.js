export function stage(w,shot){
 const beam=(x,y,a,b,t='Beam')=>w.add(t,x,y,a,b);
 if(shot==='start'||shot==='build'){for(let x=390;x<890;x+=100){beam(x,500,x+100,500,'Plank');beam(x,500,x+50,440);beam(x+50,440,x+100,500);if(x<790)beam(x+50,440,x+150,440)}if(shot==='build'){w.cartAt(620,460);w.drive();for(let i=0;i<8;i++)w.tick();w.paused=true}}
 if(shot==='play'){for(let y=520;y>=280;y-=60){beam(500,y,500,y-60);beam(660,y,660,y-60);beam(500,y,660,y,'Plank');beam(500,y,660,y-60);beam(660,y,500,y-60)}w.startQuake();for(let i=0;i<20;i++)w.tick();for(let i=0;i<4;i++)w.explode(590,340);for(let i=0;i<16;i++)w.tick();}
 if(shot==='end'){beam(380,520,480,300);beam(580,520,480,300);w.add('Bolt',380,520);w.add('Bolt',580,520);let arm=beam(480,300,480,520,'Plank');w.add('Bolt',480,300);w.add('Ball',480,495);w.selected=arm;if(!w.launch())throw new Error('Screenshot launcher could not release its loaded ball');for(let i=0;i<10;i++)w.tick();w.paused=true}
}
