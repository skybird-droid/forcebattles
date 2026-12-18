// Game rules, state management, abilities, and interface rendering.
let prng=Math.random;
function seedRng(s){let a=s>>>0;prng=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const $=s=>document.querySelector(s),shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(prng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},rnd=n=>Math.floor(prng()*n),d6=()=>1+rnd(6),rl=n=>Array.from({length:Math.max(0,n)},d6),sum=a=>a.reduce((x,y)=>x+y,0);
let G=null,P=[[],[]];
let PICK_SEARCH='',PICK_FACTION='';
const k=(u,x)=>u.d.k.includes(x)&&!(u.st&&(u.st.sever||u.st.nopas)&&!/^[ae]_/.test(x)),has=(u,t)=>u.d.t.includes(t);
const live=t=>G.u.filter(u=>!u.dead&&(t==null||u.team==t));
const al=u=>live(u.team).filter(x=>x!=u),en=u=>live(1-u.team);
const dist=(a,b)=>Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y));
const occ=(x,y)=>live().find(u=>u.x==x&&u.y==y);
const log=s=>{G.log.unshift(s);G.log.length=Math.min(G.log.length,60)};
const isLuke=u=>u.d.n.includes('Luke');   // every Luke Skywalker card
const sideOf=t=>typeof cpLive=='function'&&cpLive()&&CPS=='D'?1-t:t;   // Dark Side campaign: the player (team 0) is the Dark Side
const isAnakin=u=>u.d.n.startsWith('Anakin Skywalker');
const ctrl=()=>G.pend?G.pend.team:G.turn;
const epDone=(u,key)=>u.eps?!!u.eps[key]:!!u.ep;
const freeAdj=u=>{const a=[];for(let dx=-1;dx<2;dx++)for(let dy=-1;dy<2;dy++){const x=u.x+dx,y=u.y+dy;if((dx||dy)&&x>=0&&y>=0&&x<8&&y<8&&!occ(x,y))a.push(x+','+y)}return a};
const fallen=u=>G.dead.filter(v=>v.team==u.team);
const essHosts=S=>live().filter(v=>v!==S&&!v.d.token&&dist(S,v)<=2&&!k(v,'binary')&&!v.st.orb&&!(v.team!=S.team&&k(v,'immune')));
const r2=u=>live(u.team).some(b=>{if(!k(b,'ro2'))return false;const s=al(b).filter(v=>has(v,'Sith')&&!has(v,'One Sith'));return s.length==1&&(u==b||u==s[0])});
function aDice(a,d){let n=a.st.short?1:a.d.a;if(d){if(k(a,'pvfer')&&d.hp<d.d.h)n++;if(k(a,'mpred')&&!al(d).some(v=>dist(v,d)<=1))n++;if(k(a,'crusader')&&has(d,'Old Republic'))n++;if(k(a,'nite')&&al(a).some(v=>dist(v,d)<=1))n++;if(k(a,'spear')&&dist(a,d)<=1)n+=Math.floor(bkOf(a)/3);if(k(a,'fulst')&&live(a.team).some(v=>v.d.n==='Ahsoka Tano (Fulcrum)')&&lowDef(d))n++;if(fbU(a,'mando')&&G.ds===d.id)n++;if(fbU(a,'spec')&&al(a).some(v=>dist(v,d)<=1))n++;if(k(a,'hotr')&&en(a).some(v=>dist(v,a)<=1&&(has(v,'Dark Jedi')||has(v,'Sith')||has(v,'Imperial Remnant'))))n++;if(k(a,'relent')&&(d.st.stun||isT(d)))n++}if(a.st.chg)n++;if(a.st.rally)n++;if(twinOn(a,'tbjaina'))n++;if(d&&a.st.twinT===d.id)n++;if(a.st.twinR)n++;if(a.d.token){const o=G.u.find(v=>v.id===a.owner);if(o&&k(o,'lsab'))n+=sabersOf(o).length}if(k(a,'bryar')&&dist(a,d)<=1)n++;if(d.st.seek&&has(a,'Inquisitorius'))n++;if(d.st.marked==a.team+1)n++;if(k(a,'rpur')&&d.stunR!=null&&G.round-d.stunR<=1)n++;if(k(a,'dark')&&a.hp<=4)n++;if(k(a,'fallen')&&!al(a).some(v=>dist(v,a)<=1))n++;if(a.fl)n++;if(k(a,'strike')&&a.hp<=4)n++;if(k(a,'hunt')&&has(d,'Jedi'))n++;if((has(a,'New Republic')||has(a,'Jedi'))&&al(a).some(v=>k(v,'instr')&&dist(v,a)<=2))n++;
if(k(a,'mara')&&isLuke(d))n+=2;if(k(a,'vaapad')&&has(d,'Sith'))n++;if(k(a,'twin')&&(d.st.stun||al(a).some(v=>dist(v,d)<=1)))n+=2;if(a.st.hate)n++;if(k(a,'bond')&&live(a.team).some(v=>v!==a&&isLuke(v)))n++;if(isLuke(a)&&live(a.team).some(v=>v!==a&&k(v,'bond')))n++;if(k(a,'dblade')&&dist(a,d)<=1)n+=Math.max(0,adj(a).length-1);if(k(a,'passion')&&(adj(a).length>=2||live(a.team).some(v=>v!==a&&v.d.n==='Exar Kun')))n++;if(a.st.ofa)n++;if(has(a,'One Sith')&&live(a.team).some(v=>v!==a&&k(v,'dragon')&&dist(v,a)<=3&&en(v).some(e=>dist(e,v)<=1)))n++;if((k(a,'mara')||(k(a,'agg')&&a.tookDmg)||(k(a,'onslaught')&&d.hp<a.hp))&&a.sx!=null&&dist({x:a.sx,y:a.sy},d)>1)n++;if(k(a,'shii')&&dist(a,d)<=1&&adj(a).length>=2)n++;if(has(a,'Night')&&live(a.team).some(v=>v!=a&&k(v,'magick')&&dist(v,a)<=3))n++;if(k(a,'guile')&&isT(d))n++;if(a.st.disarm)n--;if(a.st.focus)n++;
if(k(a,'padawan')&&live(a.team).some(v=>v.d.n==='Qui-Gon Jinn'))n++;if(k(a,'depa')&&a.dmark&&a.dmark.r==G.round&&a.dmark.id==d.id)n++;if(a.st.allj)n+=2;if(r2(a))n+=2;{const fs=d.st.frz&&live().find(v=>v.id===d.ffrom);if(fs&&fs.team===a.team&&a!==fs)n++}
// faction bonuses (js/factions.js)
if(fbU(a,'inq')&&(d.st.stun||isT(d)))n++;if(fbU(a,'or')&&G.round==1)n++;if(a.spark)n++;if(fbU(a,'sep')&&al(a).some(v=>dist(v,d)<=1))n++;if(fbU(a,'fo')&&!a.atkd)n++;if(a.st.cmd)n++;if(a.st.mil)n++;if(a.st.kor)n++;if(a.valley)n++;if(k(a,'renphil'))n+=Math.min(2,al(a).filter(v=>has(v,'Knights of Ren')&&dist(v,a)<=2).length);if(a.d.n==='Shin Hati'&&live(a.team).some(v=>k(v,'fmaster')))n++;if(k(a,'flash')&&a.hp<a.d.h/2)n++;if(dorskAura(a,'82'))n++;if(fbU(a,'merc')&&G.bounty&&G.bounty[a.team]===d.id)n++;if(fbU(a,'sith'))n+=1+(a.rage||0);if(fbU(a,'dj')&&G.dj&&G.dj[a.team]=='a')n++;
return Math.max(0,n)}
function dDice(d,a){if(d.st.shat)return 0;if(k(a,'vsight'))return Math.max(0,d.d.d-(d.st.conq?1:0)-(d.st.exp?1:0)-(d.st.illu?1:0));let n=d.d.d;if(twinOn(d,'tbjacen'))n++;if(d.st.chg)n++;if(k(d,'forger')&&G.ds===d.id)n++;if(d.st.illu)n--;if(k(d,'soresu')&&en(d).some(v=>dist(d,v)<=1))n++;if(G.ben[d.team])n++;if(d.st.absorb||d.st.stance)n++;if(has(d,'Inquisitorius')&&al(d).some(v=>has(v,'Inquisitorius')&&dist(v,d)<=1&&(k(d,'syn')||k(v,'syn'))))n++;if(d.st.conq)n--;if(d.st.tact)n++;if((has(a,'Sith')||has(a,'Sith Empire'))&&live(a.team).some(v=>k(v,'corrupt')&&dist(v,d)<=1))n--;if(d.st.fort)n++;if(k(d,'fsight'))n++;if(live(d.team).some(v=>v!=d&&k(v,'a_beacon')&&v.st.taunt&&!v.st.tfrom&&dist(v,d)<=1))n++;n+=d.st.barrier||0;if(live(d.team).some(v=>v!=d&&k(v,'harmony')&&dist(v,d)<=1))n++;if(k(d,'size'))n++;if(d.st.exp)n--;if(d.st.web)n--;if((has(d,'New Republic')||has(d,'Jedi'))&&live(d.team).some(v=>v!==d&&k(v,'guidance')&&dist(v,d)<=2))n++;if((has(d,'Old Republic')||has(d,'Jedi'))&&live(d.team).some(v=>v!==d&&k(v,'resolve')&&dist(v,d)<=2&&en(v).some(e=>dist(e,v)<=1)))n++;if(d.st.conceal)n+=2;if((has(d,'Old Republic')||has(d,'Jedi'))&&live(d.team).some(v=>v!==d&&k(v,'nomi')&&dist(v,d)<=3))n++;if(d.st.cdef)n++;if(d.st.lsurge)n--;if(d.valley)n++;if(k(d,'fmaster')&&live(d.team).some(v=>v.d.n==='Shin Hati'))n++;if(leiaOn(d))n++;if(k(d,'kota')&&en(d).some(v=>dist(v,d)<=1))n++;if(dorskAura(d,'81'))n++;
if(d.mourn)n++;if(k(d,'depa')&&live(d.team).some(v=>v.d.n==='Mace Windu'))n++;if(d.d.n==='Mace Windu'&&live(d.team).some(v=>v!==d&&k(v,'depa')))n++;if(d.st.deflect&&d.st.taunt)n++;if(d.st.allj)n+=2;if(r2(d))n+=2;
if(d.st.salv)n++;if(fbU(d,'gr')&&en(d).some(v=>dist(d,v)<=1))n++;if(fbU(d,'or')&&G.round==1)n++;if(d.spark)n++;if(d.st.dd)n--;if(fbU(d,'jedi'))n++;if(fbU(d,'dj')&&G.dj&&G.dj[d.team]=='d')n++;
return Math.max(0,n)}
function heal(u,n){const b=u.hp;u.hp=Math.min(u.d.h,u.hp+n);if(u.hp>b)uxFx('heal',u,u.hp-b)}
const debuff=(t,key,v=1)=>{if(k(t,'immune')||t.st.orb){log(`${t.d.n} is immune`);return}t.st[key]=v};
function stun(u){if(fbU(u,'nfs')){log(`${u.d.n} is immune to Stun (Anti-Force)`);uxFx('resist',u);return}if(k(u,'immune')||k(u,'binary')||u.st.orb||u.st.nostun||k(u,'kota')||leiaOn(u)){log(`${u.d.n} is immune to Stun`);uxFx('resist',u);return}if(k(u,'e_iaj')&&!u.ep){u.ep=1;u.st.fort=1;log(`🛡 ${u.d.n}: I Am a Jedi! Stun negated`);uxFx('resist',u);return}if(k(u,'absorb')){u.st.absorb=1;log(`🛡 ${u.d.n}: Force Absorb! Stun negated, +1d6 Defense until his next turn`);uxFx('resist',u);return}if(k(u,'e_jedi')&&!u.ep){u.ep=1;u.st.allj=1;log(`✨ ${u.d.n}: All the Jedi! Stun negated, +2d6 Attack and +2d6 Defense this round`);uxFx('resist',u);return}uxFx('stun',u);u.st.stun=1;u.stunR=G.round;log(`💫 ${u.d.n} is Stunned`)}
function hurt(u,n){if(n<=0)return;if(!HITBY&&k(u,'fearmor')){n--;if(n<=0){log(`🛡 ${u.d.n}'s Force-Enhanced Armor absorbs the damage`);uxFx('resist',u);return}}const korST=u.st.stun||isT(u);if(trayaSafe(u)){log(`⚔ ${u.d.n} takes no damage while her lightsabers remain`);uxFx('resist',u);return}if(u.st.orb){log(`${u.d.n} is immune to damage (Orbalisk Armor)`);uxFx('resist',u);return}if(HITBY&&bkOf(u)>0){if(n<=1){log(`◈ ${u.d.n}'s Beskar shrugs off the blow`);uxFx('resist',u);return}const b=Math.min(u.bk,n);u.bk-=b;n-=b;log(`◈ ${u.d.n}'s Beskar absorbs ${b} damage${u.bk?` (${u.bk} left)`:' and is broken'}`);if(n<=0){uxFx('resist',u);return}}u.tookDmg=1;u.dmgR=G.round;if(k(u,'hate'))u.st.hate=1;u.hp-=n;uxFx('dmg',u,n);if(fbU(u,'res')&&u.hp>0&&u.hp<=4&&!u.spark){u.spark=1;log(`✨ ${u.d.n}: Spark of Hope! +1d6 Attack and +1d6 Defense for the rest of the match`)}if(G.abKey&&G.sel&&u.team!=G.sel.team&&fbU(G.sel,'triv')){live(G.sel.team).forEach(v=>heal(v,1));log('🩸 Triumvirate Drain: every ally recovers 1 Health')}if(k(u,'cmad')&&!u.cmadOn){const L=en(u).filter(v=>dist(u,v)<=1);if(L.length){u.cmadOn=1;log(`🌀 ${u.d.n}'s Cloned Madness lashes out at every adjacent enemy (1 damage each)`);{const hb=HITBY;HITBY=null;L.forEach(v=>hurt(v,1));HITBY=hb}u.cmadOn=0}}korCheck(u,korST);if(u.hp>0)return;
if(k(u,'pain')&&!u.pu){u.pu=1;u.hp=4;u.st.taunt=1;log(`🔥 ${u.d.n}: Lord of Pain! Rises with 4 Health, taunting`);return}
if(k(u,'essence')&&!G.pend&&essHosts(u).length){u.dead=1;G.pend={team:u.team,id:u.id};log(`👁 ${u.d.n} is defeated, but his essence reaches for a new host…`);uxFx('dead',u);return}
if(k(u,'e_ben')&&!u.ep){u.ep=1;u.dead=1;G.ben[u.team]=1;log(`✨ ${u.d.n} becomes one with the Force! Allies gain +1d6 Defense`)}
else die(u);
if(!live(u.team).length)G.win=1-u.team}
function die(u){u.dead=1;if(!u.d.token)G.dead.push(u);log(`💀 ${u.d.n} is defeated`);uxFx('dead',u);if(G.ds===u.id)dsFall(u);fbDie(u);{const K=HITBY||G.sel;live().forEach(v=>{if(k(v,'ambit')&&v!==u&&((v.team!==u.team&&K===v)||(v.team===u.team&&has(u,'Imperial Remnant')&&dist(v,u)<=2))){heal(v,2);if(v.cd&&v.cd.a_lava)v.cd.a_lava--;log(`${v.d.n}: Dark Lord's Ambition (+2 Health, Lava-Forge Crush cooldown -1)`)}})}if(k(u,'mist')){const L=live().filter(v=>dist(v,u)<=1);if(L.length){log(`🌫 ${u.d.n}'s Nightsister Mist bursts out: everyone next to him takes 1 damage and is Stunned`);const hb=HITBY;HITBY=null;L.forEach(v=>{if(G.win!=null||v.dead)return;hurt(v,1);if(!v.dead)stun(v)});HITBY=hb}}if(k(u,'valley')){const A=al(u).filter(v=>!v.d.token&&(has(v,'Jedi')||has(v,'Rebel Alliance')));const v=A.find(w=>w.d.n.startsWith('Kyle Katarn'))||A.sort((p,q)=>q.hp-p.hp)[0];if(v){v.valley=1;log(`✨ Valley of the Jedi: ${v.d.n} gains +1d6 Attack and +1d6 Defense for the rest of the match`)}}if(k(u,'cay')&&HITBY&&HITBY.team!==u.team)caySacrifice(u,HITBY);if(k(u,'luuke'))live().forEach(v=>{if(k(v,'mara')){heal(v,4);log(`${v.d.n}: the clone is dead. Mara recovers 4 Health`)}});live(1-u.team).forEach(v=>{if(k(v,'hunger')&&dist(v,u)<=2){heal(v,4);log(`${v.d.n} feeds on the void (+4 Health)`)}});if(u.d.n==='Qui-Gon Jinn')al(u).forEach(v=>{if(k(v,'padawan')){heal(v,3);v.mourn=1;log(`💔 ${v.d.n} mourns his Master: +3 Health and +1d6 Defense for the rest of the game`)}});if(k(u,'living')){const f=al(u).filter(v=>dist(u,v)<=4).sort((p,q)=>p.hp/p.d.h-q.hp/q.d.h)[0];if(f){heal(f,4);delete f.st.stun;log(`${f.d.n} is restored by the Living Force (+4, Stun removed)`)}}}
// Cay Qel-Droma: Stun his killer; an enemy Ulic is redeemed and joins Cay's side (never a campaign player's own unit)
let HITBY=null;
function caySacrifice(u,by){if(!by.dead){log(`💔 ${u.d.n}'s sacrifice stuns ${by.d.n}`);stun(by)}const ul=live(1-u.team).find(v=>v.d.n==='Ulic Qel-Droma');if(!ul)return;if(typeof cpLive=='function'&&cpLive()&&ul.team==0){log(`${ul.d.n} feels his brother fall, but the dark side holds him`);return}const o=ul.team;ul.team=u.team;ul.d={...ul.d,s:'L',t:tagSort([...ul.d.t.filter(t=>!['Sith','Sith Empire','Dark Jedi'].includes(t)),'Jedi'])};delete ul.st.taunt;heal(ul,4);log(`🕊 ${ul.d.n} is redeemed by his brother's sacrifice and turns to the Light Side (+4 Health)`);if(G.win==null&&!live(o).length)G.win=u.team}
// faction bonus triggers when a unit falls, and Traya's lightsabers fall with her
// Darth Traya: starts with 3 Floating Lightsabers next to her and can't drop below 1 Health while any remain
// ---- the Darksaber: G.ds = holder id, G.dsAt = [x,y] when it lies on the board ----
function dsHolder(){const h=G&&G.ds!=null?G.u.find(v=>v.id===G.ds):null;return h&&!h.dead?h:null}
function dsB(u){const h=dsHolder();if(!h)return 0;if(h===u)return isMando(u)?2:1;return isMando(h)&&isMando(u)&&u.team===h.team&&dist(u,h)<=2?1:0}
function dsGive(u,why){G.ds=u.id;G.dsAt=null;log(`🗡 ${u.d.n} ${why} the Darksaber${isMando(u)?'':' (not a Mandalorian: only a small personal bonus)'}`)}
function dsDrop(u){G.ds=null;G.dsAt=[u.x,u.y];log('🗡 The Darksaber falls to the ground. A Mandalorian who steps onto its square claims it')}
function dsFall(u){const x=HITBY||(G.sel&&G.sel!==u?G.sel:null);if(x&&!x.dead&&!x.d.token&&(isMando(x)||isMando(u)))dsGive(x,'claims');else dsDrop(u)}
function dsPick(u){if(G.dsAt&&!u.dead&&isMando(u)&&!u.d.token&&u.x===G.dsAt[0]&&u.y===G.dsAt[1])dsGive(u,'picks up')}
function dsCheck(){if(G.ds!=null&&!dsHolder()){const h=G.u.find(v=>v.id===G.ds);if(h)dsDrop(h);else G.ds=null}if(G.dsAt)live().forEach(dsPick)}
function dsStart(){G.ds=null;G.dsAt=null;const M=live().filter(u=>isMando(u)&&!u.d.token);if(!M.length)return;const T=M.find(u=>k(u,'forger'));let L=[];if(!T){const mt=[0,1].filter(t=>fbk(t)=='mando');L=M.filter(u=>mt.includes(u.team));if(!L.length)return}const h=T||L[rnd(L.length)];dsGive(h,T?'forged and holds':'holds')}
const sabersOf=u=>G.u.filter(v=>!v.dead&&v.d.token&&v.owner===u.id);
const trayaSafe=u=>k(u,'lsab')&&sabersOf(u).length>0;
function spawnSabers(u){if(!k(u,'lsab'))return;for(let i=0;i<3;i++){const c=freeNear(u.x,u.y);if(!c)break;G.u.push({d:{...LSABER,s:u.d.s},team:u.team,x:c[0],y:c[1],home:[c[0],c[1]],hp:LSABER.h,st:{},used:0,ep:0,id:Math.max(...G.u.map(v=>v.id))+1,owner:u.id,...(u.cp?{cp:{}}:{})})}}
function dropTokens(u){const T=G.u.filter(v=>!v.dead&&v.d.token&&v.owner===u.id);if(!T.length)return;T.forEach(v=>{v.dead=1;v.hp=0;uxFx('dead',v)});log(`The floating lightsabers clatter to the ground`)}
function fbDie(u){dropTokens(u);if(u.d.token)return;const t=fbk(u.team),L=live(u.team);
if(t=='remnant'&&L.length){L.forEach(v=>{heal(v,2);v.st.salv=1});log('⚑ Desperate Salvage: every surviving ally recovers 2 Health and gains +1d6 Defense this round')}
if(t=='sith'&&has(u,'Sith')){const S=L.filter(v=>has(v,'Sith'));S.forEach(v=>v.rage=(v.rage||0)+1);if(S.length)log('🔥 Dark Side Rage: the surviving Sith gain +1d6 Attack for the rest of the match')}
if(u.d.k.includes('khomm')&&!u.resp&&u.home&&u.d.n!=='Dorsk 82'){u.resp=1;u.dorsk=1;G.respawn=(G.respawn||[]).concat(u);log('🧬 Lineage of Khomm: Dorsk 82 will take his place at the start of the next round')}else if(t=='clone'&&has(u,'Clone')&&!u.resp&&u.home){u.resp=1;G.respawn=(G.respawn||[]).concat(u);log(`🧬 Batch Respawn: ${u.d.n} will return at the start of the next round`)}}
const freeNear=(x,y)=>{let b=null,bd=99;for(let j=0;j<8;j++)for(let i=0;i<8;i++){const q=Math.max(Math.abs(i-x),Math.abs(j-y));if(!occ(i,j)&&q<bd){bd=q;b=[i,j]}}return b};
// start of every round (after statuses reset): clone respawns and New Republic's Reconstruction Focus
const FB_NEG=['lsurge','stun','exp','shat','disarm','nopatk','sever','seek','short','conq','marked','frz','web','dd','aurad','nopas','illu'];
function fbRound(){(G.respawn||[]).forEach(u=>{if(!u.dead||G.win!=null)return;const c=occ(u.home[0],u.home[1])?freeNear(u.home[0],u.home[1]):u.home;if(!c)return;const i=G.dead.indexOf(u);if(i>=0)G.dead.splice(i,1);u.dead=0;const dk=u.dorsk;if(dk){u.dorsk=0;u.d=Object.assign({},u.d,{n:'Dorsk 82',a:3,d:2,img:IMG['Dorsk 82']||u.d.img})}u.hp=dk?8:Math.min(4,u.d.h);u.x=c[0];u.y=c[1];u.st={};u.used=0;u.n=0;u.sx=null;u.intim=0;log(dk?'🧬 Dorsk 82 carries on the Lineage of Khomm with 8 Health':`🧬 Batch Respawn: ${u.d.n} returns with ${u.hp} Health`);uxFx('heal',u,u.hp)});G.respawn=[];
[0,1].forEach(t=>{if(fbk(t)!='nr')return;const v=live(t).sort((a,b)=>a.hp-b.hp||a.id-b.id)[0];if(!v)return;const was=v.hp,neg=v.used||FB_NEG.some(x=>v.st[x]);heal(v,2);FB_NEG.forEach(x=>delete v.st[x]);v.used=0;if(v.hp>was||neg)log(`⚑ Reconstruction Focus: ${v.d.n} recovers Health and is cleansed`)})}
// Dark Jedi: choose Unpredictable Power (+1d6 Attack or Defense) for the round
function djPick(x){if(!G||G.win!=null||G.sel)return;const t=ctrl();if(fbk(t)!='dj'||G.djR[t]==G.round)return;G.dj[t]=x=='d'?'d':'a';G.djR[t]=G.round;log(`⚑ Unpredictable Power: ${t?'Dark':'Light'} Side allies gain +1d6 ${G.dj[t]=='a'?'Attack':'Defense'} this round`);render()}
function vanish(u){if(u.dead)return;u.dead=1;u.hp=0;uxFx('dead',u);dropTokens(u);if(G.win==null&&!live(u.team).length)G.win=1-u.team}
function essPrompt(){const S=G.u.find(v=>v.id===G.pend.id),c=essHosts(S);
if(!c.length){G.pend=null;die(S);if(G.win==null&&!live(S.team).length)G.win=1-S.team;return false}
G.mode='tg';G.tg=c;G.go=h=>possess(S,h);G.hint=null;render();return true}
function essPass(){if(!G.pend)return;const S=G.u.find(v=>v.id===G.pend.id);G.pend=null;G.mode=null;G.tg=null;G.go=null;die(S);if(G.win==null&&!live(S.team).length)G.win=1-S.team;if(G.win==null)nextTurn();render()}
function possess(S,H){const keep=/Palpatine|Sidious/.test(H.d.n)||has(H,'Clone'),d=Object.assign({},H.d,{s:S.d.s});
if(keep){const xa=S.d.abs.filter(a=>!H.d.abs.some(b=>b.name===a.name)),xk=S.d.k.filter(q=>!H.d.k.includes(q)),eps={};
d.k=[...H.d.k,...xk];d.x=[...H.d.abs,...xa].map(a=>a.type+' '+a.name+': '+a.desc).join(' ');parseAbs(d);
d.abs.forEach(a=>{const o=xa.find(b=>b.name===a.name),p=H.d.abs.find(b=>b.name===a.name);if(o)a.src=o.src||S.d.n;else if(p&&p.src)a.src=p.src;
if(a.type=='Epic'&&a.key)eps[a.key]=(o?epDone(S,a.key):epDone(H,a.key))?1:0});
H.eps=eps;H.ep=Object.keys(eps).length&&Object.values(eps).every(Boolean)?1:0}
H.d=d;H.team=S.team;
log(`👁 ${S.d.n}'s essence takes over ${H.d.n}${keep?' and keeps the abilities of his former hosts':''}!`);
G.pend=null;G.mode=null;G.tg=null;G.go=null;
if(!live(1-S.team).length)G.win=S.team;
if(G.win==null)nextTurn();render()}
function doRevive(){const s=G.sel,L=fallen(s);dyad(s);if(L.length==1)return reviveSpot(L[0]);G.mode='rev';render()}
function resolveRevive(id){const s=G.sel,v=s&&G.dead.find(x=>x.id==id&&x.team==s.team);if(G.mode!='rev'||!v)return;reviveSpot(v)}
function reviveSpot(v){const s=G.sel;G.rv=v;G.reach=new Set(freeAdj(s));G.mode='revspot';render()}
function skyJoin(s,next){const L=isAnakin(s)?al(s).filter(v=>k(v,'skypad')):[];
const go=i=>{const v=L[i];if(!v)return next();const T=en(v).filter(x=>dist(v,x)<=atkRng(v));if(!T.length)return go(i+1);
G.mode='tg';G.tg=tf(v,T);G.hint=`${v.d.n} joins ${s.d.n}'s Tempered Rage: click an enemy for her free Attack.`;
G.go=t=>{G.hint=null;log(`⚔ ${v.d.n} strikes out of turn alongside ${s.d.n}`);att(v,t);if(G.win!=null)return render();go(i+1)};render()};
go(0)}
function att(a,d,o={}){let n=o.n??aDice(a,d);if(a.st.twinT===d.id)delete a.st.twinT;if(isJaina(a)&&dist(a,d)<=1)live(a.team).forEach(v=>{if(isJacen(v)&&k(v,'tbjacen')&&v.st.twinT!==d.id){v.st.twinT=d.id;log(`👥 Twin Bond: ${v.d.n} gets +1d6 on his next attack against ${d.d.n} this round`)}});if(a.st.aurad)n=Math.max(0,n-1);delete a.st.hate;delete a.st.cmd;delete a.st.mil;if(a.d.n==='Mace Windu'&&dist(a,d)<=1)al(a).forEach(v=>{if(k(v,'depa')){v.dmark={id:d.id,r:G.round};log(`${v.d.n} follows her Master's lead: +1d6 on her next attack against ${d.d.n} this round`)}});let ar=o.ar||rl(n);if(a.st.aurad&&o.ar)ar=ar.slice(0,Math.max(0,ar.length-1));let medB=0;if(!a.atkd&&(has(a,'Old Republic')||has(a,'Jedi'))&&live(a.team).some(v=>k(v,'medit')))medB=1;a.atkd=1;if(a.intim)ar=ar.map(x=>Math.max(0,x-1));
const as=sum(ar)+medB+dsB(a),six=ar.filter(x=>x==6).length;let nd=o.nob?Math.min(dDice(d,a),d.d.d):dDice(d,a);delete d.st.exp;delete d.st.dd;
const noDef=k(a,'jar')&&six>=2,jar1=!noDef&&k(a,'jar')&&six>=1;if(noDef)nd=0;else if(jar1)nd=Math.max(0,nd-1);const dr=rl(nd).map(x=>k(d,'corto')&&has(a,'Jedi')&&x<=2?6:(k(d,'formv')&&dist(a,d)<=1&&x==1?6:x)),ds=Math.max(0,sum(dr)+dsB(d)-(k(a,'mak')&&en(a).filter(v=>dist(a,v)<=1).length==1?1:0));let dm=Math.max(0,as-ds);const lb=o.lethal&&dm>0&&!dr.includes(6);if(lb)dm+=2;const rp=k(a,'rawpow')&&six>=2;if(rp)dm+=2;const oi=d.st.orb&&dm>0;if(oi)dm=0;
log(`${a.d.n} [${ar.join(',')}]=${as} vs ${d.d.n} [${dr.join(',')}]=${ds}${noDef?" (Jar'Kai: no defense)":''}${jar1?" (Jar'Kai: -1d6 Defense)":''}${lb?' (Lethal Strike: +2)':''}${rp?' (Raw Force Power: +2)':''}${oi?' (Orbalisk Armor: immune)':''} → ${dm} dmg`);uxRoll(a,d,ar,dr,as,ds,dm);
if(dm>0&&d.st.sm&&!a.st.orb){a.st.marked=d.team+1;log(`${a.d.n} is marked: ${d.d.n}'s allies get +1d6 Attack against them this round`)}if(dm>0)live(d.team).forEach(v=>{if(v!=d&&k(v,'echo')&&dist(v,d)<=3)v.st.hate=1});if(dm>0&&(k(d,'hate')||k(d,'cathar')||k(d,'temper')))d.st.hate=1;HITBY=a;hurt(d,dm);HITBY=null;if(dm>=3&&k(a,'secret')&&a.cd&&a.cd.a_repulse>G.round){a.cd.a_repulse--;log(`${a.d.n}: Vader's Secret Apprentice, Force Repulse cooldown -1`)}if(dm>0&&!d.dead&&fbU(a,'sithemp')&&!k(d,'immune')&&!d.st.orb)d.st.dd=1;if(dm>=3&&!a.dead&&fbU(a,'onesith')&&al(a).length){al(a).forEach(v=>v.st.cmd=1);log(`⚑ Absolute Command: ${a.d.n}'s allies gain +1d6 Attack on their next attack this round`)}if(d.dead&&k(a,'mara')&&isLuke(d)){heal(a,4);log('Mara recovers 4 Health')}
if(d.dead&&k(a,'siphon')){heal(a,5);log('Malak drains 5 Health')}if(dm>0&&!d.dead&&o.st)stun(d);if(o.st1&&!d.dead&&dr.includes(1)){log(`⚔ ${d.d.n} rolled a 1: Relentless Duelist Stuns`);stun(d)}if(dm>0&&isJacen(d))live(d.team).forEach(v=>{if(isJaina(v)&&k(v,'tbjaina')&&!v.used&&!v.st.twinR){v.st.twinR=1;log(`👥 Twin Bond: ${v.d.n} feels her brother's pain: +1d6 Attack on her next activation this round`)}});if(k(d,'web')&&!a.dead&&al(d).some(v=>has(v,'Sith Triumvirate')&&dist(v,d)<=1)){debuff(a,'web');log(`${a.d.n} is caught in Betrayal's Web: -1d6 Defense against all attacks this round`)}if(d.st.cd&&!a.dead){log(`${a.d.n} is struck back for 2`);hurt(a,2)}if(dm>=3&&!d.dead&&k(d,'endure')&&!d.st.taunt){d.st.taunt=1;log(`🎯 ${d.d.n}: Monstrous Endurance, now taunting`)}if(k(d,'stasis')&&dr.filter(x=>x==6).length>=2&&!a.dead){log(`${d.d.n}: Stasis Slow!`);stun(a)}if(k(a,'brutal')&&dist(a,d)<=1&&!d.dead&&ar.includes(6)&&!d.st.stun){log('Brutal Sweep!');stun(d)}if(dm>0&&!d.dead&&!a.dead&&k(d,'e_counter')&&!d.ep&&!o.counter){d.ep=1;log(`⚔ ${d.d.n}: Snips' Counter!`);att(d,a,{n:4,counter:1})}return dm}
const near4=u=>en(u).filter(x=>dist(u,x)<=4),adj=u=>en(u).filter(x=>dist(u,x)<=1);
function adjFree(t,u){let b=null,bd=99;for(let dx=-1;dx<2;dx++)for(let dy=-1;dy<2;dy++){const x=t.x+dx,y=t.y+dy,o=occ(x,y);if((dx||dy)&&x>=0&&y>=0&&x<8&&y<8&&(!o||o==u)&&!en(u).some(l=>k(l,'proj')&&Math.max(Math.abs(x-l.x),Math.abs(y-l.y))<=1&&dist(u,l)>1)){const q=Math.max(Math.abs(x-u.x),Math.abs(y-u.y));if(q<bd){bd=q;b=[x,y]}}}return b}
function pushAway(u,t,n){const sx=Math.sign(t.x-u.x),sy=Math.sign(t.y-u.y);for(let i=0;i<n;i++){const x=t.x+sx,y=t.y+sy;if(x<0||y<0||x>7||y>7||occ(x,y))break;t.x=x;t.y=y}log(`${t.d.n} is pushed away`)}
const isMando=u=>has(u,'Mandalorian'),bkOf=u=>{if(u.bk==null)u.bk=u.d.bk||0;return u.bk},lowDef=d=>!!(d.st.exp||d.st.web||d.st.illu||d.st.shat||d.st.conq||d.st.dd);const isJacen=u=>u.d.n==='Jacen Solo',isJaina=u=>u.d.n==='Jaina Solo (Sword of the Jedi)';const twinOn=(u,key)=>(isJacen(u)||isJaina(u))&&live(u.team).some(isJacen)&&live(u.team).some(isJaina)&&live(u.team).some(v=>k(v,key));const freeMv=u=>((k(u,'rgm')||k(u,'flow'))&&!u.rgu)||k(u,'assassin');const isT=x=>x.st.taunt||(k(x,'mass')&&adj(x).length>=2);const tf=(u,l)=>{const c=l.filter(x=>!x.st.conceal);if(c.length)l=c;if(k(u,'binary')||k(u,'trophy')||k(u,'flow')||fbU(u,'jedi'))return l;const t=l.filter(isT);if(!t.length)return l;return t.concat(l.filter(x=>!isT(x)&&((fbU(u,'spec')&&al(u).some(v=>dist(v,x)<=1))||(k(u,'hotr')&&x.d.n==='X1'))))};
const atkRng=u=>k(u,'bryar')||k(u,'nite')||k(u,'spear')?3:k(u,'longreach')?2:1;
const AB={
a_doNot:{l:'Do or Do Not (ally within 4)',tg:u=>al(u).filter(x=>dist(u,x)<=4),go:(u,t)=>{delete t.st.stun;heal(t,3);G.mv=t;G.mode='amove';G.reach=reach(t);return 1}},
a_gather:{l:'Gather Intelligence (range 4)',tg:near4,go:(u,t)=>{debuff(t,'exp');log(`${t.d.n} loses 1d6 Defense on the next attack against them`)}},
a_light:{l:'Force Lightning 3d6 (range 4)',atk:1,tg:near4,go:(u,t)=>{att(u,t,{n:3,st:1})}},
a_spin:{l:'Spinning Blade (adjacent)',atk:1,tg:u=>en(u).filter(x=>dist(u,x)<=1),go:(u,t)=>{G.sp={a:t};const adj=en(u).filter(x=>dist(u,x)<=1&&x!=t);
if(adj.length){G.mode='tg';G.tg=adj;G.go=t2=>{G.sp.b=t2;G.mode='split';render()}}else G.mode='split';return 1}},
e_unl:{l:'Epic: Unlimited Power 4d6 (all within 4)',atk:1,inst:1,ep:1,tg:near4,go:u=>{let ar=rl(4);if(u.intim)ar=ar.map(x=>Math.max(0,x-1));log(`${u.d.n} UNLIMITED POWER!`);near4(u).forEach(t=>att(u,t,{ar}))}},
e_shat:{l:'Epic: Shatterpoint (adjacent)',ep:1,tg:adj,go:(u,t)=>{debuff(t,'shat');log(`${t.d.n}: Defense is 0d6 this round`)}},
a_stance:{l:'Defensive Stance: Taunt + 1d6 Defense',inst:1,tg:u=>[u],go:u=>{u.st.taunt=1;u.st.stance=1;log(`🎯 ${u.d.n} taunts and braces (+1d6 Defense)`)}},
a_strike:{l:'Strike Me Down: Taunt',inst:1,tg:u=>[u],go:u=>{u.st.taunt=1;u.st.sm=1;log(`🎯 ${u.d.n} taunts: strike him down and his allies will answer`)}},
a_presence:{l:'Brutish Presence: Taunt + pull enemies in',inst:1,tg:u=>[u],go:u=>{u.st.taunt=1;const L=en(u).filter(t=>dist(u,t)<=2&&!adj(t).length);
L.forEach(t=>{const sx=Math.sign(u.x-t.x),sy=Math.sign(u.y-t.y);for(const[dx,dy]of[[sx,sy],[sx,0],[0,sy]]){const x=t.x+dx,y=t.y+dy;if((dx||dy)&&x>=0&&y>=0&&x<8&&y<8&&!occ(x,y)){t.x=x;t.y=y;break}}});log(`🎯 ${u.d.n} taunts and pulls in ${L.length} enemies`)}},
a_ataru:{l:'Ataru Strike (adjacent)',atk:1,tg:adj,go:(u,t)=>{const dm=att(u,t);if(dm>0&&G.win==null){G.mv=u;G.mode='amove';G.reach=reach(u,1,1);return 1}}},
e_rage:{l:'Epic: Tempered Rage (2 attacks)',atk:1,ep:1,tg:adj,go:u=>{}},
e_66:{l:'Epic: Execute Order 66 (range 4)',ep:1,tg:u=>near4(u).filter(t=>!k(t,'binary')&&!k(t,'immune')&&!t.st.orb&&al(t).some(v=>dist(t,v)<=1)),go:(u,t)=>{G.mode='tg';G.tg=tf(t,al(t).filter(v=>dist(t,v)<=1));G.go=v=>{log(`${t.d.n} is forced to attack ${v.d.n}!`);att(t,v,{n:t.d.a});finish()};return 1}},
a_pursuit:{l:'Relentless Pursuit 3d6 (range 4)',atk:1,tg:u=>near4(u).filter(t=>adjFree(t,u)),go:(u,t)=>{const c=adjFree(t,u);u.x=c[0];u.y=c[1];att(u,t);if(!t.dead)stun(t)}},
a_hitrun:{l:'Hit and Run (adjacent)',atk:1,tg:adj,go:(u,t)=>{att(u,t);if(!u.dead&&G.win==null){G.mv=u;G.mode='amove';G.reach=reach(u,2,1);return 1}}},
a_seeker:{l:'ID9 Seeker Droid (range 4)',tg:near4,go:(u,t)=>{stun(t);debuff(t,'seek');log(`Inquisitorius allies get +1d6 Attack vs ${t.d.n} this round`)}},
a_beacon:{l:'Protective Beacon: Taunt',inst:1,tg:u=>[u],go:u=>{u.st.taunt=1;log(`🎯 ${u.d.n} taunts; adjacent allies gain +1d6 Defense`)}},
e_flurry:{l:'Epic: Split Saber Flurry (2 attacks, +1d6)',atk:1,ep:1,tg:adj,go:u=>{}},
e_barrier:{l:'Epic: Force Barrier (ally within 4)',ep:1,tg:u=>al(u).filter(v=>dist(u,v)<=4),go:(u,t)=>{[u,t].forEach(v=>{v.st.barrier=2;v.bfrom=u.id});log(`${u.d.n} and ${t.d.n} gain +2d6 Defense until Cere's next turn`)}},
a_dash:{l:'Spinning Dash (unengaged, range 2)',atk:1,tg:u=>en(u).filter(t=>dist(u,t)<=2&&!adj(t).length&&adjFree(t,u)),go:(u,t)=>{const c=adjFree(t,u);u.x=c[0];u.y=c[1];att(u,t)}},
a_slam:{l:'Force Slam (adjacent)',tg:adj,go:(u,t)=>{hurt(t,2);if(t.dead)return;stun(t);pushAway(u,t,1)}},
a_blade:{l:'Blade Throw 4d6 (range 2)',atk:1,tg:u=>en(u).filter(x=>dist(u,x)<=2),go:(u,t)=>{att(u,t,{n:aDice(u,t)+1})}},
a_smash:{l:'Night Sorcery Smash 4d6 (adjacent)',atk:1,tg:adj,go:(u,t)=>{const dm=att(u,t,{n:aDice(u,t)+1});if(dm>=3&&!t.dead)stun(t)}},
a_pushstun:{l:'Force Push: 1 dmg, push, Stun (adjacent)',tg:adj,go:(u,t)=>{hurt(t,1);if(t.dead)return;pushAway(u,t,2);stun(t)}},
a_whirl:{l:'Dual-Saber Whirlwind (adjacent)',atk:1,tg:adj,go:(u,t)=>{const rest=adj(u).filter(x=>x!=t);const fin=t2=>{const ar=rl(aDice(u,t));log(`${u.d.n} whirls!`);att(u,t,{ar});if(t2&&!t2.dead)att(u,t2,{ar:[...ar]});finish()};
if(rest.length){G.mode='tg';G.tg=rest;G.go=fin}else fin();return 1}},
a_dcounter:{l:'Defensive Counter: Taunt',inst:1,tg:u=>[u],go:u=>{u.st.taunt=1;u.st.cd=1;log(`🎯 ${u.d.n} taunts; attackers take 2 unblockable damage`)}},
a_cleanse:{l:'Force Cleanse (adjacent ally)',tg:u=>al(u).filter(v=>dist(u,v)<=1),go:(u,t)=>{delete t.st.stun;delete t.st.taunt;delete t.st.sm;delete t.st.cd;heal(t,3);log(`${t.d.n} is cleansed: Stun and Taunt removed, +3 Health`)}},
a_charge:{l:'Brutal Charge 4d6 (range 2)',atk:1,tg:u=>en(u).filter(t=>dist(u,t)<=2&&adjFree(t,u)),go:(u,t)=>{const c=adjFree(t,u);u.x=c[0];u.y=c[1];att(u,t,{n:aDice(u,t)+1})}},
a_ichor:{l:'Ichor Blast 3d6 (range 3)',atk:1,tg:u=>en(u).filter(x=>dist(u,x)<=3),go:(u,t)=>{att(u,t,{st:1})}},
a_disarm:{l:'Saber Disarm (adjacent)',atk:1,tg:adj,go:(u,t)=>{const dm=att(u,t);if(dm>0&&!t.dead){debuff(t,'disarm');stun(t)}}},
a_quad:{l:'Four-Blade Quad Strike (adjacent)',atk:1,tg:adj,go:(u,t)=>{G.qt=t;G.mode='quad';return 1}},
a_link:{l:'Healing Link (adjacent ally)',tg:u=>al(u).filter(v=>dist(u,v)<=1),go:(u,t)=>{const m=Math.max(0,Math.min(3,u.hp-1,t.d.h-t.hp));u.hp-=m;t.hp+=m;delete t.st.stun;t.st.fort=1;log(`${u.d.n} gives ${m} Health to ${t.d.n}, who loses Stun and gains +1d6 Defense`)}},
a_focus:{l:'Battle Focus (ally within 4)',tg:u=>al(u).filter(v=>dist(u,v)<=4),go:(u,t)=>{delete t.st.stun;delete t.st.taunt;delete t.st.sm;delete t.st.cd;t.st.focus=1;log(`${t.d.n} is focused: Stun and Taunt removed, +1d6 Attack`);G.mv=t;G.mode='amove';G.reach=reach(t);return 1}},
e_sever:{l:'Epic: Sever Force (adjacent)',ep:1,tg:adj,go:(u,t)=>{debuff(t,'sever');log(`${t.d.n} is cut off from the Force this round`)}},
a_drain:{l:'Drain Life (adjacent)',tg:adj,go:(u,t)=>{hurt(t,2);if(!t.dead)stun(t);heal(u,2);log(`${u.d.n} drains life (+2 Health)`)}},
a_hatred:{l:'Relentless Hatred: Taunt + 3d6 Attack (adjacent)',atk:1,tg:adj,go:(u,t)=>{u.st.taunt=1;log(`🎯 ${u.d.n} taunts`);att(u,t)}},
a_blow:{l:'Crushing Blow 3d6 (adjacent)',atk:1,tg:adj,go:(u,t)=>{const dm=att(u,t);if(dm>=2&&!t.dead)stun(t)}},
e_precog:{l:'Epic: Battle Precognition (range 4)',ep:1,tg:near4,go:(u,t)=>{debuff(t,'nopatk');log(`${t.d.n} cannot Attack this round`)}},
a_fheal:{l:'Force Heal (adjacent ally)',tg:u=>al(u).filter(v=>dist(u,v)<=1),go:(u,t)=>{heal(t,4);delete t.st.stun;log(`${t.d.n} recovers 4 Health and loses Stun`)}},
a_stealth:{l:'Force Stealth Strike (unengaged, range 4)',atk:1,tg:u=>near4(u).filter(t=>!adj(t).length&&adjFree(t,u)),go:(u,t)=>{const c=adjFree(t,u);u.x=c[0];u.y=c[1];att(u,t,{n:4+(u.st.hate?1:0)})}},
e_storm:{l:'Epic: Force Storm',ep:1,inst:1,tg:u=>en(u).filter(t=>dist(u,t)<=1||al(u).some(v=>dist(v,t)<=1)),go:u=>{const L=AB.e_storm.tg(u);log(`${u.d.n} unleashes Force Storm!`);L.forEach(t=>{hurt(t,3);if(!t.dead)stun(t)})}},
a_grip:{l:'Crushing Grip (adjacent)',tg:adj,go:(u,t)=>{hurt(t,2);if(t.dead){heal(u,5);log('Malak drains 5 Health')}else stun(t)}},
a_insanity:{l:'Force Insanity (range 4)',tg:near4,go:(u,t)=>{const eng=adj(t).length>0;stun(t);if(eng)hurt(t,2)}},
e_short:{l:'Epic: Cortosis Short-Circuit (adjacent)',ep:1,tg:adj,go:(u,t)=>{debuff(t,'short',2);stun(t)}}};
Object.assign(AB,{
a_acrostrike:{l:'Acrobatic Strike 3d6 (range 2)',atk:1,tg:u=>en(u).filter(x=>dist(u,x)<=2),go:(u,t)=>{att(u,t)}},
a_deflect:{l:'Form III Deflection: Taunt + 1d6 Defense when attacked',inst:1,tg:u=>[u],go:u=>{u.st.taunt=1;u.st.deflect=1;log(`🎯 ${u.d.n} taunts and deflects: +1d6 Defense against attacks on her`)}},
a_will:{l:'Will of the Force (range 4)',tg:near4,go:(u,t)=>{hurt(t,2);if(!t.dead)stun(t);if(G.win==null){G.mv=u;G.mode='amove';G.reach=reach(u,2,1);return 1}}},
e_bass:{l:'Epic: Bass Lightning Storm 3d6 (all within 3)',atk:1,inst:1,ep:1,tg:u=>en(u).filter(x=>dist(u,x)<=3),go:u=>{let ar=rl(3);if(u.intim)ar=ar.map(x=>Math.max(0,x-1));log(`${u.d.n} unleashes the Bass Lightning Storm!`);AB.e_bass.tg(u).forEach(t=>att(u,t,{ar,st:1}))}},
a_freeze:{l:'Force Freeze (range 2)',tg:u=>en(u).filter(x=>dist(u,x)<=2),go:(u,t)=>{stun(t);delete t.st.frz;debuff(t,'frz');if(t.st.frz){t.ffrom=u.id;log(`${t.d.n} is frozen: Dark Side allies get +1d6 Attack against them until ${u.d.n}'s next turn`)}}},
a_lethal:{l:'Lethal Strike 4d6 (adjacent)',atk:1,tg:adj,go:(u,t)=>{att(u,t,{lethal:1,n:aDice(u,t)+1})}},
e_orb:{l:'Epic: Orbalisk Armor Surge (Taunt + immunity)',ep:1,inst:1,tg:u=>[u],go:u=>{u.st.taunt=1;u.st.orb=1;log(`🛡 ${u.d.n}: Orbalisk Armor Surge! Taunting and immune to damage and status effects this round`)}}
});
Object.assign(AB,{
e_oneforce:{l:'Epic: One with the Force (cleanse allies, +1d6 Attack)',ep:1,inst:1,tg:u=>[u],go:u=>{const NEG=['stun','exp','shat','disarm','nopatk','sever','seek','short','conq','marked','frz','web','illu','nopas'];live(u.team).forEach(v=>{NEG.forEach(x=>delete v.st[x]);v.st.ofa=1});log(`✨ ${u.d.n}: One with the Force! Every Light Side ally is cleansed and gets +1d6 Attack this round`)}},
a_vflurry:{l:'Vanguard Flurry 3d6 (move in, range 2)',atk:1,tg:u=>en(u).filter(x=>dist(u,x)<=2&&adjFree(x,u)),go:(u,t)=>{const c=adjFree(t,u);u.x=c[0];u.y=c[1];att(u,t)}},
a_shatter:{l:'Shatterpoint Blast 4d6 (adjacent)',atk:1,tg:adj,go:(u,t)=>{const dm=att(u,t,{n:aDice(u,t)+1});if(dm>0&&!t.dead)stun(t)}},
a_conceal:{l:'Force Concealment: +2d6 Defense, hard to target',inst:1,tg:u=>[u],go:u=>{u.st.conceal=1;log(`🌫 ${u.d.n} conceals himself: +2d6 Defense, and enemies must pick another target if they can`)}},
e_surge:{l:'Epic: Dark Lightning Surge 3d6 (up to 2, range 3)',atk:1,ep:1,tg:u=>en(u).filter(x=>dist(u,x)<=3),go:(u,t)=>{G.sq=[t];G.sqKey='e_surge';const r=()=>tf(u,en(u).filter(x=>dist(u,x)<=3&&!G.sq.includes(x)));if(r().length){G.mode='tg';G.tg=r();G.go=t2=>{G.sq.push(t2);resolveStorm()}}else resolveStorm();return 1}},
a_exec:{l:"Executioner's Strike 3d6 (range 2)",atk:1,tg:u=>en(u).filter(x=>dist(u,x)<=2),go:(u,t)=>{const b=t.st.stun||isT(t);if(b)log(`${t.d.n} is holding Stun or Taunt: +2d6 Attack`);att(u,t,{n:aDice(u,t)+(b?2:0)})}},
a_delusion:{l:'Memory Delusion (range 2)',tg:u=>en(u).filter(x=>dist(u,x)<=2),go:(u,t)=>{if(t.st.stun){log(`${t.d.n} is already Stunned: 2 unblockable damage`);hurt(t,2)}else stun(t)}},
a_dlight:{l:'Force Lightning 3d6 (range 3)',atk:1,tg:u=>en(u).filter(x=>dist(u,x)<=3),go:(u,t)=>{att(u,t,{st:1})}},
a_choke:{l:'Force Choke (range 3)',tg:u=>en(u).filter(x=>dist(u,x)<=3),go:(u,t)=>{log(`${u.d.n} chokes ${t.d.n}`);hurt(t,2);if(!t.dead)stun(t)}},
a_mend:{l:"Healer's Touch (self or ally within 2)",tg:u=>[u,...al(u).filter(v=>dist(u,v)<=2)],go:(u,t)=>{heal(t,3);log(`${u.d.n} mends ${t===u?'herself':t.d.n} (+3 Health)`)}},
e_purrgil:{l:'Epic: Call of the Purrgil (exhausted enemy within 4)',ep:1,tg:u=>near4(u).filter(t=>(t.st.stun||t.used)&&!t.st.orb),go:(u,t)=>{log(`🐋 ${u.d.n} calls the purrgil: he and ${t.d.n} vanish into hyperspace!`);vanish(t);vanish(u)}},
e_transfer:{l:'Epic: Dark Transfer (return a defeated ally with 4 Health)',ep:1,tg:u=>fallen(u).length&&freeAdj(u).length?[u]:[],go:()=>{}},
a_vanguard:{l:'Sith Vanguard: Taunt + 3d6 Attack (adjacent)',atk:1,tg:adj,go:(u,t)=>{u.st.taunt=1;log(`🎯 ${u.d.n} taunts`);att(u,t)}}
});
Object.assign(AB,{
a_nsever:{l:'Sever Force Stuns 3d6 (range 2)',atk:1,tg:u=>en(u).filter(x=>dist(u,x)<=2),go:(u,t)=>{const dm=att(u,t,{n:3});if(dm>0&&!t.dead){debuff(t,'nopas');if(t.st.nopas)log(`${t.d.n} is severed from the Force: no passive abilities this round`);stun(t)}}},
e_ruin:{l:'Epic: Dark Blast of Ruin 4d6 (range 2)',atk:1,ep:1,tg:u=>en(u).filter(x=>dist(u,x)<=2),go:(u,t)=>{const sp=live().filter(v=>v!==t&&v!==u&&dist(v,t)<=1);log(`${u.d.n} unleashes a Dark Blast of Ruin!`);att(u,t,{n:4});if(G.win!=null)return;if(sp.length)log(`The blast hits everyone next to ${t.d.n} for 1`);sp.forEach(v=>{if(!v.dead&&G.win==null)hurt(v,1)})}},
e_shadow:{l:'Epic: Shadow Academy Mastery (range 2)',ep:1,tg:u=>en(u).filter(x=>dist(u,x)<=2),go:(u,t)=>{log(`${u.d.n} hurls ${t.d.n} away with raw Force power`);hurt(t,3);if(t.dead)return;pushAway(u,t,2);stun(t)}},
a_clone:{l:'Aggressive Clone Strike 4d6 (adjacent)',atk:1,tg:adj,go:(u,t)=>{const two=adj(u).length>1;att(u,t,{n:aDice(u,t)+1});if(two&&!u.dead){u.st.cdef=1;log(`${u.d.n} braces against the crowd: +1d6 Defense until his next turn`)}}}
});
AB.a_jet={l:'Jetpack Strike 3d6 (range 4)',atk:1,tg:u=>near4(u).filter(t=>adjFree(t,u)),go:(u,t)=>{const c=adjFree(t,u);u.x=c[0];u.y=c[1];log(`🚀 ${u.d.n} jets in`);dsPick(u);att(u,t)}};
AB.a_mflurry={l:'Lethal Flurry 3d6 + 2d6 (adjacent)',atk:1,tg:adj,go:(u,t)=>{const dm=att(u,t);if(dm>0&&!t.dead&&!u.dead){log(`${u.d.n} follows up!`);att(u,t,{n:2})}}};
AB.a_repeat={l:'Heavy Repeater 2d6 twice (range 4)',atk:1,tg:near4,go:(u,t)=>{att(u,t,{n:2});if(!t.dead&&!u.dead)att(u,t,{n:2})}};
AB.a_onsl={l:"Crusader's Onslaught 4d6 (adjacent)",atk:1,tg:adj,go:(u,t)=>{const dm=att(u,t,{n:aDice(u,t)+1});if(dm>=3&&!u.dead){const L=adj(u).filter(v=>v!==t);if(L.length)log(`${u.d.n}'s onslaught batters every enemy around him (1 damage each)`);L.forEach(v=>{if(!v.dead&&G.win==null)hurt(v,1)})}}};
AB.a_rally={l:'Rally the Clans (+1d6 Attack)',inst:1,tg:u=>[u],go:u=>{const L=[u,...al(u).filter(v=>isMando(v)&&dist(u,v)<=2)];L.forEach(v=>v.st.rally=1);log(`⚔ ${u.d.n} rallies the clans: ${L.map(v=>v.d.n).join(', ')} get +1d6 Attack this round`)}};

AB.a_birds={l:'Whistling Birds 2d6 (every enemy in range 3)',atk:1,inst:1,tg:u=>en(u).filter(t=>dist(u,t)<=3),go:u=>{const L=AB.a_birds.tg(u);log(`🐦 ${u.d.n} fires Whistling Birds!`);L.forEach(t=>{if(!t.dead&&!u.dead&&G.win==null)att(u,t,{n:2})})}};
AB.a_mustafar={l:"Mustafar Duelist's Resolve 3d6 (adjacent)",atk:1,tg:adj,go:(u,t)=>{const dm=att(u,t);if(dm>0&&!u.dead&&G.win==null){u.st.nostun=1;log(`${u.d.n} is immune to Stun for the rest of the round and may move up to 2 spaces`);G.mv=u;G.mode='amove';G.reach=reach(u,2,1);return 1}}};
AB.a_lava={l:'Lava-Forge Crush 4d6 (adjacent)',atk:1,tg:adj,go:(u,t)=>{const dm=att(u,t,{n:aDice(u,t)+1});if(dm>=2&&!t.dead){stun(t);t.st.lava=1;log(`🔥 ${t.d.n} is seared by the Lava-Forge Crush: 1 unblockable damage at the end of the round`)}}};
AB.a_cleave={l:'Crimson Blade Cleave 3d6 (all adjacent)',atk:1,inst:1,tg:adj,go:u=>{log(`🔴 ${u.d.n} swings a Crimson Blade Cleave at every adjacent enemy`);adj(u).forEach(t=>{if(u.dead||G.win!=null||t.dead)return;const dm=att(u,t);if(dm>0&&!t.dead)pushAway(u,t,1)})}};
AB.a_rexec={l:'Ruthless Execution 3d6, 5d6 vs a damaged enemy (adjacent)',atk:1,tg:adj,go:(u,t)=>{att(u,t,{n:aDice(u,t)+(t.dmgR===G.round?2:0)})}};
AB.a_overhead={l:'Heavy Overhead Strike 4d6 (adjacent)',atk:1,tg:adj,go:(u,t)=>{const dm=att(u,t,{n:aDice(u,t)+1});if(dm>=2&&!t.dead)stun(t)}};
AB.a_aggfl={l:'Aggressive Flurry 3d6 (adjacent)',atk:1,tg:adj,go:(u,t)=>{att(u,t);if(!u.dead&&G.win==null){G.mv=u;G.mode='amove';G.reach=reach(u,1,1);return 1}}};
AB.a_msweep={l:'Spinning Saber Sweep 3d6 (all adjacent)',atk:1,inst:1,tg:adj,go:u=>{log(`🌀 ${u.d.n} spins into a Spinning Saber Sweep`);adj(u).forEach(t=>{if(!u.dead&&G.win==null&&!t.dead)att(u,t)})}};
AB.a_repulse={l:'Unleashed Force Repulse (all enemies within 2)',inst:1,tg:u=>[u],go:u=>{const L=en(u).filter(v=>dist(u,v)<=2).sort((p,q)=>dist(u,q)-dist(u,p)),A=L.filter(v=>dist(u,v)<=1);log(`💥 ${u.d.n} unleashes a Force Repulse!`);L.forEach(v=>{if(G.win!=null||v.dead)return;hurt(v,2);if(!v.dead)pushAway(u,v,1)});A.forEach(v=>{if(!v.dead&&G.win==null)stun(v)})}};
AB.a_riposte={l:'Inspiring Riposte 3d6 (adjacent)',atk:1,tg:adj,go:(u,t)=>{att(u,t);if(G.win!=null)return;const A=live(u.team).filter(v=>v!==u&&!v.d.token&&dist(u,v)<=3&&(has(v,'Rebel Alliance')||has(v,'Jedi')));if(!A.length)return;if(typeof aiTurn=='function'&&aiTurn())AI.tgt=A.slice().sort((p,q)=>(q.st.stun?9:0)+(q.d.h-q.hp)-((p.st.stun?9:0)+(p.d.h-p.hp)))[0];log(`${u.d.n} inspires an ally: choose who recovers 2 Health`);G.mode='tg';G.tg=A;G.go=v=>{heal(v,2);delete v.st.stun;log(`${v.d.n} is inspired: +2 Health and Stun cleared`);finish()};return 1}};
AB.a_surge={l:'Dual-Saber Lightning Surge 4d6 (adjacent)',atk:1,tg:adj,go:(u,t)=>{const dm=att(u,t);if(dm>0&&!t.dead){debuff(t,'lsurge');stun(t)}}};
AB.a_sslam={l:'Seismic Shield Slam: Taunt + 3d6 (adjacent)',atk:1,tg:adj,go:(u,t)=>{u.st.taunt=1;log(`🎯 ${u.d.n} taunts`);const dm=att(u,t);if(dm>0&&!t.dead)pushAway(u,t,1)}};
AB.a_yavin={l:'Yavin Temple Push (all enemies within 2)',inst:1,tg:u=>[u],go:u=>{const L=en(u).filter(v=>dist(u,v)<=2).sort((p,q)=>dist(u,q)-dist(u,p));log(`🌀 ${u.d.n} unleashes the Yavin Temple Push!`);L.forEach(v=>{if(v.dead)return;pushAway(u,v,2);stun(v)});if(G.win==null){log(`${u.d.n} is drained by the effort (2 damage)`);hurt(u,2)}}};
AB.a_spirit={l:'Spirit Strike 3d6 (adjacent)',atk:1,tg:adj,go:(u,t)=>{att(u,t,{nob:1})}};
AB.a_militia={l:'Militia Rally: Taunt + allies within 2 get +1d6',inst:1,tg:u=>[u],go:u=>{u.st.taunt=1;const A=al(u).filter(v=>dist(u,v)<=2);A.forEach(v=>v.st.mil=1);log(`🎯 ${u.d.n} rallies the militia: he taunts, and ${A.length} ${A.length==1?'ally gets':'allies get'} +1d6 on their next attack`)}};
AB.a_dstrike={l:'Darksaber Strike 3d6, 4d6 with the Darksaber (adjacent)',atk:1,tg:adj,go:(u,t)=>{att(u,t,{n:aDice(u,t)+(G.ds===u.id?1:0)})}};
AB.a_meld={l:'Force Meld Strike 3d6 (adjacent)',atk:1,tg:adj,go:(u,t)=>{const m=live(u.team).some(v=>isJaina(v)&&dist(u,v)<=2);if(m)log(`👥 ${u.d.n} melds with Jaina: ${t.d.n} gets no Defense bonuses`);att(u,t,{nob:m})}};
AB.a_duel={l:'Relentless Duelist 4d6 (adjacent)',atk:1,tg:adj,go:(u,t)=>{att(u,t,{n:aDice(u,t)+1,st1:1})}};
AB.a_illus={l:'Sith Illusion Disruption 3d6 (adjacent)',atk:1,tg:adj,go:(u,t)=>{const dm=att(u,t,{n:Math.max(1,aDice(u,t)-1)});if(dm>0&&!t.dead){debuff(t,'illu');debuff(t,'nopas');if(t.st.illu)log(`${t.d.n} is lost in Sith illusions: -1d6 Defense and no passive abilities this round`)}}};
AB.a_entangle={l:'Lightwhip Entangle 3d6 (range 2)',atk:1,tg:u=>en(u).filter(x=>dist(u,x)<=2),go:(u,t)=>{const dm=att(u,t);if(dm>0&&!t.dead){stun(t);if(t.st.stun&&!k(t,'immune')&&!t.st.orb){t.st.taunt=1;t.st.tfrom=u.id;log(`🎯 ${t.d.n} is entangled and taunting until ${u.d.n}'s next turn`)}}}};
AB.a_sweep={...AB.a_spin,l:'Saberstaff Sweep (adjacent)'};AB.a_parry={...AB.a_stance,l:'Mechanical Blade Parry: Taunt + 1d6 Defense'};AB.a_bstrike={...AB.a_smash,l:'Sith Brotherhood Strike 4d6 (adjacent)'};
// Joruus C'baoth: Force Lightning & Control stuns on damage, then the attacker moves the target 1 space (any direction)
// Kyle Katarn (Battlemaster): a New Republic or Jedi ally within 2 makes a free 3d6 Attack against a target in its own reach
const bmTg=v=>v.st.stun||v.st.nopatk?[]:tf(v,en(v).filter(x=>dist(v,x)<=atkRng(v)));
AB.a_cbaoth={l:'Force Lightning & Control 3d6 (range 2)',atk:1,tg:u=>en(u).filter(x=>dist(u,x)<=2),go:(u,t)=>{const dm=att(u,t,{n:3,st:1});if(dm>0&&!t.dead&&!u.dead&&G.win==null){G.mv=t;G.mode='amove';G.reach=reach(t,1,1);log(`${u.d.n} seizes control of ${t.d.n}: move them 1 space`);return 1}}};
AB.a_bmcmd={l:'Battlemaster Command (ally within 2 attacks)',tg:u=>al(u).filter(v=>dist(u,v)<=2&&(has(v,'New Republic')||has(v,'Jedi'))&&bmTg(v).length),go:(u,v)=>{log(`${u.d.n} commands ${v.d.n} to strike`);G.mode='tg';G.tg=bmTg(v);G.go=t=>{att(v,t,{n:3});finish()};return 1}};
// Cooldowns, counted in rounds. Actions that Stun or Taunt skip the next 2 rounds after use, other Actions skip 1.
// Epic Actions stay once per game and can't be used before Round EPIC_READY. Passives and automatic abilities have none.
const CD3=new Set(['a_lava','a_repulse','a_surge','a_yavin']);
const CD2=new Set(['a_mustafar','a_cleave','a_rexec','a_overhead','a_aggfl','a_msweep','a_riposte','a_sslam','a_spirit','a_militia','a_cbaoth','a_parry','a_bstrike','a_strike','a_light','a_stance','a_presence','a_pursuit','a_seeker','a_beacon','a_slam','a_smash','a_pushstun','a_dcounter','a_ichor','a_drain','a_hatred','a_blow','a_grip','a_insanity','a_deflect','a_will','a_freeze','a_shatter','a_delusion','a_dlight','a_choke','a_vanguard','a_nsever','a_disarm']);
const EPIC_READY=3;
// u (optional): the Imperial faction bonus (Tactical Supremacy) cuts a cooldown by 1, to a minimum of 1
const abCd=(key,u)=>{if(AB[key]&&AB[key].ep)return 0;const c=CD3.has(key)?3:CD2.has(key)?2:1;return u&&fbk(u.team)=='imp'?Math.max(1,c-1):c};
const cdLeft=(u,key)=>!G||!AB[key]?0:AB[key].ep?Math.max(0,EPIC_READY-G.round):Math.max(0,Math.min(abCd(key,u),((u.cd||{})[key]||0)-G.round));
const abType=(key,epic,u)=>epic?`Epic Action (once per game, from Round ${EPIC_READY})`:`Action (cooldown ${abCd(key,u)} round${abCd(key,u)>1?'s':''})`;
function resolveSplit(x){const s=G.sel,t1=G.sp.a,t2=G.sp.b,n=G.sp.n||s.d.a,b=t=>G.sp.n?aDice(s,t)-s.d.a:(k(s,'hunt')&&has(t,'Jedi')?1:0);
if(x>0)att(s,t1,{n:x+b(t1)});if(t2&&n-x>0&&!t2.dead)att(s,t2,{n:n-x+b(t2)});finish()}
function resolveStorm(){const s=G.sel;if(G.sqKey==='e_surge'){let ar=rl(3);if(s.intim)ar=ar.map(x=>Math.max(0,x-1));log(`${s.d.n} unleashes Dark Lightning!`);G.sq.forEach(t=>{if(!t.dead)att(s,t,{ar:[...ar],st:1})})}else{log(`${s.d.n} unleashes the Saber Storm!`);G.sq.forEach(t=>{if(!t.dead)att(s,t,{n:3})})}G.sq=null;G.sqKey=null;finish()}
function resolveQuad(id){const s=G.sel,t=G.qt,x=id&&G.u.find(v=>v.id==id),b=q=>aDice(s,q)-s.d.a;
if(!x){att(s,t,{n:4+b(t)});finish()}else{G.sp={a:t,b:x,n:4};G.mode='split';render()}}
function start(){G={u:[],dead:[],log:[],turn:0,round:1,sel:null,mode:null,win:null,ben:[0,0]};let id=0;
const cells=t=>{const a=[];for(let y of t?[0,1]:[6,7])for(let x=0;x<8;x++)a.push([x,y]);return shuf(a)};
const fr=[cells(0),cells(1)];[0,1].forEach(t=>P[t].forEach(i=>{const d=R[i],c=fr[t].pop();G.u.push({d,team:t,x:c[0],y:c[1],home:[c[0],c[1]],hp:d.h,st:{},used:0,ep:0,id:id++})}));G.u.slice().forEach(spawnSabers);
// faction bonuses: a squad whose members all share a faction (js/factions.js)
G.fb=[0,1].map(t=>squadBonus(P[t].map(i=>R[i])));G.hr=[0,0];G.dj=['a','a'];G.djR=[0,0];G.bounty=[null,null];G.respawn=[];
dsStart();[0,1].forEach(t=>{const f=G.fb[t];if(!f)return;log(`⚑ ${t?'Dark':'Light'} Side faction bonus: ${f.bonus} (${f.n})`);if(f.key=='merc'){const m=live(1-t).sort((a,b)=>b.hp-a.hp||a.id-b.id)[0];if(m){G.bounty[t]=m.id;log(`🎯 Cutthroat Contracts: ${m.d.n} is marked`)}}});
enforcerTaunt();G.turn=rnd(2);render()}
function reach(u,st=u.d.mv||4,ign){const L=en(u).filter(v=>k(v,'proj')),s=new Set([u.x+','+u.y]);let f=[[u.x,u.y]];for(let i=0;i<(!ign&&en(u).some(v=>dist(u,v)<=1)?0:st);i++){const n=[];for(const[x,y]of f)for(let dx=-1;dx<2;dx++)for(let dy=-1;dy<2;dy++){const X=x+dx,Y=y+dy,q=X+','+Y;if(X<0||Y<0||X>7||Y>7||s.has(q)||occ(X,Y))continue;s.add(q);if(!L.some(l=>Math.max(Math.abs(X-l.x),Math.abs(Y-l.y))<=1))n.push([X,Y])}f=n}return s}
const avail=t=>live(t).some(u=>!u.used&&!u.st.stun);
function enforcerTaunt(){live().forEach(u=>{if(k(u,'enforcer')&&al(u).some(v=>(v.d.n==='Darth Krayt'||v.d.n==='Darth Wyyrlok III')&&dist(u,v)<=1)){u.st.taunt=1;log(`🎯 ${u.d.n}: Brutal Enforcer, taunting until he acts`)}})}
const LUKE2=['Luke Skywalker (Jedi Knight)','Jedi Master Luke'];
const leiaOn=u=>live(u.team).some(v=>k(v,'twinint'))&&(k(u,'twinint')?live(u.team).some(v=>LUKE2.includes(v.d.n)):LUKE2.includes(u.d.n));
const dorskAura=(u,f)=>(has(u,'Clone')||has(u,'Jedi'))&&live(u.team).some(v=>v!==u&&k(v,'khomm')&&dist(v,u)<=2&&(f=='82')===(v.d.n==='Dorsk 82'));
function korCheck(u,w){const K=HITBY||G.sel;if(!K||K.team===u.team||!fbU(K,'kor')||!(u.hp<=0||w))return;live(K.team).forEach(v=>{v.st.kor=1;if(v.cd)for(const c in v.cd)if(v.cd[c]>G.round)v.cd[c]--});log('⚔ Marauders of the Shadow: every ally gains +1d6 Attack this round and their cooldowns drop by 1')}
function mvReach(u){const s=reach(u,u.d.mv||4,freeMv(u));if(!k(u,'scav')||!en(u).some(v=>dist(u,v)<=1))return s;const L=en(u).filter(v=>v.hp<v.d.h/2);if(!L.length)return s;const md=(x,y)=>Math.min(...L.map(v=>Math.max(Math.abs(v.x-x),Math.abs(v.y-y)))),m0=md(u.x,u.y);reach(u,u.d.mv||4,1).forEach(q=>{const[x,y]=q.split(',').map(Number);if(md(x,y)<m0)s.add(q)});return s}
function clearPicks(t){if(t==null)P=[[],[]];else P[t]=[];render()}
function nextTurn(){const o=1-G.turn;if(avail(o))G.turn=o;else if(!avail(G.turn)){live().filter(u=>u.st.lava).forEach(u=>{delete u.st.lava;if(!u.dead&&G.win==null){log(`🔥 ${u.d.n} burns from the Lava-Forge Crush (1 unblockable damage)`);hurt(u,1)}});G.round++;log(`— Round ${G.round} —`);
live().forEach(u=>{u.used=u.st.stun&&u.used?1:0;delete u.st.stun;delete u.st.exp;delete u.st.fort;delete u.st.shat;delete u.st.hate;delete u.st.tact;delete u.st.seek;delete u.st.web;delete u.st.marked;delete u.st.disarm;delete u.st.sever;delete u.st.focus;delete u.st.nopatk;delete u.st.conq;delete u.st.allj;delete u.st.ofa;delete u.st.nopas;delete u.st.salv;delete u.st.cmd;delete u.st.dd;delete u.st.illu;delete u.st.twinT;delete u.st.twinR;delete u.st.rally;delete u.st.nostun;delete u.st.lsurge;delete u.st.kor;delete u.st.mil;if(u.st.orb){delete u.st.orb;delete u.st.taunt}u.atkd=0;u.rgu=0;if(u.st.short&&--u.st.short<=0)delete u.st.short});fbRound();if(typeof funRound=='function')funRound();enforcerTaunt();G.turn=o;if(!avail(o))G.turn=1-o}}
function finish(){const s=G.sel;if(s&&G.abKey&&/^a_/.test(G.abKey)&&!s.dead&&G.win==null&&fbU(s,'night')){const L=adj(s);log(`🌙 Sisters' Respite: ${s.d.n} lashes every adjacent enemy for 1 and recovers 1 Health`);L.forEach(v=>{if(!v.dead&&G.win==null)hurt(v,1)});if(!s.dead)heal(s,1)}G.abKey=null;if(G.ds!=null||G.dsAt)dsCheck();if(s){delete s.st.twinR;s.used=1;s.intim=0;s.sx=null;s.extra=0;s.fl=0;delete s.st.focus;delete s.st.aurad;live().forEach(v=>delete v.st.conq)}G.sel=null;G.mode=null;G.sp=null;G.hint=null;G.rv=null;if(G.pend&&essPrompt())return;if(!G.win)nextTurn();render()}
function cell(x,y){if(G.win)return;const u=occ(x,y),s=G.sel;
if(s&&u===s&&canDeselect()){doDeselect();return}
if(G.mode=='move'){if(G.reach.has(x+','+y)){if((k(s,'rgm')||k(s,'flow'))&&s.eng0&&(x!=s.x||y!=s.y))s.rgu=1;s.x=x;s.y=y;G.mode='act';if(k(s,'crusader')&&(x!=s.sx||y!=s.sy)&&adj(s).length&&!s.st.chg){s.st.chg=1;log(`⚔ ${s.d.n} charges into the front line: +1d6 Attack and Defense until his next turn`)}dsPick(s);if(k(s,'conq'))adj(s).forEach(v=>{if(dist({x:s.sx,y:s.sy},v)>1)debuff(v,'conq')})}render();return}
if(G.mode=='amove'){if(G.reach.has(x+','+y)&&!(u&&u!=G.mv)){G.mv.x=x;G.mv.y=y;finish()}return}
if(G.mode=='revspot'){if(G.reach.has(x+','+y)&&!u){const v=G.rv;G.dead.splice(G.dead.indexOf(v),1);v.dead=0;v.hp=Math.min(4,v.d.h);v.x=x;v.y=y;v.st={};v.used=1;v.n=0;v.sx=null;v.intim=0;log(`✨ ${s.d.n}: Dark Transfer! ${v.d.n} returns with ${v.hp} Health`);uxFx('heal',v,v.hp);finish()}return}
if(G.mode=='tg'){if(u&&G.tg.includes(u))G.go(u);return}
if(G.mode=='act'||G.mode=='split'||G.mode=='rev')return;
G.insp=u||null;if(u&&u.team==G.turn&&!u.used&&!u.st.stun){G.pre=snapPre(u);G.abSnap=null;G.sel=u;u.eng0=en(u).some(v=>dist(u,v)<=1);G.u.forEach(v=>{if(v.bfrom==u.id){delete v.st.barrier;delete v.bfrom}if(v.st.tfrom===u.id){delete v.st.taunt;delete v.st.tfrom}if(v.ffrom==u.id){delete v.st.frz;delete v.ffrom}});delete u.st.chg;if(k(u,'survivor')&&u.hp<u.d.h&&u.svR!==G.round){u.svR=G.round;heal(u,2);log(`🩹 ${u.d.n}: Mandalorian Survivor, +2 Health`)}delete u.st.deflect;delete u.st.conceal;delete u.st.cdef;delete u.st.absorb;delete u.st.taunt;delete u.st.stance;delete u.st.sm;delete u.st.cd;G.mode='move';G.reach=mvReach(u);if(G.reach.size==1){G.mode='act';if(en(u).some(v=>dist(u,v)<=1))log(`${u.d.n} is engaged and can't move`)}u.n=0;u.sx=u.x;u.sy=u.y;
if(live(u.team).some(v=>k(v,'tact')&&v!=u&&dist(v,u)<=1))u.st.tact=1;u.intim=live().some(v=>k(v,'intim')&&v!=u&&dist(v,u)<=1);if(u.intim)log(`${u.d.n} is intimidated: -1 per Attack die this turn`);delete u.st.aurad;if(en(u).some(v=>k(v,'sorcery')&&dist(v,u)<=1)){u.st.aurad=1;log(`${u.d.n} is shaken by the Sith Sorcery Aura: -1d6 Attack this turn`)}}render()}
function doAtk(){const s=G.sel;G.mode='tg';G.tg=tf(s,en(s).filter(x=>dist(s,x)<=atkRng(s)));G.go=t=>{s.n=(s.n||0)+1;const eng=dist(s,t)<=1;att(s,t);if(G.win!=null)return render();if(k(s,'vault')&&eng&&!s.dead){G.mv=s;G.mode='amove';G.reach=reach(s,1,1);return render()}if(s.extra&&s.n<2&&adj(s).length)doAtk();
else if(eng&&!s.dead&&fbU(s,'rebel')&&G.hr[s.team]!=G.round&&reach(s,1,1).size>1){G.hr[s.team]=G.round;G.mv=s;G.mode='amove';G.reach=reach(s,1,1);log(`⚑ Hit and Run: ${s.d.n} may move 1 space`);render()}else finish()};render()}
function dyad(s){en(s).forEach(v=>{if(k(v,'dyad')&&dist(v,s)<=3){v.st.hate=1;log(`${v.d.n}: Dyad Echo! +1d6 on her next Attack this round`)}})}
function doAb(key){const s=G.sel,a=AB[key];if(cdLeft(s,key))return;G.abSnap={ep:s.ep,eps:s.eps&&{...s.eps},extra:s.extra,fl:s.fl,rage:s.rage,cd:s.cd&&{...s.cd}};if(a.ep){s.ep=1;if(s.eps)s.eps[key]=1}else{s.cd=s.cd||{};s.cd[key]=G.round+abCd(key,s)+1}G.abKey=key;if(key=='e_transfer')return doRevive();if(key=='e_rage'||key=='e_flurry'){dyad(s);s.extra=1;if(key=='e_flurry')s.fl=1;return key=='e_rage'?skyJoin(s,doAtk):doAtk()}if(!a.tg||a.inst){dyad(s);a.go(s);return finish()}
G.mode='tg';G.tg=a.atk?tf(s,a.tg(s)):a.tg(s);G.go=t=>{log(`${s.d.n}: ${a.l.split(' (')[0]} → ${t.d.n}`);dyad(s);if(a.go(s,t)!==1)finish();else render()};render()}
const stList=u=>[u.st.stun&&'Stunned',u.st.exp&&'Exposed (-1d6 Def)',u.st.absorb&&'+1d6 Def (Absorb)',isT(u)&&'🎯 Taunt',u.st.barrier&&'+2d6 Def (Barrier)',u.st.stance&&'+1d6 Def (Stance)',u.st.cd&&'Counter: 2 dmg to attackers',u.st.nopas&&'Passives severed',u.st.illu&&'-1d6 Def (Sith Illusion)',u.st.rally&&'+1d6 Attack (Rally the Clans)',u.st.chg&&'+1d6 Attack and Defense (Front-Line Charge)',dsHolder()===u&&(isMando(u)?'🗡 Darksaber: +2 to Attack and Defense totals':'🗡 Darksaber: +1 to Attack and Defense totals'),dsHolder()!==u&&dsB(u)==1&&'+1 to Attack and Defense totals (Darksaber nearby)',u.st.twinT!=null&&'+1d6 Attack vs marked target (Twin Bond)',u.st.twinR&&'+1d6 Attack this activation (Twin Bond)',u.st.cdef&&'+1d6 Def (Clone Strike)',u.st.sever&&'Severed (no passives or abilities)',u.st.focus&&'+1d6 Attack (Focus)',u.st.disarm&&'-1d6 Attack (Disarm)',u.st.marked&&'Marked (+1d6 Attack for foes)',u.st.seek&&'Marked by ID9',u.st.shat&&'Shattered (0d6 Def)',u.st.nopatk&&'Cannot Attack',u.st.short&&'Base Attack 1d6',u.st.tact&&'+1d6 Def (Revan)',u.st.fort&&'+1d6 Def (round)',G.ben[u.team]&&'+1d6 Def (Ben)',u.mourn&&'+1d6 Def (grief)',u.st.deflect&&u.st.taunt&&'+1d6 Def vs attacks (Deflection)',u.st.allj&&'+2d6 Attack and Defense (All the Jedi)',u.st.frz&&'Frozen (+1d6 Attack for Dark Side)',u.st.orb&&'Immune (Orbalisk Armor)',u.st.ofa&&'+1d6 Attack (One with the Force)',u.st.conceal&&'Concealed (+2d6 Def, hard to target)',u.st.aurad&&'-1d6 Attack (Sorcery Aura)',u.st.web&&'Betrayal\'s Web (-1d6 Def)',u.st.salv&&'+1d6 Def (Salvage)',u.st.cmd&&'+1d6 on next Attack (Command)',u.st.dd&&'-1d6 Def on next attack (Dark Dominion)',u.spark&&'+1d6 Attack and Defense (Spark of Hope)',G.bounty&&G.bounty.includes(u.id)&&'Marked by Cutthroat Contracts',fbk(u.team)=='dj'&&`+1d6 ${G.dj[u.team]=='a'?'Attack':'Defense'} (Unpredictable Power)`,u.st.lsurge&&'-1d6 Def this round (Lightning Surge)',u.st.kor&&'+1d6 Attack this round (Marauders of the Shadow)',u.st.mil&&'+1d6 on next Attack (Militia Rally)',u.valley&&'+1d6 Attack and Defense (Valley of the Jedi)',u.st.nostun&&"Immune to Stun this round (Mustafar Duelist's Resolve)",u.st.lava&&'Burning: 1 damage at end of round (Lava-Forge Crush)',u.ep&&'Epic used'].filter(Boolean);
// passive and faction bonuses that are switched on for u right now (its own, or auras from allies and enemies)
const pasFx=u=>{const o=[],sn=v=>v.d.n.replace(/ \(.*/,''),A=live(u.team).filter(v=>v!==u),E=live(1-u.team),
from=(key,r,f)=>A.find(v=>k(v,key)&&dist(v,u)<=r&&(!f||f(v))),add=(t,v)=>o.push(v?`${t.slice(0,-1)} from ${sn(v)})`:t);let v;
if(k(u,'dark')&&u.hp<=4)add('+1d6 Attack (Channel the Dark)');
if(k(u,'strike')&&u.hp<=4)add('+1d6 Attack (Strike Me Down)');
if(k(u,'fallen')&&!A.some(w=>dist(w,u)<=1))add('+1d6 Attack (Fallen Power)');
if(k(u,'bond')&&(v=A.find(isLuke)))add('+1d6 Attack (Battle Bond)',v);
if(isLuke(u)&&(v=A.find(w=>k(w,'bond'))))add('+1d6 Attack (Battle Bond)',v);
if(k(u,'passion')&&(adj(u).length>=2||A.some(w=>w.d.n==='Exar Kun')))add('+1d6 Attack (Fallen Passion)');
if(k(u,'padawan')&&(v=A.find(w=>w.d.n==='Qui-Gon Jinn')))add('+1d6 Attack (Master & Apprentice)',v);
if(twinOn(u,'tbjaina'))add('+1d6 Attack (Twin Bond)');
if(k(u,'renphil')&&(v=A.filter(w=>has(w,'Knights of Ren')&&dist(w,u)<=2).length))add(`+${Math.min(2,v)}d6 Attack (The Ren's Philosophy)`);
if(u.d.n==='Shin Hati'&&(v=A.find(w=>k(w,'fmaster'))))add('+1d6 Attack (Fallen Master)',v);
if(k(u,'fmaster')&&A.some(w=>w.d.n==='Shin Hati'))add('+1d6 Def (Fallen Master)');
if(k(u,'flash')&&u.hp<u.d.h/2)add('+1d6 Attack (Flash-Imprinted Fury)');
if((has(u,'Clone')||has(u,'Jedi'))&&(v=A.find(w=>k(w,'khomm')&&dist(w,u)<=2)))add(v.d.n==='Dorsk 82'?'+1d6 Attack (Lineage of Khomm)':'+1d6 Def (Lineage of Khomm)',v);
if(k(u,'kota'))add('Immune to Stun (Battle-Hardened General)');
if(k(u,'kota')&&adj(u).length)add('+1d6 Def (Battle-Hardened General)');
if(leiaOn(u))add('+1d6 Def and immune to Stun (Twin Intuition)',k(u,'twinint')?A.find(w=>LUKE2.includes(w.d.n)):A.find(w=>k(w,'twinint')));
if(k(u,'fearmor'))add('Takes 1 less unblockable damage (Force-Enhanced Armor)');
if(k(u,'hotr')&&E.some(e=>dist(e,u)<=1&&(has(e,'Dark Jedi')||has(e,'Sith')||has(e,'Imperial Remnant'))))add('+1d6 Attack (Heart of the Rebellion)');
if(twinOn(u,'tbjacen'))add('+1d6 Def (Twin Bond)');
if(r2(u))add('+2d6 Attack and Defense (Rule of Two)');
if(u.d.token&&(v=G.u.find(w=>w.id===u.owner))&&k(v,'lsab'))add(`+${sabersOf(v).length}d6 Attack (Floating Lightsabers)`);
if((has(u,'New Republic')||has(u,'Jedi'))&&(v=from('instr',2)))add('+1d6 Attack (Combat Instructor)',v);
if(has(u,'One Sith')&&(v=from('dragon',3,w=>E.some(e=>dist(e,w)<=1))))add("+1d6 Attack (Dragon's Will)",v);
if(has(u,'Night')&&(v=from('magick',3)))add('+1d6 Attack (Magick Infusion)',v);
if(k(u,'soresu')&&adj(u).length)add('+1d6 Def (Soresu Master)');
if(k(u,'fsight'))add('+1d6 Def (Force Sight)');
if(k(u,'size'))add('+1d6 Def (Size Matters Not)');
if(k(u,'forger')&&G.ds===u.id)add('+1d6 Def (Forger of the Darksaber)');
if(k(u,'depa')&&(v=A.find(w=>w.d.n==='Mace Windu')))add('+1d6 Def (Master & Apprentice)',v);
if(u.d.n==='Mace Windu'&&(v=A.find(w=>k(w,'depa'))))add('+1d6 Def (Master & Apprentice)',v);
if(has(u,'Inquisitorius')&&(v=A.find(w=>has(w,'Inquisitorius')&&dist(w,u)<=1&&(k(u,'syn')||k(w,'syn')))))add('+1d6 Def (Inquisitorius Synergy)',v);
if((v=from('a_beacon',1,w=>w.st.taunt&&!w.st.tfrom)))add('+1d6 Def (Protective Beacon)',v);
if((v=from('harmony',1)))add('+1d6 Def (Soresu Harmony)',v);
if((has(u,'New Republic')||has(u,'Jedi'))&&(v=from('guidance',2)))add("+1d6 Def (Grand Master's Guidance)",v);
if((has(u,'Old Republic')||has(u,'Jedi'))&&(v=from('resolve',2,w=>E.some(e=>dist(e,w)<=1))))add("+1d6 Def (Grand Master's Resolve)",v);
if((has(u,'Old Republic')||has(u,'Jedi'))&&(v=from('nomi',3)))add('+1d6 Def (Battle Meditation Aura)',v);
if((v=E.find(w=>k(w,'corrupt')&&dist(w,u)<=1)))add('-1d6 Def vs Sith attackers (Corrupted Meditation)',v);
if(u.st.hate)add(`+1d6 on next Attack (${k(u,'hate')?'Sith Hatred':k(u,'cathar')?'Cathar Rage':k(u,'temper')?'Unstable Temper':k(u,'dyad')?'Dyad Echo':'Force Bond Echo'})`);
if(u.fl)add('+1d6 Attack this activation (Split Saber Flurry)');
if(u.dmark&&u.dmark.r==G.round&&(v=G.u.find(w=>w.id===u.dmark.id))&&!v.dead)add(`+1d6 on next Attack vs ${sn(v)} (Master & Apprentice)`);
if(u.st.sm)add('Strike Me Down: allies answer if he falls');
if((has(u,'Old Republic')||has(u,'Jedi'))&&!u.atkd&&(v=live(u.team).find(w=>k(w,'medit'))))add('+1 to first Attack total this round (Battle Meditation)',v===u?null:v);
v=live().find(w=>w!==u&&k(w,'intim')&&dist(w,u)<=1);
if(u.intim)add('-1 to each Attack die this turn (Intimidation)',v);else if(v&&!u.used&&G.sel!==u)add('-1 to each Attack die if it starts its turn here (Intimidation)',v);
if(!u.st.aurad&&!u.used&&G.sel!==u&&(v=E.find(w=>k(w,'sorcery')&&dist(w,u)<=1)))add('-1d6 Attack if it starts its turn here (Sith Sorcery Aura)',v);
if((v=E.find(w=>k(w,'manip')&&dist(w,u)<=1)))add('Can only Attack: no abilities or Epics (Master Manipulator)',v);
if((v=E.find(w=>k(w,'proj')&&dist(w,u)>1&&dist(w,u)<=(u.d.mv||4)+1)))add('Must stop moving once next to him (Force Projection)',v);
const fb=G.fb&&G.fb[u.team],fn=fb?fb.bonus:'';
if(fbU(u,'sith'))add(`+${1+(u.rage||0)}d6 Attack (${fn})`);
if(fbU(u,'jedi'))add(`+1d6 Def (${fn})`);
if(fbU(u,'or')&&G.round==1)add(`+1d6 Attack and Defense (${fn})`);
if(fbU(u,'gr')&&adj(u).length)add(`+1d6 Def (${fn})`);
if(fbU(u,'fo')&&!u.atkd)add(`+1d6 Attack on first Attack this round (${fn})`);
return o};
const stAll=u=>stList(u).concat(pasFx(u));
const stTxt=u=>stAll(u).join(' · ');
const ST_BAD=/^(-|Burning|Can only|Must stop|Stunned|Exposed|Passives severed|Severed|Marked|Shattered|Cannot Attack|Base Attack|Frozen|Betrayal)/,ST_GOOD=/^(\+|🗡|Counter|Immune|Concealed|Takes 1 less)/;
const stKind=t=>ST_BAD.test(t)?'bad':ST_GOOD.test(t)?'good':'neu';
const stGroups=u=>{const g={good:[],bad:[],neu:[]};stAll(u).forEach(t=>g[stKind(t)].push(t));return g};
function parseAbs(r){const out=[],re=/(Passive|Action|Epic) ([^:]+): ([\s\S]*?)(?=\s(?:Passive|Action|Epic) [^:]+: |$)/g;let m;
while((m=re.exec(r.x)))out.push({type:m[1],name:m[2].trim(),desc:m[3].trim()});
const ak=r.k.filter(q=>/^a_/.test(q)),ek=r.k.filter(q=>/^e_/.test(q));let ai=0,ei=0;
out.forEach(a=>{if(a.type=='Action')a.key=ak[ai++];else if(a.type=='Epic')a.key=ek[ei++]});r.abs=out}
R.forEach(parseAbs);
let TIPS=[];
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'),slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const iconSrc=n=>(typeof ICON_DATA!=='undefined'&&ICON_DATA[n])||'images/icons/'+n.split('/').map(encodeURIComponent).join('/')+(/\.\w+$/.test(n)?'':'.png');
const CATICON={multi:'doubleorextraattack',taunt:'taunt',stun:'stun',heal:'healing',atkup:'+1d6',atkdown:'-1d6',defup:'+1d6def',defdown:'-1d6def',move:'movement',o66:'order66'};
const sideIc=r=>r.s=='D'?'darkside':'lightside';
function abIcon(r,a){const c=ABICON[(a.src||r.n)+'|'+a.name];return c=='attack'?'attack-'+sideIc(r):(CATICON[c]||sideIc(r))}
function abBtn(o){const ti=TIPS.push(`<b>${esc(o.name)}</b> <i>${o.type}</i><br>${esc(o.desc.charAt(0).toUpperCase()+o.desc.slice(1))}${o.note?`<br><span class="nt">${esc(o.note)}</span>`:''}`)-1;
const gl=o.name.split(/[ \-']+/).filter(Boolean).map(w=>w[0]).join('').slice(0,2).toUpperCase();
return `<button type="button" class="ab ${o.cls}${o.on?' on':''}${o.used?' used':''}" data-ti="${ti}"${o.preview?` data-preview="${o.preview}"`:''}${o.on?` onclick="${o.click}"`:''}><span class="gl">${gl}</span><img src="${iconSrc(o.icon)}" alt="" onerror="this.remove()">${o.cdn?`<span class="cdn" aria-label="${o.cdn} rounds left">${o.cdn}</span>`:''}</button>`}
function homeBar(r){const rng=r.k.includes('bryar')?3:1;let h='<div class="abbar home" onclick="event.stopPropagation()">';
h+=abBtn({name:'Attack',type:'Basic Attack',desc:`Roll ${r.a}d6 against an enemy ${rng>1?'up to '+rng+' spaces away':'adjacent to you'}. The difference between the dice totals is damage.`,cls:'atk',icon:'attack-'+sideIc(r)});
r.abs.forEach(a=>{const clk=a.key&&AB[a.key],epic=a.type=='Epic';h+=abBtn({name:a.name,type:a.type=='Passive'?'Passive':(clk?abType(a.key,epic):(epic?'Epic Action (automatic)':'Automatic')),desc:a.desc,cls:a.type=='Passive'?'pas':!clk?(epic?'pas epic':'pas'):(epic?'epic':'act'),icon:abIcon(r,a)})});return h+'</div>'}
function abBar(u,live){const sil=en(u).some(v=>k(v,'manip')&&dist(v,u)<=1);let h='<div class="abbar">';
const notLive=G.mode=='move'?'Finish moving first (click a green square, or press Stay in place).':'Select a unit of the side whose turn it is to use this.';
const rng=atkRng(u),can=en(u).some(x=>dist(u,x)<=rng)&&!u.n&&!u.st.nopatk&&!fxDis(u);
h+=abBtn({name:'Attack',type:'Basic Attack',desc:`Roll ${u.d.a}d6 against an enemy ${rng>1?'up to '+rng+' spaces away':'adjacent to you'}. The difference between the dice totals is damage.`,cls:'atk',icon:G.ds===u.id?'attack-darksaber.webp':'attack-'+sideIc(u.d),preview:'attack',on:live&&can,click:'doAtk()',note:live?(u.st.nopatk?'Cannot Attack this round.':u.n?'Already attacked.':can?'':'No enemy in range.'):notLive});
u.d.abs.forEach(a=>{const AB1=a.key&&AB[a.key];
if(!AB1){const sev=a.type=='Passive'&&u.st.sever;h+=abBtn({name:a.name,type:a.type=='Passive'?'Passive':(a.type=='Epic'?'Epic Action (automatic)':'Automatic'),desc:a.desc,cls:a.type=='Epic'?'pas epic':'pas',icon:abIcon(u.d,a),note:sev?'Severed: inactive this round.':(a.type=='Passive'?'':'Triggers automatically.'),used:a.type=='Epic'&&epDone(u,a.key)});return}
const epic=a.type=='Epic';let why='';
const cl=epic&&epDone(u,a.key)?0:cdLeft(u,a.key);
if(!live&&!cl)why=notLive;else if(epic&&epDone(u,a.key))why='Already used this game.';else if(cl)why=epic?`Epic Actions unlock in Round ${EPIC_READY} (${cl} more round${cl>1?'s':''}).`:`Recharging: ready in ${cl} round${cl>1?'s':''}.`;else if(!live)why=notLive;else if(u.st.sever)why='Severed this round.';else if(u.st.nopatk&&AB1.atk)why='Cannot Attack this round.';else if(sil)why='Master Manipulator: you can only Attack.';else if(!AB1.tg(u).length)why='No valid target in range.';
h+=abBtn({name:a.name,type:abType(a.key,epic,u),desc:a.desc,cls:epic?'epic':'act',icon:abIcon(u.d,a),preview:a.key,on:live&&!why,click:`doAb('${a.key}')`,note:why,used:epic&&epDone(u,a.key),cdn:cl})});
const f=G.fb&&G.fb[u.team];if(f)h+=abBtn({name:f.bonus,type:`Faction Bonus (${f.n})`,desc:f.desc,cls:'pas fac',icon:FAC[f.n].icon?'factionicons/'+FAC[f.n].icon:sideIc(u.d),note:u.st.sever||u.st.nopas?'Severed: inactive this round.':'Your whole squad shares this faction.'});
return h+'</div>'}
const fxDis=u=>k(u,'dis');
const info=u=>`<div class="card"><b>${u.d.n}</b> (${u.d.token?'Token':u.d.t.join(', ')||'No faction'})<br>HP ${u.hp}/${u.d.h}${u.d.bk?` · Beskar ${bkOf(u)}/${u.d.bk}`:''} · Attack ${u.d.a}d6 · Defense ${u.d.d}d6${stHtml(u)}</div>`;
const stHtml=u=>{const g=stGroups(u),row=(k,l)=>g[k].length?`<div class="strow"><span class="stlab ${k}">${l}</span>${g[k].map(t=>`<span class="stchip ${k}">${esc(t)}</span>`).join('')}</div>`:'';const r=row('good','▲ Buffs')+row('bad','▼ Debuffs')+row('neu','Other');return r?`<div class="stbox">${r}</div>`:'<div class="stbox stnone">No buffs or debuffs</div>'};
const stMarks=u=>{const g=stGroups(u);return (g.good.length?`<span class="stmk good" title="${g.good.length} buff${g.good.length>1?'s':''}">▲${g.good.length>1?g.good.length:''}</span>`:'')+(g.bad.length?`<span class="stmk bad" title="${g.bad.length} debuff${g.bad.length>1?'s':''}">▼${g.bad.length>1?g.bad.length:''}</span>`:'')};
const pk=(t,i)=>{const a=P[t],j=a.indexOf(i);if(j>=0)a.splice(j,1);else if(squadCost(a)+R[i].cost<=SQUAD_SIZE)a.push(i);render()};
const rand=()=>{[0,1].forEach(t=>{P[t]=randSquad(t?'D':'L')});render()};
function setPickSearch(v){PICK_SEARCH=v;const el=document.activeElement,pos=el&&typeof el.selectionStart==='number'?el.selectionStart:v.length;if(LOBBY.mode=='squads'||(typeof NET!=='undefined'&&NET&&LOBBY.phase==='pick'))render();else selectScreen();const next=document.querySelector('.pick-search input');if(next){next.focus();try{next.setSelectionRange(pos,pos)}catch(_){}}}
function setPickFaction(v){PICK_FACTION=v;if(LOBBY.mode=='squads'||(typeof NET!=='undefined'&&NET&&LOBBY.phase==='pick'))render();else selectScreen()}
function selectScreen(){
const vs=LOBBY.mode=='ai',me=AI_ME;
const factions=[...new Set(R.flatMap(r=>r.t))].sort((a,b)=>a.localeCompare(b));
const matches=r=>(!PICK_SEARCH||(r.n+' '+r.t.join(' ')).toLowerCase().includes(PICK_SEARCH.toLowerCase()))&&(!PICK_FACTION||r.t.includes(PICK_FACTION));
let h=`<div class="selection-header"><button onclick="LOBBY.mode='menu';render()">← Back to menu</button><div><div class="panel-eyebrow">${vs?'VS COMPUTER':'BUILD YOUR SQUAD'}</div><h2>Choose your champions</h2><p>${vs?'Pick your side and four characters (Darth Bane counts as three, Darth Traya as two). The computer brings a random squad for the other side.':'Pick four characters for each side (Darth Bane counts as three, Darth Traya as two). Click a selected character again to remove them.'}</p></div></div>
<div class="pick-toolbar"><label class="pick-search"><span aria-hidden="true">⌕</span><input aria-label="Search characters" placeholder="Search characters or traits…" value="${esc(PICK_SEARCH)}" oninput="setPickSearch(this.value)"></label><label class="pick-filter"><span>FACTION / TRAIT</span><select aria-label="Filter by faction or trait" onchange="setPickFaction(this.value)"><option value="">All factions and traits</option>${factions.map(f=>`<option value="${esc(f)}" ${PICK_FACTION===f?'selected':''}>${esc(f)}</option>`).join('')}</select></label><button class="btn-secondary" onclick="PICK_SEARCH='';PICK_FACTION='';selectScreen()">Clear filters</button></div>
<div class="selection-actions">${vs?`<span class="side-toggle" role="group" aria-label="Your side"><button class="${me?'':'on'}" aria-pressed="${!me}" onclick="aiSide(0)">Play Light Side</button><button class="${me?'on':''}" aria-pressed="${!!me}" onclick="aiSide(1)">Play Dark Side</button></span><button onclick="aiRandom()">🎲 Random team</button><button onclick="clearPicks(${me})" ${P[me].length?'':'disabled'}>✖ Clear selected</button><button class="btn-primary" ${squadCost(P[me])==SQUAD_SIZE?'':'disabled'} onclick="aiStart()">Start battle · ${squadCost(P[me])}/4</button>`:`<button onclick="rand()">🎲 Random teams</button><button onclick="clearPicks()" ${P[0].length||P[1].length?'':'disabled'}>✖ Clear selected</button><button class="btn-primary" ${squadCost(P[0])==SQUAD_SIZE&&squadCost(P[1])==SQUAD_SIZE?'':'disabled'} onclick="start()">Start battle · ${squadCost(P[0])+squadCost(P[1])}/8</button>`}</div><div class="row pick-sides">`;
(vs?[me]:[0,1]).forEach(t=>{const filtered=R.map((r,i)=>({r,i})).filter(({r})=>r.s==(t?'D':'L')&&matches(r));h+=`<div class="col"><div class="bar ${t?'D':'L'}">${t?'Dark':'Light'} Side <span class="side-count">${squadCost(P[t])}/4 selected</span></div>${sqStrip(t?'D':'L',id=>`sqApplyLocal(${t},'${id}')`,P[t],false,`sqSaveLocal(${t})`,squadCost(P[t])==SQUAD_SIZE,true)}${fbPreview(P[t])}<div class="pickgrid">`+filtered.map(({r,i})=>{const chosen=P[t].includes(i);return `<div class="card pick-card ${chosen?'picked':''}" role="button" tabindex="0" aria-pressed="${chosen}" onclick="pk(${t},${i})" onkeydown="if(event.target===event.currentTarget&&(event.key==='Enter'||event.key===' ')){event.preventDefault();pk(${t},${i})}"><div class="pick-card-top"><div class="pick-portrait" style="border-color:var(--${r.s});background-image:${r.img?`url('${r.img}')`:'none'}"></div><div class="pick-details"><b>${esc(r.n)}</b><div class="pick-stats">♥ ${r.h} HP${r.bk?` · ◈ ${r.bk} Beskar`:''} · ⚔ ${r.a}d6 · 🛡 ${r.d}d6${r.cost>1?' · counts as '+r.cost:''}</div><small>${r.t.map(esc).join(' · ')}</small></div><span class="pick-check" aria-hidden="true">${chosen?'✓':'+'}</span></div><div class="pick-tags">${tagChips(r)}</div>${homeBar(r)}${chosen?'<div class="selected-caption">SELECTED · CLICK TO REMOVE</div>':''}</div>`}).join('')+(filtered.length?'':'<div class="empty-picks">No characters match these filters.</div>')+'</div></div>'});h+='</div>';$('#app').innerHTML=h}

function render(){let h='';TIPS=[];if(typeof document.getElementById=='function'){const t=document.getElementById('tip');if(t)t.style.display='none'}
if(!G){prng=Math.random;if(LOBBY.mode=='squads')squadsScreen();else if(LOBBY.mode=='local'||LOBBY.mode=='ai')selectScreen();else if(LOBBY.mode=='camp')cpScreen();else if(LOBBY.mode=='fun')funScreen();else lobbyScreen();uxAfterRender();return}
const s=G.sel;
h+=G.win!=null?`<div class="bar ${sideOf(G.win)?'D':'L'}">🏆 ${sideOf(G.win)?'Dark':'Light'} Side wins! <button onclick="endGame()">${NET?(NET.role=='spec'?'Stop watching':'Rematch'):LOBBY.mode=='camp'?'Continue':'New game'}</button></div>`:`<div class="bar turnbar ${sideOf(G.turn)?'D':'L'}"><b class="tb-side">${sideOf(G.turn)?'Dark':'Light'} Side's turn</b><span class="tb-round">Round ${G.round}</span><span class="tb-hint">${aiTurn()?'The computer is playing…':NET&&NET.role=='spec'?'You are watching. Click any character to see its details.':G.mode=='move'?'Choose a green square to move, press Stay in place, or select your unit again to deselect.':G.mode=='tg'?'Choose a red target.':G.mode=='amove'?'Move your ally to a green square.':G.mode=='split'?'Split your Attack dice.':s?'Choose an action.':'Select one of your units.'}</span></div>`;
h+=onlineBar();h+='<div class="row"><div class="col"><div class="evalwrap">'+(typeof evalBarHtml=='function'?evalBarHtml():'')+'<div class="board">';
for(let y=0;y<8;y++)for(let x=0;x<8;x++){const u=occ(x,y);let c='c';
if(u)c+=` U ${u.d.s} ${u.used||u.st.stun?'used':''}`;if((G.mode=='move'||G.mode=='amove'||G.mode=='revspot')&&G.reach.has(x+','+y))c+=' m';if(G.mode=='tg'&&u&&G.tg.includes(u))c+=' a';if(u&&u==s)c+=' s';
h+=`<button class="${c}" data-x="${x}" data-y="${y}" ${u&&u.d.img?`style="background-image:url('${u.d.img}')"`:''} ${u?`title="${esc(u.d.n.replace(/ \(.*/,''))}" aria-label="${esc(u.d.n.replace(/ \(.*/,''))}"`:''} onclick="cell(${x},${y})">${u?`${u.d.img?'':`<b class="noimg">${esc(u.d.n.replace(/^The [^(]*\((.*)\)$/,'$1').replace(/ \(.*/,''))}</b>`}<small>♥${u.hp}${u.d.bk&&bkOf(u)?' ◈'+u.bk:''}${u.st.stun?' 💫':''}${isT(u)?' 🎯':''}${dsHolder()===u?' 🗡':''}</small>${stMarks(u)?`<span class="stmks">${stMarks(u)}</span>`:''}`:G.dsAt&&G.dsAt[0]==x&&G.dsAt[1]==y?'<small class="ds-drop" title="The Darksaber">🗡</small>':''}</button>`}
h+='</div></div></div><div class="col">';
if(G.win==null&&!G.sel&&!G.pend&&fbk(ctrl())=='dj'&&G.djR[ctrl()]!=G.round&&mine())h+=`<div class="card fb-choice"><b>Unpredictable Power</b> <i>(Dark Jedi faction bonus)</i><br>Choose what your allies gain this round. Until you choose, they keep +1d6 ${G.dj[ctrl()]=='a'?'Attack':'Defense'}.<div class="bt"><button onclick="djPick('a')">⚔ +1d6 Attack</button><button onclick="djPick('d')">🛡 +1d6 Defense</button></div></div>`;
if(G.pend&&G.mode=='tg'&&!G.win){const S=G.u.find(v=>v.id===G.pend.id);h+='<div class="actionbar"><div class="card"><b>'+esc(S.d.n)+'</b> has been defeated.<br><i>His essence can take over any character within 2 spaces (friend or enemy). Click a highlighted character.</i></div><div class="bt">'+(mine()?'<button onclick="essPass()">No host: let him fade</button>':'<i>Waiting for the other player…</i>')+'</div></div>'}
else if(s&&!G.win){h+='<div class="actionbar">'+info(s)+abBar(s,G.mode=='act'&&mine())+'<div class="bt">';
if(!mine()){}
else if(G.mode=='act'){h+='<button onclick="finish()">End activation</button>'+(canDeselect()?'<button onclick="deselect()">Deselect</button>':'')}
else if(G.mode=='move')h+='<button onclick="stay()">Stay in place</button><button onclick="deselect()">Deselect</button>';
else if(G.mode=='split'){const n=G.sp.n||s.d.a,two=G.sp.b;h+=`Split dice vs ${G.sp.a.d.n}${two?' / '+two.d.n:''}:<br>`;for(let x=two?0:n;x<=n;x++)h+=`<button onclick="resolveSplit(${x})">${x} | ${n-x}</button>`}
else if(G.mode=='rev'){h+='Dark Transfer: choose the ally to bring back (returns with 4 Health):<br>';fallen(s).forEach(v=>{h+=`<button onclick="resolveRevive(${v.id})">${esc(v.d.n)}</button>`});h+='<button onclick="back()">Back</button>'}
else if(G.mode=='revspot'){h+=`Dark Transfer: click a green square next to ${esc(s.d.n)} for ${esc(G.rv.d.n)}.<br><button onclick="back()">Back</button>`}
else if(G.mode=='tg'&&G.hint){h+=esc(G.hint)+(s.n>=1?'':'<br><button onclick="back()">Back</button>')}
else if(G.mode=='tg'&&G.sq){h+=`${G.sqKey=='e_surge'?'Dark Lightning: click up to 2 targets':'Saber Storm: click up to 3 targets'} (${G.sq.length} chosen)<br><button onclick="resolveStorm()">Strike now</button>`}
else if(G.mode=='quad'){h+=`Quad Strike on ${G.qt.d.n}:<br><button onclick="resolveQuad(0)">Single 4d6 attack</button>`;adj(s).filter(x=>x!=G.qt).forEach(x=>{h+=`<button onclick="resolveQuad(${x.id})">Split 4d6 with ${x.d.n}</button>`})}
else if(G.mode=='amove')h+='<button onclick="finish()">Skip move</button>';
else if(!(s.n>=1))h+='<button onclick="back()">Back</button>';h+='</div></div>'}
else if(G.insp&&!G.insp.dead)h+=info(G.insp)+abBar(G.insp,false);
h+=uxCombatHtml()+uxLogHtml()+'</div></div>';$('#app').innerHTML=h;uxAfterRender();if(typeof evalAnimate=='function')evalAnimate()}
if(typeof document.addEventListener=='function'){const tip=document.createElement('div');tip.id='tip';document.body.appendChild(tip);
const place=(x,y)=>{const w=tip.offsetWidth,h=tip.offsetHeight;let l=x+14,t=y+14;if(l+w>innerWidth-8)l=Math.max(8,innerWidth-w-8);if(t+h>innerHeight-8)t=Math.max(8,y-h-10);tip.style.left=l+'px';tip.style.top=t+'px'};
const clearRangePreview=()=>document.querySelectorAll('.board .range-target').forEach(n=>n.classList.remove('range-target'));
const showRangePreview=btn=>{clearRangePreview();if(!G||!G.sel||G.mode!=='act'||!btn||!btn.dataset.preview)return;const u=G.sel,key=btn.dataset.preview;let targets=[];if(key==='attack'){const r=k(u,'bryar')?3:1;targets=en(u).filter(v=>dist(u,v)<=r)}else if(AB[key]&&typeof AB[key].tg==='function'){try{targets=AB[key].tg(u)||[]}catch(_){targets=[]}}targets.forEach(v=>{const c=document.querySelector(`.board [data-x="${v.x}"][data-y="${v.y}"]`);if(c)c.classList.add('range-target')})};
document.addEventListener('mouseover',e=>{const b=e.target.closest&&e.target.closest('.ab[data-preview]');if(b)showRangePreview(b)});
document.addEventListener('mouseout',e=>{const b=e.target.closest&&e.target.closest('.ab[data-preview]');if(b&&!(e.relatedTarget&&b.contains(e.relatedTarget)))clearRangePreview()});
document.addEventListener('focusin',e=>{const b=e.target.closest&&e.target.closest('.ab[data-preview]');if(b)showRangePreview(b)});
document.addEventListener('focusout',e=>{if(e.target.closest&&e.target.closest('.ab[data-preview]'))clearRangePreview()});
const at=e=>e.target.closest&&e.target.closest('[data-ti]');
document.addEventListener('mouseover',e=>{const t=at(e);if(!t){if(!matchMedia('(hover:none)').matches)tip.style.display='none';return}tip.innerHTML=TIPS[t.dataset.ti]||'';tip.style.display='block';place(e.clientX,e.clientY)});
document.addEventListener('mousemove',e=>{if(tip.style.display=='block'&&at(e))place(e.clientX,e.clientY)});
document.addEventListener('click',e=>{const t=at(e);if(t&&matchMedia('(hover:none)').matches){tip.innerHTML=TIPS[t.dataset.ti]||'';tip.style.display='block';const r=t.getBoundingClientRect();place(r.left,r.bottom)}else if(!t)tip.style.display='none'})}
function canDeselect(){const s=G.sel;return !!s&&(G.mode=='move'||(G.mode=='act'&&s.x==s.sx&&s.y==s.sy&&!(s.n>0)))}
function snapPre(u){return{id:u.id,log:G.log.slice(),u:G.u.map(v=>({st:{...v.st},bfrom:v.bfrom,ffrom:v.ffrom,eng0:v.eng0,n:v.n,sx:v.sx,sy:v.sy,intim:v.intim,rgu:v.rgu}))}}
function doDeselect(){const P=G.pre;if(P&&G.sel&&G.sel.id===P.id){G.u.forEach((v,i)=>{const o=P.u[i];v.st=o.st;v.bfrom=o.bfrom;v.ffrom=o.ffrom;v.eng0=o.eng0;v.n=o.n;v.sx=o.sx;v.sy=o.sy;v.intim=o.intim;v.rgu=o.rgu});G.log=P.log}G.pre=null;G.abSnap=null;G.abKey=null;G.sel=null;G.mode=null;G.reach=null;G.tg=null;G.go=null;render()}
function deselect(){if(canDeselect())doDeselect()}
function stay(){if(G.sel&&G.mode=='move')G.mode='act';render()}
function back(){const s=G.sel;if(s&&s.n>=1)return;if(s&&G.abSnap){s.ep=G.abSnap.ep;s.eps=G.abSnap.eps;s.extra=G.abSnap.extra;s.fl=G.abSnap.fl;s.rage=G.abSnap.rage;s.cd=G.abSnap.cd}G.abSnap=null;G.abKey=null;G.rv=null;G.hint=null;G.mode='act';render()}
function endGame(){if(NET){if(NET.role=='spec')netLeave();else if(NET.role=='host')doRematch();else netSend({t:'again'})}else{G=null;render()}}
if(typeof netInit=='function')netInit();
render();
