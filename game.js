const cv=document.getElementById('c'),x=cv.getContext('2d');let W,H,gradCache={},quality=localStorage.haQuality=='1';
function resize(){const land=innerWidth>innerHeight;if(quality){cv.width=land?1920:887;cv.height=land?887:1920}else{let d=Math.min(devicePixelRatio||1,1.5);cv.width=innerWidth*d;cv.height=innerHeight*d}W=cv.width;H=cv.height;gradCache={};document.getElementById('quality').textContent='QUALIDADE ALTA: '+(quality?'ON':'OFF')}
addEventListener('resize',resize);resize();
const AS={};['heroi-humano','heroi-armadura','chefe1','chefe2','chefe3','chefe4','chefe5','alien1','alien2'].forEach(n=>{let i=new Image();i.decoding='async';i.src=window.ASSETS['assets/'+n+'.png'];AS[n]=i});
const BG=['bg1','bg2','bg3','bg4','bg-moto','bg-jet','bg5','bg-trono'].map(n=>{let i=new Image();i.src=window.ASSETS['assets/'+n+'.jpg'];return i});const TITLE=new Image();TITLE.src=window.ASSETS['assets/title-hero-costas.jpg'];
const ENDIMG=['final1-bg','final-dawn-bg','final3','final4','final5','final-dawn-bg'].map(n=>{let i=new Image();i.src=window.ASSETS['assets/'+n+'.jpg'];return i});
const STAGES=[
{name:'FASE 1 — PORTO EM CHAMAS',boss:'ZORVAK, O GUINDASTE VIVO',sheet:'chefe1',en:[{sh:'alien1',row:0,rows:4,sc:.80,nm:'DRONE CINZENTO'},{sh:'alien1',row:1,rows:4,sc:.92,nm:'SAQUEADOR DO PORTO'}],music:'musicas/fase1-rock.mp3',sky:['#2b1055','#ff7043','#ffd54f'],ground:'#263238',accent:'#ff9800'},
{name:'FASE 2 — MERCADO NEON',boss:'KHARG, CARRASCO ALIENÍGENA',sheet:'chefe2',en:[{sh:'alien1',row:2,rows:4,sc:1.0,nm:'LOUVA-A-DEUS NEON'},{sh:'alien1',row:3,rows:4,sc:1.08,nm:'BRUTAMONTES DO MERCADO'}],music:'musicas/fase2-indie-rock.mp3',sky:['#12002f','#6a1b9a','#00e5ff'],ground:'#311b4d',accent:'#00e5ff'},
{name:'FASE 3 — FÁBRICA DE AÇO',boss:'IGNOR, MESTRE DA FORJA',sheet:'chefe3',en:[{sh:'alien2',row:0,rows:6,sc:.95,nm:'DIABRETE DE LAVA'},{sh:'alien2',row:1,rows:6,sc:1.10,nm:'BESOURO DA FORJA'}],music:'musicas/fase3-metal-riff.mp3',sky:['#160b05','#6d2c00','#ffab00'],ground:'#3e2723',accent:'#ff6d00'},
{name:'FASE 4 — TELHADOS DA CHUVA',boss:'NYXAR, VIGIA DA TORRE',sheet:'chefe4',en:[{sh:'alien2',row:2,rows:6,sc:1.05,nm:'CORUJA DA TEMPESTADE'},{sh:'alien2',row:3,rows:6,sc:1.12,nm:'ESPREITADOR DA TORRE'}],music:'musicas/fase4-metal-cinematic.mp3',sky:['#02111f','#0d47a1','#4fc3f7'],ground:'#102a43',accent:'#40c4ff'},
{name:'FASE 5 — RODOVIA EM CHAMAS',vehicle:'moto',boss:'VEX, PILOTO DA MORTE',sheet:'chefe2',en:[{sh:'alien1',row:2,rows:4,sc:.95,nm:'MOTOQUEIRO NEON'},{sh:'alien1',row:3,rows:4,sc:1.05,nm:'BRUTAMONTES DA RODOVIA'}],music:'musicas/fase3-metal-riff.mp3',sky:['#2b1055','#ff7043','#ffd54f'],ground:'#263238',accent:'#ff9800'},
{name:'FASE 6 — BAÍA NEON',vehicle:'jet',boss:'MAREA, SERPENTE DO PORTO',sheet:'chefe4',en:[{sh:'alien2',row:2,rows:6,sc:1.0,nm:'CORUJA DAS ÁGUAS'},{sh:'alien2',row:3,rows:6,sc:1.1,nm:'ESPREITADOR DA BAÍA'}],music:'musicas/fase2-indie-rock.mp3',sky:['#12002f','#6a1b9a','#00e5ff'],ground:'#07304a',accent:'#00e5ff'},
{name:'FASE 7 — FORTALEZA VIOLETA',boss:'GUARDIÃO DA FORTALEZA',sheet:'chefe5',en:[{sh:'alien2',row:4,rows:6,sc:1.15,nm:'CRISTAL VIOLETA'},{sh:'alien2',row:5,rows:6,sc:1.22,nm:'GUARDA IMPERIAL'}],music:'musicas/fase5-phonk.mp3',sky:['#12001f','#4a148c','#e040fb'],ground:'#26063d',accent:'#e040fb'},
{name:'FASE 8 — TRONO DE VORAK',boss:'IMPERADOR ALIENÍGENA VORAK',sheet:'chefe5',en:[{sh:'alien2',row:4,rows:6,sc:1.2,nm:'CRISTAL VIOLETA'},{sh:'alien2',row:5,rows:6,sc:1.28,nm:'GUARDA IMPERIAL'}],music:'musicas/fase5-phonk.mp3',sky:['#12001f','#4a148c','#e040fb'],ground:'#26063d',accent:'#e040fb'}];
let mode='menu',stage=0,stageRun=0,frame=0,shake=0,flash=0,msg='',msgT=0,ending=0,endingT=0,unlocked=+localStorage.haUnlocked||0,sound=localStorage.haSound!='0';
let P,enemies=[],parts=[],projs=[],wave=0,boss=null,spawned=0,kills=0,cam=0,worldLen=4000,gate=0,hitstop=0,dmgNums=[],pickups=[],score=0,maxCombo=0,stageTime=0,difficulty=+localStorage.haDiff||1,advanceMsg=0;const DIFF=[{nm:'FÁCIL',hp:.75,dmg:.7,score:.8},{nm:'NORMAL',hp:1,dmg:1,score:1},{nm:'DIFÍCIL',hp:1.35,dmg:1.3,score:1.5}];const WAVES=4;const keys={};let audio=new Audio();audio.loop=true;audio.volume=.55;
function playMusic(src){if(!sound)return;let u=window.ASSETS[src]||src;if(audio.dataset.cur==src&&!audio.paused)return;audio.dataset.cur=src;audio.src=u;audio.play().catch(()=>{})}
function beep(f=180,d=.08,type='square',v=.12){if(!sound)return;try{let a=beep.a||(beep.a=new AudioContext()),o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,a.currentTime);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+d);o.connect(g).connect(a.destination);o.start();o.stop(a.currentTime+d)}catch(e){}}
function resetPlayer(){P={x:W*.28,y:H*.70,z:0,vz:0,vx:0,vy:0,dir:1,hp:150,max:150,armor:0,armored:0,atk:0,atkType:'',hurt:0,walk:0,combo:0,comboT:0,alt:0,lives:3,special:0,specialHit:0,dash:0,dashCool:0,invuln:0,buffer:'',bufferT:0,land:0,morph:0,brake:0}}
function vehU(){return Math.max(.55,Math.min(1.35,Math.min(W/620,H/430)))}
function laneY(i){return H*(.665+i*.052)}
function startStage(s){stageRun++;stage=s;mode='play';enemies=[];projs=[];parts=[];dmgNums=[];pickups=[];wave=0;boss=null;spawned=0;kills=0;score=0;maxCombo=0;stageTime=0;cam=0;worldLen=W*(STAGES[s].vehicle?6.8:4.6);gate=W*.95;resetPlayer();msg=STAGES[s].name;msgT=200;playMusic(STAGES[s].music);spawnWave()}
function spawnWave(){wave++;let veh=STAGES[stage].vehicle,n=veh?(wave>2?4:3):Math.min(5,2+stage+(wave>2?1:0));let run=stageRun;for(let i=0;i<n;i++)setTimeout(()=>{if(mode=='play'&&run==stageRun)spawnEnemy(i)},i*(veh?620:260));msg=wave==1?STAGES[stage].name:'ONDA '+wave+' / '+WAVES;msgT=veh?105:130}
function spawnEnemy(slot=0){let d=STAGES[stage].en[spawned%2],kind=spawned%2;spawned++;let hp=Math.round((42+stage*13)*d.sc*DIFF[difficulty].hp);let veh=STAGES[stage].vehicle;
let lane=veh?(slot+wave)%3:0,bx=veh?Math.min(worldLen-W*.16,P.x+W*(.58+slot*.24)):Math.min(worldLen-W*.18,gate+W*(.08+Math.random()*.38));
let by=veh?laneY(lane):H*(.65+Math.random()*.11);
enemies.push({x:bx,y:by,lane:lane,laneT:by,hp:hp,max:hp,sheet:d.sh,alien:d,kind:kind,dir:veh?1:-1,atk:0,cool:70+Math.random()*80,hurt:0,walk:Math.random()*9,speed:veh?(3.72+kind*.28+wave*.10)*(W/900):((kind?0.95:1.45)+stage*.15)*(W/900),boss:false,tele:0,flash:0,weave:Math.random()*9,ramCool:0});burst(bx,by-40,STAGES[stage].accent,14)}
function spawnBoss(){let s=STAGES[stage];if(s.vehicle)worldLen=Math.max(worldLen,P.x+W*3);boss={x:s.vehicle?P.x+W*.68:worldLen-W*.22,y:STAGES[stage].vehicle?laneY(1):H*.70,lane:1,laneT:laneY(1),weave:0,ramCool:0,hp:Math.round((340+stage*105)*DIFF[difficulty].hp),max:Math.round((340+stage*105)*DIFF[difficulty].hp),sheet:s.sheet,dir:STAGES[stage].vehicle?1:-1,atk:0,cool:80,hurt:0,walk:0,speed:(STAGES[stage].vehicle?3.9:1.05)*(W/900),boss:true,name:s.boss,tele:0,phase:0,summoned:0,flash:0};enemies.push(boss);msg='⚠ '+s.boss+' ⚠';msgT=190;advanceMsg=0;shake=18;beep(70,.5,'sawtooth',.2)}
function sprite(img,pose,px,py,size,dir=1){if(!img||!img.complete||!img.width)return;x.imageSmoothingEnabled=false;let c=pose%4,r=(pose/4)|0,cell=img.width/4;x.save();x.translate(px,py);x.scale(dir,1);x.drawImage(img,c*cell,r*cell,cell,cell,-size/2,-size,size,size);x.restore()}
function alienSprite(e,px,py,size,crop=1){let img=AS[e.sheet];if(!img||!img.complete||!img.width)return;x.imageSmoothingEnabled=false;let cw=img.width/4,ch=img.height/e.alien.rows,pose=e.dead?0:e.hurt>4?0:e.atk>8?2:(Math.abs(P.x-e.x)>72?(1+((e.walk|0)%2==0?0:1)):0);if(pose==1&&((e.walk|0)%2))pose=0;x.save();x.translate(px,py);x.scale(e.dir,1);if(e.dead)x.rotate(-.5);let bob=e.dead?0:Math.abs(Math.sin(e.walk*2.2))*7;x.drawImage(img,pose*cw+cw*.03,e.alien.row*ch+ch*.02,cw*.94,ch*.88*crop,-size/2,-size*(ch/cw)*crop-bob,size,size*(ch/cw)*crop);x.restore()}
function shadow(px,py,w){x.fillStyle='#0007';x.beginPath();x.ellipse(px,py,w,w*.18,0,0,7);x.fill()}
function burst(px,py,c,n=16){n=Math.min(n,Math.max(0,260-parts.length));for(let i=0;i<n;i++)parts.push({x:px,y:py,vx:(Math.random()-.5)*12,vy:-Math.random()*9,l:28+Math.random()*25,c,s:3+Math.random()*7})}
function dmgNum(px,py,v,c){dmgNums.push({x:px+(Math.random()-.5)*36,y:py,v:Math.round(v),c:c||'#fff',l:42});if(dmgNums.length>24)dmgNums.shift()}
function attack(type){if(mode!='play')return;if(P.atk>0){P.buffer=type;P.bufferT=14;return}if(P.hurt>8)return;P.atk=type=='kick'?20:16;P.atkType=(P.z>8?'air':'')+type;P.alt++;beep(type=='kick'?130:210,.07,'square',.1);
if(STAGES[stage].vehicle){let big=type=='kick',u=vehU(),ox=P.x+128*u,oy=P.y-P.z-86*u;projs.push({x:ox,y:oy,vx:(big?14:17)*(W/900),l:52,special:big,veh:true});burst(ox,oy,big?'#ffd54f':'#fff59d',big?20:9);P.vx-=big?1.0:.45;beep(big?150:260,.06,'square',.08);return}let range=(type=='kick'?132:112)*(W/900)*(P.armored?1.55:1),dmg=(type=='kick'?17:13)*(P.armored?2.1:1)*(P.combo>=10?1.25:1);P.vx+=P.dir*(type=='kick'?1.6:1.1)*(W/900);enemies.forEach(e=>{if(!e.dead&&Math.abs(e.x-P.x)<range&&Math.abs(e.y-P.y)<58&&Math.sign(e.x-P.x)==P.dir)hitEnemy(e,dmg)})}
function hitEnemy(e,dmg){if(e.dead)return;dmg=Math.min(dmg,e.hp);e.hp-=dmg;e.hurt=14;e.flash=6;e.x+=P.dir*(e.boss?4:18);P.combo++;P.comboT=150;maxCombo=Math.max(maxCombo,P.combo);score+=Math.round(dmg*10*DIFF[difficulty].score);dmgNum(e.x,e.y-(STAGES[stage].vehicle?175*vehU():(e.boss?330:210)),dmg,P.armored?'#ffd54f':'#fff');hitstop=Math.max(hitstop,e.boss?2:3);if(!P.armored)P.armor=Math.min(100,P.armor+9);burst(e.x,e.y-95,P.armored?'#ffd54f':'#fff',14);shake=Math.max(shake,5);beep(90,.09,'sawtooth',.14);
if(e.hp<=0){e.dead=45;kills++;P.armor=Math.min(100,P.armor+18);burst(e.x,e.y-80,'#ff5252',34);beep(55,.35,'sawtooth',.18);if(e.boss){score+=5000;setTimeout(stageClear,1100)}else{if(Math.random()<.30)pickups.push({x:e.x,y:e.y-10,kind:Math.random()<.45?'hp':'armor',l:720,bob:Math.random()*9});setTimeout(()=>{if(mode=='play'&&enemies.every(z=>z.dead||z.hp<=0)){advanceMsg=170;msg=wave<WAVES?'AVANCE →':'O CHEFE ESTÁ À FRENTE →';msgT=150}},600)}}}
function hurtPlayer(dmg){if(P.hurt>0||P.invuln>0||P.dash>0||flash>20)return;dmg*=DIFF[difficulty].dmg;if(P.armored)dmg*=.42;P.combo=0;P.comboT=0;P.hp-=dmg;P.hurt=18;P.invuln=34;P.combo=0;shake=9;burst(P.x,P.y-100,'#ff1744',16);beep(75,.18,'sawtooth',.16);if(P.hp<=0){P.lives--;if(P.lives<0){mode='gameover';audio.pause()}else{P.hp=P.max;P.armor=Math.max(P.armor,60);msg='LEVANTA, HERÓI!';msgT=140}}}
function transform(){if(mode!='play'||P.special>0||P.morph>0)return;if(P.armored){P.special=105;P.specialHit=0;P.atk=105;P.atkType='special';msg='LÂMINA SOLAR!';msgT=105;flash=Math.max(flash,18);shake=16;beep(180,.7,'sawtooth',.18);setTimeout(()=>beep(920,.55,'sawtooth',.2),420);burst(P.x,P.y-130,'#ffd54f',90);return}if(P.armor<100){msg='BARRA AINDA NÃO ENCHEU!';msgT=80;beep(140,.12);return}P.morph=170;P.invuln=220;P.vx*=.25;P.vy=0;msg='NÚCLEO DE AÇO... ATIVAR!';msgT=170;shake=10;beep(160,.45,'sawtooth',.16);[330,440,554,659,880].forEach((f,i)=>setTimeout(()=>beep(f,.32,'sawtooth',.16),260+i*300));setTimeout(()=>beep(1320,.65,'square',.18),1820)}
function stageClear(){if(mode!='play')return;unlocked=Math.max(unlocked,Math.min(7,stage+1));localStorage.haUnlocked=unlocked;if(stage==7){mode='ending';ending=0;endingT=0;audio.volume=.34;playMusic('musicas/fase4-metal-cinematic.mp3')}else mode='clear'}
function nextEnding(){ending++;endingT=0;if(ending>5){mode='menu';audio.pause();audio.volume=.55}}
function bg(){let s=STAGES[stage],img=BG[stage];
if(!gradCache.vg){let vg=x.createRadialGradient(W/2,H*.45,Math.min(W,H)*.35,W/2,H*.5,Math.max(W,H)*.78);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.40)');gradCache.vg=vg;
let tg=x.createLinearGradient(0,0,0,H);tg.addColorStop(0,'rgba(0,0,0,.26)');tg.addColorStop(.25,'rgba(0,0,0,0)');tg.addColorStop(.76,'rgba(0,0,0,0)');tg.addColorStop(1,'rgba(0,0,0,.52)');gradCache.tg=tg}
if(img&&img.complete&&img.width){x.imageSmoothingEnabled=true;x.imageSmoothingQuality='medium';
let fg=x.createLinearGradient(0,0,0,H);fg.addColorStop(0,s.sky[0]);fg.addColorStop(.55,s.sky[1]);fg.addColorStop(1,'#05070a');x.fillStyle=fg;x.fillRect(0,0,W,H);
// 4 camadas de profundidade (parallax): 1 ceu distante lento, 2 cenario medio, 3 chao proximo rapido, 4 silhuetas na frente (fgLayer)
const LAYERS=[{sp:.07,sc:1.30,y0:0,y1:.60,f:'brightness(.70) saturate(.82) blur(2px)',a:.92},{sp:.28,sc:1.15,y0:.28,y1:.84,f:'brightness(.94)',a:.98},{sp:.60,sc:1.03,y0:.60,y1:1.02,f:'brightness(1.06) saturate(1.12)',a:1}];
LAYERS.forEach((L,li)=>{let sc=Math.max(W/img.width,H/img.height)*L.sc,dw=img.width*sc,dh=img.height*sc,bk='layer'+stage+'_'+li+'_'+W+'x'+H;
if(!gradCache[bk]){let c=document.createElement('canvas');c.width=Math.ceil(dw);c.height=Math.ceil(dh);let g=c.getContext('2d');try{g.filter=L.f}catch(e){}g.drawImage(img,0,0,dw,dh);try{g.filter='none'}catch(e){}
g.globalCompositeOperation='destination-in';let feather=dh*.14,mg=g.createLinearGradient(0,0,0,dh),a0=Math.max(0,L.y0*dh-feather)/dh,a1=Math.min(1,L.y0*dh+feather)/dh,b0=Math.max(0,L.y1*dh-feather)/dh,b1=Math.min(1,L.y1*dh+feather)/dh;
mg.addColorStop(0,L.y0<=0?'rgba(0,0,0,1)':'rgba(0,0,0,0)');if(L.y0>0){mg.addColorStop(a0,'rgba(0,0,0,0)');mg.addColorStop(a1,'rgba(0,0,0,1)')}mg.addColorStop(Math.max(a1,b0),'rgba(0,0,0,1)');if(L.y1<1){mg.addColorStop(b1,'rgba(0,0,0,0)');mg.addColorStop(1,'rgba(0,0,0,0)')}else mg.addColorStop(1,'rgba(0,0,0,1)');
g.fillStyle=mg;g.fillRect(0,0,dw,dh);gradCache[bk]=c}
let tile=gradCache[bk];x.save();x.globalAlpha=L.a;let off=-((cam*L.sp)%(dw*2));for(let k=-1;k<3;k++){let px=off+k*dw;if(k%2){x.save();x.translate(px+dw,0);x.scale(-1,1);x.drawImage(tile,0,H-dh);x.restore()}else x.drawImage(tile,px,H-dh)}x.restore()});
// fog band
if(!gradCache['fog'+stage]){let fog=x.createLinearGradient(0,H*.55,0,H*.92);fog.addColorStop(0,'rgba(255,255,255,0)');fog.addColorStop(1,s.accent+'22');gradCache['fog'+stage]=fog}x.fillStyle=gradCache['fog'+stage];x.fillRect(0,H*.55,W,H*.37)}
else{let g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,s.sky[0]);g.addColorStop(.6,s.sky[1]);g.addColorStop(1,s.sky[2]);x.fillStyle=g;x.fillRect(0,0,W,H)}
if(!gradCache.overlay){let c=document.createElement('canvas');c.width=W;c.height=H;let g=c.getContext('2d');g.fillStyle=gradCache.vg;g.fillRect(0,0,W,H);g.fillStyle=gradCache.tg;g.fillRect(0,0,W,H);gradCache.overlay=c}
x.drawImage(gradCache.overlay,0,0);
x.save();x.globalAlpha=.06+.025*Math.sin(frame*.05);x.fillStyle=s.accent;x.beginPath();x.ellipse(W/2,H*.80,W*.55,H*.10,0,0,7);x.fill();x.restore();
if(stage==0||stage==2){for(let i=0;i<40;i++){let ex=(i*173+frame*(1+(i%3))-cam*.7)%W;if(ex<0)ex+=W;let ey=H-((i*97+frame*(1.6+(i%4)*.5))%(H*.75));x.fillStyle=i%3?'#ffb74d':'#ff7043';x.globalAlpha=.35+.4*Math.abs(Math.sin(frame*.1+i));x.fillRect(ex,ey,3,3)}x.globalAlpha=1}
if(stage==1){for(let i=0;i<24;i++){let ex=(i*211+frame*.6-cam*.6)%W;if(ex<0)ex+=W;let ey=(i*83+Math.sin(frame*.03+i)*14)%(H*.6);x.fillStyle=i%2?'#00e5ff':'#ff4081';x.globalAlpha=.25+.3*Math.abs(Math.sin(frame*.08+i));x.beginPath();x.arc(ex,ey,2.5,0,7);x.fill()}x.globalAlpha=1}
if(stage==3){x.strokeStyle='rgba(179,229,252,.5)';x.lineWidth=2;for(let i=0;i<80;i++){let rx=(i*97+frame*9)%W,ry=(i*61+frame*17)%H;x.beginPath();x.moveTo(rx,ry);x.lineTo(rx-8,ry+24);x.stroke()}if(frame%260<4){x.fillStyle='rgba(200,225,255,.20)';x.fillRect(0,0,W,H)}}
if(stage==4){for(let i=0;i<32;i++){let ex=(i*149+frame*.8-cam*.7)%W;if(ex<0)ex+=W;let ey=H-((i*113+frame*1.2)%(H*.8));x.fillStyle='#e040fb';x.globalAlpha=.3+.4*Math.abs(Math.sin(frame*.09+i));x.fillRect(ex,ey,3,3)}x.globalAlpha=1}
if(STAGES[stage].vehicle){let jet=STAGES[stage].vehicle=='jet',top=H*.615,bot=H*.815;
let rg=x.createLinearGradient(0,top,0,bot);if(jet){rg.addColorStop(0,'rgba(4,47,76,.18)');rg.addColorStop(.25,'rgba(3,105,161,.55)');rg.addColorStop(1,'rgba(2,32,54,.88)')}else{rg.addColorStop(0,'rgba(30,27,36,.25)');rg.addColorStop(.3,'rgba(38,38,48,.78)');rg.addColorStop(1,'rgba(12,12,18,.96)')}
x.fillStyle=rg;x.fillRect(0,top,W,bot-top);
x.fillStyle=jet?'rgba(125,211,252,.55)':'rgba(255,183,77,.75)';x.fillRect(0,top,W,3);x.fillRect(0,bot-3,W,3);
for(let li=0;li<3;li++){let ly=laneY(li)+6;x.fillStyle=jet?'rgba(186,230,253,.34)':'rgba(255,255,255,.30)';let off=-((cam*1.0)%150);for(let px=off-150;px<W;px+=150){if(jet){x.beginPath();x.ellipse(px+55,ly,42,4,0,0,7);x.fill()}else x.fillRect(px,ly,74,5)}}}
// ground lane with moving markings (sense of travel)
x.fillStyle='rgba(8,11,16,.94)';x.fillRect(0,H*.92,W,H*.08);x.fillStyle=s.accent;x.fillRect(0,H*.92,W,4);
x.fillStyle='rgba(255,255,255,.14)';let go=-((cam)%120);for(let px=go;px<W;px+=120)x.fillRect(px,H*.955,58,5)}
function fgLayer(){let s=STAGES[stage];x.save();
// camada 4: silhuetas em primeiro plano, mais rapidas que a camera
x.globalAlpha=STAGES[stage].vehicle?.16:.40;x.fillStyle='#04060c';let gap=Math.max(430,W*.62),off=-((cam*1.35)%gap);
for(let px=off-gap;px<W+gap;px+=gap){x.fillRect(px,0,30,H*.30);x.fillRect(px-8,H*.30,46,12);x.beginPath();x.moveTo(px+30,H*.05);x.lineTo(px+150,0);x.lineTo(px+150,14);x.lineTo(px+30,H*.17);x.closePath();x.fill();
x.strokeStyle='rgba(4,6,12,.9)';x.lineWidth=5;x.beginPath();x.moveTo(px+15,H*.30);x.quadraticCurveTo(px+90,H*.40,px+165,H*.30);x.stroke()}
x.globalAlpha=STAGES[stage].vehicle?.22:.55;let gap2=Math.max(340,W*.46),off2=-((cam*1.22)%gap2);
if(!STAGES[stage].vehicle)for(let px=off2-gap2;px<W+gap2;px+=gap2){x.fillRect(px,H*.935,120,H*.065);x.fillRect(px+18,H*.905,84,H*.035)}
x.globalAlpha=.8;x.fillStyle=s.accent;for(let px=off-gap;px<W+gap;px+=gap)x.fillRect(px+28,0,2,H*.30);
x.restore()}
function bar(px,py,w,h,v,max,color,label){x.fillStyle='#000b';x.fillRect(px-3,py-3,w+6,h+6);x.fillStyle='#333';x.fillRect(px,py,w,h);x.fillStyle=color;x.fillRect(px,py,w*Math.max(0,Math.min(1,v/max)),h);x.fillStyle='#fff';x.font=`900 ${Math.max(12,h-2)}px Arial`;x.fillText(label,px+6,py+h-4)}
function hud(){let portrait=H>W,hy=portrait?92:H*.945,left=portrait?W*.20:Math.max(170,Math.min(215,W*.26)),right=portrait?W*.80:W-Math.min(215,W*.28),bw=Math.max(70,(right-left)*.52);
document.getElementById('soc').textContent=STAGES[stage].vehicle?'TIRO':'SOCO';document.getElementById('chu').textContent=STAGES[stage].vehicle?'ONDA':'CHUTE';x.fillStyle='#eceff1';x.font='900 '+(portrait?12:16)+'px Arial';x.fillText('LIFE',left-(portrait?40:52),hy+6);bar(left,hy-14,bw,20,P.hp,P.max,'#43a047','');
x.fillStyle='#fff';x.font='900 '+(portrait?13:18)+'px Arial';x.fillText('♥×'+P.lives,left+bw+8,hy+6);x.fillStyle=P.armor>=100||P.armored?'#ffd54f':'#90a4ae';x.font='900 '+(portrait?11:15)+'px Arial';x.fillText(P.armored?'ESPECIAL':'ARMADURA '+(P.armor|0)+'%',left+bw+(portrait?44:62),hy+6);
bar(left+bw+(portrait?44:62),hy+10,Math.max(42,right-left-bw-(portrait?52:72)),9,P.armored?P.armored:P.armor,P.armored?1500:100,P.armored?'#ffd54f':'#fb8c00','');
if(boss&&boss.hp>0)bar(W*.25,portrait?132:hy-38,W*.5,18,boss.hp,boss.max,'#ab47bc',boss.name);
x.fillStyle='rgba(0,0,0,.45)';round(W*.30,10,W*.40,12,6);x.fillStyle=STAGES[stage].accent;round(W*.30,10,W*.40*(STAGES[stage].vehicle&&boss?.92:Math.min(1,P.x/worldLen)),12,6);
x.fillStyle='#fff';x.font='900 15px Arial';x.textAlign='center';if(!P.morph){x.fillText(boss?'CHEFE':'ONDA '+Math.min(wave,WAVES)+'/'+WAVES,W/2,40);x.textAlign='center';x.fillText(score.toLocaleString('pt-BR'),W/2,64)}x.textAlign='left';
if(P.combo>=3){x.save();x.translate(W*.82,H*.30);let sc=1+Math.min(.35,P.combo*.012);x.scale(sc,sc);x.textAlign='center';x.font='900 34px Arial Black';x.lineWidth=7;x.strokeStyle='#000';x.strokeText(P.combo+' HITS',0,0);x.fillStyle='#ffd54f';x.fillText(P.combo+' HITS',0,0);x.restore();x.textAlign='left'}
if(msgT>0&&!P.morph){let fs=Math.min(30,Math.max(17,W*.038));x.font=`900 ${fs}px Arial Black`;let tw=Math.min(W*.92,x.measureText(msg).width+44);x.save();x.globalAlpha=Math.min(1,msgT/22);x.fillStyle='rgba(5,8,18,.72)';round(W/2-tw/2,H*.205,tw,fs+22,14);x.strokeStyle='rgba(255,213,79,.55)';x.lineWidth=2;x.stroke();x.textAlign='center';x.lineWidth=6;x.strokeStyle='#000';x.strokeText(msg,W/2,H*.205+fs+7);x.fillStyle='#ffd54f';x.fillText(msg,W/2,H*.205+fs+7);x.restore();x.textAlign='left'}
let a=document.getElementById('arm');a.className='btn'+((P.armor>=100&&!P.armored)?' ready':'');a.textContent=P.armored?'ESPECIAL':'ARMADURA'}
function update(){frame++;if(msgT>0)msgT--;if(shake>0)shake--;if(flash>0)flash--;if(mode=='ending'){endingT++;if(endingT>360)nextEnding();return}if(mode!='play')return;
stageTime++;if(P.comboT>0&&--P.comboT==0)P.combo=0;if(P.invuln>0)P.invuln--;if(P.dashCool>0)P.dashCool--;
if(P.morph>0){P.morph--;let mt=170-P.morph;P.vx*=.90;P.x+=P.vx;if(STAGES[stage].vehicle)worldLen=Math.max(worldLen,P.x+W*2.5);cam+=((Math.max(0,Math.min(worldLen-W,P.x-W*.34)))-cam)*.08;if(mt%3==0)burst(P.x+(Math.random()-.5)*130,P.y-Math.random()*230,mt>105?'#ffffff':'#ffd54f',7);if(P.morph==52){P.armored=1500;P.armor=0;flash=42;shake=24;burst(P.x,P.y-120,'#ffd54f',110);msg='HERO OF STEEL!';msgT=95}parts=parts.filter(q=>{q.x+=q.vx;q.y+=q.vy;q.vy+=.35;return --q.l>0});return}if(P.bufferT>0){P.bufferT--;if(P.atk<=0&&P.buffer){let b=P.buffer;P.buffer='';attack(b)}}
let sp=(P.armored?5.6:4.8)*(W/900),mv=0,tx=0,ty=0,veh=STAGES[stage].vehicle;if(veh&&boss&&!boss.dead)worldLen=Math.max(worldLen,P.x+W*2.6,boss.x+W*1.7);
if(veh){P.dir=1;let cruise=sp*1.32;tx=cruise;mv=1;if(keys.left)tx=sp*.55;if(keys.right)tx=sp*1.95;
let ahead=enemies.filter(e=>!e.dead&&!e.boss&&e.x>P.x&&Math.abs(e.y-P.y)<H*.045).sort((a,b)=>a.x-b.x)[0];
if(ahead&&ahead.x-P.x<330*vehU()&&P.z<26)tx=Math.min(tx,Math.max(sp*.55,(ahead.speed||sp)*.88));if(P.brake>0){P.brake--;tx=Math.min(tx,sp*.45)}
let laneStep=H*.052;P.laneT=P.laneT==null?P.y:P.laneT;if(keys.up)P.laneT=Math.max(laneY(0),P.laneT-laneStep*.14);if(keys.down)P.laneT=Math.min(laneY(2),P.laneT+laneStep*.14);ty=(P.laneT-P.y)*.16;
if(frame%3==0)burst(P.x-128*vehU(),P.y-24*vehU(),veh=='jet'?'#b3e5fc':'#ffb74d',2)}
else{if(keys.left){tx=-sp;P.dir=-1;mv=1}if(keys.right){tx=sp;P.dir=1;mv=1}if(keys.up)ty=-sp*.62;if(keys.down)ty=sp*.62}
if(P.dash>0){P.dash--;tx=P.dir*sp*2.6;burst(P.x,P.y-70,P.armored?'#ffd54f':'#90caf9',2)}
P.vx+=(tx-P.vx)*.22;P.vy+=(ty-P.vy)*.22;P.x+=P.vx;P.y+=P.vy;
if(mv||Math.abs(P.vx)>.6)P.walk+=.13+Math.abs(P.vx)*.012;let arenaLock=!veh&&enemies.some(e=>!e.dead);let maxX=arenaLock?gate+W*.62:worldLen-45;P.x=Math.max(45,Math.min(maxX,P.x));P.y=veh?Math.max(laneY(0),Math.min(laneY(2),P.y)):Math.max(H*.65,Math.min(H*.76,P.y));if(veh&&P.laneT!=null)P.laneT=Math.max(laneY(0),Math.min(laneY(2),P.laneT));
cam+=((Math.max(0,Math.min(worldLen-W,P.x-W*(veh?.27:.38)-(veh?Math.max(0,P.vx)*4:0))))-cam)*(veh?.11:.08);
if(veh)cam=Math.max(0,Math.min(worldLen-W,Math.max(P.x-W*.45,Math.min(P.x-W*.18,cam))));
if(!arenaLock&&mode=='play'&&enemies.every(e=>e.dead||e.hp<=0)){if(wave<WAVES&&P.x>gate+W*.30){gate=Math.min(worldLen-W*.9,gate+W*.92);spawnWave()}else if(wave>=WAVES&&!boss&&P.x>worldLen-W*1.05){gate=worldLen-W*.9;spawnBoss()}}
if(advanceMsg>0)advanceMsg--;
pickups=pickups.filter(pk=>{pk.l--;if(Math.abs(pk.x-P.x)<(STAGES[stage].vehicle?105*vehU():58)&&Math.abs(pk.y-P.y)<(STAGES[stage].vehicle?95:70)){if(pk.kind=='hp'){P.hp=Math.min(P.max,P.hp+34);msg='+ VIDA';burst(P.x,P.y-90,'#69f0ae',26)}else{P.armor=Math.min(100,P.armor+34);msg='+ ENERGIA DA ARMADURA';burst(P.x,P.y-90,'#ffd54f',26)}msgT=80;beep(990,.16,'sine',.14);return false}return pk.l>0});
dmgNums=dmgNums.filter(d=>{d.y-=1.5;return --d.l>0});
if(P.z>0||P.vz>0){P.z+=P.vz;P.vz-=1.15;if(P.z<=0){P.z=0;P.vz=0;P.land=8;burst(P.x,P.y,'#cfd8dc',8)}}if(P.land>0)P.land--
if(P.atk>0)P.atk--;if(P.hurt>0)P.hurt--;if(P.special>0){P.special--;let t=105-P.special;if(t<48&&frame%2==0)burst(P.x+P.dir*(30+Math.random()*70),P.y-70-Math.random()*150,t%4?'#ffd54f':'#fff',5);if(t==48){flash=34;shake=28;projs.push({x:P.x+P.dir*80,y:P.y-115,vx:P.dir*17*(W/900),l:95,special:true});enemies.forEach(e=>{if(!e.dead&&Math.sign(e.x-P.x)==P.dir&&Math.abs(e.y-P.y)<95)hitEnemy(e,e.boss?95:130)});burst(P.x+P.dir*160,P.y-115,'#fff59d',120)}if(t>48&&frame%3==0)burst(P.x+P.dir*(120+(t-48)*14),P.y-115+(Math.random()-.5)*90,'#ffd54f',8)}if(P.armored>0){P.armored--;if(frame%4==0)burst(P.x+(Math.random()-.5)*70,P.y-Math.random()*150,'#ffd54f',2)}
enemies=enemies.filter(e=>!(e.dead&&--e.dead<=0));
enemies.forEach(e=>{if(e.dead||e.hp<=0)return;if(P.special>57&&frame%3)return;if(e.hurt>0)e.hurt--;if(e.flash>0)e.flash--;e.cool--;let dx=P.x-e.x,dy=P.y-e.y;e.dir=STAGES[stage].vehicle?1:(dx>0?1:-1);
if(STAGES[stage].vehicle){let u=vehU();if(e.ramCool>0)e.ramCool--;e.weave+=.018;
let gap=e.x-P.x,targetSpeed=e.speed;
if(gap>W*.95)targetSpeed*=.55;else if(gap<210*u)targetSpeed*=1.28;
if(e.boss){let frac=e.hp/e.max;e.phase=frac<.35?2:frac<.7?1:0;let desired=W*.46;targetSpeed=Math.max(sp*.45,Math.min(sp*2.05,P.vx-(gap-desired)*.018+e.phase*.18));if(gap>W*.82)targetSpeed=Math.min(targetSpeed,sp*.62);if(gap<250*u)targetSpeed=Math.max(targetSpeed,sp*1.55);
 if(e.phase>=1&&e.summoned<e.phase){e.summoned++;msg='O CHEFE CHAMA REFORÇOS!';msgT=100;spawnEnemy(0);spawnEnemy(2)}
 if(e.cool<=0&&gap>120*u&&gap<W*.95){e.atk=20;e.cool=(e.phase==2?58:82)+Math.random()*28;
  if(Math.random()<.55){for(let i=-1;i<=1;i++)projs.push({x:e.x-105*u,y:e.y-82*u+i*30*u,vx:-(8+stage*.6)*(W/900),vy:i*.8,l:105,enemy:true,veh:true})}
  else{e.laneT=laneY(Math.max(0,Math.min(2,(e.lane||1)+(Math.random()<.5?-1:1))));e.lane=Math.round((e.laneT/H-.665)/.052)}}}
else{
 if(frame%150==0&&Math.random()<.5){let nl=Math.max(0,Math.min(2,(e.lane||1)+(Math.random()<.5?-1:1)));e.lane=nl;e.laneT=laneY(nl)}
 if(e.cool<=0&&gap>150*u&&gap<W*.9&&Math.abs(dy)<H*.07){e.atk=18;e.cool=165+Math.random()*80;projs.push({x:e.x-92*u,y:e.y-80*u,vx:-8.2*(W/900),l:100,enemy:true,veh:true});beep(500,.07,'square',.05)}}
e.x+=targetSpeed;if(e.boss)e.x=Math.max(P.x+205*u,Math.min(P.x+W*.68,e.x));let desiredY=(e.laneT!=null?e.laneT:e.y)+Math.sin(e.weave)*5;e.y+=(desiredY-e.y)*.055;e.walk+=.16;
if(e.atk>0)e.atk--;
if(Math.abs(e.x-P.x)<178*u&&Math.abs(e.y-P.y)<H*.04&&P.z<30&&e.ramCool<=0){e.ramCool=75;if(P.dash>0){hitEnemy(e,e.boss?34:55);burst(e.x,e.y-70,'#ffd54f',30)}else{hurtPlayer(e.boss?13:8);P.vx*=.2;P.brake=28;e.x+=165*u;burst(P.x+80*u,P.y-60,'#ff7043',24)}}
return}
if(e.tele>0){e.tele--;if(e.tele==0){if(e.charge){e.x+=e.dir*W*.30;burst(e.x,e.y-80,STAGES[stage].accent,30);if(Math.abs(P.x-e.x)<130&&Math.abs(P.y-e.y)<62)hurtPlayer(20+stage*3);e.charge=0}else if(Math.abs(P.x-e.x)<(e.boss?135:108)&&Math.abs(P.y-e.y)<58)hurtPlayer(e.boss?17+stage*2:9+stage*2)}}
else if(e.boss){let frac=e.hp/e.max;e.phase=frac<.35?2:frac<.7?1:0;
 if(e.phase>=1&&e.summoned<e.phase){e.summoned++;msg='O CHEFE CHAMA REFORÇOS!';msgT=110;for(let i=0;i<2;i++)spawnEnemy()}
 if(Math.abs(dx)>150||Math.abs(dy)>30){e.x+=Math.sign(dx)*e.speed*(1+e.phase*.25);e.y+=Math.sign(dy)*e.speed*.5;e.walk+=.15}
 else if(e.cool<=0){let r=Math.random();e.atk=22;e.cool=(e.phase==2?52:74)+Math.random()*30;
  if(r<.34){e.tele=26;e.charge=1;beep(90,.3,'sawtooth',.16)}
  else if(r<.68){for(let i=-1;i<=1;i++)projs.push({x:e.x+e.dir*70,y:e.y-115+i*36,vx:e.dir*(8.5+stage)*(W/900),vy:i*1.1,l:110,enemy:true})}
  else e.tele=18}}
else if(e.kind==1&&stage>=1&&Math.abs(dx)>240&&Math.abs(dx)<620&&e.cool<=0){e.atk=20;e.cool=130+Math.random()*60;projs.push({x:e.x+e.dir*55,y:e.y-105,vx:e.dir*7.5*(W/900),l:100,enemy:true});beep(520,.09,'square',.06)}
else if(Math.abs(dx)>(e.kind?86:68)||Math.abs(dy)>28){let hop=e.kind==0&&Math.abs(dx)<300?1.35:1;e.x+=Math.sign(dx)*e.speed*hop;e.y+=Math.sign(dy)*e.speed*.55;e.walk+=.17}
else if(e.cool<=0){e.atk=18;e.tele=e.kind?20:14;e.cool=86+Math.random()*55}
if(e.atk>0)e.atk--});
for(let i=0;i<enemies.length;i++)for(let j=i+1;j<enemies.length;j++){let a=enemies[i],b=enemies[j];if(a.dead||b.dead)continue;let dx=b.x-a.x,dy=b.y-a.y;let sep=STAGES[stage].vehicle?235*vehU():86;if(Math.abs(dx)<sep&&Math.abs(dy)<(STAGES[stage].vehicle?H*.045:34)){let push=(sep-Math.abs(dx))*.09*(dx>=0?1:-1);if(STAGES[stage].vehicle){if(dx>=0)b.x+=Math.abs(push);else a.x+=Math.abs(push)}else{a.x-=push;b.x+=push}if(STAGES[stage].vehicle){if(a.lane==b.lane){b.lane=b.lane<2?b.lane+1:b.lane-1;b.laneT=laneY(b.lane)}}else{a.y-=dy*.02;b.y+=dy*.02}}}
projs=projs.filter(p=>{p.x+=p.vx;if(p.vy)p.y+=p.vy;p.l--;let u=vehU();
if(p.enemy){let hitY=p.veh?(P.y-P.z-82*u):(P.y-100),hitR=p.veh?88*u:75;if(Math.abs(p.x-P.x)<(p.veh?105*u:48)&&Math.abs(p.y-hitY)<hitR&&P.z<95*u){hurtPlayer(p.veh?9:15);return false}}
else enemies.forEach(e=>{let ey=p.veh?(e.y-82*u):(e.y-100);if(!e.dead&&Math.abs(p.x-e.x)<(p.veh?(e.boss?135:108)*u:62)&&Math.abs(p.y-ey)<(p.veh?92*u:90)){hitEnemy(e,p.special?70:42);p.l=0}});
return p.l>0&&p.x>cam-160&&p.x<cam+W+220});
parts=parts.filter(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.45;return --p.l>0});pollPad()}
function spriteCrop(img,pose,px,py,size,dir,crop){if(!img||!img.complete||!img.width)return;x.imageSmoothingEnabled=false;let c=pose%4,r=(pose/4)|0,cell=img.width/4;x.save();x.translate(px,py);x.scale(dir,1);x.drawImage(img,c*cell,r*cell,cell,cell*crop,-size/2,-size*crop,size,size*crop);x.restore()}
function vehWheel(wx,wy,r,trim){x.fillStyle='#07090f';x.beginPath();x.arc(wx,wy,r,0,7);x.fill();
x.strokeStyle='#1c2430';x.lineWidth=r*.34;x.beginPath();x.arc(wx,wy,r*.82,0,7);x.stroke();
x.strokeStyle=trim;x.lineWidth=3.5;x.beginPath();x.arc(wx,wy,r*.96,0,7);x.stroke();
x.strokeStyle='#b0bec5';x.lineWidth=3;for(let i=0;i<5;i++){let a=frame*.5+i*1.257;x.beginPath();x.moveTo(wx,wy);x.lineTo(wx+Math.cos(a)*r*.72,wy+Math.sin(a)*r*.72);x.stroke()}
x.fillStyle='#eceff1';x.beginPath();x.arc(wx,wy,r*.20,0,7);x.fill();x.fillStyle='#37474f';x.beginPath();x.arc(wx,wy,r*.09,0,7);x.fill()}
function drawRiderSprite(img,pose,px,py,size,dir,crop,lean,yOff){if(!img||!img.complete||!img.width)return;x.imageSmoothingEnabled=false;let c=pose%4,r=(pose/4)|0,cell=img.width/4;
x.save();x.translate(px,py);x.scale(dir,1);x.rotate(lean||0);x.drawImage(img,c*cell+cell*.04,r*cell+cell*(yOff||.02),cell*.92,cell*crop,-size/2,-size*crop,size,size*crop);x.restore()}
function drawAlienRider(e,px,py,size){let img=AS[e.sheet];if(!img||!img.complete||!img.width)return;x.imageSmoothingEnabled=false;
let cw=img.width/4,ch=img.height/e.alien.rows,pose=e.atk>8?2:0,crop=.55;
x.save();x.translate(px,py);x.rotate(e.dead?-.55:.07);if(e.dead)x.globalAlpha=.75;x.drawImage(img,pose*cw+cw*.05,e.alien.row*ch+ch*.02,cw*.90,ch*crop,-size/2,-size*(ch/cw)*crop,size,size*(ch/cw)*crop);x.restore()}
function drawVehicle(kind,px,py,sc,body,trim,dir,rider,armCol,handCol){
x.save();x.translate(px,py);x.scale(dir*sc,sc);let bob=Math.sin(frame*.32+px*.008)*1.6;x.translate(0,bob);
let dark='#10141d',metal='#455a64',light='#cfd8dc';
function poly(pts,fill){x.fillStyle=fill;x.beginPath();x.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)x.lineTo(pts[i][0],pts[i][1]);x.closePath();x.fill()}
function line(pts,col,w){x.strokeStyle=col;x.lineWidth=w;x.lineCap='round';x.lineJoin='round';x.beginPath();x.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)x.lineTo(pts[i][0],pts[i][1]);x.stroke()}
if(kind=='moto'){
 // escapamento + chama atras
 let fl=16+Math.random()*22;x.fillStyle='#ff7043';x.beginPath();x.moveTo(-118,-30);x.lineTo(-118-fl,-24);x.lineTo(-118,-18);x.closePath();x.fill();
 x.fillStyle='#ffd54f';x.beginPath();x.moveTo(-118,-28);x.lineTo(-118-fl*.55,-24);x.lineTo(-118,-20);x.closePath();x.fill();
 line([[-118,-24],[-58,-30],[-18,-38]],'#78909c',11);line([[-118,-27],[-58,-33]],light,3);
 vehWheel(-84,-30,30,trim);
 line([[-84,-30],[-28,-52]],metal,9);line([[-84,-30],[-44,-78]],dark,7);
 if(rider)rider();
 // motor + carenagem sobre as pernas do piloto
 poly([[-46,-58],[18,-62],[42,-34],[22,-14],[-34,-14],[-54,-34]],dark);
 x.fillStyle=metal;x.beginPath();x.arc(-4,-36,17,0,7);x.fill();x.fillStyle=dark;x.beginPath();x.arc(-4,-36,10,0,7);x.fill();
 poly([[-72,-84],[-18,-96],[34,-92],[78,-66],[92,-38],[58,-30],[30,-58],[-8,-66],[-52,-62],[-78,-66]],body);
 poly([[-6,-94],[34,-92],[50,-80],[12,-76],[-20,-82]],trim);
 poly([[34,-92],[78,-66],[92,-38],[66,-34],[44,-62]],body);
 x.fillStyle='rgba(255,255,255,.28)';poly([[-8,-90],[30,-88],[48,-76],[6,-76]],'rgba(255,255,255,.28)');
 // banco
 poly([[-78,-88],[-34,-96],[-12,-88],[-30,-80],[-72,-79]],'#11151d');
 // garfo, roda dianteira, guidao, farol
 line([[62,-84],[92,-30]],metal,8);line([[52,-80],[84,-30]],dark,6);
 vehWheel(94,-30,30,trim);
 line([[58,-88],[76,-112],[98,-108]],light,6);line([[76,-112],[70,-122]],dark,7);if(armCol){line([[24,-104],[50,-108],[74,-111]],armCol,8);x.fillStyle=handCol||armCol;x.beginPath();x.arc(76,-111,6,0,7);x.fill()}
 x.fillStyle='#fff59d';x.shadowColor='#ffd54f';x.shadowBlur=18;x.beginPath();x.arc(88,-70,9,0,7);x.fill();x.shadowBlur=0;
 let beam=x.createLinearGradient(96,0,190,0);beam.addColorStop(0,'rgba(255,241,160,.34)');beam.addColorStop(1,'rgba(255,241,160,0)');x.fillStyle=beam;x.beginPath();x.moveTo(96,-76);x.lineTo(196,-52);x.lineTo(196,-18);x.lineTo(96,-62);x.closePath();x.fill();
}else{
 // esteira / spray atras
 x.fillStyle='rgba(186,230,253,.80)';for(let i=0;i<4;i++){x.beginPath();x.ellipse(-112-i*30,-10-i*4,34-i*5,7,0,0,7);x.fill()}
 x.fillStyle='rgba(255,255,255,.75)';for(let i=0;i<7;i++){x.beginPath();x.arc(-104-i*17,-16-((i*13+frame)%22),3.5,0,7);x.fill()}
 poly([[-112,-34],[-70,-58],[30,-62],[104,-42],[118,-24],[84,-8],[-78,-6],[-112,-16]],dark);
 if(rider)rider();
 // casco sobre as pernas
 poly([[-108,-34],[-58,-62],[36,-66],[96,-52],[124,-30],[88,-12],[-76,-10],[-110,-20]],body);
 poly([[-40,-64],[36,-66],[64,-54],[-8,-50],[-56,-54]],trim);
 poly([[36,-66],[96,-52],[124,-30],[90,-18],[54,-46]],body);
 x.fillStyle='rgba(255,255,255,.30)';poly([[-14,-62],[32,-63],[50,-54],[2,-52]],'rgba(255,255,255,.30)');
 poly([[-64,-52],[-6,-54],[16,-34],[-38,-30],[-66,-38]],'#10141d');
 poly([[-76,-78],[-30,-86],[-6,-78],[-24,-68],[-70,-68]],'#11151d');
 line([[48,-76],[72,-104],[96,-98]],light,6);line([[72,-104],[66,-114]],dark,7);if(armCol){line([[24,-102],[48,-104],[70,-103]],armCol,8);x.fillStyle=handCol||armCol;x.beginPath();x.arc(72,-103,6,0,7);x.fill()}
 x.fillStyle='#e1f5fe';x.shadowColor='#4fc3f7';x.shadowBlur=14;x.beginPath();x.arc(102,-42,7,0,7);x.fill();x.shadowBlur=0;
 x.fillStyle='rgba(255,255,255,.9)';x.beginPath();x.ellipse(86,-6,48,8,0,0,7);x.fill();
 x.fillStyle='rgba(125,211,252,.65)';x.beginPath();x.ellipse(-40,-3,72,6,0,0,7);x.fill();
}
x.restore()}
function drawFighter(e){let sx=e.x-cam;if(sx<-320||sx>W+320)return;let size=e.boss?Math.min(470,H*.64,W*.58):Math.min(242,H*.38);shadow(sx,e.y+8,size*.34);
if(e.tele>0){x.save();x.globalAlpha=.35+.4*Math.abs(Math.sin(frame*.5));x.strokeStyle='#ff1744';x.lineWidth=4;x.beginPath();x.ellipse(sx,e.y+6,size*.42,size*.10,0,0,7);x.stroke();x.fillStyle='#ff1744';x.font='900 34px Arial';x.textAlign='center';x.fillText('!',sx,STAGES[stage].vehicle?e.y-180*vehU():e.y-size-26);x.textAlign='left';x.restore()}
let pose=e.dead?13:e.hurt>4?11:e.atk>8?6+((frame>>3)%2):Math.abs(P.x-e.x)>72?1+((e.walk|0)%3):0;
let veh=STAGES[stage].vehicle;
if(veh){let u=vehU(),vsc=(e.boss?1.05:.88)*u;
x.save();if(e.flash>0){x.shadowColor='#fff';x.shadowBlur=22}
drawVehicle(veh,sx,e.y+4,vsc,e.boss?'#4a148c':'#37474f',STAGES[stage].accent,1,()=>{
 if(e.alien)drawAlienRider(e,-20,-50,218*(e.alien.sc||1));
 else drawRiderSprite(AS[e.sheet],pose,-20,-46,224,1,.52,.07)},e.boss?'#8d6e63':'#14532d');x.restore()}
else{x.save();if(e.boss){x.shadowColor=STAGES[stage].accent;x.shadowBlur=8}if(e.flash>0){x.shadowColor='#fff';x.shadowBlur=26}if(e.alien)alienSprite(e,sx,e.y,size*(e.alien.sc||1),1);else spriteCrop(AS[e.sheet],pose,sx,e.y,size,e.dir,1);x.restore()}
if(e.boss){x.save();x.globalAlpha=.22+.12*Math.sin(frame*.12);x.strokeStyle=STAGES[stage].accent;x.lineWidth=3;x.beginPath();x.ellipse(sx,e.y+6,size*.42,size*.09,0,0,7);x.stroke();x.restore()}
if(!e.boss){let u=vehU();if(STAGES[stage].vehicle)bar(sx-38*u,e.y-178*u,76*u,8,e.hp,e.max,'#ef5350','');else bar(sx-42,e.y-size-14,84,9,e.hp,e.max,'#ef5350','')}}

function drawMorph(){if(!P.morph)return;let t=170-P.morph,p=t/170,cx=W/2,ground=H*.88,size=W>H?Math.min(H*.76,W*.66):Math.min(H*.62,W*.94),humanA=t<105?1-Math.max(0,(t-62)/43):0;
x.save();x.fillStyle=`rgba(3,5,18,${Math.min(.82,t/28*.82)})`;x.fillRect(0,0,W,H);
// raios de energia originais atras do heroi
x.save();x.translate(cx,ground-size*.48);x.globalCompositeOperation='lighter';for(let i=0;i<28;i++){let a=i/28*6.283+frame*.012,len=size*(.62+.28*Math.sin(frame*.18+i*2.1));x.strokeStyle=i%3?'rgba(255,183,0,.34)':'rgba(255,255,255,.48)';x.lineWidth=i%3?5:3;x.beginPath();x.moveTo(Math.cos(a)*size*.12,Math.sin(a)*size*.12);x.lineTo(Math.cos(a)*len,Math.sin(a)*len);x.stroke()}for(let i=0;i<3;i++){x.strokeStyle=`rgba(255,213,79,${.75-i*.18})`;x.lineWidth=6-i;x.beginPath();x.ellipse(0,size*.42,size*(.34+i*.10)+Math.sin(frame*.16+i)*8,size*(.075+i*.018),0,0,7);x.stroke()}x.restore();
// pilar de luz
let lg=x.createLinearGradient(cx-size*.28,0,cx+size*.28,0);lg.addColorStop(0,'rgba(255,213,79,0)');lg.addColorStop(.5,`rgba(255,244,180,${.20+.35*Math.sin(Math.min(1,t/105)*3.14)})`);lg.addColorStop(1,'rgba(255,213,79,0)');x.fillStyle=lg;x.fillRect(cx-size*.28,0,size*.56,ground);
shadow(cx,ground+8,size*.34);
if(humanA>0){x.save();x.globalAlpha=humanA;x.shadowColor='#fff';x.shadowBlur=18;let rise=t<42?Math.sin(t/42*3.14)*size*.035:0;sprite(AS['heroi-humano'],15,cx,ground-rise,size*.92,1);x.restore()}
// pecas da armadura voando e encaixando em sequencia
let img=AS['heroi-armadura'];if(img&&img.complete&&img.width&&t>=28&&t<118){let cell=img.width/4,sx0=3*cell,sy0=3*cell;let pieces=[[.16,.76,.78,.24,-1,28],[.20,.56,.70,.25,1,42],[.14,.34,.78,.30,-1,56],[.05,.24,.42,.34,1,70],[.58,.18,.42,.34,-1,82],[.30,.06,.48,.30,1,94]];
pieces.forEach(q=>{let lt=(t-q[5])/18;if(lt<0)return;lt=Math.min(1,lt);let e=1-Math.pow(1-lt,3),as=size*1.48,dw=as*q[2],dh=as*q[3],tx=cx-as/2+as*q[0],ty=ground-as+as*q[1],fx=cx+q[4]*W*.48,fy=ty-size*.22,px=fx+(tx-fx)*e,py=fy+(ty-fy)*e-Math.sin(e*3.14)*size*.10;x.save();x.globalCompositeOperation='lighter';x.strokeStyle='rgba(255,213,79,.75)';x.lineWidth=4;x.beginPath();x.moveTo(px+dw/2-q[4]*70,py+dh/2);x.lineTo(px+dw/2,py+dh/2);x.stroke();x.globalCompositeOperation='source-over';x.shadowColor='#ffd54f';x.shadowBlur=22;x.imageSmoothingEnabled=false;x.drawImage(img,sx0+q[0]*cell,sy0+q[1]*cell,q[2]*cell,q[3]*cell,px,py,dw,dh);if(lt>0.92&&lt<1){x.fillStyle='rgba(255,255,255,.55)';x.fillRect(px,py,dw,dh)}x.restore()})}
if(t>=105){let q=Math.min(1,(t-105)/18),pop=1+Math.sin(q*3.14)*.10;x.save();x.globalAlpha=q;x.shadowColor='#ffd54f';x.shadowBlur=42;sprite(AS['heroi-armadura'],15,cx,ground,size*1.48*pop,1);x.restore();
x.save();x.globalCompositeOperation='lighter';for(let i=0;i<36;i++){let a=i/36*6.283+frame*.03,r=size*(.28+q*.48);x.fillStyle=i%3?'#ffd54f':'#fff';x.beginPath();x.arc(cx+Math.cos(a)*r,ground-size*.48+Math.sin(a)*r*.72,i%5?3:5,0,7);x.fill()}x.restore()}
// barras de cinema + chamada
x.fillStyle='#000';x.fillRect(0,0,W,H*.075);x.fillRect(0,H*.925,W,H*.075);x.textAlign='center';let label=t<52?'NÚCLEO DE AÇO...':t<105?'ARMADURA SE FORMANDO!':'HERO OF STEEL!';x.font=`900 ${Math.min(44,Math.max(24,W*.045))}px Arial Black`;x.lineWidth=8;x.strokeStyle='#000';x.strokeText(label,cx,H*.155);x.fillStyle='#ffd54f';x.shadowColor='#ff8f00';x.shadowBlur=20;x.fillText(label,cx,H*.155);x.shadowBlur=0;x.textAlign='left';x.restore()}

function drawPlayer(){let sx=P.x-cam,size=STAGES[stage].vehicle?Math.min(250,H*.32,W*.60):Math.min(295,H*.44);shadow(sx,P.y+8,size*.34*(1-Math.min(.5,P.z/300)));
let pose=P.hurt>7?12:P.atk>4?(P.atkType=='special'?(P.special>57?7:P.special>30?5:15):P.atkType=='energy'?14:P.atkType=='airpunch'?5:P.atkType=='airkick'?6:P.atkType=='kick'?10+(P.alt%2):8+(P.alt%2)):P.z>8?4:(keys.left||keys.right||keys.up||keys.down)?1+((P.walk|0)%3):0;
x.save();if(P.invuln>0&&frame%6<3)x.globalAlpha=STAGES[stage].vehicle?.68:.45;if(P.armored){x.shadowColor='#ffd54f';x.shadowBlur=STAGES[stage].vehicle?6:14}
let veh=STAGES[stage].vehicle;
if(veh){let u=vehU(),rpose=P.hurt>7?12:P.atk>4?pose:4;
drawVehicle(veh,sx,P.y-P.z+4,.98*u,P.armored?'#7f1d1d':'#b71c1c',P.armored?'#ffd54f':'#ffb300',1,()=>{
 drawRiderSprite(AS[P.armored?'heroi-armadura':'heroi-humano'],rpose,-18,-46,P.armored?238:228,1,.52,.09,P.armored?.30:.02)},P.armored?'#f5f5f5':'#b71c1c','#f2c49b')}
else sprite(AS[P.armored?'heroi-armadura':'heroi-humano'],pose,sx,P.y-P.z,P.armored?size*1.72:size,P.dir);x.restore();
if(P.special>0){let t=105-P.special;x.save();x.fillStyle=`rgba(5,8,20,${t<48?.34:.16})`;x.fillRect(0,0,W,H);let cx=sx+P.dir*55,cy=P.y-135;x.globalCompositeOperation='lighter';for(let i=0;i<3;i++){x.strokeStyle=i?'rgba(255,213,79,.75)':'rgba(255,255,255,.95)';x.lineWidth=5-i;x.beginPath();x.arc(cx,cy,38+t*(t<48?1.7:3.2)+i*22,frame*.08+i,frame*.08+4.6+i);x.stroke()}for(let i=0;i<18;i++){let a=i/18*6.28+frame*.05,r=65+((t*7+i*31)%150);x.strokeStyle='rgba(255,213,79,.8)';x.lineWidth=3;x.beginPath();x.moveTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r*.62);x.lineTo(cx+Math.cos(a)*(r+34),cy+Math.sin(a)*(r+34)*.62);x.stroke()}if(t>=48){let len=(t-48)*22;x.fillStyle='rgba(255,213,79,.28)';x.beginPath();x.moveTo(sx,P.y-190);x.lineTo(sx+P.dir*len,P.y-150);x.lineTo(sx+P.dir*len,P.y-55);x.lineTo(sx,P.y-45);x.closePath();x.fill()}x.restore()}
if(flash>0){x.fillStyle=`rgba(255,213,79,${flash/70})`;x.fillRect(0,0,W,H);x.strokeStyle='#fff';x.lineWidth=8;x.beginPath();x.arc(sx,P.y-110,(45-flash)*7,0,7);x.stroke()}}
function round(a,b,w,h,r){x.beginPath();x.roundRect(a,b,w,h,r);x.fill()}
function wrap(t,px,py,max,lh){let words=t.split(' '),line='',yy=py;words.forEach(w=>{if(x.measureText(line+w).width>max){x.fillText(line,px,yy);line='';yy+=lh}line+=w+' '});x.fillText(line,px,yy)}
function draw(){x.save();if(shake)x.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);bg();
if(mode=='menu'){if(TITLE.complete&&TITLE.width){x.imageSmoothingEnabled=true;let sc=Math.max(W/TITLE.width,H/TITLE.height)*1.03,dw=TITLE.width*sc,dh=TITLE.height*sc;let focus=W>H?.5:.38,tdx=Math.min(0,Math.max(W-dw,W/2-dw*focus))+Math.sin(frame*.004)*W*.008;x.drawImage(TITLE,tdx,H-dh+(W>H?H*.14:0),dw,dh)}
let mg=x.createLinearGradient(0,0,0,H);mg.addColorStop(0,'rgba(0,0,0,.58)');mg.addColorStop(.38,'rgba(0,0,0,.05)');mg.addColorStop(.78,'rgba(0,0,0,.08)');mg.addColorStop(1,'rgba(0,0,0,.72)');x.fillStyle=mg;x.fillRect(0,0,W,H);
for(let i=0;i<55;i++){let ex=(i*173+frame*(.7+(i%3)*.35))%W,ey=H-((i*97+frame*(1.1+(i%4)*.4))%(H*.9));x.fillStyle=i%3?'#ffb74d':'#fff59d';x.globalAlpha=.25+.55*Math.abs(Math.sin(frame*.07+i));x.fillRect(ex,ey,3,3)}x.globalAlpha=1;
x.textAlign='center';x.font=`900 ${W>H?Math.min(110,H*.125):Math.min(78,W*.095)}px Georgia,serif`;x.lineWidth=14;x.strokeStyle='#160b02';x.strokeText('HERO OF STEEL',W/2,H*(W>H?.185:.20));let g=x.createLinearGradient(0,H*.08,0,H*.21);g.addColorStop(0,'#ffffff');g.addColorStop(.42,'#ffe082');g.addColorStop(.72,'#ffb300');g.addColorStop(1,'#8d4e00');x.fillStyle=g;x.shadowColor='#ff8f00';x.shadowBlur=24;x.fillText('HERO OF STEEL',W/2,H*(W>H?.185:.20));x.shadowBlur=0;
x.font='900 19px Arial';x.fillStyle='#fff';x.strokeStyle='#000';x.lineWidth=5;x.strokeText('A CIDADE CAIU. EU CONTINUO DE PÉ.',W/2,H*(W>H?.24:.255));x.fillText('A CIDADE CAIU. EU CONTINUO DE PÉ.',W/2,H*(W>H?.24:.255));
let pulse=1+.025*Math.sin(frame*.09);x.save();x.translate(W/2,H*.655);x.scale(pulse,pulse);x.fillStyle='rgba(183,28,28,.94)';round(-145,-31,290,62,18);x.strokeStyle='#ffd54f';x.lineWidth=3;x.stroke();x.fillStyle='#fff';x.font='900 31px Arial';x.fillText('▶ JOGAR',0,11);x.restore();
for(let i=0;i<8;i++){let bx=W/2+((i%4)-1.5)*105,by=H*(i<4?.748:.838);x.save();x.globalAlpha=i<=unlocked?1:.35;x.fillStyle=i==0?'rgba(255,143,0,.92)':'rgba(10,16,28,.85)';round(bx-46,by-17,92,34,14);x.strokeStyle='#ffd54f';x.lineWidth=2;x.stroke();x.fillStyle='#fff';x.font='900 16px Arial';x.fillText(i<=unlocked?'FASE '+(i+1)+(STAGES[i].vehicle=='moto'?' 🏍':STAGES[i].vehicle=='jet'?' 🌊':''):'🔒 '+(i+1),bx,by+6);x.restore()}
x.fillStyle='rgba(255,255,255,.92)';x.font='900 16px Arial';x.fillText('DIFICULDADE: '+DIFF[difficulty].nm+'  (toque para trocar)',W/2,H*.925);
x.fillStyle='rgba(255,255,255,.82)';x.font='700 12px Arial';x.fillText('JWJ Produções',W/2,H*.978);x.textAlign='left'}
else if(mode=='ending'){let texts=['O Imperador Vorak caiu. A Fortaleza Violeta silenciou.','A armadura se desfez em luz sobre a cidade.','O porto voltou a trabalhar sem medo.','O mercado neon acendeu suas luzes outra vez.','Rafael guardou o núcleo de aço... até a próxima ameaça.','HERO OF STEEL — FIM'];
let img=ENDIMG[ending],p=Math.min(1,endingT/360),ease=p*p*(3-2*p);
if(img&&img.complete&&img.width){x.imageSmoothingEnabled=true;let sc=Math.max(W/img.width,H/img.height)*(1.05+.09*ease),dw=img.width*sc,dh=img.height*sc,dir=ending%2?1:-1,px=(W-dw)/2+dir*(ease-.5)*W*.045,py=(H-dh)/2+(ending%3-1)*ease*H*.018;x.drawImage(img,px,py,dw,dh)}
let vg2=x.createRadialGradient(W/2,H*.45,Math.min(W,H)*.32,W/2,H*.5,Math.max(W,H)*.78);vg2.addColorStop(0,'rgba(0,0,0,0)');vg2.addColorStop(1,'rgba(0,0,0,.45)');x.fillStyle=vg2;x.fillRect(0,0,W,H);
if(ending==0||ending==1||ending==5){let pose=ending==0?7:ending==1?0:15,hs=Math.min(H*1.02,W*.80),hx=W*(W>H?.27:.36)+(ending==5?ease*W*.025:-ease*W*.015),hy=H*.815+Math.sin(frame*.04)*4;shadow(hx,hy+6,hs*.30);x.save();if(ending==1)x.globalAlpha=.96-.38*ease;x.shadowColor=ending==0?'#e040fb':'#ffd54f';x.shadowBlur=44;sprite(AS['heroi-armadura'],pose,hx,hy,hs,1);x.restore()}
for(let i=0;i<70;i++){let ex=(i*173+frame*(.5+(i%3)*.3))%W,ey=H-((i*97+frame*(1+(i%4)*.45))%(H*.92));x.fillStyle=ending==0?(i%3?'#e040fb':'#b388ff'):(i%3?'#ffd54f':'#fff59d');x.globalAlpha=.22+.55*Math.abs(Math.sin(frame*.07+i));x.beginPath();x.arc(ex,ey,i%5?2.2:3.6,0,7);x.fill()}x.globalAlpha=1;
let sweep=((endingT%180)/180)*W*1.4-W*.2,sg=x.createLinearGradient(sweep,0,sweep+W*.22,0);sg.addColorStop(0,'rgba(255,213,79,0)');sg.addColorStop(.5,'rgba(255,213,79,.10)');sg.addColorStop(1,'rgba(255,213,79,0)');x.fillStyle=sg;x.fillRect(0,0,W,H);
x.fillStyle='#000';x.fillRect(0,0,W,H*.065);x.fillRect(0,H*.935,W,H*.065);
let ta=Math.min(1,Math.max(0,(endingT-28)/35));x.save();x.globalAlpha=ta;x.translate(0,(1-ta)*18);x.fillStyle='rgba(0,0,0,.68)';round(W*.07,H*.808,W*.86,H*.118,16);x.strokeStyle='rgba(255,213,79,.65)';x.lineWidth=2;x.stroke();x.textAlign='center';x.fillStyle='#fff';x.font=`900 ${Math.min(26,Math.max(18,W*.028))}px Arial`;wrap(texts[ending],W/2,H*.852,W*.78,30);x.restore();
for(let i=0;i<6;i++){x.fillStyle=i==ending?'#ffd54f':'rgba(255,255,255,.45)';x.beginPath();x.arc(W/2+(i-2.5)*22,H*.968,i==ending?6:4,0,7);x.fill()}
x.fillStyle='rgba(255,255,255,.85)';x.font='800 15px Arial';x.textAlign='right';x.fillText('Toque para avançar',W*.97,H*.045);x.textAlign='left';
if(endingT<28){x.fillStyle=`rgba(0,0,0,${1-endingT/28})`;x.fillRect(0,0,W,H)}if(endingT>332){x.fillStyle=`rgba(0,0,0,${(endingT-332)/28})`;x.fillRect(0,0,W,H)}}
else{let all=[...enemies].sort((a,b)=>a.y-b.y);all.forEach(e=>{if(e.y<P.y)drawFighter(e)});drawPlayer();all.forEach(e=>{if(e.y>=P.y)drawFighter(e)});
pickups.forEach(pk=>{let sx=pk.x-cam,by=pk.y-46+Math.sin(frame*.08+pk.bob)*7;x.save();x.shadowColor=pk.kind=='hp'?'#69f0ae':'#ffd54f';x.shadowBlur=10;x.fillStyle=pk.kind=='hp'?'#00c853':'#ffb300';x.beginPath();x.arc(sx,by,21,0,7);x.fill();x.fillStyle='#fff';x.font='900 22px Arial';x.textAlign='center';x.fillText(pk.kind=='hp'?'+':'⚡',sx,by+8);x.textAlign='left';x.restore()});
projs.forEach(p=>{x.save();x.shadowColor=p.enemy?'#e040fb':'#ffd54f';x.shadowBlur=10;x.fillStyle=p.enemy?'#e040fb':'#fff59d';x.beginPath();x.ellipse(p.x-cam,p.y,p.special?46:24,p.special?16:10,0,0,7);x.fill();x.restore()});
parts.forEach(p=>{x.fillStyle=p.c;x.fillRect(p.x-cam,p.y,p.s,p.s)});
dmgNums.forEach(d=>{if(d.x-cam<-40||d.x-cam>W+40)return;x.save();x.globalAlpha=Math.min(1,d.l/22);x.font='900 25px Arial Black';x.textAlign='center';x.lineWidth=5;x.strokeStyle='#000';x.strokeText(d.v,d.x-cam,d.y);x.fillStyle=d.c;x.fillText(d.v,d.x-cam,d.y);x.textAlign='left';x.restore()});
if(advanceMsg>0&&mode=='play'){let ax=W-70+Math.sin(frame*.14)*12;x.save();x.fillStyle='#ffd54f';x.font='900 54px Arial';x.shadowColor='#ff8f00';x.shadowBlur=18;x.fillText('▶',ax,H*.52);x.restore()}
fgLayer();drawMorph();hud();
if(mode=='clear'||mode=='gameover'||mode=='pause'){x.fillStyle='#000b';x.fillRect(0,0,W,H);x.textAlign='center';x.fillStyle='#ffd54f';x.font=`900 ${Math.min(58,W*.08)}px Arial Black`;x.fillText(mode=='clear'?'FASE VENCIDA!':mode=='pause'?'PAUSA':'FIM DE JOGO',W/2,H*.38);x.fillStyle='#fff';x.font='900 24px Arial';x.fillText(mode=='clear'?'Toque para a próxima fase':mode=='pause'?'Toque para continuar':'Toque para tentar de novo',W/2,H*.5);
if(mode=='clear'){x.font='900 22px Arial';x.fillStyle='#ffd54f';let mm=String(Math.floor(stageTime/3600)).padStart(2,'0'),ss=String(Math.floor(stageTime/60)%60).padStart(2,'0');x.fillText('Tempo '+mm+':'+ss+'   •   Combo máx. '+maxCombo+'   •   Pontos '+score.toLocaleString('pt-BR'),W/2,H*.60)}x.textAlign='left'}}
x.restore()}
let lastT=performance.now(),acc=0;
function loop(now){requestAnimationFrame(loop);let dt=Math.min(100,now-lastT);lastT=now;acc+=dt;let steps=0;
while(acc>=1000/60&&steps<3){if(hitstop>0)hitstop--;else update();acc-=1000/60;steps++}
if(steps==3)acc=0;
document.body.className=(mode=='menu'||mode=='ending')?('cine '+mode):'';draw()}
resetPlayer();requestAnimationFrame(loop);
let lastTap={};document.querySelectorAll('#pad button').forEach(b=>{let k=b.dataset.k;b.addEventListener('pointerdown',e=>{e.preventDefault();keys[k]=true;let now=performance.now();if((k=='left'||k=='right')&&now-(lastTap[k]||0)<300&&P.dashCool<=0&&mode=='play'&&!(STAGES[stage].vehicle&&k=='left')){P.dir=STAGES[stage].vehicle?1:(k=='left'?-1:1);P.dash=13;P.dashCool=42;P.invuln=Math.max(P.invuln,15);beep(620,.09,'sine',.1)}lastTap[k]=now});['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>keys[k]=false))});
function bind(id,fn){document.getElementById(id).addEventListener('pointerdown',ev=>{ev.preventDefault();fn()})}
bind('soc',()=>attack('punch'));bind('chu',()=>attack('kick'));bind('pul',()=>{if(P.z==0){P.vz=15;beep(330,.08)}});bind('arm',transform);
document.getElementById('pause').onclick=()=>{if(mode=='play'){mode='pause';audio.pause()}else if(mode=='pause'){mode='play';playMusic(STAGES[stage].music)}};
let snd=document.getElementById('sound');snd.textContent='SOM: '+(sound?'ON':'OFF');snd.onclick=()=>{sound=!sound;localStorage.haSound=sound?'1':'0';snd.textContent='SOM: '+(sound?'ON':'OFF');if(!sound)audio.pause();else if(mode=='play')playMusic(STAGES[stage].music)};
document.getElementById('quality').onclick=()=>{quality=!quality;localStorage.haQuality=quality?'1':'0';resize();if(P)P.y=Math.min(P.y,H*.76)};
cv.addEventListener('pointerdown',e=>{let px=e.clientX/innerWidth*W,py=e.clientY/innerHeight*H;
if(mode=='menu'){if(Math.abs(py-H*.925)<22){difficulty=(difficulty+1)%3;localStorage.haDiff=difficulty;beep(700,.08);return}for(let i=0;i<8;i++)if(i<=unlocked&&Math.abs(px-(W/2+((i%4)-1.5)*105))<52&&Math.abs(py-H*(i<4?.748:.838))<26)return startStage(i);if(Math.abs(px-W/2)<170&&py>H*.59&&py<H*.72)startStage(0)}
else if(mode=='clear')startStage(stage+1);else if(mode=='gameover')startStage(stage);else if(mode=='pause'){mode='play';playMusic(STAGES[stage].music)}
else if(mode=='ending')nextEnding()});
addEventListener('keydown',e=>{let k=e.key.toLowerCase();if(k=='arrowleft'||k=='a')keys.left=true;if(k=='arrowright'||k=='d')keys.right=true;if(k=='arrowup'||k=='w')keys.up=true;if(k=='arrowdown'||k=='s')keys.down=true;
if(k=='shift'&&P.dashCool<=0&&mode=='play'){P.dash=13;P.dashCool=42;P.invuln=Math.max(P.invuln,15)}if(k=='j')attack('punch');if(k=='k')attack('kick');if(k=='l'&&P.z==0)P.vz=15;if(k==' '){e.preventDefault();if(mode=='menu')startStage(0);else if(mode=='ending')nextEnding();else transform()}if(k=='p')document.getElementById('pause').click();if(k=='enter'&&mode=='clear')startStage(stage+1)});
addEventListener('keyup',e=>{let k=e.key.toLowerCase();if(k=='arrowleft'||k=='a')keys.left=false;if(k=='arrowright'||k=='d')keys.right=false;if(k=='arrowup'||k=='w')keys.up=false;if(k=='arrowdown'||k=='s')keys.down=false});
let padPrev=[];function pollPad(){let g=navigator.getGamepads&&[...navigator.getGamepads()].find(Boolean);if(!g)return;
if(g.axes[0]<-.4||g.buttons[14]?.pressed)keys.left=true;if(g.axes[0]>.4||g.buttons[15]?.pressed)keys.right=true;if(g.axes[1]<-.4||g.buttons[12]?.pressed)keys.up=true;if(g.axes[1]>.4||g.buttons[13]?.pressed)keys.down=true;
[2,0,1,3,5].forEach((b,i)=>{if(g.buttons[b]?.pressed&&!padPrev[b]){[()=>attack('punch'),()=>{if(P.z==0)P.vz=15},()=>attack('kick'),transform,()=>{if(P.dashCool<=0){P.dash=13;P.dashCool=42;P.invuln=Math.max(P.invuln,15)}}][i]()}padPrev[b]=g.buttons[b]?.pressed})}
window.__game={startStage,transform,attack,get state(){return{mode,stage,wave,enemies:enemies.length,enemyList:enemies.map(e=>({x:Math.round(e.x),y:Math.round(e.y),hp:Math.round(e.hp),boss:!!e.boss,dead:!!e.dead,lane:e.lane})),boss:!!boss,armor:P.armor,armored:P.armored,morph:P.morph,bossX:boss?Math.round(boss.x):null,bossGap:boss?Math.round(boss.x-P.x):null,hp:P.hp,py:Math.round(P.y),pz:Math.round(P.z),projs:projs.length,ending,endingT,cam:Math.round(cam),px:Math.round(P.x),worldLen:Math.round(worldLen),score,combo:P.combo,pickups:pickups.length}},setArmor(v){P.armor=v},killAll(){[...enemies].forEach(e=>hitEnemy(e,9999))},setKeys(k){Object.assign(keys,k)},jump(){if(P.z==0)P.vz=15}};
let q=new URLSearchParams(location.search);if(q.has('ending')){mode='ending';ending=Math.max(0,Math.min(5,+q.get('ending')));endingT=+(q.get('endingT')||90)}if(q.has('stage')){startStage(+q.get('stage'));if(q.get('boss')){stageRun++;wave=4;enemies=[];spawnBoss()}if(q.has('armor'))P.armor=+q.get('armor');if(q.get('transform'))transform();if(q.get('armored')){P.armored=1500}if(q.get('special')){P.armored=1500;setTimeout(transform,250)}}
if(q.get('test')){let out=[];for(let s=0;s<8;s++){startStage(s);out.push('stage'+s+':enemies'+enemies.length+':music'+STAGES[s].music);P.armor=100;transform();out.push('armored'+(P.armored>0));transform();out.push('proj'+projs.length);wave=2;enemies=[];spawnBoss();out.push('boss'+boss.name);hitEnemy(boss,9999)}setTimeout(()=>{out.push('mode'+mode);document.title=out.join('|');document.body.dataset.test=out.join('|')},1200)}

// Bloqueia menu de selecao/long-press (Copiar/Selecionar tudo) ao segurar controles
['contextmenu','selectstart','dragstart','gesturestart'].forEach(ev=>document.addEventListener(ev,e=>e.preventDefault(),{capture:true}));
document.addEventListener('selectionchange',()=>{const s=getSelection();if(s&&!s.isCollapsed)s.removeAllRanges();});
