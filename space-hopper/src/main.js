import Phaser from "phaser";
const W=960,H=540;
const levels=[
 {name:"سبزآباد",bg:0x101c3b,width:1900,finish:1790,plats:[[0,470,500,70],[580,420,210,28],[860,365,190,28],[1110,430,210,28],[1400,370,180,28],[1640,470,260,70],[350,340,110,24],[760,285,100,24],[1260,300,110,24]],coins:[[220,420],[300,420],[390,290],[650,370],[720,370],[910,315],[990,315],[1180,380],[1470,320],[1530,320],[1710,420],[1780,420]],foes:[[680,390,90],[1020,335,90],[1500,330,75]]},
 {name:"آتش‌فشان",bg:0x25152f,width:2050,finish:1930,plats:[[0,470,380,70],[470,415,150,25],[700,350,150,25],[930,420,170,25],[1190,340,150,25],[1430,400,170,25],[1690,330,150,25],[1900,470,150,70],[330,320,100,22],[830,260,100,22],[1330,250,100,22]],coins:[[180,420],[250,420],[520,365],[750,300],[800,300],[990,370],[1240,290],[1480,350],[1740,280],[1940,420]],foes:[[530,385,65],[980,390,75],[1510,365,75],[1760,295,65]]},
 {name:"یخستان",bg:0x142a50,width:2200,finish:2070,plats:[[0,470,420,70],[500,420,170,25],[750,350,170,25],[1000,430,160,25],[1250,350,170,25],[1510,410,170,25],[1780,330,170,25],[2030,470,170,70],[390,310,90,22],[910,260,100,22],[1410,260,100,22],[1900,250,100,22]],coins:[[160,420],[260,420],[550,370],[800,300],[850,300],[1050,380],[1300,300],[1560,360],[1830,280],[1950,200],[2100,420]],foes:[[580,390,70],[1080,400,65],[1580,380,70],[1850,300,65]]}
];
const api=async(path,opts={})=>{const r=await fetch(path,{headers:{"Content-Type":"application/json"},...opts});const j=await r.json();if(!r.ok)throw Error(j.error||"API error");return j};
class Play extends Phaser.Scene{
 constructor(){super("play")}
 init(d){this.n=d.level||1}
 create(){
  this.l=levels[this.n-1];this.score=0;this.gems=0;this.lives=3;this.jumps=0;this.finished=false;this.started=Date.now();this.session=null;
  this.cameras.main.setBackgroundColor(this.l.bg);this.physics.world.setBounds(0,0,this.l.width,900);this.cameras.main.setBounds(0,0,this.l.width,H);
  for(let i=0;i<130;i++)this.add.circle(Phaser.Math.Between(0,this.l.width),Phaser.Math.Between(0,430),Phaser.Math.Between(1,2),0xffffff,.6).setDepth(-2);
  const make=(key,w,h,draw)=>{let g=this.make.graphics({add:false});draw(g);g.generateTexture(key,w,h);g.destroy()};
  make("rabbit",48,64,g=>{g.fillStyle(0xffffff);g.fillEllipse(24,34,32,34);g.fillEllipse(14,9,10,28);g.fillEllipse(33,9,10,28);g.fillStyle(0xf4a6c4);g.fillEllipse(14,9,4,19);g.fillEllipse(33,9,4,19);g.fillStyle(0x26345e);g.fillCircle(19,31,2);g.fillCircle(29,31,2);g.fillStyle(0x59c7ff);g.fillRoundedRect(8,42,32,18,6)});
  make("coin",24,24,g=>{g.fillStyle(0xffdf62);g.fillPoints([{x:12,y:0},{x:24,y:12},{x:12,y:24},{x:0,y:12}],true)});
  make("foe",36,36,g=>{g.fillStyle(0x9b83ff);g.fillRoundedRect(0,8,36,26,12);g.fillStyle(0xffffff);g.fillCircle(11,17,4);g.fillCircle(25,17,4)});
  make("plat",64,20,g=>{g.fillStyle(0x68d9d2);g.fillRoundedRect(0,0,64,20,5)});
  this.platforms=this.physics.add.staticGroup();this.l.plats.forEach(([x,y,w,h])=>{let o=this.add.tileSprite(x+w/2,y+h/2,w,h,"plat").setTint(0x91eaff);this.physics.add.existing(o,true);this.platforms.add(o)});
  this.player=this.physics.add.sprite(90,380,"rabbit").setScale(.85);this.player.body.setSize(28,48).setOffset(10,12);this.physics.add.collider(this.player,this.platforms);
  this.coins=this.physics.add.staticGroup();this.l.coins.forEach(([x,y])=>this.coins.create(x,y,"coin"));this.physics.add.overlap(this.player,this.coins,(p,c)=>{if(c.active){c.disableBody(true,true);this.gems++;this.score+=10;this.hud.setText(this.label())}});
  this.foes=this.physics.add.group();this.l.foes.forEach(([x,y,range],i)=>{let e=this.foes.create(x,y,"foe");e.setBounce(1,0).setVelocityX(i%2?70:-70);e.body.setAllowGravity(false);e.setData("origin",x);e.setData("range",range)});this.physics.add.overlap(this.player,this.foes,(p,e)=>this.hit(e));
  this.flag=this.add.rectangle(this.l.finish,400,12,100,0xffd45e);this.physics.add.existing(this.flag,true);this.physics.add.overlap(this.player,this.flag,()=>this.end(true));
  this.keys=this.input.keyboard.addKeys("LEFT,RIGHT,SPACE,A,D,W");this.cameras.main.startFollow(this.player,true,.08,.08);
  this.hud=this.add.text(18,15,"",{fontFamily:"Tahoma",fontSize:"18px",color:"#fff",backgroundColor:"#080f2bcc",padding:10}).setScrollFactor(0).setDepth(20);this.hud.setText(this.label());
  api("/api/game/session",{method:"POST",body:JSON.stringify({levelId:this.n})}).then(s=>this.session=s).catch(()=>{});
 }
 label(){return `مرحله ${this.n} | ${this.l.name} | امتیاز: ${this.score} | کریستال: ${this.gems} | جان: ${"♥".repeat(this.lives)}`}
 update(){
  if(this.finished)return;let left=this.keys.LEFT.isDown||this.keys.A.isDown||this.touchLeft,right=this.keys.RIGHT.isDown||this.keys.D.isDown||this.touchRight,jump=this.keys.SPACE.isDown||this.keys.W.isDown||this.touchJump;
  this.player.setVelocityX(left?-235:right?235:0);if(left)this.player.setFlipX(true);if(right)this.player.setFlipX(false);
  if(this.player.body.blocked.down||this.player.body.touching.down)this.jumps=0;
  if(jump&&!this.jumpHeld&&this.jumps<2){this.player.setVelocityY(this.jumps===0?-510:-455);this.jumps++}this.jumpHeld=jump;
  if(this.player.y>720)this.lose();
  this.foes.children.iterate(e=>{if(!e?.active)return;let o=e.getData("origin"),r=e.getData("range");if(e.x>o+r)e.setVelocityX(-Math.abs(e.body.velocity.x));if(e.x<o-r)e.setVelocityX(Math.abs(e.body.velocity.x))});
 }
 hit(e){if(this.finished||!e.active)return;if(this.player.body.velocity.y>80&&this.player.y<e.y-5){e.disableBody(true,true);this.player.setVelocityY(-300);this.score+=25;this.hud.setText(this.label())}else this.lose()}
 lose(){if(this.finished)return;if(--this.lives<=0){this.end(false);return}this.player.setPosition(90,350);this.player.setVelocity(0,0);this.hud.setText(this.label())}
 async end(won){if(this.finished)return;this.finished=true;if(won)this.score+=100;let accepted=false;let duration=Math.max(1,Math.floor((Date.now()-this.started)/1000));if(won&&this.session)try{accepted=(await api("/api/game/submit",{method:"POST",body:JSON.stringify({sessionId:this.session.sessionId,levelId:this.n,duration,crystals:this.gems,score:this.score})})).accepted}catch{}this.scene.start("result",{won,score:this.score,gems:this.gems,lives:this.lives,level:this.n,accepted})}
}
class Result extends Phaser.Scene{
 constructor(){super("result")}init(d){this.d=d}
 create(){let d=this.d;this.cameras.main.setBackgroundColor("#101a3c");this.add.text(W/2,100,d.won?"مرحله با موفقیت تمام شد!":"دوباره تلاش کن!",{fontFamily:"Tahoma",fontSize:"32px",color:"#91f4d0"}).setOrigin(.5);this.add.text(W/2,175,`امتیاز: ${d.score} | کریستال: ${d.gems} | جان: ${d.lives}`,{fontFamily:"Tahoma",fontSize:"22px",color:"#fff"}).setOrigin(.5);this.add.text(W/2,225,d.accepted?"رکورد در سرور ثبت شد.":"رکورد سرور ثبت نشد (بازی قابل ادامه است).",{fontFamily:"Tahoma",fontSize:"16px",color:"#a9c7ff"}).setOrigin(.5);this.btn(W/2-110,340,"تکرار مرحله",()=>this.scene.start("play",{level:d.level}));this.btn(W/2+110,340,d.won&&d.level<3?"مرحله بعد":"از اول",()=>this.scene.start("play",{level:d.won&&d.level<3?d.level+1:1}))}
 btn(x,y,t,fn){let r=this.add.rectangle(x,y,180,55,0x236b91).setInteractive({useHandCursor:true});this.add.text(x,y,t,{fontFamily:"Tahoma",fontSize:"18px",color:"#fff"}).setOrigin(.5);r.on("pointerdown",fn)}
}
new Phaser.Game({type:Phaser.AUTO,parent:"game",width:W,height:H,backgroundColor:"#101a3c",physics:{default:"arcade",arcade:{gravity:{y:1050}}},scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:[Play,Result]});
document.getElementById("start").onclick=()=>{document.getElementById("welcome").classList.add("hide");const g=Phaser.GAMES[0];g.scene.start("play",{level:1})};
document.getElementById("scores").onclick=async()=>{const dlg=document.getElementById("board"),list=document.getElementById("board-list");dlg.showModal();try{let d=await api("/api/leaderboard");list.innerHTML=d.entries.length?d.entries.map((e,i)=>`<div class="rank"><span>#${i+1} ${e.nickname}</span><b>${e.score}</b></div>`).join(""):"هنوز رکوردی نیست"}catch{list.textContent="سرور در دسترس نیست"}};
document.getElementById("close").onclick=()=>document.getElementById("board").close();
const touch={left:false,right:false,jump:false};document.querySelectorAll("[data-key]").forEach(b=>{let k=b.dataset.key;for(let ev of ["pointerdown"])b.addEventListener(ev,e=>{e.preventDefault();touch[k]=true;});for(let ev of ["pointerup","pointercancel","pointerleave"])b.addEventListener(ev,()=>touch[k]=false)});setInterval(()=>{let s=Phaser.GAMES[0]?.scene.getScene("play");if(s){s.touchLeft=touch.left;s.touchRight=touch.right;s.touchJump=touch.jump}},40);