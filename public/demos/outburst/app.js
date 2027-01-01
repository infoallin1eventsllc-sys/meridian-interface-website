{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
/* iOS 15 has no roundRect: square corners there instead of a stopped page */
if(!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h){this.rect(x,y,w,h)};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const M=[
 {k:'rage',col:'red',d:[1748,1012],n:'Rage',say:'Not in the mood.',c:'#ff4838',who:'5 ft 11, wearing L'},
 {k:'heat',col:'orange',d:[735,975],n:'Heat',say:'Turn it up.',c:'#ff9228',who:'5 ft 7, wearing M'},
 {k:'acid',col:'lime',d:[459,900],n:'Acid',say:'Loud on purpose.',c:'#b8f02a',who:'5 ft 9, wearing M'},
 {k:'ghost',col:'white',d:[725,983],n:'Ghost',say:'Left on read.',c:'#d6dee0',who:'5 ft 8, wearing S'}];
const by=k=>M.find(m=>m.k===k),cl=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;

/* ---------- mood switches ---------- */
function moods(box,on){
 box.innerHTML=M.map(m=>`<button style="--c:var(--${m.k})" data-k="${m.k}" aria-label="${m.n}" aria-pressed="false">${m.n}</button>`).join('');
 box.addEventListener('click',e=>{const b=e.target.closest('button');if(b)on(b.dataset.k)});
 return k=>box.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k));
}

/* ---------- the film: 200 pictures, fetched coarse to fine, decoded near the playhead ---------- */
const N=200,W=1440,H=810,blobs=[],bmp=new Map(),want=new Set();
const order=[];{const seen=new Set(),add=i=>{if(i>=0&&i<N&&!seen.has(i)){seen.add(i);order.push(i)}};[0,34,74,109,158].forEach(add);for(const s of[12,6,3,1])for(let i=0;i<N;i+=s)add(i)}
/* the pictures travel in 8 packs of 25, in that same order; these are their sizes */
const SZ=[26974,27094,22310,11796,19540,35034,32308,27198,16242,14440,21726,25342,25562,11898,14010,12392,15446,19316,23182,28222,31036,31178,38932,27632,25642,14578,18610,23964,25958,12456,12816,14108,13620,17376,21520,25156,31642,29888,29038,34038,36202,35338,26778,26016,26578,20892,13074,15402,12762,19532,22230,23686,26132,24632,26082,12030,12378,13716,14612,12922,13720,15356,15956,18854,20042,21854,24494,27154,29424,31230,30254,27768,29374,29496,29838,31906,32944,36352,34932,34998,36582,36796,37466,37348,36996,33122,33004,29986,28306,26734,26452,26390,26676,27232,26726,27454,26350,25772,24694,23306,19728,17732,14590,13414,12784,13296,14760,15198,15120,14888,13696,13280,12682,12124,18960,19186,20968,20984,21624,22440,22812,23066,23592,24550,24918,25342,26742,26350,26090,26070,25748,25726,25090,25454,25134,25930,25574,12126,12156,11874,12138,12100,12664,12842,13350,13518,13874,13888,14466,14378,14620,14246,13642,13446,12970,12678,12470,13370,14034,13838,14866,15048,15506,15750,15750,16262,15978,16624,18184,18428,19394,19722,19464,20270,21230,21644,21518,22598,23340,23630,24444,24330,24234,25844,25988,28712,28196,28244,28428,29130,31094,31544,31892,31100,31176,30584,30388,30700,30056,30106];
let next=0;
async function load(){while(next<8){const k=next++;try{const r=await fetch(`f/${k}.webp`);if(!r.ok)continue;const b=await r.blob();let o=0;for(let j=k*25;j<k*25+25;j++){blobs[order[j]]=b.slice(o,o+=SZ[j],'image/webp')}}catch{}dirty=true}}
const decode=b=>self.createImageBitmap?createImageBitmap(b):new Promise((y,n)=>{const m=new Image;m.onload=()=>y(m);m.onerror=n;m.src=URL.createObjectURL(b)});
function need(i){if(bmp.has(i)||want.has(i)||!blobs[i])return;want.add(i);decode(blobs[i]).then(b=>{bmp.set(i,b);want.delete(i);dirty=true;trim()},()=>want.delete(i))}
let head=0,dirty=true;const keep=new Set();
const lite=matchMedia('(pointer:coarse)').matches,MAX=lite?28:52,HOLD=lite?22:46;
function trim(){if(bmp.size<MAX)return;[...bmp.keys()].filter(i=>!keep.has(i)).sort((a,b)=>Math.abs(b-head)-Math.abs(a-head)).slice(0,bmp.size-HOLD).forEach(i=>{const b=bmp.get(i);b.close&&b.close();bmp.delete(i)})}
function near(i){for(let d=0;d<N;d++){if(bmp.has(i-d))return bmp.get(i-d);if(bmp.has(i+d))return bmp.get(i+d)}}

/* scroll place -> picture number. It rests on each person and jumps clean over the film's own cuts. */
const PT=[[0,0],[.07,0],[.115,6],[.165,21],[.166,22],[.2,26],[.201,27],[.235,32],[.335,42],[.42,65],[.421,66],[.53,82],[.61,97],[.625,100],[.626,102],[.675,112],[.715,119],[.765,138],[.766,139],[.865,161],[.935,184],[.936,185],[1,199]];
const at=p=>{for(let i=1;i<PT.length;i++)if(p<=PT[i][0]){const[a,x]=PT[i-1],[b,y]=PT[i];return mix(x,y,(p-a)/(b-a))/24}return 199/24};
const REST={rage:.285,heat:.48,acid:.675,ghost:.82};
/* on a tall phone: how much the picture fills the height (0 wide, 1 full), where to look, and whether it stands on the floor */
const FR=[[0,0,.5,0],[4,0,.5,0],[9,.2,.5,1],[21,.32,.5,1],[22,.2,.5,1],[26,.18,.5,1],[27,.34,.5,1],[42,.38,.5,1],[65,.6,.47,1],[66,.62,.5,1],[81,.66,.5,1],[87,1,.49,1],[100,1,.47,1],[102,.74,.5,1],[138,.74,.5,1],[139,.62,.5,1],[159,.66,.5,1],[165,1,.5,1],[184,1,.5,1],[185,0,.5,0],[199,0,.5,0]];
const frm=t=>{const n=t*24;for(let i=1;i<FR.length;i++)if(n<=FR[i][0]){const a=FR[i-1],b=FR[i],u=(n-a[0])/(b[0]-a[0]);return[1,2,3].map(k=>mix(a[k],b[k],u))}return[0,.5,0]};
/* the price hangs off the jacket: from the zip on a phone, from the cuff on a wide screen */
const tagE=$('#tag'),sw={a:0,v:0};let tagAt='';
function hang(x,y,w,h,out){const tall=vw/vh<1,X=x+w*(tall?.5:.262),Y=y+h*(tall?.846:.62),room=vh-(tall?128:16)-Y,s=cl(room/148,tall?.74:.62,1.12),top=tall?Math.min(Y,vh-122-115*s):Y;tagAt=`translate(${X}px,${top+26*s-out*out*vh*.4}px)`;sw.s=s;tagE.style.opacity=1-out;swing()}
const swing=()=>tagE.style.transform=`${tagAt} rotate(${sw.a.toFixed(2)}deg) scale(${sw.s})`;
const stage=$('#stage'),cv=$('#film'),cx=cv.getContext('2d'),front=$('#front'),hero=$('#hero'),ha=$('#hero .a'),hb=$('#hero .b');
const ptr={x:0,y:0,tx:0,ty:0,px:-1e4,py:-1e4};
/* height of the Meridian bar above the page (0 when there is none) */
const BAR=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bar'))||0;
let vw=1,vh=1,dpr=1,tallK=1;
/* make a line of big type exactly as wide as we want */
const fit=(el,w,max)=>{el.style.fontSize='100px';const r=document.createRange();r.selectNodeContents(el);const k=r.getBoundingClientRect().width;const s=Math.min(100*w/k,max||1e4);el.style.fontSize=s+'px';return s};
const tiny=document.createElement('canvas');tiny.width=7;tiny.height=1;const tx=tiny.getContext('2d');
const row1=document.createElement('canvas');row1.width=W;row1.height=1;const r1=row1.getContext('2d');
const soft=document.createElement('canvas');soft.width=soft.height=64;const sx=soft.getContext('2d');
function sky(b,row,y,h,up){r1.drawImage(b,0,row,W,1,0,0,W,1);tx.imageSmoothingQuality='high';tx.drawImage(row1,0,0,7,1);sx.globalCompositeOperation='copy';sx.drawImage(tiny,0,0,7,1,-5,0,74,64);sx.globalCompositeOperation='destination-in';
 const g=sx.createLinearGradient(0,up?64:0,0,up?0:64);g.addColorStop(0,'transparent');g.addColorStop(.16,'#000');sx.fillStyle=g;sx.fillRect(0,0,64,64);return[soft,0,0,64,64,y,h]}
function size(){vw=cv.clientWidth;vh=cv.clientHeight;dpr=Math.min(devicePixelRatio||1,2);cv.width=vw*dpr;cv.height=vh*dpr;
 const tall=vw/vh<1;hb.style.transform=ha.style.transform='none';const B=fit(hb,vw*.95,vh*.44),A=fit(ha,tall?vw*.8:vw*.4,vh*.1);fit($('footer .big'),$('footer').clientWidth-2*parseFloat(getComputedStyle($('footer')).paddingLeft));
 tallK=tall?Math.max(1,vh*.285/(B*.76)):1;const top=tall?vh*.135:Math.max(74,vh*.1);hero.style.setProperty('--ta',top+'px');hero.style.setProperty('--tb',top+A*(tall?1.1:.98)+'px');dirty=true}
function box(t,p){const cover=Math.max(vw/W,vh/H),tall=vw/vh<1;let s=cover,fx=.5,dy=0,fl=0;
 if(tall){const[k,f,g]=frm(t);fx=f;fl=g;s=mix(vw*1.62/W,cover,k)}
 const open=1-cl((p-.02)/.055,0,1);          // first screen: the jacket sits lower, under the big word
 dy=open*((tall?vh*.045:vh*.13)+ptr.y*vh*.014);const lean=open*ptr.x*vw*.012;if(!tall)s*=1-.06*open;
 const w=W*s,h=H*s;let x=vw*.5-w*fx+lean,y=mix((vh-h)*(tall?.46:.5)+dy,vh-h,fl);
 if(w>=vw&&!lean)x=cl(x,vw-w,0);return[x,y,w,h]}
function paint(t,p){const i=cl(Math.round(t*24),0,N-1);head=i;for(let d=0;d<8;d++){need(i+d);need(i-d)}
 const b=bmp.get(i)||near(i),[x,y,w,h]=box(t,p);place(x,y,w,h,p);if(!b)return;cx.setTransform(dpr,0,0,dpr,0,0);cx.imageSmoothingQuality='high';
 if(x>0){cx.drawImage(b,1,0,2,H,-1,y,x+2,h);cx.drawImage(b,W-3,0,2,H,x+w-1,y,vw-x-w+2,h)}
 cx.drawImage(b,x,y,w,h);
 if(y>.5){const q=(y+h*.05);sky(b,1,0,q,true);cx.drawImage(soft,0,0,64,64,Math.min(x,0),-1,x>0?vw:w,q+1)}
 if(y+h<vh-.5){const q=vh-y-h+h*.05;sky(b,H-4,0,q,false);cx.drawImage(soft,0,0,64,64,Math.min(x,0),vh-q,x>0?vw:w,q+1)}}
function place(x,y,w,h,p){const out=cl((p-.022)/.05,0,1),E=out*out;front.style.opacity=hero.style.opacity=out<1?1:0;tagE.style.visibility=out<.9&&vh>560?'visible':'hidden';
 if(out<1){front.style.width=w+'px';front.style.transform=`translate(${x}px,${y}px)`;hang(x,y,w,h,out);ha.style.transform=`translate(${-ptr.x*vw*.018}px,${-E*vh*.5}px)`;hb.style.transform=`translate(${-ptr.x*vw*.008}px,${-E*vh*.75}px) scale(${1+E*.5},${tallK})`}}

const setStage=moods($('#stageMoods'),k=>glide(REST[k]));
const say=$('#say');let cur='',mood='rage';
function chrome(p,t){const f=t*24,m=f<54?'rage':f<88?'heat':f<134?'acid':f<178?'ghost':'rage';
 if(m!==mood||!cur){mood=m;setStage(m);document.documentElement.style.setProperty('--m',by(m).c);if(cur&&!chose)pick(m,1);cur=m}
 const on=Math.abs(p-REST[m])<(m==='rage'?.055:.05)&&zipP()<.015;if(on&&say.textContent!==by(m).say)say.textContent=by(m).say;say.classList.toggle('on',on);
 $('#hint').style.opacity=p<.05?1:0}
const CUT=calm?1:.84,full=()=>stage.offsetHeight-innerHeight+BAR,span=()=>full()*CUT,prog=()=>cl((scrollY-stage.offsetTop+BAR)/span(),0,1),zipP=()=>calm?0:cl((scrollY-stage.offsetTop+BAR-span())/(full()-span()),0,1);
let raf=0;function stop(){cancelAnimationFrame(raf);raf=0}
function glide(p){stop();const a=scrollY,b=stage.offsetTop-BAR+p*span();if(calm){scrollTo(0,b);return}
 const d=cl(Math.abs(b-a)/span()*7000,700,3200),t0=performance.now();const go=n=>{const u=cl((n-t0)/d,0,1);scrollTo(0,mix(a,b,u<.5?2*u*u:1-2*(1-u)*(1-u)));if(u<1)raf=requestAnimationFrame(go);else raf=0};raf=requestAnimationFrame(go)}
['wheel','touchstart','keydown'].forEach(e=>addEventListener(e,stop,{passive:true}));

/* ---------- stretched strip ---------- */
const run=$('#run');run.innerHTML=(M.map(m=>`<i>${m.say}</i>`).join('')).repeat(4);let rx=0,vel=0,last=scrollY,stripOn=false;
new IntersectionObserver(e=>stripOn=e[0].isIntersecting).observe($('#strip'));
let rw=0;const measure=()=>{run.style.fontStretch='100%';rw=run.scrollWidth/4};

/* ================= the seven details ================= */
document.documentElement.classList.add('js');
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;

/* 1 section transition: the screen unzips */
const zc=$('#zip'),zx=zc.getContext('2d'),under=$('#under'),utx=$('#under p');let lz=-1;
const ease=u=>1-Math.pow(1-u,2);
function unzip(z){if(z===lz)return;lz=z;const on=z>0;under.style.visibility=zc.style.visibility=on?'visible':'hidden';$('.dock').style.opacity=on?cl(1-z*9,0,1):1;$('.dock').style.pointerEvents=z>.08?'none':'';if(!on)return;
 if(z>.015)say.classList.remove('on');
 const pull=-90+z*(vh*2.25+90),half=y=>{const d=(pull-y)/vh;return d<=0?0:vw*.56*Math.pow(Math.min(1,d/1.15),1.3)},L=[],R=[];
 for(let i=0;i<=30;i++){const y=Math.min(vh,pull)*i/30,w=half(y);L.push(`${vw/2-w}px ${y}px`);R.unshift(`${vw/2+w}px ${y}px`)}
 under.style.clipPath=pull>0?`polygon(${L.join()},${R.join()})`:'polygon(0 0,0 0,0 0)';utx.style.scale=mix(.72,1,ease(z));utx.style.translate=`0 ${((1-z)*.16+(phone.matches?cl(z*2-1,0,1)*.15:0))*vh}px`;
 if(zc.width!==cv.width||zc.height!==cv.height){zc.width=cv.width;zc.height=cv.height}zx.setTransform(dpr,0,0,dpr,0,0);zx.clearRect(0,0,vw,vh);
 const S=Math.max(13,vw*.012),tw=S*1.5,th=S*.62,a=cl(z*14,0,1);zx.globalAlpha=a;
 for(let y=-S,i=0;y<vh+S;y+=S,i++){const w=half(y),w2=half(y+2),sl=Math.atan2(w-w2,2);
  if(y>=pull){zx.fillStyle='#8c9697';zx.fillRect(vw/2-tw*.95,y,tw*1.9,S);zx.fillStyle=i%2?'#f7f9f9':'#dfe5e6';zx.beginPath();zx.roundRect(vw/2-(i%2?tw*.8:tw*.35),y+S*.14,tw*1.15,th,th*.45);zx.fill();continue}
  if(w>vw/2+tw*2)continue;
  for(const q of[-1,1]){zx.save();zx.translate(vw/2+q*w,y);zx.rotate(-q*sl);zx.fillStyle='#8c9697';zx.fillRect(q>0?0:-tw*.7,-S*.1,tw*.7,S*1.35);zx.fillStyle='#f4f7f7';zx.beginPath();zx.roundRect(q>0?-tw*.55:-tw*.45,S*.12,tw,th,th*.45);zx.fill();zx.restore()}}
 const s=S*3.1;if(pull<vh+s*4){zx.save();zx.translate(vw/2,pull);zx.fillStyle='#0b0c0c';zx.beginPath();zx.moveTo(-s*.75,-s*.55);zx.quadraticCurveTo(0,-s*.95,s*.75,-s*.55);zx.lineTo(s*.42,s*.6);zx.quadraticCurveTo(0,s*.85,-s*.42,s*.6);zx.closePath();zx.fill();
  zx.rotate(Math.sin(pull/60)*.12);zx.fillStyle='#f4f7f7';zx.beginPath();zx.roundRect(-s*.3,-s*.1,s*.6,s*2.1,s*.3);zx.fill();zx.fillStyle='#0b0c0c';zx.beginPath();zx.roundRect(-s*.13,s*1.2,s*.26,s*.5,s*.13);zx.fill();zx.restore()}
 zx.globalAlpha=1}

/* 2 page transition: every jump is wiped by the four colors */
let wiping=false;
function wipe(fn){if(calm||wiping||!document.body.animate){fn();return}wiping=true;const w=$('#wipe'),b=[...w.children];w.style.visibility='visible';
 const run=(from,to)=>Promise.all(b.map((x,i)=>x.animate([{translate:from},{translate:to}],{duration:360,delay:i*55,easing:'cubic-bezier(.7,0,.2,1)',fill:'both'}).finished));
 run('0 101%','0 0').then(()=>{fn();sp=prog();return new Promise(r=>setTimeout(r,60))}).then(()=>run('0 0','0 -101%')).finally(()=>{b.forEach(x=>x.getAnimations().forEach(a=>a.cancel()));w.style.visibility='hidden';wiping=false})}

/* 3 parallax and the sheet that slides over the poster */
const po=$('#poster'),pin2=$('.pin2'),gw=$('#gword'),gp=$('.gpic'),gi=$('#gimg'),fl=$('.flood'),ge=$('#get'),sh=$('#show'),rl=$('#reel'),rlx=rl.getContext('2d'),note=$('#note'),hs=$$('#show h2 span'),wb=$('#watch');
function lay2(){const H=pin2.offsetHeight;po.style.setProperty('--ph2',H+'px');po.style.setProperty('--pt',Math.min(BAR,innerHeight-H)+'px');const d=$('.dpic b');d.style.width='max-content';fit(d,$('.dpic').clientWidth*.97);d.style.width=''}
function gword(n){gw.textContent=n;gw.style.fontSize='200px';const k=gw.offsetWidth;if(k)gw.style.fontSize=200*gp.clientWidth*.94/k+'px'}

/* 6 media showcase: the clip grows to fill the screen, then the next close-up wipes over it */
const CL=[[8,20,'One zip splits the name.'],[86,97,'Watch the color take over.'],[174,184,'Zip it, and it all comes back.']];
new IntersectionObserver(e=>{const on=e[0].isIntersecting;sh.on=on;for(const[a,b]of CL)for(let i=a;i<=b;i+=lite?2:1)on?keep.add(i):keep.delete(i)},{rootMargin:'400px'}).observe(sh);
let nt='';
function clip(c,n,x,y,w,h,z,py){const[a,b]=CL[c],L=b-a,u=calm?0:(n/1000*10)%(2*L),q=lite?2:1,i=a+Math.round((u>L?2*L-u:u)/q)*q;for(let j=a;j<=b;j+=q)need(j);const m=bmp.get(i)||bmp.get(a)||bmp.get(b);if(!m)return;
 const s=Math.max(w/W,h/H)*z;rlx.save();rlx.beginPath();rlx.roundRect(x,y,w,h,Math.min(30*dpr,(rl.width-w)/6));rlx.clip();rlx.drawImage(m,x+(w-W*s)/2,y+(h-H*s)/2+py,W*s,H*s);rlx.restore()}
function showcase(n){if(!sh.on)return;const r=sh.getBoundingClientRect(),p=calm?.6:cl((BAR-r.top)/(r.height-innerHeight+BAR),0,1),lead=calm?1:cl((innerHeight-r.top)/innerHeight,0,1);
 const w=rl.clientWidth*dpr|0,h=rl.clientHeight*dpr|0;if(rl.width!==w||rl.height!==h){rl.width=w;rl.height=h}rlx.clearRect(0,0,w,h);
 const g=cl(p/.24,0,1),e=g*g*(3-2*g),tall=w<h,cw=mix(w*(tall?.9:.3),w,e),ch=mix(h*(tall?.64:.46),h,e),x=(w-cw)/2,y=(h-ch)/2+(1-lead)*h*(tall?-.06:.16);
 rlx.save();const tilt=(1-e)*-.05;rlx.translate(w/2,h/2);rlx.rotate(tilt);rlx.translate(-w/2,-h/2);clip(0,n,x,y,cw,ch,mix(tall?1.5:2.1,tall?1.02:1.32,e),(1-lead)*h*.1);rlx.restore();
 const steps=[.5,.76];let c=0;steps.forEach((at_,i)=>{const q=cl((p-at_+.07)/.1,0,1);if(q>0){const k=q*q*(3-2*q),hh=h*k;clip(i+1,n,0,h-hh,w,hh,1.04+(1-k)*.25,0)}if(q>.5)c=i+1});
 hs[0].style.translate=`${-e*70}vw 0`;hs[1].style.translate=`${e*70}vw 0`;$('#ch').style.visibility=e<1?'visible':'hidden';
 const on=p>.25;if(on&&nt!==CL[c][2]){nt=CL[c][2];note.classList.remove('on');note.textContent=nt;void note.offsetWidth}note.classList.toggle('on',on);wb.style.opacity=on?1:0;wb.style.visibility=on?'visible':'hidden';
 rl.style.filter=on?'brightness(.86)':''}

/* 4 scroll animations: words rise, controls come in one by one */
for(const h of['#ph','#gh','#dh','#wh']){const e=$(h),t=e.textContent;e.classList.add('rise');e.innerHTML=t.split(' ').map((w,i)=>`<span class="w" style="--i:${i}"><span>${w}</span></span>`).join(' ')}
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.35,rootMargin:'0px 0px -6% 0px'});


/* 5 cursor: big letters stretch toward it, the jacket leans, and it says what a click does */
const cu=$('#cur'),let4=$$('#hero .b i'),big=$$('footer .big i');
addEventListener('pointermove',e=>{if(e.pointerType==='touch'&&!e.isPrimary)return;ptr.px=e.clientX;ptr.py=e.clientY;ptr.tx=e.clientX/innerWidth*2-1;ptr.ty=e.clientY/innerHeight*2-1;ptr.live=true;
 if(!fine||calm)return;cu.style.transform=`translate(${e.clientX}px,${e.clientY}px)`;const t=e.target.closest&&e.target.closest('[data-cur]'),l=t&&!document.querySelector('dialog[open]')&&!(t.id==='reel'&&wb.style.opacity!=='1')?t.dataset.cur:'';if(l)cu.textContent=l;cu.classList.toggle('on',!!l)},{passive:true});
document.addEventListener('pointerleave',()=>cu.classList.remove('on'));
const st=new Map();
function letters(list,amt,live){const r=live&&list[0].parentNode.getBoundingClientRect(),close=live&&ptr.py>r.top-160&&ptr.py<r.bottom+160;for(const l of list){let t=1;if(close){const b=l.getBoundingClientRect(),d=Math.abs(ptr.px-(b.left+b.width/2))/(b.width*1.1);t=1+amt*Math.max(0,1-d)}const v=(st.get(l)||1);const nv=v+(t-v)*.14;if(Math.abs(nv-v)>.0004||Math.abs(v-1)>.0005){st.set(l,nv);l.style.scale=`1 ${nv.toFixed(4)}`}}}
gi.addEventListener('click',()=>{const i=M.findIndex(m=>m.k===pk);pick(M[(i+1)%4].k)});

/* 7 small reactions: the jacket flies to the bag */
function fly(){return new Promise(y=>{if(calm||!gi.animate)return y();const a=gi.getBoundingClientRect(),b=$('#bagN').getBoundingClientRect(),c=gi.cloneNode();if(a.bottom<0||a.top>innerHeight)return y();c.removeAttribute('id');c.className='fly';c.alt='';c.style.cssText=`width:${a.width}px;height:auto`;document.body.append(c);
 const k=30/a.width,X=b.left+13-a.width*k/2,Y=b.top+13-a.height*k/2;c.animate([{transform:`translate(${a.left}px,${a.top}px)`,easing:'cubic-bezier(.3,0,.6,1)'},{transform:`translate(${mix(a.left,X,.35)}px,${a.top-40}px) scale(.7) rotate(-8deg)`,offset:.3,easing:'cubic-bezier(.5,0,.3,1)'},{transform:`translate(${X}px,${Y}px) scale(${k}) rotate(10deg)`}],{duration:720}).finished.finally(()=>{c.remove();y()});navigator.vibrate&&navigator.vibrate(12)})}

let v_=0;
function effects(n){ptr.x+=(ptr.tx-ptr.x)*.08;ptr.y+=(ptr.ty-ptr.y)*.08;if(Math.abs(ptr.tx-ptr.x)+Math.abs(ptr.ty-ptr.y)<.002)ptr.live=false;
 const y=scrollY,ih=innerHeight;if(y<stage.offsetTop+stage.offsetHeight){unzip(zipP());if(!calm)letters(let4,.2,y<ih*.5)}
 if(calm){showcase(n);fl.style.transform='scale(80)';return}
 const q=po.getBoundingClientRect(),k=cl((ih-(q.bottom-ih*.7))/(ih*.7),0,1);if(q.bottom>-ih&&q.top<ih){pin2.style.transform=k>0?`translateY(${-k*ih*.12}px)`:'';pc.style.transform=`rotate(${mix(9,1.6,cl((ih-q.top)/(ih*1.1),0,1))}deg) translateY(${mix(40,0,cl((ih-q.top)/ih,0,1))}px)`}
 showcase(n);
 {const p=calm?0:-ptr.x*9+cl(v_*.5,-14,14);sw.v+=(p-sw.a)*.035-sw.v*.06;sw.a+=sw.v;if(y<ih&&Math.abs(sw.v)>.004&&tagAt)swing()}
 {const r=$('#care').getBoundingClientRect();if(r.top<ih&&r.bottom>0){const f=cl((ih-r.top)/(ih*.7),0,1);$('#care').style.transform=`rotate(${mix(innerWidth<720?3:7,innerWidth<720?-.6:-1.4,f)}deg) translateY(${mix(60,0,f)}px)`}}
 const g=ge.getBoundingClientRect();if(g.top<ih&&g.bottom>0){const f=cl((ih-g.top)/(ih*.62),0,1);fl.style.transform=`translateY(${ih*.35}px) scale(${.6+Math.pow(f,2.2)*Math.hypot(innerWidth,Math.max(ih,g.height))/46})`;
  const m=cl((ih*.5-(g.top+g.height*.3))/ih,-1,1);gw.style.transform=`translateX(-50%) translate(${-ptr.x*10}px,${m*-46}px) scaleY(${1.9})`;gi.style.transform=`translate(${ptr.x*12}px,${m*26+ptr.y*6}px) rotate(${mix(-14,0,f)+ptr.x*1.2}deg) scale(${mix(.7,1,f)})`}
 const ft=$('footer').getBoundingClientRect();if(ft.top<ih){const f=cl((ih-ft.top)/Math.min(ft.height,ih*.6),0,1);big.forEach((l,i)=>l.style.translate=`0 ${(1-cl(f*2-i*.13,0,1))*70}%`);letters(big,.16,true)}}

/* ---------- main clock ---------- */
let sp=prog(),lp=-1;
const bar=$('header'),parts=[['#stage','transparent',0],['#poster','var(--p)',0],['#strip','#0b0c0c',1],['#show','transparent',1],['#people','#0b0c0c',1],['#get','var(--g)',0],['#facts','var(--g)',0],['#drop','#0b0c0c',1],['footer','#0b0c0c',1],['#mi','#fff',0]].map(a=>[$(a[0]),a[1],a[2]]);let bw=-1;
const top=()=>{let i=0;parts.forEach((p,j)=>{if(p[0].getBoundingClientRect().top<=36+BAR)i=j});const z=i?0:zipP(),g=!i&&phone.matches&&prog()>.03?z>.22?'var(--p)':'rgba(187,198,204,.94)':parts[i][1],k=i+g;if(k!==bw){bw=k;bar.style.backgroundColor=g;bar.classList.toggle('inv',!!parts[i][2])}};
function tick(n){const tp=prog(),v=scrollY-last;last=scrollY;v_=v;
 if(calm){let best='rage';for(const k in REST)if(Math.abs(REST[k]-tp)<Math.abs(REST[best]-tp))best=k;sp=tp<.05?0:REST[best]}else{sp+=(tp-sp)*.2;if(Math.abs(tp-sp)<.0002)sp=tp}
 if(scrollY<stage.offsetTop+stage.offsetHeight&&(sp!==lp||dirty||ptr.live)){dirty=false;const t=at(sp);paint(t,sp);chrome(sp,t);lp=sp}
 top(n);vel+=(cl(Math.abs(v)/28,0,1)-vel)*.12;
 if(stripOn&&!calm){rx-=1.1+vel*9;if(rw&&-rx>rw)rx+=rw;run.style.transform=`translateX(${rx}px) scale(${1+vel*.5},1)`;run.style.transformOrigin='0 50%'}
 effects(n);requestAnimationFrame(tick)}

/* ---------- four people: the picked one puffs up and the others squeeze over ---------- */
const crew=$('#crew');crew.innerHTML=M.map(m=>`<div class="pan" data-k="${m.k}" style="--c:${m.c};--n:${m.n.length>4?.72:.94}"><b aria-hidden="true">${m.n}</b><img src="i/p-${m.k}.webp" alt="" loading="lazy" width="${m.d[0]}" height="${m.d[1]}"><button class="hit" id="see-${m.k}" aria-pressed="false" aria-label="${m.n}: ${m.who}"></button><div class="pt"><p>${m.who}</p><button class="pill" data-go="get">Get ${m.n}</button></div></div>`).join('');
const pans=[...crew.children];
function person(k){pans.forEach(p=>{const on=p.dataset.k===k;p.classList.toggle('on',on);p.querySelector('.hit').setAttribute('aria-pressed',on);p.querySelector('.pt').inert=!on})}
crew.addEventListener('click',e=>{const h=e.target.closest('.hit');if(h)pick(h.parentNode.dataset.k)});
if(fine)pans.forEach(p=>p.addEventListener('pointerenter',()=>{clearTimeout(crew.t);crew.t=setTimeout(()=>p.classList.contains('on')||pick(p.dataset.k),130)}));

/* ---------- poster ---------- */
const pc=$('#pc'),px=pc.getContext('2d'),word=$('#word'),pic={};
const jacket=k=>pic[k]||(pic[k]=new Promise(y=>{const m=new Image;m.onload=()=>y(m);m.src=`i/${k}.webp`}));
const IDEAS=['LATE','HUNGRY','UNREAD','MONDAY','NOPE','MAYBE','TIRED','LOUD','SORRY','BUSY','WHATEVER','OUTSIDE'];
let pk='rage',lay=0,jx=0,jy=0,tok=0;
const F='900 200px Anybody,"Arial Black",sans-serif';
function fill(txt,x,y,w,h){px.font=F;px.textBaseline='alphabetic';const m=px.measureText(txt),bw=m.actualBoundingBoxLeft+m.actualBoundingBoxRight,bh=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;if(!bw)return;px.save();px.translate(x,y);px.scale(w/bw,h/bh);px.fillText(txt,m.actualBoundingBoxLeft,m.actualBoundingBoxAscent);px.restore()}
async function poster(){const id=++tok,j=await jacket(pk);if(id!==tok)return;const w=1080,h=1920,t=(word.value.trim()||'LOUD').toUpperCase();
 px.setTransform(1,0,0,1,0,0);px.fillStyle=by(pk).c;px.fillRect(0,0,w,h);px.fillStyle='#0b0c0c';let y,s=1.06,rot=0;
 if(lay===0){fill(t,50,150,w-100,900);y=905}
 else if(lay===1){for(let i=0;i<5;i++)fill(t,50,120+i*330,w-100,290);y=600;s=1.12;rot=-.07}
 else{px.save();px.translate(w/2,h/2);px.rotate(-Math.PI/2);fill(t,-820,-480,Math.min(1640,300+390*t.length),620);px.restore();y=930;s=1.06;rot=.06}
 const jw=w*s,jh=jw*j.height/j.width;px.save();px.translate(w/2+jx,y+jh/2+jy);px.rotate(rot);px.drawImage(j,-jw/2,-jh/2,jw,jh);px.restore();
 px.font='900 44px Anybody,"Arial Black",sans-serif';px.textBaseline='alphabetic';px.fillText('OUTBURST',50,h-58);const n=by(pk).n;px.fillText(n,w-50-px.measureText(n).width,h-58);
 pc.setAttribute('aria-label',`Your poster: the word ${t} behind a jacket in ${n}`)}
const setPoster=moods($('#posterMoods'),k=>pick(k)),setGet=moods($('#getMoods'),k=>pick(k));
let chose=false;
function pick(k,auto){if(!auto)chose=true;pk=k;setPoster(k);setGet(k);$('html').style.setProperty('--p',by(k).c);$('html').style.setProperty('--g',by(k).c);$('html').style.setProperty('--gc',by(k).c);$('html').style.setProperty('--hot',k==='acid'?'#ff9228':by(k).c);gword(by(k).n);
 const g=$('#gimg');person(k);g.src=`i/${k}.webp`;g.alt=`The Outburst puffer in ${by(k).n}`;g.classList.remove('pop');void g.offsetWidth;g.classList.add('pop');stockUI();poster()}
word.addEventListener('input',poster);word.addEventListener('keydown',e=>{if(e.key==='Enter')word.blur()});
$('#dice').onclick=()=>{let w;do w=IDEAS[Math.random()*IDEAS.length|0];while(w===word.value);word.value=w;poster()};
$('#mix').onclick=()=>{lay=(lay+1)%3;jx=jy=0;poster()};
let dr=null;pc.addEventListener('pointerdown',e=>{dr=[e.clientX,e.clientY,jx,jy];pc.setPointerCapture(e.pointerId)});
pc.addEventListener('pointermove',e=>{if(!dr)return;const s=1080/pc.clientWidth;jx=cl(dr[2]+(e.clientX-dr[0])*s,-420,420);jy=cl(dr[3]+(e.clientY-dr[1])*s,-760,420);poster()});
['pointerup','pointercancel'].forEach(n=>pc.addEventListener(n,()=>dr=null));
$('#save').onclick=()=>{poster().then(()=>pc.toBlob(async b=>{const f=new File([b],'outburst-poster.jpg',{type:'image/jpeg'});
 try{if(matchMedia('(pointer:coarse)').matches&&navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return}}catch(e){if(e.name==='AbortError')return}
 const r=new FileReader;r.onload=()=>{$('#out').src=r.result;$('#dl').href=r.result;$('#sheet').showModal()};r.readAsDataURL(b)},'image/jpeg',.9))};

/* ---------- next drop: always the coming Friday at noon where the visitor is ---------- */
const nextDrop=()=>{const d=new Date;d.setDate(d.getDate()+((5-d.getDay()+7)%7));d.setHours(12,0,0,0);if(d-Date.now()<36e5)d.setDate(d.getDate()+7);return d};let dropAt=nextDrop(),clk='';
function clock(){let s=Math.max(0,(dropAt-Date.now())/1000|0);if(!s)dropAt=nextDrop();const p=[[s/86400|0,'days'],[(s%86400)/3600|0,'hours'],[(s%3600)/60|0,'min'],[s%60,'sec']];
 if(!clk){$('#clock').innerHTML=p.map(x=>`<div><b></b>${x[1]}</div>`).join('');clk=$$('#clock b')}p.forEach((x,i)=>clk[i].textContent=String(x[0]).padStart(2,'0'))}
clock();setInterval(clock,1000);
$('#txt').addEventListener('submit',e=>{e.preventDefault();const t=$('#tel'),n=t.value.replace(/\D/g,''),m=$('#telm');m.classList.add('big');if(n.length<10||n.length>15){m.textContent='That number looks short. Try it with the area code.';t.setAttribute('aria-invalid','true');t.focus();return}
 t.removeAttribute('aria-invalid');t.value='';t.blur();m.textContent='You would be on the list. This is a demo, so your number was not saved and no text is coming.'});

/* ---------- the shop: one set of numbers runs the page, the bag, the checkout and the owner's view ---------- */
const S=['XS','S','M','L','XL','2XL'],esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let price=148,size_='',bag=[],extra=[],ship=0,orderNo=1048;
/* sample stock: how many of each size are left, by color */
const stock={rage:[4,9,3,12,6,2],heat:[0,7,11,8,5,3],acid:[5,2,8,10,0,4],ghost:[6,8,14,0,7,1]};
const orders=[{no:1047,who:'Sample shopper',what:'Heat L',n:1,tot:148,when:'Today',sent:false},{no:1046,who:'Sample shopper',what:'Rage M and Ghost S',n:2,tot:296,when:'Yesterday',sent:true},{no:1045,who:'Sample shopper',what:'Acid XL',n:1,tot:148,when:'Yesterday',sent:true}];
const item=k=>{const e=extra.find(x=>x.k===k);return e||{k,n:by(k).n,p:price,img:`i/${k}.webp`,c:by(k).c,left:stock[k]}};
const left=(k,s)=>item(k).left[S.indexOf(s)];
const list=a=>a.length<3?a.join(' and '):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
const usd=n=>'$'+(Number.isInteger(n)?n:n.toFixed(2));
const count=()=>bag.reduce((a,b)=>a+b.n,0),goods=()=>bag.reduce((a,b)=>a+b.n*item(b.k).p,0);
/* the bag survives a refresh; it holds colors and sizes only, never anything typed at checkout */
const saveBag=()=>{try{localStorage.setItem('outburst-bag',JSON.stringify(bag.filter(b=>stock[b.k])))}catch(e){}};
try{const o=JSON.parse(localStorage.getItem('outburst-bag')||'[]');if(Array.isArray(o))bag=o.filter(b=>stock[b.k]&&S.includes(b.s)&&b.n>0&&left(b.k,b.s)>0).map(b=>({k:b.k,s:b.s,n:Math.min(b.n|0,left(b.k,b.s))}))}catch(e){}

$('#sizes').insertAdjacentHTML('beforeend',S.map(s=>`<button type="button" data-s="${s}" aria-pressed="false"><b>${s}</b> <small></small></button>`).join(''));
const press=(b,v)=>b.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x.textContent===v));
const seg=(el,a)=>{el.innerHTML=a.map(x=>`<button type="button" aria-pressed="false">${x}</button>`).join('')};
const bC=$('#bC'),bS=$('#bS');bC.innerHTML=M.map(m=>`<option value="${m.k}">${m.n}</option>`).join('');
function stockUI(){const L=stock[pk];$$('#sizes button').forEach((x,i)=>{const n=L[i],on=S[i]===size_;x.setAttribute('aria-pressed',on);x.classList.toggle('out',!n);x.lastChild.textContent=n?n<4?`${n} left`:'':'Sold out'});
 bC.value=pk;bS.innerHTML='<option value="">Size</option>'+S.map((s,i)=>`<option value="${s}">${s}${L[i]?L[i]<4?`, ${L[i]} left`:'':', sold out'}</option>`).join('');bS.value=size_;$('#buybar').style.setProperty('--c',by(pk).c);
 const n=size_?left(pk,size_):-1,m=$('#sizeMsg');if(size_)m.classList.remove('warn');m.textContent=n===0?`${by(pk).n} is sold out in ${size_}. Try another color, or get a text when it is back.`:n>0&&n<4?`Only ${n} left in ${size_}.`:size_?`${size_} is in stock. Ready to ship.`:m.classList.contains('warn')?m.textContent:'';
 $('#back').hidden=n!==0;$('#add').hidden=n===0;$('#add').textContent=size_?`Add ${size_} to bag, ${usd(price)}`:`Add to bag, ${usd(price)}`;$('#bA').textContent=n===0?'Text me':`Add ${usd(price)}`;
 $$('[data-price]').forEach(e=>e.textContent=usd(price));$('#colName').textContent=`${by(pk).n}, ${by(pk).col}`}
const setSize=s=>{size_=s;stockUI()};
$('#sizes').onclick=e=>{const t=e.target.closest('button');if(t)setSize(t.dataset.s)};
seg($('#usual'),S);seg($('#want'),['Neat','Roomy','Huge']);let us='',wa='';
$('#fit').addEventListener('click',e=>{if(e.target.tagName!=='BUTTON')return;const p=e.target.parentNode;press(p,e.target.textContent);p.id==='usual'?us=e.target.textContent:wa=e.target.textContent;
 if(us&&wa){const i=S.indexOf(us)+['Neat','Roomy','Huge'].indexOf(wa),s=S[Math.min(i,5)];setSize(s);$('#fitOut').textContent=`Go for ${s}. We picked it for you.`}});
const nudge=el=>{el.classList.remove('nudge');void el.offsetWidth;el.classList.add('nudge')};
function needSize(){const m=$('#sizeMsg');m.classList.add('warn');m.textContent='Pick a size first, then add it to your bag.';nudge($('#sizes'))}
function put(k,s){const f=bag.find(b=>b.k===k&&b.s===s),max=left(k,s);if(f&&f.n>=max){bagNote=`That is every ${s} we have in ${item(k).n}.`;return false}f?f.n++:bag.push({k,s,n:1});return true}
let bagNote='';
const openBag=()=>{draw();$('.bagb').classList.remove('bump');void $('.bagb').offsetWidth;$('.bagb').classList.add('bump');if(!$('#bag').open)$('#bag').showModal()};
$('#add').onclick=()=>{if(!size_){needSize();$('#sizes').scrollIntoView({block:'center',behavior:calm?'auto':'smooth'});$('#sizes button').focus({preventScroll:true});return}bagNote='';put(pk,size_)?fly().then(openBag):openBag()};

/* the buy bar that follows a phone */
bC.onchange=()=>pick(bC.value);bS.onchange=()=>{setSize(bS.value);$('#barMsg').textContent=''};
$('#bA').onclick=()=>{if(!size_){needSize();$('#barMsg').textContent='Pick a size first';nudge(bS);bS.focus();try{bS.showPicker&&bS.showPicker()}catch(e){}return}
 if(!left(pk,size_)){go('get');setTimeout(()=>$('#backTel').focus({preventScroll:true}),1300);return}bagNote='';put(pk,size_);openBag()};
const phone=matchMedia('(max-width:899px) and (min-height:481px)');let seen=false,barOn=null;
new IntersectionObserver(e=>{seen=e[0].isIntersecting;buybar()},{rootMargin:'-120px 0px 0px'}).observe($('#buyrow'));
function buybar(){const on=phone.matches&&!seen&&scrollY>innerHeight*.55&&$('#mi').getBoundingClientRect().top>innerHeight*.75;if(on!==barOn){barOn=on;document.body.classList.toggle('bb',on);$('#buybar').inert=!on}}
const inView=new Set();new IntersectionObserver(e=>{e.forEach(x=>x.isIntersecting?inView.add(x.target):inView.delete(x.target));document.body.classList.toggle('hues',inView.size>0)}).observe($('#stageMoods'));
new IntersectionObserver(e=>document.body.classList.toggle('post',e[0].isIntersecting),{rootMargin:'-45% 0px -45%'}).observe(pin2);
addEventListener('scroll',buybar,{passive:true});phone.addEventListener('change',buybar);

/* back in stock, and anything else that asks for a phone number */
const phoneOK=t=>{const n=t.value.replace(/\D/g,'');return n.length>=10&&n.length<=15};
$('#back').addEventListener('submit',e=>{e.preventDefault();const t=$('#backTel'),m=$('#backMsg');if(!phoneOK(t)){m.textContent='That number looks short. Try it with the area code.';t.setAttribute('aria-invalid','true');t.focus();return}
 t.removeAttribute('aria-invalid');t.value='';m.textContent=`You would get a text the minute ${size_} is back. This is a demo, so your number was not saved.`});

/* the bag */
function draw(){$('#bagN').textContent=count();saveBag();
 $('#items').innerHTML=bag.length?bag.map((b,i)=>{const it=item(b.k),max=left(b.k,b.s);return`<div class="item"><div class="sw" style="--c:${it.c}">${it.img?`<img src="${it.img}" alt="">`:`<b>${esc(it.n)}</b>`}</div><div class="what"><b>${stock[b.k]?'Outburst puffer':esc(it.n)}</b><span>${stock[b.k]?`${it.n}, ${by(b.k).col}, `:''}${usd(it.p)}</span><label>Size <select data-size="${i}" id="line${i}">${S.map((s,j)=>`<option${s===b.s?' selected':''}${it.left[j]?'':' disabled'}>${s}</option>`).join('')}</select></label></div><div class="qty"><div><button data-less="${i}" aria-label="One less">&minus;</button><output>${b.n}</output><button data-more="${i}" aria-label="One more"${b.n>=max?' disabled':''}>+</button></div><button class="x" data-rm="${i}" aria-label="Remove ${esc(it.n)} ${b.s}">Remove</button></div></div>`}).join('')+`<p class="bagnote" role="status">${esc(bagNote)}</p><div class="tot"><span>Total</span><span>${usd(goods())}</span></div><button class="pill big" id="pay">Check out</button><p class="fine">Free shipping. 30 days to send it back.</p>`:`<p class="empty">Nothing in here yet.</p><button class="pill big" id="shop">Pick a jacket</button>`}
$('#items').onclick=e=>{const t=e.target,d=t.dataset;bagNote='';
 if(d.rm){bag.splice(+d.rm,1);draw()}
 if(d.more){const b=bag[+d.more];if(b.n<left(b.k,b.s))b.n++;if(b.n>=left(b.k,b.s))bagNote=`That is every ${b.s} we have in ${item(b.k).n}.`;draw();refocus('more',d.more)}
 if(d.less){const b=bag[+d.less];b.n>1?b.n--:bag.splice(+d.less,1);draw();refocus('less',d.less)}
 if(t.id==='shop'){$('#bag').close();go('get')}
 if(t.id==='pay'){$('#bag').close();checkout(1)}};
const refocus=(w,i)=>{const x=$(`#items [data-${w}="${i}"]`)||$('#items button');if(x)(x.disabled?$(`#items [data-less="${i}"]`):x).focus()};
$('#items').addEventListener('change',e=>{const i=e.target.dataset.size;if(i===undefined)return;const b=bag[+i],s=e.target.value,o=bag.find(x=>x!==b&&x.k===b.k&&x.s===s),m=left(b.k,s);bagNote='';b.s=s;if(o){o.n+=b.n;bag.splice(+i,1)}const z=o||b;if(z.n>m){z.n=m;bagNote=`We only have ${m} in ${s}, so that is what is in your bag.`}draw();($('#line'+Math.min(+i,bag.length-1))||$('#pay')).focus()});
$('#bagOpen').onclick=()=>{bagNote='';draw();$('#bag').showModal()};

/* checkout: delivery, pay, done. Nothing typed here is saved or sent anywhere. */
const SHIP=[[0,'Free','3 to 5 days',3,5],[14,'$14','2 days',2,2]],co=$('#co');
const OFF=['1/1','7/4','12/25'];
const day=n=>{const d=new Date;while(n>0){d.setDate(d.getDate()+1);if(d.getDay()%6&&!OFF.includes(d.getMonth()+1+'/'+d.getDate()))n--}return d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})};
const due=()=>{const[, , ,a,b]=SHIP[ship];return a===b?`Arrives ${day(a)}`:`Arrives ${day(a)} to ${day(b)}`};
function sums(){const t=goods()+SHIP[ship][0];$$('.sum').forEach(e=>e.innerHTML=`<div><span>${count()} ${count()===1?'item':'items'}</span><span>${usd(goods())}</span></div><div><span>Shipping</span><span>${SHIP[ship][1]}</span></div><div><span>Tax</span><span>Added by address on a live store</span></div><div class="tot"><span>Total</span><span>${usd(t)}</span></div>`);$('#place').textContent=`Place order, ${usd(t)}`;$$('.due').forEach(e=>e.textContent=due());return t}
/* the second half of a double tap must not press whatever the next step put under the finger */
let stepAt=-1e3;
co.addEventListener('click',e=>{if(performance.now()-stepAt<400&&e.detail){e.preventDefault();e.stopPropagation()}},true);
function checkout(n){stepAt=performance.now();[1,2,3].forEach(i=>$('#s'+i).hidden=i!==n);$$('#steps li').forEach((l,i)=>{l.classList.toggle('did',i+1<n);i+1===n?l.setAttribute('aria-current','step'):l.removeAttribute('aria-current')});if(n<3)sums();if(!co.open)co.showModal();co.scrollTop=0;const h=$(`#s${n} h2`);h.focus({preventScroll:true})}
const FIELDS={cMail:[v=>/^\S+@\S+\.\S{2,}$/.test(v),'Add an email so the receipt has somewhere to go.'],cName:[v=>v.length>1,'Add a name for the label.'],cAddr:[v=>v.length>4,'Add a street address.'],cCity:[v=>v.length>1,'Add a city.'],cState:[v=>/^[a-z]{2}$/i.test(v),'Two letters.'],cZip:[v=>/^\d{5}(-\d{4})?$/.test(v),'Five numbers.']};
const check=id=>{const e=$('#'+id),ok=FIELDS[id][0](e.value.trim()),m=$(`#${id}E`);e.setAttribute('aria-invalid',!ok);m.textContent=ok?'':FIELDS[id][1];return ok};
Object.keys(FIELDS).forEach(id=>$('#'+id).addEventListener('input',()=>{if($('#'+id).getAttribute('aria-invalid')==='true')check(id)}));
$('#fill').onclick=()=>{const v={cMail:'shopper@example.com',cName:'Sample Shopper',cAddr:'100 Main Street',cCity:'Your Town',cState:'NY',cZip:'10001'};for(const k in v){$('#'+k).value=v[k];check(k)}$('#toPay').focus()};
$('#s1').addEventListener('submit',e=>{e.preventDefault();const bad=Object.keys(FIELDS).filter(id=>!check(id));if(bad.length){$('#'+bad[0]).focus();return}checkout(2)});
$$('[name=payby]').forEach(x=>x.onchange=()=>$('#payE').textContent='');
$$('[name=ship]').forEach(r=>r.onchange=()=>{ship=+r.value;sums()});
$('#s2').addEventListener('submit',e=>{e.preventDefault();const p=$('[name=payby]:checked');if(!p){$('#payE').textContent='Pick a way to pay.';$('[name=payby]').focus();return}$('#payE').textContent='';
 const t=sums(),n=count(),what=bag.map(b=>`${item(b.k).n} ${b.s}${b.n>1?' x'+b.n:''}`),first=$('#cName').value.trim().split(' ')[0];bag.forEach(b=>item(b.k).left[S.indexOf(b.s)]-=b.n);
 orders.unshift({no:orderNo,who:$('#cName').value.trim(),what:list(what),n,tot:t,when:'Just now',sent:false,you:true});
 $('#okName').textContent=`Order placed. Thanks, ${first}.`;$('#okList').innerHTML=`<div><dt>Order</dt><dd>OB-${orderNo}</dd></div><div><dt>Items</dt><dd>${esc(list(what))}</dd></div><div><dt>Going to</dt><dd>${esc($('#cCity').value.trim())}, ${esc($('#cState').value.trim().toUpperCase())}</dd></div><div><dt>Delivery</dt><dd>${due()}</dd></div><div><dt>Total</dt><dd>${usd(t)}, ${esc(p.value)}</dd></div>`;orderNo++;bag=[];bagNote='';draw();
 if(size_&&!left(pk,size_))size_='';stockUI();also();$('#s1').reset();$('#s2').reset();ship=0;Object.keys(FIELDS).forEach(id=>{$('#'+id).removeAttribute('aria-invalid')});checkout(3)});
$('#payBack').onclick=()=>checkout(1);$('#coBag').onclick=()=>{co.close();draw();$('#bag').showModal()};
$('#seeOwn').onclick=()=>{co.close();owner('orders')};

/* the owner's side */
const own=$('#own'),TABS=['get-it','orders','stock','items'];
function owner(t){TABS.forEach(x=>{const on=x===t,b=$('#t-'+x);b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;$('#o-'+x).hidden=!on});if(t==='orders')oOrders();if(t==='stock')oStock();if(t==='items')oItems();if(!own.open)own.showModal();own.scrollTop=0}
$('#owner').onclick=()=>owner('get-it');$('#owner2').onclick=()=>owner('get-it');
$('#tabs').onclick=e=>{const b=e.target.closest('[role=tab]');if(b)owner(b.id.slice(2))};
$('#tabs').onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d)return;const i=TABS.findIndex(x=>$('#t-'+x).tabIndex===0),n=TABS[(i+d+4)%4];owner(n);$('#t-'+n).focus()};
$('#o-get-it').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.tab)return owner(b.dataset.tab);own.close();b.dataset.to==='top'?wipe(()=>scrollTo(0,0)):go(b.dataset.to)};
function oOrders(){const w=orders.filter(o=>!o.sent).length;$('#oOrders').innerHTML=`<p class="lead">${w?`${w} to pack`:'All packed'}. ${orders[0].you?'Your test order is at the top.':'Place a test order and it shows up here.'}</p>`+orders.map((o,i)=>`<div class="ord${o.you?' you':''}"><div><b>OB-${o.no}</b><span>${esc(o.who)}, ${o.when.toLowerCase()}</span></div><div>${esc(o.what)}</div><div class="amt">${usd(o.tot)}</div><button class="${o.sent?'ghostb':'pill'}" data-sent="${i}">${o.sent?'Shipped':'Mark shipped'}</button></div>`).join('')}
$('#oOrders').onclick=e=>{const i=e.target.dataset.sent;if(i!==undefined){orders[i].sent=!orders[i].sent;oOrders();$(`[data-sent="${i}"]`).focus()}};
function oStock(){$('#oStock').innerHTML=`<table><thead><tr><td></td>${S.map(s=>`<th scope="col">${s}</th>`).join('')}</tr></thead><tbody>${[...M,...extra].map(m=>`<tr><th scope="row">${esc(m.n)}</th>${item(m.k).left.map((n,i)=>`<td><input id="q-${m.k}-${i}" type="number" inputmode="numeric" min="0" max="999" value="${n}" class="${n?n<4?'low':'':'zero'}" data-k="${m.k}" data-i="${i}" aria-label="${esc(m.n)} ${S[i]}"></td>`).join('')}</tr>`).join('')}</tbody></table>`}
$('#oStock').addEventListener('input',e=>{const t=e.target,n=cl(parseInt(t.value)||0,0,999);item(t.dataset.k).left[+t.dataset.i]=n;t.className=n?n<4?'low':'':'zero';bag=bag.map(b=>({...b,n:Math.min(b.n,left(b.k,b.s))})).filter(b=>b.n>0);draw();stockUI();also()});
function oItems(){$('#oPrice').value=price;$('#oList').innerHTML=extra.map((x,i)=>`<div class="ord"><div><b>${esc(x.n)}</b><span>Live on the page</span></div><div class="amt">${usd(x.p)}</div><button class="ghostb" data-off="${i}">Take down</button></div>`).join('')}
$('#oPrice').addEventListener('input',e=>{const n=Math.round(parseFloat(e.target.value)*100)/100;if(n>0&&n<10000){price=n;stockUI();draw()}});
$('#oList').onclick=e=>{const i=e.target.dataset.off;if(i===undefined)return;const k=extra[i].k;extra.splice(+i,1);bag=bag.filter(b=>b.k!==k);draw();also();oItems()};
let photo='',made=0;$('#nPic').onchange=e=>{const f=e.target.files[0];photo='';$('#nPicN').textContent='No photo yet';if(!f||!/^image\//.test(f.type))return;const r=new FileReader;r.onload=()=>{photo=r.result;$('#nPicN').textContent='Photo added'};r.readAsDataURL(f)};
$('#oNew').addEventListener('submit',e=>{e.preventDefault();const n=$('#nName').value.trim(),p=Math.round(parseFloat($('#nPrice').value)*100)/100,m=$('#nMsg');if(!n||!(p>0&&p<10000)){m.textContent=n?'Add a price.':'Give it a name.';(n?$('#nPrice'):$('#nName')).focus();return}
 extra.push({k:'x'+ ++made,n,p,img:photo,c:M[made%4].c,left:[8,8,8,8,8,8]});photo='';e.target.reset();$('#nPicN').textContent='No photo yet';m.innerHTML=`${esc(n)} is on the page. <button type="button" class="x" id="nSee">See it</button>`;also();oItems()});
$('#nMsg').onclick=e=>{if(e.target.id==='nSee'){own.close();go('also')}};
/* items the owner added, for sale on the page */
function also(){$('#also').hidden=!extra.length;$('#shelf').innerHTML=extra.map(x=>`<article><div class="pic" style="--c:${x.c}">${x.img?`<img src="${x.img}" alt="${esc(x.n)}">`:`<b>${esc(x.n)}</b>`}</div><h3>${esc(x.n)}</h3><p>${usd(x.p)}</p><div class="line"><select id="as-${x.k}" aria-label="Size for ${esc(x.n)}">${S.map((s,i)=>`<option${x.left[i]?'':' disabled'}${s==='M'?' selected':''}>${s}</option>`).join('')}</select><button class="pill" data-buy="${x.k}">Add to bag</button></div></article>`).join('')}
$('#shelf').onclick=e=>{const k=e.target.dataset.buy;if(k){bagNote='';put(k,$('#as-'+k).value);openBag()}};
$('#watch').onclick=$('#reel').onclick=()=>{$('#movie').showModal();$('#mv').play().catch(()=>{})};
$('#movie').addEventListener('close',()=>$('#mv').pause());
document.addEventListener('click',e=>{const c=e.target.closest('[data-close]');if(c){$('#mv').pause();c.closest('dialog').close()}if(e.target.tagName==='DIALOG'&&(e.clientX||e.clientY)){const q=e.target.getBoundingClientRect();if(e.clientX<q.left||e.clientX>q.right||e.clientY<q.top||e.clientY>q.bottom)e.target.close()}const g=e.target.closest('[data-go]');if(g)go(g.dataset.go)});
const go=id=>{stop();wipe(()=>{const e=$('#'+id);scrollTo(0,e.getBoundingClientRect().top+scrollY-BAR)})};
$('.logo').addEventListener('click',e=>{e.preventDefault();stop();wipe(()=>scrollTo(0,0))});

const stag=(sel,skip)=>{const e=$(sel);e.classList.add('pops');[...e.children].forEach((c,i)=>c.style.setProperty('--i',i))};stag('#posterMoods');stag('.row');stag('#getMoods');stag('#sizes');
$$('.rise,.pops').forEach(e=>io.observe(e));
addEventListener('resize',()=>{size();measure();lay2()});size();measure();pick('rage',1);lay2();chrome(0,0);draw();buybar();
load().then(()=>0);setTimeout(()=>{load();load()},60);requestAnimationFrame(tick);
document.fonts.load('900 40px Anybody').then(()=>{size();measure();lay2();gword(by(pk).n);poster();dirty=true});
}
