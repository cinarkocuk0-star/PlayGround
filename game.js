const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
const W=960,H=540;
let state='start',keys={},mouse={x:480,y:270,down:false},time=0,last=0,shake=0,hitStop=0;
let score=0,combo=1,comboTimer=0,killCount=0,started=0,mask='rabbit';
const walls=[{x:0,y:0,w:960,h:20},{x:0,y:520,w:960,h:20},{x:0,y:0,w:20,h:540},{x:940,y:0,w:20,h:540},{x:230,y:20,w:18,h:155},{x:230,y:275,w:18,h:265},{x:430,y:160,w:18,h:230},{x:430,y:20,w:18,h:65},{x:650,y:250,w:18,h:270},{x:650,y:20,w:18,h:145},{x:720,y:175,w:220,h:18},{x:250,y:390,w:180,h:18}];
const obstacles=[{x:315,y:95,w:65,h:28},{x:510,y:75,w:75,h:32},{x:510,y:430,w:85,h:28},{x:760,y:290,w:55,h:55},{x:85,y:260,w:70,h:28},{x:350,y:285,w:55,h:55}];
let player,bullets,enemies,blood,particles,decos;
function reset(){
 player={x:100,y:440,r:10,a:0,speed:mask==='rabbit'?205:188,inv:0,dash:0,weapon:'9MM PISTOL'};bullets=[];blood=[];particles=[];
 enemies=[{x:760,y:95,r:11,type:'gun',hp:1,a:0,alert:0,cd:.5,patrol:0},{x:780,y:400,r:11,type:'gun',hp:1,a:2,alert:0,cd:1,patrol:1},{x:555,y:130,r:12,type:'shotgun',hp:1,a:3,alert:0,cd:1.4,patrol:2},{x:540,y:335,r:11,type:'melee',hp:1,a:0,alert:0,cd:.8,patrol:0},{x:810,y:250,r:12,type:'melee',hp:1,a:2,alert:0,cd:.8,patrol:1},{x:330,y:220,r:10,type:'runner',hp:1,a:0,alert:0,cd:.5,patrol:2},{x:700,y:500,r:11,type:'gun',hp:1,a:3,alert:0,cd:1,patrol:0},{x:600,y:220,r:14,type:'armored',hp:2,a:0,alert:0,cd:1.2,patrol:1}];
 decos=[{x:110,y:90},{x:135,y:420},{x:800,y:180},{x:680,y:75},{x:470,y:470},{x:290,y:130}]; score=0;combo=1;comboTimer=0;killCount=0;started=performance.now();}
function rectCollide(x,y,r,addWalls=true){if(addWalls)for(const w of walls)if(x+r>w.x&&x-r<w.x+w.w&&y+r>w.y&&y-r<w.y+w.h)return true;for(const o of obstacles)if(x+r>o.x&&x-r<o.x+o.w&&y+r>o.y&&y-r<o.y+o.h)return true;return false}
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function hasLOS(a,b){const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);for(let i=20;i<d;i+=20){let x=a.x+dx*i/d,y=a.y+dy*i/d;if(rectCollide(x,y,2))return false}return true}
function fire(){if(hitStop>0)return;const a=Math.atan2(mouse.y-player.y,mouse.x-player.x);bullets.push({x:player.x+Math.cos(a)*16,y:player.y+Math.sin(a)*16,vx:Math.cos(a)*650,vy:Math.sin(a)*650,life:.9,enemy:false});player.a=a;shake=3;spark(bullets[bullets.length-1].x,bullets[bullets.length-1].y,'#ffd700',5)}
function spark(x,y,c,n){for(let i=0;i<n;i++){let a=Math.random()*6.28,s=Math.random()*120;particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:.25+Math.random()*0.25,c,r:1+Math.random()*2})}}
function kill(e){killCount++;comboTimer=2.5;combo=Math.min(5,1+Math.floor(killCount/3)*.5);score+=Math.floor(100*combo);shake=8;hitStop=.08;spark(e.x,e.y,'#ff2e88',16);for(let i=0;i<12;i++){let a=Math.random()*6.28,r=8+Math.random()*28;blood.push({x:e.x+Math.cos(a)*r,y:e.y+Math.sin(a)*r,r:4+Math.random()*10,a:Math.random()*.8+.2})}e.dead=true}
function damagePlayer(){if(player.inv<=0){state='dead';shake=16;document.getElementById('gameOver').classList.remove('hidden')}}
function resize(){const dpr=Math.min(devicePixelRatio||1,2);canvas.width=960*dpr;canvas.height=540*dpr;canvas.style.width='100vw';canvas.style.height='100vh';ctx.setTransform(dpr,0,0,dpr,0,0)}
resize();reset();
addEventListener('resize',resize);
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key.toLower? e.key.toLowerCase():'r')==='r'&&state==='playing'){reset();document.getElementById('gameOver').classList.add('hidden');document.getElementById('complete').classList.add('hidden');state='playing'}if(e.key.toLowerCase()==='q'&&state==='playing')document.getElementById('maskMenu').classList.toggle('hidden')});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
canvas.addEventListener('mousemove',e=>{const r=canvas.getBoundingRect();mouse.x=(e.clientX-r.left)/r.width*960;mouse.y=(e.clientY-r.top)/r.height*540;const ch=document.getElementById('crosshair');ch.style.left=e.clientX+'px';ch.style.top=e.clientY+'px'});
canvas.addEventListener('mousedown',()=>mouse.down=true);addEventListener('mouseup',()=>mouse.down=false);
document.getElementById('startBtn').onclick=()=>{document.getElementById('start').classList.add('hidden');state='playing';reset()};
document.getElementById('retryBtn').onclick=()=>{document.getElementById('gameOver').classList.add('hidden');reset();state='playing'};
document.getElementById('nextBtn').onclick=()=>{document.getElementById('complete').classList.add('hidden');reset();state='playing'};
document.querySelectorAll('.mask-grid button').forEach(b=>b.onclick=()=>{mask=b.dataset.mask;document.getElementById('maskMenu').classList.add('hidden');player.speed=mask==='rabbit'?205:188});
function update(dt){if(state!=='playing')return;if(hitStop>0){hitStop-=dt;return}time+=dt;comboTimer-=dt;if(comboTimer<=0)combo=1;
 let dx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),dy=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0),l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
 if(keys.shift&&player.dash<=0){player.dash=.55;player.vx=dx*480;player.vy=dy*480}if(player.dash>0){player.dash-=dt;dx=(player.vx||dx*480)/480;dy=(player.vy||dy*480)/480;player.x+=dx*480*dt;player.y+=dy*480*dt;if(rectCollide(player.x,player.y,player.r)){player.x-=dx*480*dt;player.y-=dy*480*dt}}else{player.x+=dx*player.speed*dt;player.y+=dy*player.speed*dt;if(rectCollide(player.x,player.y,player.r)){player.x-=dx*player.speed*dt;player.y-=dy*player.speed*dt}}
 player.a=Math.atan2(mouse.y-player.y,mouse.x-player.x);player.inv-=dt;player.dash-=dt;
 if(mouse.down&&player.firecd<=0){fire();player.firecd=.18}player.firecd=(player.firecd||0)-dt;
 for(const b of bullets){b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;if(rectCollide(b.x,b.y,2,false)||rectCollide(b.x,b.y,2,true))b.life=0;for(const e of enemies){if(!e.dead&&dist(b,e)<e.r+4){if(e.type==='armored'&&e.hp===2){e.hp=1;b.life=0;spark(e.x,e.y,'#8a2be2',8)}else{b.life=0;kill(e)}}}}
 bullets=bullets.filter(b=>b.life>0&&b.x>0&&b.x<W&&b.y>0&&b.y<H);
 for(const e of enemies){if(e.dead)continue;let d=dist(e,player),los=hasLOS(e,player);if(d<170&&los) e.alert=Math.max(e.alert,3);else e.alert-=dt;if(e.alert>0){e.a=Math.atan2(player.y-e.y,player.x-e.x);if(d>35&&e.type==='runner')e.speed=115;if(d>e.type==='melee'?38:170){let ax=Math.cos(e.a)*(e.type==='runner'?115:52),ay=Math.sin(e.a)*(e.type==='runner'?115:52);let oldx=e.x,oldy=e.y;e.x+=ax*dt;e.y+=ay*dt;if(rectCollide(e.x,e.y,e.r)){e.x=oldx;e.y=oldy}}e.cd-=dt;if(e.cd<=0&&d<(e.type==='shotgun'?240:330)&&los){if(e.type==='gun'||e.type==='armored'||e.type==='shotgun'){let a=e.a+(Math.random()-.5)*(e.type==='shotgun'?.26:.12);bullets.push({x:e.x+Math.cos(a)*15,y:e.y+Math.sin(a)*15,vx:Math.cos(a)*460,vy:Math.sin(a)*460,life:1.2,enemy:true});shake=1}e.cd=e.type==='shotgun'?1.7:1.05}}else{e.patrol+=dt*.45;e.a=Math.sin(e.patrol)*.8;let px=Math.cos(e.a)*18,py=Math.sin(e.a)*18;if(!rectCollide(e.x+px*dt,e.y+py*dt,e.r)){e.x+=px*dt;e.y+=py*dt}}
 if(d<e.r+player.r+3&&e.type==='melee')damagePlayer();
 }for(const b of bullets){if(b.enemy&&dist(b,player)<player.r+3){damagePlayer();b.life=0}}
 for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;p.vx*=.96;p.vy*=.96}particles=particles.filter(p=>p.life>0);shake*=.85;
 document.getElementById('score').textContent=String(score).padStart(6,'0');document.getElementById('combo').textContent='x'+combo.toFixed(1);
 if(enemies.every(e=>e.dead)){state='complete';let secs=Math.floor((performance.now()-started)/1000),grade=score>1800?'S':score>1000?'A':'B';document.getElementById('grade').textContent=grade;document.getElementById('completeStats').textContent='STYLE '+String(score).padStart(4,'0')+' · TIME '+String(Math.floor(secs/60)).padStart(2,'0')+':'+String(secs%60).padStart(2,'0');setTimeout(()=>document.getElementById('complete').classList.remove('hidden'),350)}
}
function draw(){ctx.save();if(shake>1)ctx.translate((Math.random()-0.5)*shake,(Math.random()-0.5)*shake);ctx.fillStyle='#09070d';ctx.fillRect(0,0,W,H);
 // floor grid and neon room marks
 ctx.strokeStyle='#16101d';ctx.lineWidth=1;for(let x=0;x<W;x+=30){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke()}for(let y=0;y<H;y+=30){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}
 for(const d of decos){ctx.fillStyle='#201529';ctx.fillRect(d.x-18,d.y-3,36,6);ctx.fillStyle='#ff2e88';ctx.fillRect(d.x-18,d.y-3,36,2)}
 for(const w of walls){ctx.fillStyle='#17101d';ctx.fillRect(w.x,w.y,w.w,w.h);ctx.strokeStyle='#29202f';ctx.strokeRect(w.x+.5,w.y+.5,w.w-1,w.h-1)}
 for(const o of obstacles){ctx.fillStyle='#241529';ctx.fillRect(o.x,o.y,o.w,o.h);ctx.fillStyle='#8a2be2';ctx.fillRect(o.x,o.y,o.w,3);ctx.fillStyle='#120e17';ctx.fillRect(o.x+5,o.y+7,o.w-10,o.h-12)}
 for(const b of blood){ctx.globalAlpha=b.a*.7;ctx.fillStyle='#7d163d';ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,6.28);ctx.fill()}ctx.globalAlpha=1;
 for(const e of enemies){if(e.dead)continue;ctx.save();ctx.translate(e.x,e.y);ctx.rotate(e.a);ctx.fillStyle=e.type==='armored'?'#8a2be2':e.type==='runner'?'#ffd700':'#e8dfe8';ctx.fillRect(-e.r,-e.r,e.r*2,e.r*2);ctx.fillStyle='#22162a';ctx.fillRect(-e.r+2,-e.r+2,5,e.r*2-4);ctx.fillStyle='#ff2e88';ctx.fillRect(3,-3,12,6);ctx.restore();if(e.alert>0){ctx.fillStyle='#ffd700';ctx.font='10px monospace';ctx.fillText('!',e.x-3,e.y-e.r-8)}}
 ctx.save();ctx.translate(player.x,player.y);ctx.rotate(player.a);ctx.fillStyle='#00e5ff';ctx.fillRect(-9,-9,18,18);ctx.fillStyle='#fff';ctx.fillRect(-5,-5,10,10);ctx.fillStyle='#ffd700';ctx.fillRect(7,-3,16,6);ctx.restore();
 for(const b of bullets){ctx.fillStyle=b.enemy?'#ff2e88':'#ffd700';ctx.fillRect(b.x-2,b.y-2,4,4)}for(const p of particles){ctx.globalAlpha=Math.min(1,p.life*4);ctx.fillStyle=p.c;ctx.fillRect(p.x,p.y,p.r,p.r)}ctx.globalAlpha=1;
 // neon vignette and scanlines
 const g=ctx.createRadialGradient(480,270,180,480,270,520);g.addColorStop(.5,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.72)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.fillStyle='rgba(255,255,255,.025)';for(let y=0;y<H;y+=4)ctx.fillRect(0,y,W,1);ctx.restore();}
function loop(now){let dt=Math.min((now-last)/1000,.033);last=now;update(dt);draw();requestAnimationFrame(loop)}requestAnimationFrame(loop);
