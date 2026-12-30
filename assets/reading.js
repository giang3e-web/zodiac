// Ứng dụng trải bài: rút bài, luận giải, tra cứu 78 lá, nhật ký. Chữ nằm trong assets/lang/.
{
const TAROT=window.TAROT,APP=document.getElementById('app'),BASE=APP.dataset.base||'';
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const TONE='+- +- 0- +- +- 00 +- +- +- 0- +- 0- 0- 0- +- -+ -- +- -0 +0 +- +0 +- +- +- 0- -+ +- 0- 0- +- +- +- +- +- +- +- 0- +- 0- -+ +- 0- +- +- +- +- +- +- +- +- 0- -+ 0- -+ 0- -0 -+ -- -+ 0- 0- 0- 0- +- +- +- +0 -+ +- 0- +- 0- -0 +- +- +- +-'.split(' ');
const LANGS={vi:'Tiếng Việt',en:'English',ko:'한국어',ja:'日本語',zh:'中文',ar:'العربية',fr:'Français'};
const F=(s,o={})=>s.replace(/\{(\w+)\}/g,(_,k)=>o[k]??''),P=s=>s.split('|');
const PRE=()=>L=='vi'?'':L+'/';
const isL=l=>Object.hasOwn(LANGS,l);
// Tên tiếng Anh dùng làm đường dẫn tới trang của từng lá
const EN=TAROT.en,enName=i=>i<22?P(EN.majors)[i]:F(EN.minor,{r:P(EN.ranks)[(i-22)%14],s:P(EN.suits)[Math.floor((i-22)/14)]});
const C=TONE.map((t,i)=>({i,t,suit:i<22?-1:Math.floor((i-22)/14),rank:i<22?i:(i-22)%14+1,id:enName(i).toLowerCase().replace(/ /g,'-')}));
// Vai trò của từng vị trí, theo thứ tự các kiểu trải bài trong tệp ngôn ngữ
const RN=['msg','past','present','future','sit','focus','self','other','bond','advice','chal','helper','aware','hidden','ext','hope','out'];
const SPR=['msg','past present future','sit focus out','self other bond','advice other self sit out','chal sit self advice out','chal sit self advice helper','chal sit self advice out','msg chal sit advice future','present chal past future aware hidden advice ext hope out',''].map(s=>s?s.split(' ').map(x=>RN.indexOf(x)):[]);
const SPT=[0,0,0,1,1,2,2,0,0,0,0],CELTIC=9,DECKIV=10;
let T,L,SP;
function use(l){L=l;T=TAROT[l];const mj=P(T.majors),rk=P(T.ranks),su=P(T.sg||T.suits),tx=T.cards.split('\n');
  C.forEach((c,i)=>{c.n=i<22?mj[i]:F(T.minor,{r:rk[c.rank-1],s:su[c.suit]});c.en=enName(i);const [kx,kn,u,r,lu,lr,wu,wr]=P(tx[i]);c.k=[kx,kn];c.m=[u,r];c.a=[null,[lu,lr],[wu,wr]]});
  SP=T.sp.split('\n').map((s,i)=>{const [n,d,...p]=P(s);return {n,d,tp:SPT[i],ro:SPR[i],x:i==CELTIC,iv:i==DECKIV,p:p.map(q=>q.split('='))}});
  const h=document.documentElement;h.lang=l;h.dir=T.dir||'ltr';document.title=T.t}

/* ---------- vẽ lá bài ---------- */
const R='#c8321f',B='#2a5a94',Y='#eeaa24',K='#2c1116',W='#fffaf0',SKIN='#f0c4a0',G='#5c8a3a';
const cir=(x,y,r,f,e='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${K}" ${e}/>`,pa=(d,f='none',e='')=>`<path d="${d}" fill="${f}" stroke="${K}" stroke-linejoin="round" ${e}/>`;
const star=(x,y,r,f=Y,n=8)=>{let d='';for(let i=0;i<n*2;i++){const q=i%2?r*.42:r,a=Math.PI*i/n-Math.PI/2;d+=(i?'L':'M')+(x+q*Math.cos(a)).toFixed(1)+' '+(y+q*Math.sin(a)).toFixed(1)}return pa(d+'Z',f)};
const moon=(x,y,r,f=Y)=>pa(`M${x+r*.6} ${y-r*.8}A${r} ${r} 0 1 0 ${x+r*.6} ${y+r*.8} ${r*.8} ${r*.8} 0 1 1 ${x+r*.6} ${y-r*.8}Z`,f);
const face=(x,y,r)=>`<g fill="${K}"><circle cx="${x-r*.36}" cy="${y-r*.05}" r="${r*.1}"/><circle cx="${x+r*.36}" cy="${y-r*.05}" r="${r*.1}"/></g>`+pa(`M${x-r*.3} ${y+r*.42}Q${x} ${y+r*.65} ${x+r*.3} ${y+r*.42}`);
const man=(x,y,robe,hair=K,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${pa('M-24 60Q-22 16-8 12H8Q22 16 24 60Z',robe)}${pa('M0 13V60','none','stroke-width=".7"')}${pa('M-11 4Q-14-15 0-16 14-15 11 4L9 12H-9Z',hair)}${cir(0,0,9,SKIN)}${face(0,0,9)}</g>`;
const crown=(x,y,f=Y)=>pa(`M${x-11} ${y}L${x-13} ${y-12} ${x-6} ${y-6} ${x} ${y-15} ${x+6} ${y-6} ${x+13} ${y-12} ${x+11} ${y}Z`,f);
const sym=(s,x,y,w,ro=0)=>`<use href="#s${s}" x="${x-w/2}" y="${y-w/2}" width="${w}" height="${w}" ${ro?`transform="rotate(${ro} ${x} ${y})"`:''}/>`;
const inf=(x,y)=>pa(`M${x} ${y}C${x+6} ${y-8} ${x+15} ${y-6} ${x+15} ${y}S${x+6} ${y+8} ${x} ${y} ${x-15} ${y-6} ${x-15} ${y} ${x-6} ${y+8} ${x} ${y}Z`,'none',`style="stroke:${R};stroke-width:2.500"`);
const hill=(y,f)=>pa(`M8 ${y}Q30 ${y-14} 52 ${y}T92 ${y-4}V146H8Z`,f),tower=(x,y,w,h,f)=>pa(`M${x} ${y+h}V${y}h${w/5}v5h${w/5}v-5h${w/5}v5h${w/5}v-5h${w/5}V${y+h}Z`,f)+`<rect x="${x+w/2-3}" y="${y+16}" width="6" height="11" rx="3" fill="${K}"/>`;
const wave=y=>pa(`M8 ${y}q7-6 14 0t14 0 14 0 14 0 14 0 14 0V146H8Z`,B);
const MJ=[
()=>star(74,44,14,Y,10)+pa('M8 122H60L54 146H8Z',G)+man(42,68,R,Y,.9)+pa('M52 84 72 58','none','stroke-width="2.500"')+cir(74,58,7,B)+pa('M34 54Q42 38 54 52L60 44 56 58H34Z',B),
()=>inf(50,36)+man(50,62,R,K)+pa('M10 112H90V119H10Z',Y)+pa('M16 119V146M84 119V146','none','stroke-width="3"')+[0,1,2,3].map(s=>sym(s,20+s*20,102,17)).join(''),
()=>pa('M10 34H26V146H10Z',K)+pa('M74 34H90V146H74Z',W)+man(50,74,B,W,1.1)+moon(50,46,10)+pa('M38 118H62V130H38Z',W)+pa('M50 118V130'),
()=>hill(128,G)+man(50,70,G,Y,1.150)+crown(50,60)+[26,50,74].map(x=>star(x,x==50?32:42,6,Y,6)).join('')+pa('M18 146V112M26 146V108M82 146V112M74 146V108','none',`style="stroke:${Y};stroke-width:3;stroke-dasharray:4 2"`),
()=>pa('M8 100 26 62 44 100 62 58 92 104V146H8Z','#d98a5a')+pa('M24 62H76V146H24Z',Y)+cir(24,62,7,W)+cir(76,62,7,W)+man(50,72,R,W,1.1)+crown(50,62)+pa('M44 82Q50 100 56 82Z',W),
()=>pa('M16 40H26V146H16ZM74 40H84V146H74Z','#c9b6a0')+man(50,72,R,W,1.150)+pa('M38 63 42 32H58L62 63Z',Y)+pa('M40 54H60M41 44H59')+pa('M36 136 64 112M64 136 36 112','none',`style="stroke:${Y};stroke-width:4"`),
()=>star(50,40,17,Y,12)+pa('M50 78C40 64 30 74 50 90 70 74 60 64 50 78Z',R)+man(28,92,B,K,.8)+man(72,92,R,Y,.8),
()=>pa('M22 36H78L84 50H16Z',B)+star(50,43,5,Y,6)+pa('M22 50V104M78 50V104','none','stroke-width="3"')+man(50,72,Y,K,.9)+crown(50,64)+pa('M18 98H82V126H18Z',R)+[26,74].map(x=>cir(x,128,14,Y)+cir(x,128,4,K)+pa(`M${x} 114V142M${x-14} 128H${x+14}`)).join(''),
()=>inf(50,34)+star(50,92,42,'#d98a2a',14)+cir(50,92,24,Y)+face(50,90,24)+pa('M44 94H56L50 101Z',R)+pa('M50 101V106'),
()=>pa('M8 128 40 108 92 132V146H8Z','#aab6c4')+pa('M30 140Q30 60 50 48 70 60 70 140Z','#6d7787')+cir(50,68,9,SKIN)+face(50,68,9)+pa('M42 76Q50 104 58 76Z',W)+pa('M24 50V140','none','stroke-width="3"')+pa('M70 86H88V106H70Z',W)+star(79,96,8,Y,6)+pa('M70 86 79 76 88 86','none'),
()=>cir(50,86,38,Y)+cir(50,86,29,W)+[0,45,90,135].map(a=>`<path d="M50 48V124" stroke="${R}" stroke-width="4" transform="rotate(${a} 50 86)"/>`).join('')+cir(50,86,10,B)+star(50,86,7,Y,6)+star(18,38,7)+star(82,38,7)+star(18,134,7)+star(82,134,7),
()=>man(50,68,R,Y,1.1)+crown(50,58)+sym(2,20,84,58)+pa('M62 88H94M78 78V88','none','stroke-width="2.500"')+pa('M56 104H72L64 114ZM84 104H100L92 114Z',Y,'transform="translate(-2 0)"')+pa('M62 88 54 104M62 88 70 104M92 88 84 104M92 88 98 104','none','stroke-width=".7"'),
()=>pa('M18 146V34H82V146','none','stroke-width="5"')+[26,42,62,76].map(x=>pa(`M${x} 34q6-12 10 0Z`,G)).join('')+`<g transform="rotate(180 50 84)">${man(50,68,B,Y,.95)}</g>`+cir(50,100,17,'none',`style="stroke:${Y};stroke-width:2.500"`),
()=>pa('M8 108H92V146H8Z',K)+star(50,106,30,Y,12)+pa('M8 108H92V146H8Z','#3b5a49')+tower(10,72,18,38,'#8e97a6')+tower(72,72,18,38,'#8e97a6')+pa('M50 146V118','none',`style="stroke:${G};stroke-width:3"`)+star(50,116,14,W,6)+cir(50,116,5,Y)+pa('M22 44Q50 22 80 46 52 36 22 44Z','#cfd9e2'),
()=>pa('M46 62Q10 40 14 96 32 84 40 92ZM54 62Q90 40 86 96 68 84 60 92Z',W)+man(50,58,B,Y,1.1)+sym(0,26,116,28,28)+sym(0,74,130,28)+pa('M34 108Q56 104 72 120','none',`style="stroke:${B};stroke-width:4"`)+star(50,34,6,Y,8),
()=>pa('M32 66Q12 52 18 32 28 48 42 50ZM68 66Q88 52 82 32 72 48 58 50Z',Y)+pa('M26 66Q50 34 74 66 72 104 50 118 28 104 26 66Z',R)+pa('M34 72 46 78 36 82ZM66 72 54 78 64 82Z',Y)+pa('M38 96Q50 106 62 96L58 102 50 100 42 102Z',W)+[18,32,46,60,74,86].map((x,i)=>`<ellipse cx="${x-2}" cy="${134-(i%2)*3}" rx="8" ry="5" fill="none" stroke="${K}" stroke-width="2.500"/>`).join(''),
()=>hill(134,'#8a6a58')+tower(34,62,32,78,'#c9b6a0')+pa('M30 60 38 42 44 52 50 34 56 52 64 40 70 60Z',R)+pa('M44 58 50 46 56 58Z',Y)+pa('M92 26 66 48 76 52 58 72 84 54 74 50Z',Y)+cir(22,84,4,Y)+cir(80,92,4,Y)+cir(24,108,3,R)+cir(78,114,3,R),
()=>star(50,66,28,Y,8)+[[20,40],[80,40],[16,72],[84,72],[26,100],[74,100],[50,106]].map(p=>star(p[0],p[1],6,W,8)).join('')+wave(122)+pa('M20 134q8-5 16 0M58 136q8-5 16 0','none',`style="stroke:${W}"`),
()=>cir(50,58,24,Y)+pa('M58 36A24 24 0 0 0 58 80 26 26 0 0 1 58 36Z',W)+face(44,58,16)+tower(10,86,16,44,'#8e97a6')+tower(74,86,16,44,'#8e97a6')+wave(126)+[[30,94],[50,92],[70,94],[40,106],[60,106]].map(p=>pa(`M${p[0]} ${p[1]}q4 7 0 8-4-1 0-8Z`,R)).join(''),
()=>star(50,72,42,R,16)+star(50,72,38,Y,12)+cir(50,72,20,Y)+face(50,72,20)+[20,40,60,80].map(x=>pa(`M${x} 146V130`,'none',`style="stroke:${G};stroke-width:3"`)+star(x,126,9,Y,8)+cir(x,126,3.5,K)).join(''),
()=>pa('M10 62Q12 44 28 48 34 30 50 38 66 30 72 48 90 44 90 62Z',W)+pa('M46 62H54L56 96 66 112H34L44 96Z',Y)+pa('M56 70H82V90H56Z',W)+pa('M69 70V90M56 80H82','none',`style="stroke:${R};stroke-width:4"`)+man(26,116,B,K,.5)+man(50,120,R,Y,.45)+man(74,116,G,K,.5),
()=>`<ellipse cx="50" cy="86" rx="32" ry="45" fill="${G}" stroke="${K}"/><ellipse cx="50" cy="86" rx="24" ry="37" fill="#bcd8e6" stroke="${K}"/>`+man(50,74,R,Y,.62)+pa('M44 42 50 47 56 42 54 50H46ZM44 130 50 125 56 130 54 122H46Z',R)+star(17,38,8)+star(83,38,8,R)+star(17,134,8,B)+star(83,134,8)];
const PIP={1:[[50,84]],2:[[50,54],[50,114]],3:[[50,46],[50,84],[50,122]],4:[[30,56],[70,56],[30,112],[70,112]],5:[[30,50],[70,50],[50,84],[30,118],[70,118]],6:[[30,48],[70,48],[30,84],[70,84],[30,120],[70,120]]};
const col=(n,x)=>Array.from({length:n},(_,i)=>[x,44+i*80/(n-1)]);
PIP[7]=[...PIP[6],[50,66]];PIP[8]=[...PIP[6],[50,66],[50,102]];PIP[9]=[...col(4,28),...col(4,72),[50,84]];PIP[10]=[...col(4,28),...col(4,72),[50,58],[50,111]];
const RO=['0','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX','XXI'];
const BG=['#d5e6ee','#e6ecd0','#e4e3ea','#fbe0bd'],MB=['#fbe0bd','#f7d9c8','#cfdfe8','#fbe6c4','#f8d3b6','#efe0cf','#cfe3ee','#fbe0bd','#f7d9c8','#33476a','#d5e6ee','#efe0cf','#e2ebd2','#f3bfa0','#d5e6ee','#5a2430','#46546f','#27406b','#33476a','#cfe6f2','#bcd8e6','#fbe6c4'];
const art=c=>{if(c.suit<0)return MJ[c.i]();const s=c.suit,n=c.rank;if(n<=10)return n==1?star(50,84,40,W,16)+sym(s,50,84,58):PIP[n].map(p=>sym(s,p[0],p[1],n>8?20:n>3?25:32)).join('');
  const robe=[B,G,'#7a87a0',R][s],H=[Y,K,K,W][n-11];
  return (n>12?pa('M20 146V66Q50 30 80 66V146Z',[W,Y,W,Y][s]):'')+man(46,n>12?80:76,robe,H,1.120)+(n==11?pa('M32 69Q34 52 52 56 66 58 60 68Z',R):n==12?pa('M34 74Q32 54 46 54 60 54 58 74L54 66H38Z','#aab6c4')+pa('M46 54Q54 34 70 44 58 46 50 56Z',R):crown(46,70))+(n==14?pa('M38 86Q46 108 54 86Z',H):'')+sym(s,76,n==12?100:112,n==12?40:34)};

const wide=s=>[...s].reduce((a,ch)=>a+(ch>'\u2E80'?1:.56),0);
const svg=(c,r=0)=>`<svg class="c${r?' rv':''}" viewBox="0 0 100 170" role="img" aria-label="${r?F(T.r,{c:c.n}):c.n}"><rect width="100" height="170" rx="7" fill="${W}"/><svg x="6" y="20" width="88" height="126" viewBox="8 26 84 120" preserveAspectRatio="none"><rect x="8" y="26" width="84" height="120" fill="${c.suit<0?MB[c.i]:BG[c.suit]}"/>${art(c)}</svg><rect x="6" y="20" width="88" height="126" fill="none" stroke="${K}" stroke-width="1.500"/><g fill="${K}" text-anchor="middle" direction="${T.dir||'ltr'}"><text x="50" y="15" font-size="11">${c.suit<0?RO[c.i]:c.rank==1?'A':c.rank<11?RO[c.rank]:['P','Kn','Q','K'][c.rank-11]}</text><text x="50" y="160" font-size="${Math.min(10.5,84/wide(c.n)).toFixed(1)}">${c.n}</text></g></svg>`;

/* ---------- trạng thái ---------- */
const rnd=n=>{const a=new Uint32Array(1),m=Math.floor(2**32/n)*n;do crypto.getRandomValues(a);while(a[0]>=m);return a[0]%n};
const shuffle=()=>{const d=C.map(c=>c.i);for(let i=77;i>0;i--){const j=rnd(i+1);[d[i],d[j]]=[d[j],d[i]]}return d.map(i=>[i,rnd(2)])};
let S={sp:1,tp:0,q:'',rev:true,man:false,deck:shuffle(),used:[],hand:[]},fresh=-1,msg='',kept=false;
const sp=()=>SP[S.sp],full=()=>sp().p.every((_,i)=>S.hand[i]);
const nm=h=>h[1]?F(T.r,{c:C[h[0]].n}):C[h[0]].n,key=(h,n=9)=>C[h[0]].k[h[1]].split(/\s*[,،、，]\s*/).slice(0,n).join(T.sep);
const tone=h=>({'+':1,'0':0,'-':-1})[C[h[0]].t[h[1]]];

function labels(){
  document.querySelectorAll('[data-t]').forEach(e=>{e.textContent=T[e.dataset.t]});
  $('q').placeholder=T.phq;$('ls').placeholder=T.phs;$('ls').ariaLabel=T.phs;$('lf').ariaLabel=T.maj;$('lang').ariaLabel=T.lang;$('lang').value=L;
  $('sp').innerHTML=SP.map((s,i)=>`<option value="${i}">${s.n}</option>`).join('');$('tp').innerHTML=P(T.tp).map((s,i)=>`<option value="${i}">${s}</option>`).join('');
  const f=$('lf').value;$('lf').innerHTML=`<option value="">${T.every}</option><option value="m">${T.maj}</option>`+P(T.suits).map((s,i)=>`<option value="${i}">${s}</option>`).join('');$('lf').value=f;
  // phần khung của website
  P(T.site).forEach((s,i)=>{const a=document.querySelectorAll('.site-header nav a')[i];if(!a)return;a.textContent=s;if(i){a.dataset.h??=a.getAttribute('href');a.href=PRE()+a.dataset.h}});
  frame();
  document.querySelectorAll('#zodiac .sign-tile').forEach(a=>{a.dataset.h??=a.getAttribute('href');a.href=PRE()+a.dataset.h});
  P(T.signs).forEach((s,i)=>{const a=document.querySelectorAll('#zodiac .sign-name')[i];if(a)a.textContent=s});
  const ft=document.querySelectorAll('.site-footer p');ft.forEach((p,i)=>{p.dataset.o??=p.textContent;p.textContent=L=='vi'?p.dataset.o:i?'':T.note});
}
// Ô tìm cung và hai khung giới thiệu dưới trang chủ; bản gốc tiếng Việt nằm sẵn trong HTML
let VI=null;
function frame(){
  const f=document.querySelector('#zodiac [data-finder]'),intro=$('intro');if(!f||!intro)return;
  const lab=[...f.querySelectorAll('label')].map(l=>l.firstChild),mo=[...f.elements.month.options],js=f.querySelector('[data-signs]'),pn=[...intro.children],brand=document.querySelector('.brand span'),skip=document.querySelector('.skip'),dt=[...document.querySelectorAll('#zodiac .sign-dates')];
  VI??={t:f.querySelector('h2').textContent,l:lab.map(x=>x.data),m:mo.map(o=>o.textContent),b:f.querySelector('button').textContent,s:js.textContent,p:pn.map(x=>[x.querySelector('h2').textContent,x.querySelector('p').innerHTML]),n:brand.textContent,k:skip.textContent,d:dt.map(x=>x.textContent)};
  const H=TAROT.home?.[L],sg=P(T.signs),raw=JSON.parse(VI.s),day=new Intl.DateTimeFormat(T.loc,{day:'numeric',month:'long',timeZone:'UTC'}),on=([m,d])=>day.format(new Date(Date.UTC(2001,m-1,d)));
  f.querySelector('h2').textContent=H?H.fT:VI.t;lab[0].data=H?H.fD+' ':VI.l[0];lab[1].data=H?H.fM+' ':VI.l[1];f.querySelector('button').textContent=H?H.fB:VI.b;brand.textContent=H?H.brand:VI.n;skip.textContent=H?H.skip:VI.k;
  mo.forEach((o,i)=>{o.textContent=H?new Intl.DateTimeFormat(T.loc,{month:'long',timeZone:'UTC'}).format(new Date(Date.UTC(2001,i,1))):VI.m[i]});
  dt.forEach((e,i)=>{e.textContent=H?on(raw[i].start)+' – '+on(raw[i].end):VI.d[i]});
  if(H){f.dataset.result=H.fR;f.dataset.invalid=H.fE}else{delete f.dataset.result;delete f.dataset.invalid}
  js.textContent=H?JSON.stringify(raw.map((s,i)=>({...s,vi:sg[i],href:PRE()+s.href}))):VI.s;f.querySelector('[data-finder-result]').textContent='';
  pn.forEach((x,i)=>{x.querySelector('h2').textContent=H?H['p'+(i+1)+'T']:VI.p[i][0];x.querySelector('p').innerHTML=H?esc(H['p'+(i+1)]).replace('[[',`<a href="${PRE()}${['tarot/huong-dan.html','cung-hoang-dao/tuong-hop.html'][i]}">`).replace(']]','</a>'):VI.p[i][1]});
}
function stage(){
  const s=sp();$('stage').className=s.x?'x':'';$('about').textContent=s.d;
  $('stage').innerHTML=s.p.map((p,i)=>{const h=S.hand[i],n=s.x&&i==0?`1. ${p[0]}${T.sep}2. ${s.p[1][0]}`:(s.p.length>1?i+1+'. ':'')+p[0];
    return `<div class="slot p${i}"><div class="${h?(i==fresh?'new':''):'e'}">${h?svg(C[h[0]],h[1]):i+1}</div><span>${n}</span></div>`}).join('');
  const l=s.p.filter((_,i)=>!S.hand[i]).length;$('left').textContent=l?F(T.left,{n:l}):T.full;$('one').disabled=$('all').disabled=!l;
}
function fan(){$('fan').innerHTML=S.deck.map((_,i)=>`<button type="button" tabindex="-1" data-i="${i}" class="${S.used.includes(i)?'off':''}"><svg><use href="#back"/></svg></button>`).join('')}
function manual(){$('man').innerHTML=sp().p.map((p,i)=>`<div><label for="m${i}">${i+1}. ${p[0]}</label><select id="m${i}" data-i="${i}"><option value="">${T.pick}</option>${[-1,0,1,2,3].map(u=>`<optgroup label="${u<0?T.maj:P(T.suits)[u]}">${C.filter(c=>c.suit==u).map(c=>`<option value="${c.i}">${c.n}${L=='en'?'':' · '+c.en}</option>`).join('')}</optgroup>`).join('')}</select><label class="chk"><input type="checkbox" id="r${i}" data-r="${i}">${T.r1}</label></div>`).join('');
  sp().p.forEach((_,i)=>{const h=S.hand[i];if(h){$('m'+i).value=h[0];$('r'+i).checked=!!h[1]}});lock()}
function lock(){const t=S.hand.filter(Boolean).map(h=>h[0]);document.querySelectorAll('#man select').forEach(s=>{for(const o of s.options)o.disabled=o.value!==''&&o.value!==s.value&&t.includes(+o.value)})}
function draw(k){if(full()||S.used.includes(k))return;const i=sp().p.findIndex((_,i)=>!S.hand[i]),[c,r]=S.deck[k];S.used.push(k);S.hand[i]=[c,S.rev?r:0];fresh=i;kept=false;$('fan').children[k]?.classList.add('off')}
function next(){draw(S.deck.findIndex((_,i)=>!S.used.includes(i)))}

/* ---------- luận giải từng lá ---------- */
function detail(x){ // trả về các cặp [nhãn, nội dung]
  const {c,r,i,h}=x,o=[],a=key([c.i,0]),b=key([c.i,1]),ro=sp().ro[i],pv=S.hand[i-1];
  if(ro!=null)o.push([T.here,F(P(T.roles)[ro],{k:key(h)})]);
  const full=TAROT.detail?.[L]?.[c.id];
  if(full){const t=[full[r?'reversed':'upright'],full.journey].filter(Boolean).join(' ');if(t)o.push([T.path,t])}
  if(!sp().iv)for(const t of S.tp==2?[2,1]:[1,2])o.push([t==1?T.love:T.work,c.a[t][r]+(full?.[t==1?'love':'work']&&!r?' '+full[t==1?'love':'work']:'')]);
  o.push([T.rootT?T.root:'',c.suit<0?T.sM:F(T.rootT,{s:P(T.suits)[c.suit],d:P(T.sd)[c.suit],r:P(T.ranks)[c.rank-1].replace(/ من$/,''),m:P(T.RK)[c.rank-1]})]);
  o.push([T.do,F(r?T.dr:T.du,{a,b})+(full?.advice?' '+full.advice:'')]);
  if(pv&&!sp().iv){const q=C[pv[0]],t=tone(pv),u=tone(h);o.push([T.link,F(P(T.lk)[q.suit==c.suit&&c.suit>=0?0:t!=u?3:t<0?2:t>0?1:3],{p:nm(pv)})])}
  if(full?.image)o.push([T.img,full.image]);
  o.push([T.ask,P(T.q)[(c.suit+1)*2+r]]);
  return o}
function parts(){return sp().p.map((p,i)=>{const h=S.hand[i];return h&&{i,p,h,c:C[h[0]],r:h[1]}}).filter(Boolean)}
function answer(){ // câu trả lời chung và ba việc nên làm
  const H=parts();if(sp().iv||H.length<2)return [];
  const avg=H.reduce((a,x)=>a+tone(x.h),0)/H.length,t=S.tp,ro=x=>RN[sp().ro[x.i]];
  const pick=H.filter(x=>['present','focus','self','advice','out','future','bond'].includes(ro(x)));
  const best=[...H].sort((a,b)=>tone(b.h)-tone(a.h))[0],bad=[...H].sort((a,b)=>tone(a.h)-tone(b.h))[0],last=H.at(-1);
  const o=[[T.anst,`<p>${P(T.mood)[avg>.35?0:avg<-.35?2:1]}</p>`+pick.map(x=>`<p><b>${x.p[0]}</b> · ${nm(x.h)}: ${t?x.c.a[t][x.r]:x.c.m[x.r]}</p>`).join('')]];
  const st=[];if(tone(best.h)>=0)st.push(F(T.s1,{c:nm(best.h),k:key(best.h)}));if(bad!=best||tone(bad.h)<0)st.push(F(T.s2,{c:nm(bad.h),k:tone(bad.h)<0&&!bad.r&&bad.c.t[1]=='+'?bad.c.k[1]:bad.r?bad.c.k[0]:key(bad.h)}));st.push(F(T.s3,{c:nm(last.h),k:last.r?last.c.k[0]:key(last.h)}));
  o.push([T.stept,`<ol>${st.map(s=>`<li>${s}</li>`).join('')}</ol>`]);return o}
function summary(){
  const H=S.hand.slice(0,sp().p.length),n=H.length,o=answer(),cs=H.map(h=>C[h[0]]),su=P(T.suits),sd=P(T.sd);
  if(n==1){const r=H[0][1];o.push([T.yn,!S.rev&&!S.man?T.ynoff:F(r?T.no:T.yes,{k:cs[0].k[r]})]);o.push([T.scope,cs[0].suit<0?T.sM:F(T.sS,{s:su[cs[0].suit],d:sd[cs[0].suit]})]);return o}
  const f=H[0],l=H[n-1],Q=sp().p;
  if(!sp().iv)o.push([T.flowt,F(T.flow,{a:nm(f),b:nm(l),pa:Q[0][0],pb:Q[n-1][0],ka:key(f,2),kb:key(l,2)})]);
  const M=cs.filter(c=>c.suit<0).length,cnt=[0,1,2,3].map(s=>cs.filter(c=>c.suit==s).length),mx=Math.max(...cnt),top=[0,1,2,3].filter(s=>cnt[s]==mx),tx=[];
  if(M>=n/2)tx.push(T.big);if(mx>1&&top.length==1)tx.push(F(T.top,{s:su[top[0]],d:sd[top[0]]}));
  if(n>=5){const z=[0,1,2,3].filter(s=>!cnt[s]);if(z.length&&z.length<3)tx.push(F(T.miss,{s:z.map(s=>su[s]).join(T.sep),d:z.map(s=>sd[s]).join(T.sep)}))}
  o.push([T.bars,[-1,0,1,2,3].map(s=>{const v=s<0?M:cnt[s];return `<div class="bar"><span>${s<0?T.maj:su[s]}</span><i style="width:${v/n*100}%"></i><span>${v}</span></div>`}).join('')+tx.map(t=>`<p>${t}</p>`).join('')]);
  const rv=H.filter(h=>h[1]).length;if(rv>n/2)o.push([T.revt,F(T.revd,{r:rv,n})]);
  const rk={};cs.forEach(c=>{if(c.suit>=0)rk[c.rank]=(rk[c.rank]||0)+1});
  const rp=Object.keys(rk).filter(k=>rk[k]>1);if(rp.length)o.push([T.numt,rp.map(k=>`<p>${F(T.num,{n:rk[k],r:P(T.ranks)[k-1].replace(/ من$/,''),m:P(T.RK)[k-1]})}</p>`).join('')]);
  if(sp().x){const X=P(T.pr),pr=(a,b,k)=>`<p><b>${Q[a][0]}</b> · ${nm(H[a])} / <b>${Q[b][0]}</b> · ${nm(H[b])}: ${X[k*2+(Math.sign(tone(H[a]))==Math.sign(tone(H[b]))||(C[H[a][0]].suit>=0&&C[H[a][0]].suit==C[H[b][0]].suit)?0:1)]}</p>`;o.push([T.pairt,pr(4,5,0)+pr(4,9,1)+pr(3,9,2)+pr(5,8,3)])}
  if(!sp().iv){const c=C[l[0]];let x=c.suit<0?P(T.TM)[c.i]:c.rank+' '+['month','year','week','day'][c.suit];
    if(c.suit>=0)try{x=new Intl.NumberFormat(T.loc,{style:'unit',unit:['month','year','week','day'][c.suit],unitDisplay:'long'}).format(c.rank)}catch{}
    o.push([T.timet,F(c.suit<0?T.tM:T.tS,{c:c.n,x})])}
  return o}
function reading(){
  const p=parts();$('rsec').hidden=!p.length;$('rh').textContent=S.q.trim()||T.rh;
  $('rd').innerHTML=p.map(x=>`<article><div class="pic">${svg(x.c,x.r)}</div><div><p class="pos"><b>${sp().p.length>1?x.i+1+'. ':''}${x.p[0]}</b> · ${x.p[1]}</p><h3>${nm(x.h)}</h3><p class="kw">${L=='en'?'':x.c.en+' · '}${x.c.k[x.r]}</p><p class="main">${S.tp&&!sp().iv?x.c.m[x.r]+' '+x.c.a[S.tp][x.r]:x.c.m[x.r]}</p><h4>${T.det}</h4><dl>${detail(x).map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div></article>`).join('');
  $('ssec').hidden=!full();$('msg').textContent=msg;$('save').disabled=kept;
  if(full())$('sum').innerHTML=summary().map(([h,t])=>`<div><h3>${h}</h3>${t[0]=='<'?t:`<p>${t}</p>`}</div>`).join('');
}
const plain=h=>{const d=document.createElement('div');d.innerHTML=h.replace(/<div class="bar">.*?<\/div>/g,'').replace(/<\/(p|li)>/g,'\n');return d.textContent.trim()};
const text=()=>[sp().n,S.q.trim()&&T.lq+': '+S.q.trim(),...parts().map(x=>`${x.i+1}. ${x.p[0]}: ${nm(x.h)}\n${x.c.m[x.r]}\n`+detail(x).map(([a,b])=>`- ${a}: ${b}`).join('\n')),...summary().map(([h,t])=>plain(t)&&h+'\n'+plain(t)),T.note].filter(Boolean).join('\n\n');
function all(){$('sp').value=S.sp;$('tp').value=S.tp;$('tp').disabled=!!sp().iv;$('q').value=S.q;$('rev').checked=S.rev;$('mode').checked=S.man;$('rev').disabled=S.man;$('auto').hidden=S.man;$('man').hidden=!S.man;stage();S.man?manual():fan();reading();fresh=-1}
function reset(){S.deck=shuffle();S.used=[];S.hand=[];msg='';kept=false;all()}
const step=()=>{msg='';stage();reading();fresh=-1};
$('sp').onchange=e=>{S.sp=+e.target.value;S.tp=sp().tp;guess();reset()};
$('tp').onchange=e=>{S.tp=+e.target.value;reading()};
// Câu hỏi nói về tình cảm hay công việc thì tự chọn khía cạnh tương ứng
function guess(){const q=S.q.toLowerCase(),has=k=>P(T[k]).some(w=>/^[a-z]+$/.test(w)?new RegExp('\\b'+w,'i').test(q):q.includes(w)),w=has('kww'),l=has('kwl');if(!sp().iv&&w!=l)S.tp=w?2:1}
$('q').oninput=e=>{S.q=e.target.value;const t=S.tp;guess();if(t!=S.tp){$('tp').value=S.tp;reading()}else if(S.hand.length)$('rh').textContent=S.q.trim()||T.rh};
$('rev').onchange=e=>{S.rev=e.target.checked;reset()};$('mode').onchange=e=>{S.man=e.target.checked;reset()};
$('shuf').onclick=reset;$('one').onclick=()=>{next();step()};$('all').onclick=()=>{while(!full())next();fresh=-1;step();$('rsec').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
$('fan').onclick=e=>{const b=e.target.closest('button');if(b){draw(+b.dataset.i);step()}};
$('man').onchange=e=>{const i=+(e.target.dataset.i??e.target.dataset.r),v=$('m'+i).value;S.hand[i]=v===''?null:[+v,+$('r'+i).checked];kept=false;lock();step()};
const say=m=>{msg=m;$('msg').textContent=m};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(text());say(T.copied)}catch{say(T.ecopy)}};

/* ---------- tra cứu ---------- */
const nz=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u0652]/g,'').replace(/đ/g,'d').normalize('NFC');
let IX=[];
function lib(){$('lib').innerHTML=C.map(c=>`<button type="button" data-c="${c.i}">${svg(c)}<span>${c.n}</span></button>`).join('');IX=C.map(c=>nz([c.en,c.n,...c.k].join(' ')));filt()}
function filt(){const q=nz($('ls').value.trim()),f=$('lf').value;let n=0;[...$('lib').children].forEach((b,i)=>{const ok=IX[i].includes(q)&&(!f||(f=='m'?C[i].suit<0:C[i].suit==f));b.hidden=!ok;n+=ok});$('none').hidden=n>0}
$('ls').oninput=$('lf').onchange=filt;
$('lib').onclick=e=>{const b=e.target.closest('button');if(!b)return;const c=C[b.dataset.c],D=TAROT.detail?.[L]?.[c.id];
  $('dlg').innerHTML=`<div class="dg">${svg(c)}<div><h2>${c.n}</h2><p class="pos">${L=='en'?'':c.en+' · '}${c.suit<0?T.maj:P(T.suits)[c.suit]+': '+P(T.sd)[c.suit]}</p>${D?.image?`<p>${D.image}</p>`:''}${[0,1].map(r=>`<h3>${r?T.dn:T.up}</h3><p class="kw">${c.k[r]}</p><p>${c.m[r]}</p><p><b>${T.love}:</b> ${c.a[1][r]}</p><p><b>${T.work}:</b> ${c.a[2][r]}</p><p><b>${T.do}:</b> ${F(r?T.dr:T.du,{a:c.k[0],b:c.k[1]})}</p>`).join('')}<div class="row"><a id="more">${T.more}</a><button type="button" id="cl">${T.close}</button></div></div></div>`;
  $('dlg').showModal();$('dlg').scrollTop=0;$('cl').onclick=()=>$('dlg').close();$('more').href=BASE+PRE()+'tarot/'+c.id+'.html'};
$('dlg').onclick=e=>{if(e.target==$('dlg'))$('dlg').close()};

/* ---------- nhật ký ---------- */
let J=[],col0=null;const LS='tarot-nhat-ky';
const loc=()=>{try{return JSON.parse(localStorage.getItem(LS))||[]}catch{return []}},put=()=>{try{localStorage.setItem(LS,JSON.stringify(J));return true}catch{return false}};
const ok=j=>j&&SP[j.sp]&&Array.isArray(j.hand)&&j.hand.length==SP[j.sp].p.length&&j.hand.every(h=>h&&C[h.c]);
const when=t=>{try{return new Date(+t).toLocaleString(T.loc,{dateStyle:'long',timeStyle:'short'})}catch{return ''}};
function log(){J.sort((a,b)=>b.at-a.at);$('where').textContent=col0?T.cloud:T.where;
  $('log').innerHTML=J.filter(ok).map(j=>`<article data-id="${esc(j.id)}"><p class="pos">${when(j.at)} · ${SP[j.sp].n}</p><h3>${esc(j.q)||T.noq}</h3><div class="mini-cards">${j.hand.map(h=>svg(C[h.c],h.r?1:0)).join('')}</div><textarea aria-label="${T.phn}" placeholder="${T.phn}" maxlength="4000">${esc(j.note)}</textarea><div class="row"><button type="button" data-a="open">${T.open}</button><button type="button" data-a="del">${T.del}</button></div></article>`).join('')||`<p>${T.empty}</p>`}
async function saveJ(j){if(col0){const {id,...d}=j;await col0.doc(id).set(d)}else if(!put())throw 0}
$('save').onclick=async()=>{$('save').disabled=true;const j={id:'t'+Date.now()+rnd(1000),at:Date.now(),sp:S.sp,tp:S.tp,q:S.q.trim(),note:'',hand:S.hand.slice(0,sp().p.length).map(h=>({c:h[0],r:h[1]}))};J.push(j);
  try{await saveJ(j);kept=true;say(T.saved)}catch{J=J.filter(x=>x!=j);$('save').disabled=false;say(T.esave)}log()};
$('log').addEventListener('change',e=>{const a=e.target.closest('article'),j=J.find(x=>x.id==a?.dataset.id);if(j&&e.target.matches('textarea')){j.note=e.target.value;saveJ({...j}).catch(()=>{$('where').textContent=T.esave})}});
$('log').onclick=async e=>{const b=e.target.closest('button');if(!b)return;const a=b.closest('article'),j=J.find(x=>x.id==a.dataset.id);
  if(b.dataset.a=='open'){S={sp:+j.sp,tp:+j.tp||0,q:String(j.q||''),rev:true,man:false,used:[],deck:shuffle(),hand:j.hand.map(h=>[h.c,h.r?1:0])};kept=true;msg=T.dup;all();location.hash='trai-bai'}
  else if(!b.dataset.y){b.dataset.y=1;b.textContent=T.del2}
  else{try{if(col0)await col0.doc(j.id).delete();J=J.filter(x=>x!=j);if(!col0)put();log()}catch{b.textContent=T.esave}}};
// Khi chạy như một artifact trên Claude, nhật ký lưu theo tài khoản; trên website thì bỏ qua phần này.
async function cloud(){try{const [db,user]=await Promise.all([window.claude.use('db'),window.claude.use('user')]);if(!db||!user)return;const id=await user.id();if(!id)return;const c=db.collection('data/users/'+id),s=await c.get();
  if(s.metadata?.fromCache)return;const O=J;J=s.docs.map(d=>({...d.data(),id:d.id}));col0=c;
  for(const j of O)if(!J.some(x=>x.id==j.id)){try{await saveJ(j);J.push(j)}catch{}}try{localStorage.removeItem(LS)}catch{}log()}catch{}}

/* ---------- khởi động ---------- */
const V=['trai-bai','tra-cuu','nhat-ky'];let seen=null;
function route(){const h=location.hash.slice(1),v=V.includes(h)?h:V[0];for(const x of V)$('v-'+x).hidden=x!=v;const z=$('zodiac');if(z)z.hidden=v!=V[0];APP.querySelectorAll('.tabs a').forEach(a=>a.hash=='#'+v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));if(seen!==null&&seen!=v)scrollTo(0,0);seen=v}
addEventListener('hashchange',route);
function speak(l,save){use(l);labels();all();lib();log();if(save)try{localStorage.setItem('tarot-lang',l)}catch{}}
$('lang').innerHTML=Object.entries(LANGS).map(([k,v])=>`<option value="${k}" lang="${k}">${v}</option>`).join('');
$('lang').onchange=e=>{msg='';speak(e.target.value,true)};
function start(d){if(d?.S&&TAROT.vi)S=d.S;J=loc();let l=new URLSearchParams(location.search).get('lang');if(!isL(l))try{l=localStorage.getItem('tarot-lang')}catch{}
  if(!isL(l))l=(navigator.languages||[]).map(x=>x.slice(0,2)).find(isL)||'vi';speak(l);route();if(window.claude?.use)cloud()}
const hot=window.claude?.hot;hot?.snapshot?.(()=>({S}));hot?.ready?hot.ready(start):start(hot?.data);
}
