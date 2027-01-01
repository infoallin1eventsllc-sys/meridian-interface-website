{
/* the film is the sandwich on top and its see-through mask below; the graphics chip joins the two, so it works on iPhone too */
function cutout(cv,v){const g=cv.getContext('webgl',{premultipliedAlpha:true,alpha:true});if(!g)return null;
 const sh=(k,s)=>{const o=g.createShader(k);g.shaderSource(o,s);g.compileShader(o);return o},p=g.createProgram();
 g.attachShader(p,sh(g.VERTEX_SHADER,'attribute vec2 a;varying vec2 u;void main(){u=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}'));
 g.attachShader(p,sh(g.FRAGMENT_SHADER,'precision mediump float;varying vec2 u;uniform sampler2D t;void main(){float y=clamp(u.y,.002,.998)*.5;vec3 c=texture2D(t,vec2(u.x,y)).rgb;float m=clamp((texture2D(t,vec2(u.x,y+.5)).r-.03)*1.07,0.,1.);gl_FragColor=vec4(c*m,m);}'));
 g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))return null;g.useProgram(p);
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(p,0,'a');const l=g.getAttribLocation(p,'a');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);
 g.bindTexture(g.TEXTURE_2D,g.createTexture());[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]].forEach(x=>g.texParameteri(g.TEXTURE_2D,x[0],x[1]));
 return()=>{if(v.readyState<2)return false;g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,v);g.drawArrays(g.TRIANGLE_STRIP,0,4);return true}}
const $=i=>document.getElementById(i),v=document.createElement('video'),
base=$('base'),topI=$('top'),panel=$('panel'),hero=$('hero');
const MENU={turkey:['Carmel Turkey & Swiss','Oven-roasted turkey, melted Swiss, tomato and red onion on a crackly Italian roll.','Customer favorite'],
roastbeef:['Cannery Row Roast Beef','Slow-roasted beef, shaved thin and piled high under melted cheddar on a toasted seeded roll.','Roasted in-house'],
meatball:['Harbor Meatball','Four big meatballs in simmered marinara under a blanket of melted provolone.','Served hot'],
club:['Monterey Club','Smoked ham, ripe tomato, dill pickles and cool lettuce on a crusty baguette.','Coastal classic'],
ham:['Ham & Swiss Stack','Honey ham folded thick with Swiss, tomato and crisp green lettuce on a soft white roll.',''],
prosciutto:['Big Sur Prosciutto','Ribbons of prosciutto and garden lettuce tucked into a rustic country baguette.','']};
const PRICE={turkey:1195,roastbeef:1450,meatball:1245,club:1195,ham:1095,prosciutto:1345,chips:250,cola:295,lemonade:295,cookies:450};
const SIDES={chips:'Ridged potato chips',cola:'Fountain cola',lemonade:'Fresh lemonade',cookies:'Chocolate chip cookies'};
const usd=c=>'$'+(c/100).toFixed(2),priceOf=k=>PRICE[k]||(k.includes('roastbeef')?PRICE.roastbeef:PRICE.turkey),nameOf=k=>SIDES[k]||MENU[k][0],picOf=k=>SIDES[k]?`img/side-${k}.webp`:`img/${k}.webp`;
$('sidelist').innerHTML=Object.entries(SIDES).map(([k,n])=>`<li><img src="${picOf(k)}" alt="" loading="lazy"><b>${n}</b><span class="pr">${usd(PRICE[k])}</span><button class="btn" data-add="${k}" aria-label="Add ${n.toLowerCase()}">Add</button></li>`).join('');
$('cards').innerHTML=Object.entries(MENU).map(([k,c])=>`<article class="card" data-k="${k}"><div class="art"><img src="img/${k}.webp" alt="${c[0].replace('&','&amp;')} sub">${c[2]?`<span class="tag">${c[2]}</span>`:''}</div><h3>${c[0].replace('&','&amp;')}</h3><p>${c[1]}</p><div class="buy"><span class="pr">${usd(PRICE[k])}</span><button class="btn" data-add="${k}" aria-label="Add to order: ${c[0].replace('&','and')}">Add to order</button></div></article>`).join('');
/* shops: example numbers only (555-01xx never reach a person); hours in Monterey time */
const SHOPS=[['Monterey','482 Alvarado St','(831) 555-0142',600,1320,'Alvarado St, Monterey, CA'],['Pacific Grove','542 Lighthouse Ave','(831) 555-0167',630,1260,'Lighthouse Ave, Pacific Grove, CA'],['Carmel-by-the-Sea','Ocean Ave & Mission St','(831) 555-0188',630,1290,'Ocean Ave, Carmel-by-the-Sea, CA']];
const amp=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'),clock=m=>{m=(m+1440)%1440;const h=Math.floor(m/60),q=m%60;return `${h%12||12}${q?':'+String(q).padStart(2,'0'):''} ${h<12?'a.m.':'p.m.'}`};
const now=()=>{const p=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(new Date()),g=k=>+p.find(x=>x.type===k).value;return g('hour')*60+g('minute')};
const openNow=s=>now()>=s[3]&&now()<s[4]-15;
$('shops').innerHTML=SHOPS.map(s=>{const n=now(),o=n>=s[3]&&n<s[4];return `<li><b>${amp(s[0])}</b><span>${amp(s[1])}</span><span class="st${o?'':' shut'}">${o?`Open until ${clock(s[4])}`:`Closed now, opens at ${clock(s[3])}`}</span><div class="lk"><a href="tel:+1${s[2].replace(/\D/g,'')}">Call ${s[2]}</a><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s[5])}" target="_blank" rel="noopener">Directions</a></div></li>`}).join('');
/* the order: kept on this page only, nothing is sent */
const cart=new Map(),tray=$('tray'),O={mode:'Pickup',shop:0,when:'',name:''};let phase='bag',tm=[];
const sub=()=>[...cart.values()].reduce((a,x)=>a+x.n*x.p,0),bill=()=>{const s=sub(),d=O.mode==='Delivery'?395:0,x=Math.round(s*.0875);return{s,d,x,t:s+d+x}};
const sums=()=>{const b=bill();return `<dl class="sums"><dt>Subtotal</dt><dd>${usd(b.s)}</dd>${b.d?`<dt>Delivery</dt><dd>${usd(b.d)}</dd>`:''}<dt>Tax (sample rate)</dt><dd>${usd(b.x)}</dd><dt class="t">Total</dt><dd class="t">${usd(b.t)}</dd></dl>`};
const total=()=>[...cart.values()].reduce((a,x)=>a+x.n,0),eta=()=>O.mode==='Pickup'?15:35;
const demo='<small>Sample prices. This is a demonstration, so nothing is sent or charged.</small>',head=(h,b)=>`<header><h2 tabindex="-1" id="th">${h}</h2><button type="button" id="shut">${b||'Close'}</button></header>`;
const upsell=()=>{const l=Object.keys(SIDES).filter(k=>!cart.has(k));return l.length?`<div class="more4"><h3>Make it a meal</h3><div>${l.map(k=>`<button type="button" data-add="${k}"><img src="${picOf(k)}" alt=""><b>${SIDES[k].split(' ').pop().replace(/^./,c=>c.toUpperCase())}<span>${usd(PRICE[k])}</span></b></button>`).join('')}</div></div>`:''};
function times(){const s=SHOPS[O.shop],n=now(),o=[];let a;if(openNow(s)){o.push(`Now, ${O.mode==='Pickup'?'ready':'at your door'} at ${clock(n+eta())}`);a=Math.ceil((n+eta()+15)/30)*30}else a=s[3]+30;const pre=openNow(s)?'Today':n<s[3]?'Today':'Tomorrow';for(let i=0;i<5&&a+i*30<=s[4];i++)o.push(`${pre} at ${clock(a+i*30)}`);return o}
const seg=()=>`<div class="seg" role="group" aria-label="How you want it">${['Pickup','Delivery'].map(m=>`<button type="button" data-mode="${m}" aria-pressed="${O.mode===m}">${m}</button>`).join('')}</div>`;
function drawTray(open){const n=total();$('cart').textContent=n?`Your order (${n})`:'Start your order';if(!n&&phase!=='done')open=false;if(open!==undefined)tray.hidden=!open;
 if(phase==='bag')tray.innerHTML=head('Your order')+`<ul>${[...cart].map(([k,x])=>`<li><img src="${x.img}" alt=""><span>${amp(x.name)}<em>${usd(x.p*x.n)}</em></span><div class="qty"><button data-q="${k}" data-d="-1" aria-label="One less">&minus;</button><b>${x.n}</b><button data-q="${k}" data-d="1" aria-label="One more">+</button></div></li>`).join('')}</ul>${upsell()}<div class="pay"><button class="btn" data-go="when">Check out, ${usd(sub())}</button></div>${demo}`;
 if(phase==='when'){const T=times();if(!T.includes(O.when))O.when=T[0];tray.innerHTML=head('Almost yours')+`<form id="co">${seg()}${O.mode==='Pickup'?`<label>Pick it up from<select id="s2" class="shopsel">${SHOPS.map((s,i)=>`<option value="${i}"${i===O.shop?' selected':''}>${amp(s[0]+', '+s[1])}</option>`).join('')}</select></label>`:`<p class="to"><b>Deliver to</b><br>100 Seaside Ave, Monterey (sample address)</p>`}<label>When<select id="w2">${T.map(x=>`<option${x===O.when?' selected':''}>${x}</option>`).join('')}</select></label><label>Name for the order (optional)<input id="nm" autocomplete="off" maxlength="24" value="${amp(O.name)}"></label>${sums()}<div class="pay"><button class="btn" type="submit">Place order, ${usd(bill().t)}</button></div><button class="btn lite" type="button" data-go="bag">Back to your order</button></form>${demo}`}
 if(phase==='done')tray.innerHTML=head(O.name?`Thanks, ${amp(O.name)}!`:'Order placed!','Done')+`<p class="when">${amp(O.line)}</p><p>${O.mode==='Pickup'?amp(SHOPS[O.shop][0]+', '+SHOPS[O.shop][1]):'100 Seaside Ave, Monterey (sample address)'}</p><p>${O.count} ${O.count===1?'item':'items'}, wrapped and labeled. Total ${O.paid}.</p><ul class="steps">${['Order received','Bread sliced warm','Stacked, wrapped and bagged',O.mode==='Pickup'?'Ready at the counter':'On its way to you'].map((x,i)=>`<li${i?'':' class="on"'}><i></i>${x}</li>`).join('')}</ul><small>This was a demonstration, shown sped up. Nothing was sent, made or charged.</small><p class="more">Want ordering like this on your own page? <a href="#quote" id="toq">Call now and get a quote</a></p>`}
function go(s){phase=s;drawTray(true);tray.scrollTop=0;$('th').focus({preventScroll:true})}
function close(){tray.hidden=true;if(phase==='done'){phase='bag';O.name='';tm.forEach(clearTimeout);drawTray()}else if(phase==='when')phase='bag'}
function addSub(k,name,img){if(phase!=='bag'){close();phase='bag'}const x=cart.get(k)||{n:0,name,img,p:priceOf(k)};x.n++;cart.set(k,x);drawTray(innerWidth>=700||undefined);$('say').textContent=`${name} added. ${total()} in your order.`}
function setMode(m){O.mode=m;O.when='';document.querySelectorAll('.start .seg button').forEach(x=>x.setAttribute('aria-pressed',x.textContent===m));$('eta').innerHTML=m==='Pickup'?'<b>About 15 minutes</b>Made when you order':'<b>About 35 minutes</b>Wrapped hot, to your door'}
document.addEventListener('click',e=>{const a=e.target.closest('[data-add]'),q=e.target.closest('[data-q]'),g=e.target.closest('[data-go]'),m=e.target.closest('.seg button'),id=e.target.id;
 if(a){const k=a.dataset.add;const inBag=tray.contains(a);addSub(k,nameOf(k),picOf(k));if(inBag){tray.querySelector(`[data-q="${k}"][data-d="1"]`).focus();return}const old=a.dataset.t||(a.dataset.t=a.textContent);const lab=a.dataset.l||(a.dataset.l=a.getAttribute('aria-label')||'');a.textContent='Added';if(lab)a.setAttribute('aria-label',lab.replace(/^Add( to order:)?/,'Added'));a.classList.add('in');clearTimeout(a._t);a._t=setTimeout(()=>{a.textContent=old;if(lab)a.setAttribute('aria-label',lab);a.classList.remove('in')},1400)}
 else if(q){const x=cart.get(q.dataset.q);x.n+=+q.dataset.d;if(x.n<1)cart.delete(q.dataset.q);drawTray(true);const s=tray.querySelector(`[data-q="${q.dataset.q}"][data-d="${q.dataset.d}"]`);if(s)s.focus();else if(!tray.hidden)$('shut').focus();else $('cart').focus()}
 else if(g){const f=$('nm');if(f)O.name=f.value.trim();go(g.dataset.go)}
 else if(m){const f=$('nm');if(f)O.name=f.value.trim();setMode(m.textContent);if(m.dataset.mode){drawTray(true);tray.querySelector(`[data-mode="${O.mode}"]`).focus()}}
 else if(id==='shut'){close();$('cart').focus()}
 else if(id==='toq')close();
 else if(id==='cart'){if(total()||phase==='done'){if(tray.hidden){phase='bag';drawTray(true)}else close()}else $('menu').scrollIntoView()}
 else if(id==='notes'){const on=document.body.classList.toggle('notes');e.target.setAttribute('aria-pressed',on);e.target.textContent=innerWidth<=700?(on?'Hide notes':'Notes'):on?'Hide business notes':'Show business notes'}
 else if(id==='plan'){const on=$('planner').hidden;$('planner').hidden=!on;e.target.setAttribute('aria-expanded',on);e.target.textContent=on?'Close the planner':'Plan your catering';if(on){$('planner').scrollIntoView({block:innerHeight>900?'center':'start'});$('rng').focus({preventScroll:true})}}
 else if(e.target.dataset.p){$('rng').value=+$('rng').value+ +e.target.dataset.p;feed()}});
document.addEventListener('change',e=>{if(e.target.classList.contains('shopsel')){O.shop=e.target.selectedIndex;O.when='';$('shop').selectedIndex=O.shop;if(phase==='when'&&!tray.hidden){O.name=$('nm').value.trim();drawTray(true);$('s2')&&$('s2').focus()}}if(e.target.id==='w2')O.when=e.target.value});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!tray.hidden){close();$('cart').focus()}});
tray.addEventListener('submit',e=>{e.preventDefault();O.name=$('nm').value.trim();O.count=total();O.paid=usd(bill().t);const later=!O.when.startsWith('Now');O.line=(O.mode==='Pickup'?'Ready ':'At your door ')+(later?O.when.replace(/^T/,'t'):'at '+clock(now()+eta()));cart.clear();go('done');
 $('say').textContent=`Order placed. ${O.line}. This was a demonstration, so nothing was sent or charged.`;tm.forEach(clearTimeout);tm=[1,2,3].map(i=>setTimeout(()=>{const l=tray.querySelectorAll('.steps li')[i];if(l)l.classList.add('on')},i*1500))});
/* catering: one platter is 16 half subs */
function feed(){const n=+$('rng').value,h=Math.ceil(n*$('hungry').value);$('ppl').textContent=n;$('sum').innerHTML=[[Math.ceil(h/16),'platter'],[h,'half sub'],[n,'bag','bags of chips'],[n,'cold drink']].map(([v,w,p])=>`<div><b>${v}</b>${p||w+(v===1?'':'s')}</div>`).join('')}
{const d=new Date(Date.now()+864e5*8),z=x=>String(x).padStart(2,'0'),iso=x=>`${x.getFullYear()}-${z(x.getMonth()+1)}-${z(x.getDate())}`;$('day').value=iso(d);$('day').min=iso(new Date(Date.now()+864e5))}
$('rng').oninput=feed;$('hungry').onchange=feed;feed();const planBtn=$('planner').querySelector('.btn');$('planner').oninput=()=>{planBtn.textContent='Send catering request';planBtn.classList.remove('in')};
$('planner').onsubmit=e=>{e.preventDefault();const d=$('day').value?new Date($('day').value+'T12:00').toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'}):'your day';planBtn.textContent='Request ready';planBtn.classList.add('in');$('planner').querySelector('small').textContent=`Lunch for ${$('rng').value} on ${d}. On a real site this lands in the owner's inbox. This is a demonstration, so nothing was sent.`;$('say').textContent=$('planner').querySelector('small').textContent};
/* the last value places the small picture on the button */
const CATS=[{id:'bread',name:'Bread',o:[['italian','Italian','italian-turkey-swiss','47% 24%'],['seeded','Seeded','seeded-turkey-swiss','47% 24%']]},
 {id:'meat',name:'Meat',o:[['turkey','Turkey','italian-turkey-swiss','65% 50%'],['roastbeef','Roast beef','italian-roastbeef-swiss','65% 50%']]},
 {id:'cheese',name:'Cheese',o:[['swiss','Swiss','italian-turkey-swiss','49% 47%'],['cheddar','Cheddar','italian-roastbeef-cheddar','49% 47%']]}];
const pick={bread:'italian',meat:'turkey',cheese:'swiss'};
v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';v.src='sub-cut.mp4';
const cv=$('gl');let paint=null;try{paint=cutout(cv,v)}catch(e){}
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let motion=!reduce,film=false,wt=0,ht=0;
const file=()=>`img/${pick.bread}-${pick.meat}-${pick.cheese}.webp`;
const word=c=>c.o.find(o=>o[0]===pick[c.id])[1];
const list=()=>`${word(CATS[0]).toLowerCase()} bread, ${word(CATS[1]).toLowerCase()} and ${word(CATS[2])==='Swiss'?'Swiss':'cheddar'}`;
function draw(focus){
 panel.innerHTML=(CATS.map(c=>`<fieldset><legend>${c.name}</legend><div class="two">${c.o.map(o=>`<button class="opt" id="o-${o[0]}" data-c="${c.id}" data-o="${o[0]}" aria-pressed="${pick[c.id]===o[0]}"><i style="background-image:url(img/${o[2]}.webp);background-size:560%;background-position:${o[3]}"></i>${o[1]}</button>`).join('')}</div></fieldset>`).join(''))
 +`<p class="with"><b>Comes with</b> lettuce, tomato, red onion and house dressing.</p><button class="btn" id="add">Add to order, ${usd(PRICE[pick.meat])}</button>`;
 if(focus&&$(focus))$(focus).focus({preventScroll:true});
}
const press=()=>{if($('add'))$('add').textContent=`Add to order, ${usd(PRICE[pick.meat])}`;CATS.forEach(c=>c.o.forEach(o=>$('o-'+o[0]).setAttribute('aria-pressed',pick[c.id]===o[0])))};
function show(wipe){ // the new sandwich wipes in from the left over the old one
 const src=file();clearTimeout(wt);
 topI.classList.remove('wipe');topI.style.maskImage=topI.style.webkitMaskImage=wipe?'':'none';base.classList.toggle('on',!!wipe);if(wipe){base.src=topI.dataset.now||base.src;topI.style.setProperty('--p','0%')}
 topI.src=src;topI.dataset.now=src;topI.alt='Your sub: '+list();
 if(!wipe){base.src=src;topI.style.setProperty('--p','115%');return}
 const go=()=>{topI.offsetWidth;topI.style.removeProperty('mask-image');topI.style.removeProperty('-webkit-mask-image');topI.classList.add('wipe');topI.style.setProperty('--p','115%');wt=setTimeout(()=>{base.classList.remove('on');base.src=src;topI.classList.remove('wipe');topI.style.maskImage=topI.style.webkitMaskImage='none'},1000)};
 topI.decode?topI.decode().then(go,go):go();
}
/* the film plays once, and the panel follows it */
const BEATS=[[4.2,0,'seeded'],[5.6,1,'roastbeef'],[7.2,2,'cheddar']];
function step(){if(!film)return;if(paint()&&base.style.opacity!=='0'){base.style.opacity=topI.style.opacity=0;cv.style.visibility='visible';cv.style.opacity=1}for(const[t,c,o]of BEATS)if(v.currentTime>=t&&pick[CATS[c].id]!==o){pick[CATS[c].id]=o;press()}requestAnimationFrame(step)}
function endFilm(){film=false;show(false);const f=()=>{base.style.opacity=topI.style.opacity=1;requestAnimationFrame(()=>{cv.style.opacity=0});clearTimeout(ht);ht=setTimeout(()=>{if(!film)cv.style.visibility='hidden'},350);v.pause()};topI.decode?topI.decode().then(f,f):f();$('play').textContent='Watch it again';if(motion)$('float').classList.add('go')}
function startFilm(){Object.assign(pick,{bread:'italian',meat:'turkey',cheese:'swiss'});draw();$('float').classList.remove('go');
 if(!paint){endFilm();return}try{v.currentTime=0}catch(e){}film=true;$('play').textContent='Skip';clearTimeout(ht);
 const run=()=>{if(!film)return;const p=v.play();if(p)p.then(step,()=>{if(film)endFilm()});else step()};
 if(!v.seeking||v.readyState<1){clearTimeout(startFilm.t);startFilm.t=setTimeout(run,700);return}   // a beat on the whole sandwich before it opens
 v.addEventListener('seeked',()=>{if(!film)return;paint();cv.style.visibility='visible';cv.style.opacity=1;ht=setTimeout(()=>{if(film){base.style.opacity=topI.style.opacity=0;run()}},320)},{once:true})}
v.addEventListener('ended',()=>{if(film)endFilm()});v.addEventListener('error',()=>{if(film)endFilm()},true);
$('play').onclick=()=>{if(film){Object.assign(pick,{bread:'seeded',meat:'roastbeef',cheese:'cheddar'});press();endFilm()}else startFilm()};
$('motion').onclick=e=>{motion=!motion;e.target.textContent=motion?'Motion off':'Motion on';e.target.setAttribute('aria-pressed',!motion);if(!motion){if(film)$('play').click();$('float').classList.remove('go')}else $('float').classList.add('go');setBg($('build').dataset.bg)};
/* backgrounds */
const scene=$('scene'),bgs={};
function setBg(k){$('build').dataset.bg=k;
 if(!bgs[k]){const m=document.createElement('video');Object.assign(m,{muted:true,loop:true,playsInline:true,preload:'auto',poster:`img/${k}.jpg`,src:k+'.mp4'});m.setAttribute('playsinline','');m.setAttribute('aria-hidden','true');scene.appendChild(m);m.offsetWidth;bgs[k]=m}
 for(const n in bgs){const on=n===k;bgs[n].classList.toggle('on',on);if(on&&motion){const p=bgs[n].play();if(p)p.catch(()=>{})}else bgs[n].pause()}}
setBg('deck');
const ctl=document.querySelector('.ctl'),narrow=matchMedia('(max-width:959px)'),seat=()=>narrow.matches?panel.after(ctl):document.querySelector('.stage').append(ctl);seat();narrow.addEventListener('change',seat);
const tuck=()=>document.body.classList.toggle('down',scrollY>24);addEventListener('scroll',tuck,{passive:true});tuck();
const fit=()=>{const s=document.querySelector('.stage'),w=innerWidth<960;scene.style.height=w?Math.round(s.getBoundingClientRect().bottom-$('build').getBoundingClientRect().top+34)+'px':''};
const ro=new ResizeObserver(fit);ro.observe($('build'));fit();
panel.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.c){if(film)endFilm();const c=CATS.find(k=>k.id===b.dataset.c);if(pick[c.id]===b.dataset.o)return;pick[c.id]=b.dataset.o;
  press();show(motion);$('say').textContent='Your sub: '+list()}
 else if(b.id==='add'){if(film)$('play').click();addSub(file(),`Your sub: ${list()}`,file())}});
draw();
if(reduce){Object.assign(pick,{bread:'seeded',meat:'roastbeef',cheese:'cheddar'});press();$('motion').hidden=true;endFilm()}else startFilm();
addEventListener('load',()=>CATS[0].o.forEach(a=>CATS[1].o.forEach(b=>CATS[2].o.forEach(c=>{new Image().src=`img/${a[0]}-${b[0]}-${c[0]}.webp`}))));
}
if(innerWidth<=700)document.getElementById('notes').textContent='Notes';
