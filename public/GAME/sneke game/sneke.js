(() => {
  const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
  const $=id=>document.getElementById(id);
  const scoreEl=$('score'),bestEl=$('highscore'),levelEl=$('level'),overlay=$('gameOverlay'),overlayTitle=$('overlayTitle'),overlayText=$('overlayText');
  const playBtn=$('playButton'),pauseBtn=$('pauseResumeButton'),restartBtn=$('resetButton'),overlayPlay=$('overlayPlay');
  const CELL=24; let cols=0,rows=0,snake=[],dir={x:1,y:0},nextDir={x:1,y:0},apple=null,bomb=null,danger=null;
  let score=0,best=Number(localStorage.getItem('snakeBest')||0),level=1,eaten=0,running=false,paused=false,over=false,last=0,acc=0,step=125,raf=0;

  let particles=[],visualTime=0;

  // Lightweight synthesized arcade audio; no external audio files or network needed.
  const soundBtn=$('soundToggle');
  let audioCtx=null, musicTimer=null, musicStep=0, soundEnabled=true;
  const melody=[523.25,659.25,783.99,659.25,587.33,698.46,880,698.46,
                523.25,659.25,783.99,1046.5,880,783.99,659.25,587.33];
  function getAudio(){
    if(!soundEnabled)return null;
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return null;
    if(!audioCtx)audioCtx=new AC();
    if(audioCtx.state==='suspended')audioCtx.resume();
    return audioCtx;
  }
  function tone(freq,duration,wave='sine',volume=.07,slideTo=null){
    const a=getAudio();if(!a)return;
    const osc=a.createOscillator(),gain=a.createGain(),now=a.currentTime;
    osc.type=wave;osc.frequency.setValueAtTime(freq,now);
    if(slideTo)osc.frequency.exponentialRampToValueAtTime(Math.max(1,slideTo),now+duration);
    gain.gain.setValueAtTime(.0001,now);
    gain.gain.exponentialRampToValueAtTime(volume,now+.012);
    gain.gain.exponentialRampToValueAtTime(.0001,now+duration);
    osc.connect(gain);gain.connect(a.destination);osc.start(now);osc.stop(now+duration+.03);
  }
  function playAppleSound(){try{tone(740,.09,'square',.045);setTimeout(()=>{try{tone(990,.13,'triangle',.05);}catch(error){console.warn('Snake audio:',error);}},65);}catch(error){console.warn('Snake audio:',error);}}
  function playBombSound(){
    tone(150,.42,'sawtooth',.13,38);
    const a=getAudio();if(!a)return;
    const length=Math.floor(a.sampleRate*.22),buffer=a.createBuffer(1,length,a.sampleRate),data=buffer.getChannelData(0);
    for(let i=0;i<length;i++)data[i]=(Math.random()*2-1)*(1-i/length);
    const noise=a.createBufferSource(),gain=a.createGain(),now=a.currentTime;
    noise.buffer=buffer;gain.gain.setValueAtTime(.18,now);gain.gain.exponentialRampToValueAtTime(.001,now+.22);
    noise.connect(gain);gain.connect(a.destination);noise.start();
  }
  function playGameOverSound(){[392,330,261.63,196].forEach((f,i)=>setTimeout(()=>tone(f,.25,'triangle',.075,f*.72),i*145));}
  function startMusic(){
    if(!soundEnabled||musicTimer)return;
    const a=getAudio();if(!a)return;
    musicStep=0;
    const playNote=()=>{if(!soundEnabled||!running||paused){stopMusic();return;}
      const f=melody[musicStep%melody.length];tone(f,.19,'triangle',.018);
      if(musicStep%4===0)tone(f/2,.24,'sine',.012);
      musicStep++;
    };
    playNote();musicTimer=setInterval(playNote,230);
  }
  function stopMusic(){if(musicTimer){clearInterval(musicTimer);musicTimer=null;}}
  function syncSoundButton(){
    if(!soundBtn)return;
    soundBtn.textContent=soundEnabled?'♫ Sound: On':'♫ Sound: Off';
    soundBtn.setAttribute('aria-pressed',String(soundEnabled));
  }
  if(soundBtn)soundBtn.addEventListener('click',()=>{
    soundEnabled=!soundEnabled;
    if(soundEnabled){getAudio();if(running&&!paused)startMusic();}
    else stopMusic();
    syncSoundButton();
  });
  syncSoundButton();

  bestEl.textContent=best;
  function resize(){const r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.floor(r.width*dpr);canvas.height=Math.floor(r.height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);cols=Math.max(8,Math.floor(r.width/CELL));rows=Math.max(8,Math.floor(r.height/CELL));if(!running)draw();}
  function freeCell(){let p,tries=0;do{p={x:Math.floor(Math.random()*cols),y:Math.floor(Math.random()*rows)};tries++;}while(tries<1000&&(snake.some(s=>s.x===p.x&&s.y===p.y)||(apple&&apple.x===p.x&&apple.y===p.y)||(bomb&&bomb.x===p.x&&bomb.y===p.y)||(danger&&danger.x===p.x&&danger.y===p.y)));return p;}
  function reset(){stopMusic();cancelAnimationFrame(raf);particles=[];score=0;level=1;eaten=0;step=125;snake=[{x:Math.floor(cols/2),y:Math.floor(rows/2)},{x:Math.floor(cols/2)-1,y:Math.floor(rows/2)},{x:Math.floor(cols/2)-2,y:Math.floor(rows/2)}];dir={x:1,y:0};nextDir={x:1,y:0};apple=null;bomb=null;danger=null;over=false;paused=false;running=false;updateStats();apple=freeCell();hideOverlay();pauseBtn.textContent='Ⅱ Pause';pauseBtn.disabled=false;draw();}
  function updateStats(){scoreEl.textContent=score;levelEl.textContent=level;if(score>best){best=score;try{localStorage.setItem('snakeBest',String(best));}catch(error){console.warn('Snake high score could not be saved:',error);}}bestEl.textContent=best;}
  function showOverlay(title,msg,button='▶ Play'){overlayTitle.textContent=title;overlayText.textContent=msg;overlayPlay.textContent=button;overlay.classList.remove('hidden');}
  function hideOverlay(){overlay.classList.add('hidden');}
  function start(){if(over||!snake.length)reset();running=true;paused=false;hideOverlay();pauseBtn.disabled=false;pauseBtn.textContent='Ⅱ Pause';last=0;acc=0;cancelAnimationFrame(raf);startMusic();raf=requestAnimationFrame(loop);}
  function end(reason){over=true;running=false;paused=false;stopMusic();playGameOverSound();cancelAnimationFrame(raf);pauseBtn.disabled=true;pauseBtn.textContent='Ⅱ Pause';updateStats();showOverlay('GAME OVER',reason+' · Score '+score,'↻ Play Again');}
  function togglePause(){if(over||!running)return;if(paused){paused=false;pauseBtn.textContent='Ⅱ Pause';last=0;startMusic();raf=requestAnimationFrame(loop);}else{paused=true;stopMusic();cancelAnimationFrame(raf);pauseBtn.textContent='▶ Resume';showOverlay('PAUSED','Take a breath. Your snake is waiting.','▶ Resume');}}
  function tick(){dir=nextDir;const head={x:(snake[0].x+dir.x+cols)%cols,y:(snake[0].y+dir.y+rows)%rows};if(snake.some((s,i)=>i>0&&s.x===head.x&&s.y===head.y)){end('Self collision');return;}snake.unshift(head);if(bomb&&head.x===bomb.x&&head.y===bomb.y){playBombSound();burst(head.x,head.y,'#ff9b35',34);end('Bomb hit');return;}if(danger&&head.x===danger.x&&head.y===danger.y){end('Danger circle hit');return;}if(head.x===apple.x&&head.y===apple.y){playAppleSound();burst(head.x,head.y,'#ff6b78',22);score++;eaten++;if(score>=level*5){level++;step=Math.max(62,step-9);}apple=null;apple=freeCell();if(eaten%4===0){bomb=freeCell();}else if(bomb){bomb=null;}if(eaten%8===0){danger=freeCell();}updateStats();}else snake.pop();}
  function burst(gx,gy,color,count){const cx=gx*CELL+CELL/2,cy=gy*CELL+CELL/2;for(let i=0;i<count;i++){const a=Math.random()*Math.PI*2,s=1+Math.random()*3;particles.push({x:cx,y:cy,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:24+Math.random()*18,max:42,size:2+Math.random()*3,color});}}
  function updateParticles(){particles=particles.filter(p=>p.life>1);particles.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vx*=.97;p.vy=p.vy*.97+.025;p.life=Math.max(0,p.life-1);});}
  function rounded(x,y,w,h,r,fill){ctx.fillStyle=fill;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
  function drawApple(p){const x=p.x*CELL+CELL/2,y=p.y*CELL+CELL/2;ctx.save();ctx.shadowColor='#ff263b';ctx.shadowBlur=12;const g=ctx.createRadialGradient(x-4,y-5,1,x,y,11);g.addColorStop(0,'#ffb0a0');g.addColorStop(.4,'#ff3348');g.addColorStop(1,'#a8001e');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y+1,9,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='#6a421f';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y-7);ctx.lineTo(x+3,y-12);ctx.stroke();ctx.fillStyle='#45d45b';ctx.beginPath();ctx.ellipse(x+5,y-10,5,2.5,-.5,0,Math.PI*2);ctx.fill();ctx.restore();}
  function drawBomb(p){const x=p.x*CELL+12,y=p.y*CELL+12;ctx.save();ctx.shadowColor='#ff8a00';ctx.shadowBlur=12;const g=ctx.createRadialGradient(x-4,y-5,1,x,y,11);g.addColorStop(0,'#777');g.addColorStop(1,'#080808');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,9,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='#e7b65c';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+4,y-7);ctx.lineTo(x+8,y-12);ctx.stroke();ctx.fillStyle='#ffbd24';ctx.beginPath();ctx.arc(x+9,y-13,2,0,Math.PI*2);ctx.fill();ctx.restore();}
  function draw(){const w=canvas.clientWidth,h=canvas.clientHeight;ctx.clearRect(0,0,w,h);const bg=ctx.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#07351e');bg.addColorStop(.55,'#042714');bg.addColorStop(1,'#031d12');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);ctx.save();ctx.globalAlpha=.12;const glow=ctx.createRadialGradient(w*.5,h*.45,10,w*.5,h*.45,Math.max(w,h)*.7);glow.addColorStop(0,'#37d96c');glow.addColorStop(1,'transparent');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);ctx.restore();for(let x=0;x<cols;x++)for(let y=0;y<rows;y++){rounded(x*CELL+1,y*CELL+1,CELL-3,CELL-3,5,'#07331c');}if(apple)drawApple(apple);if(bomb)drawBomb(bomb);if(danger){const x=danger.x*CELL+12,y=danger.y*CELL+12,r=8+Math.sin(visualTime/140)*2;ctx.save();ctx.strokeStyle='#ff5774';ctx.globalAlpha=.65;ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,r+5,0,Math.PI*2);ctx.stroke();ctx.shadowColor='#ff294c';ctx.shadowBlur=18;ctx.fillStyle='#ed3152';ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.restore();}snake.forEach((s,i)=>{const inset=i===0?1:3,x=s.x*CELL+inset,y=s.y*CELL+inset,size=CELL-inset*2-2;const g=ctx.createLinearGradient(x,y,x+size,y+size);g.addColorStop(0,i===0?'#d8ff9c':'#a9ff75');g.addColorStop(.5,i===0?'#65ee82':'#55d878');g.addColorStop(1,i===0?'#15965b':'#167a49');ctx.save();ctx.shadowColor='#4bff75';ctx.shadowBlur=i===0?12:4;rounded(x,y,size,size,7,g);ctx.restore();if(i===0){ctx.fillStyle='#f3fff0';ctx.beginPath();ctx.arc(x+size*.68,y+size*.32,3,0,Math.PI*2);ctx.arc(x+size*.68,y+size*.68,3,0,Math.PI*2);ctx.fill();ctx.fillStyle='#123b22';ctx.beginPath();ctx.arc(x+size*.72,y+size*.32,1.4,0,Math.PI*2);ctx.arc(x+size*.72,y+size*.68,1.4,0,Math.PI*2);ctx.fill();}});particles.forEach(p=>{ctx.save();ctx.globalAlpha=Math.max(0,p.life/p.max);ctx.fillStyle=p.color;ctx.shadowColor=p.color;ctx.shadowBlur=10;ctx.beginPath();ctx.arc(p.x,p.y,Math.max(0,p.size*(p.life/p.max)),0,Math.PI*2);ctx.fill();ctx.restore();});}
  function loop(t){if(!running||paused||over)return;visualTime=t;updateParticles();if(!last)last=t;acc+=Math.min(50,t-last);last=t;try{while(acc>=step){tick();acc-=step;if(over)break;}draw();}catch(error){console.error('Snake game frame error:',error);}if(running&&!paused&&!over)raf=requestAnimationFrame(loop);}
  function setDirection(x,y){if(x===-dir.x&&y===-dir.y)return;nextDir={x,y};}
  document.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();if(k===' '){togglePause();return;}if(k==='arrowup'||k==='w')setDirection(0,-1);else if(k==='arrowdown'||k==='s')setDirection(0,1);else if(k==='arrowleft'||k==='a')setDirection(-1,0);else if(k==='arrowright'||k==='d')setDirection(1,0);});
  // Touch-friendly direction pad and swipe controls; original game rules remain intact.
  const arrows={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
  document.querySelectorAll('[data-dir]').forEach(button=>button.addEventListener('pointerdown',e=>{
    e.preventDefault();const [x,y]=arrows[button.dataset.dir];setDirection(x,y);
  }));
  let swipeStart=null;
  canvas.addEventListener('touchstart',e=>{
    if(e.touches.length===1)swipeStart={x:e.touches[0].clientX,y:e.touches[0].clientY};
  },{passive:true});
  canvas.addEventListener('touchend',e=>{
    if(!swipeStart||!e.changedTouches.length)return;
    const dx=e.changedTouches[0].clientX-swipeStart.x,dy=e.changedTouches[0].clientY-swipeStart.y;
    swipeStart=null;if(Math.max(Math.abs(dx),Math.abs(dy))<22)return;
    if(Math.abs(dx)>Math.abs(dy))setDirection(Math.sign(dx),0);
    else setDirection(0,Math.sign(dy));
  },{passive:true});
  playBtn.addEventListener('click',start);overlayPlay.addEventListener('click',()=>{if(paused){paused=false;hideOverlay();pauseBtn.textContent='Ⅱ Pause';last=0;startMusic();raf=requestAnimationFrame(loop);}else start();});pauseBtn.addEventListener('click',togglePause);restartBtn.addEventListener('click',()=>{reset();start();});window.addEventListener('resize',()=>{resize();reset();});
  resize();reset();
})();