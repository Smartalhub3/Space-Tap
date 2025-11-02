(() => {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  let W = canvas.width = 900;
  let H = canvas.height = 600;
  function fitCanvas(){
    const ratio = Math.min(window.innerWidth * 0.95 / W, window.innerHeight * 0.75 / H);
    canvas.style.width = Math.round(W * ratio) + 'px';
    canvas.style.height = Math.round(H * ratio) + 'px';
  }
  window.addEventListener('resize', fitCanvas);
  fitCanvas();
  const scoreEl = document.getElementById('score');
  const startBtn = document.getElementById('startBtn');
  const gameOverEl = document.getElementById('gameOver');
  const finalScore = document.getElementById('finalScore');
  const restartBtn = document.getElementById('restartBtn');
  document.getElementById('year').textContent = new Date().getFullYear();
  let running=false, score=0, ship, bullets=[], enemies=[], stars=[], lastSpawn=0, difficulty=1;
  function rand(min,max){return Math.random()*(max-min)+min}
  function createShip(){return {x:W/2,y:H-80,w:48,h:48,vy:0,fireCooldown:0}}
  function reset(){score=0; difficulty=1; ship=createShip(); bullets=[]; enemies=[]; stars=[]; lastSpawn=0; running=false; updateScore();}
  function updateScore(){scoreEl.textContent = Math.floor(score)}
  let pointer = {down:false,x:W/2,y:H-80};
  canvas.addEventListener('pointerdown', e=>{pointer.down=true; let r=canvas.getBoundingClientRect(); pointer.x = (e.clientX-r.left)*(W/r.width); pointer.y=(e.clientY-r.top)*(H/r.height);});
  canvas.addEventListener('pointermove', e=>{if(!pointer.down) return; let r=canvas.getBoundingClientRect(); pointer.x = (e.clientX-r.left)*(W/r.width); pointer.y=(e.clientY-r.top)*(H/r.height);});
  window.addEventListener('pointerup', ()=> pointer.down=false);
  function spawnEnemy(){const size = rand(28,72); enemies.push({x:rand(size,W-size),y:-size,w:size,h:size,vy:rand(1.2,3.2),hp:Math.ceil(size/20)});}
  function update(dt){
    for(let s of stars){ s.y += s.v * difficulty; if(s.y>H) {s.y= -2; s.x=rand(0,W);} }
    if(pointer.down){ship.x += (pointer.x - ship.x) * 0.18; ship.y += (pointer.y - ship.y) * 0.08; if(ship.fireCooldown<=0){ bullets.push({x:ship.x,y:ship.y-22,vy:-7}); ship.fireCooldown=12; }}
    ship.fireCooldown = Math.max(0, ship.fireCooldown-1);
    for(let i=bullets.length-1;i>=0;i--){ bullets[i].y += bullets[i].vy; if(bullets[i].y < -20) bullets.splice(i,1); }
    lastSpawn += dt; if(lastSpawn > Math.max(400 - difficulty*50,120)) { spawnEnemy(); lastSpawn=0; }
    for(let i=enemies.length-1;i>=0;i--){ let e=enemies[i]; e.y += e.vy * (1 + difficulty*0.08); if(e.y > H+100) enemies.splice(i,1); }
    for(let i=enemies.length-1;i>=0;i--){let e=enemies[i]; for(let j=bullets.length-1;j>=0;j--){let b=bullets[j]; if(Math.hypot(b.x-e.x, b.y-e.y) < (e.w*0.6)){ bullets.splice(j,1); e.hp--; if(e.hp<=0){ score += Math.ceil(e.w/10) * 10; enemies.splice(i,1); break; }}}}
    for(let i=enemies.length-1;i>=0;i--){ let e=enemies[i]; if(Math.hypot(e.x-ship.x, e.y-ship.y) < (e.w*0.6 + ship.w*0.4)){ endGame(); return; }}
    difficulty += dt * 0.00006; score += dt*0.01; updateScore();
  }
  function draw(){
    ctx.clearRect(0,0,W,H);
    ctx.fillStyle='#fff'; for(let s of stars){ ctx.globalAlpha = Math.min(1, s.s); ctx.fillRect(s.x,s.y,2*s.s,2*s.s); }
    ctx.globalAlpha = 1; ctx.save(); ctx.translate(ship.x,ship.y); ctx.beginPath(); ctx.arc(0,0,28,0,Math.PI*2); ctx.fillStyle='rgba(34,211,238,0.06)'; ctx.fill(); ctx.fillStyle = '#e6faff'; ctx.beginPath(); ctx.moveTo(-10,16); ctx.quadraticCurveTo(0,-20,10,16); ctx.closePath(); ctx.fill(); ctx.restore();
    for(let b of bullets){ ctx.fillRect(b.x-3,b.y-8,6,12); }
    for(let e of enemies){ ctx.save(); ctx.translate(e.x,e.y); ctx.fillStyle='#ffb4b4'; ctx.beginPath(); ctx.arc(0,0,e.w/2,0,Math.PI*2); ctx.fill(); ctx.restore(); }
  }
  let last = performance.now();
  function loop(now){const dt = now - last; last = now; if(running) update(dt); draw(); requestAnimationFrame(loop);} requestAnimationFrame(loop);
  function startGame(){ reset(); running=true; for(let i=0;i<80;i++) stars.push({x:rand(0,W),y:rand(0,H),s:rand(0.4,1.6),v:rand(0.1,0.6)}); startBtn.classList.add('hidden'); gameOverEl.classList.add('hidden'); }
  function endGame(){ running=false; finalScore.textContent = Math.floor(score); gameOverEl.classList.remove('hidden'); startBtn.classList.remove('hidden'); }
  startBtn.addEventListener('click', startGame); restartBtn.addEventListener('click', startGame);
  reset(); draw();
})();