'use strict';
window.OS70=(()=>{
const L=window.OS70_LEVELS||{}, q=(id)=>document.getElementById(id);
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=x=>String(x).toUpperCase().replace(/Ё/g,'Е').replace(/[^\p{L}\p{N}]/gu,'');
const hex=a=>Array.from(new Uint8Array(a),v=>v.toString(16).padStart(2,'0')).join('');
const bytes=s=>new TextEncoder().encode(s), digest=async s=>hex(await crypto.subtle.digest('SHA-256',bytes(s)));
const randomHex=n=>hex(crypto.getRandomValues(new Uint8Array(n)));
const rnd=n=>crypto.getRandomValues(new Uint32Array(1))[0]%n;
let ctx={},dispose=()=>{},generation=0;
function st(){const s=ctx.state();return s.ext70??=( {sol:{},configs:{},extra:{},visits:{}} )}
function permitted(n){return ctx.state().back?.length===6&&(n===31||!!st().sol[n-1]||!!st().sol[n])}
function answerForm(){return '<form id="osform"><label>Ответ<input id="osanswer" autocomplete="off" spellcheck="false" maxlength="160" required></label><button class="primary">Проверить →</button><div id="osreply" role="status"></div></form>'}
function panel(html){q('osbody').innerHTML=html}
function say(t){const a=q('osreply');if(a)a.textContent=t}
function clue(d){return d.clue?'<pre class="osclue">'+esc(d.clue)+'</pre>':''}
function hints(d){return d.noHint?'':window.OS70Extras?.hintMarkup?.(d.id)||''}
function linkrow(d){return (d.links||[]).map(([name,url])=>'<p><a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(name)+'</a></p>').join('')}
function complete(n,answer){const prev=st().sol[n];if(prev)return;st().sol[n]=String(answer);ctx.save();ctx.show(n,false);}
function form(n,d,validator){q('osform').onsubmit=async e=>{e.preventDefault();try{const a=q('osanswer').value;let good=validator?await validator(a):await digest(norm(a))===d.hash;if(!good){say('Ключ не принят. Проверь порядок и данные.');return}complete(n,a)}catch(e){say('Ошибка проверки. Повтори попытку.');console.error(e)}}}
function show(n,scroll=true){
 if(!permitted(n))return;
 dispose();dispose=()=>{};generation++;
 ctx.setPage(n);ctx.save();ctx.tabbar();
 document.body.classList.remove('vol24','reverse30');document.body.classList.add('os70');
 document.body.dataset.depth=n>=61?'black':n>=51?'deep':'blue';
 const d=L[n];const done=st().sol[n];
 q('lookup').hidden=true;
 q('doc').innerHTML='<div class="eyebrow">ВАХТА '+(n<=40?'IV':n<=55?'V':'VI')+' / '+n+' ИЗ 70</div><h2>'+esc(d.title)+'</h2><p class="quote">'+esc(d.description)+'</p><p>'+esc(d.prompt)+'</p><div id="osbody"></div>'+hints(d)+linkrow(d)+(done?'<div class="result"><p>◆ Этап подтверждён локально.</p>'+(n<70?'<button class="primary" data-go="'+(n+1)+'">Уровень '+(n+1)+' →</button>':'<button id="oscertificate" class="primary">Скачать сертификат</button><p class="tiny">Публичный зал славы пока не подключён. Локальный результат не является серверным подтверждением.</p>')+'</div>':answerForm());
 if(done){
  panel(n===35&&st().configs[35]?.code?greekAmphora35(5,st().configs[35].code):clue(d));if(n===70)q('oscertificate').onclick=()=>download('Obratny-svet-certificate.txt',new Blob(['ОБРАТНЫЙ СВЕТ\nЛокальное прохождение 70 этапов\n'+new Date().toISOString()+'\nНе является публично подтверждённым результатом.'],{type:'text/plain'}));
 } else setup(n,d);
 if(scroll)q('doc').scrollIntoView();
}
function tabs(){
 const ss=st();const count=Object.keys(ss.sol).length;
 q('score').textContent='Пройдено '+(ctx.legacyCount(ctx.state())+count)+' / 70';
 if(ctx.page()>=31)q('progress').textContent='Слайд '+ctx.page()+' из 70';
 q('tabs').innerHTML+=Array.from({length:40},(_,i)=>{const n=i+31;return '<button data-go="'+n+'" title="'+esc(L[n].title)+'" class="'+(ss.sol[n]?'done ':'')+(ctx.page()===n?'current':'')+'" '+(permitted(n)?'':'disabled')+'>'+n+(ss.sol[n]?' ✓':' ·')+'</button>'}).join('')
}
function attach(c){ctx=c}
function download(name,blob){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}
function buttons(x){return x.map(([id,label])=>'<button type="button" data-choice="'+esc(id)+'">'+esc(label)+'</button>').join(' ')}
function setFormVisible(v){q('osform').hidden=!v}
const morse={0:'-----',1:'.----',2:'..---',3:'...--',4:'....-',5:'.....',6:'-....',7:'--...',8:'---..',9:'----.'};
function morseRef(){return '<details><summary>Азбука Морзе: цифры</summary><pre>'+Object.entries(morse).map(([n,s])=>n+' '+s).join('     ')+'</pre></details>'}
function audioFiles(d){return (d.audio||[]).map((a,i)=>'<div class="oscard"><span>Дорожка '+(i+1)+'</span><audio controls preload="none" src="assets/'+esc(a)+'"></audio></div>').join('')+'<p class="tiny">Оригинальные звуковые файлы ещё не поставлены; текстовый режим нужен для проверки уровня. Не является готовой аудиоверсией.</p>'}
function setup(n,d){
 panel(clue(d));form(n,d);
 switch(d.kind){
 case 'greek':greekPuzzle35(n,d);break;
 case 'morse':panel(clue(d)+morseRef());break;
 case 'flash':{let a=Object.entries(morse),i=0,t=null;panel('<div class="oslights"><b id="lampW">●</b><b id="lampR">●</b></div><button id="osplay" type="button">Повторить световую передачу</button><pre id="flashlog"></pre>'+morseRef());q('osplay').onclick=()=>{clearInterval(t);const stream=d.code.split('').map(x=>morse[x]).join(' ');let p=0;let visible='';t=setInterval(()=>{if(p>=stream.length){clearInterval(t);q('lampW').style.color='#333';return}const v=stream[p++];q('lampW').style.color=v==='.'?'white':v==='-'?'cyan':'#333';q('lampR').style.color=p%2?'red':'#333';visible+=v;q('flashlog').textContent=visible},380)};dispose=()=>clearInterval(t);break}
 case 'aes':setupAES40(n,d);break;
 case 'pixels':pixelPuzzle41(n,d);break;
 case 'frequency':frequency44(n,d);break;
 case 'recording':recordingPuzzle(n,d);break;
 case 'audio':panel(clue(d)+audioFiles(d));break;
 case 'radio59':radioIntercept59(n,d);break;
 case 'archive-vic':{const src=window.os70Asset?window.os70Asset(d.file):d.file;panel('<div class="oscard"><h3>Архив 60</h3><p>36 записей, разбросанных по четырём секторам. В реестре записаны условия подлинности.</p><p><a class="osbutton" download="vic-archive-60.zip" href="'+esc(src)+'">Скачать архив ZIP</a></p><p class="tiny">В архиве только текстовые файлы. Ничего запускать не нужно.</p></div>');break}
 case 'download':panel('<a class="osbutton" download href="'+esc(d.file)+'">Скачать повреждённый архив</a>');break;
 case 'pgp':{panel('<p><a href="assets/level47-public.asc" download>Открытый ключ OpenPGP</a></p>'+[1,2,3].map(x=>'<p><a href="assets/level47-'+x+'.asc" download>Сообщение '+x+'</a></p>').join('')+'<p>Проверка подписи: <code>gpg --import level47-public.asc</code>, затем <code>gpg --verify level47-N.asc</code> (замени N на каждый номер 1, 2, 3).</p><label>Номер подлинного сообщения<select id="pgpselect"><option value="">Выбери</option><option>1</option><option>2</option><option>3</option></select></label><div id="pgpwait" role="status"></div>');let t=null,ready=false;q('pgpselect').onchange=()=>{clearInterval(t);let k=6;ready=false;t=setInterval(()=>{if(!q('pgpwait'))return clearInterval(t);q('pgpwait').textContent=k>0?'Ожидание '+k+' с':'Можно ввести код';if(k--<=0){ready=true;clearInterval(t)}},1000)};dispose=()=>clearInterval(t);form(n,d,async a=>ready&&q('pgpselect').value==='2'&&await digest(norm(a))===d.hash);break}
 case 'chess':{let p={'g6':'♖','f7':'♔','h8':'♚','h7':'♟'};panel('<div class="oschess">'+Array.from({length:8},(_,r)=>Array.from({length:8},(_,c)=>{let sq='abcdefgh'[c]+(8-r);return '<div class="'+((r+c)%2?'dark':'light')+'"><small>'+sq+'</small>'+ (p[sq]||'')+'</div>'}).join('')).join('')+'</div>');break}
 case 'house':{panel('<svg class="oshouse" viewBox="0 0 640 390" xmlns="http://www.w3.org/2000/svg"><rect width="640" height="390" fill="#079cc8"/><rect y="280" width="640" height="110" fill="#26b050"/><path d="M170 160 L320 38 L470 160Z" fill="#e1cf2c"/><rect x="174" y="160" width="292" height="138" fill="#d342a4"/><rect x="205" y="188" width="80" height="60" fill="#65e4ff"/><rect x="350" y="188" width="80" height="60" fill="#65e4ff"/><rect x="300" y="212" width="42" height="86" fill="#593ebf"/>'+[['0100',321,255],['0000',245,222],['0101',390,222],['0111',320,123]].map(([v,x,y])=>'<text x="'+x+'" y="'+y+'" font-size="21" font-family="monospace" text-anchor="middle" fill="#081725">'+v+'</text>').join('')+'</svg><p>Дверь → левое окно → правое окно → крыша</p>');break}
 case 'clock':{panel('<div class="osclock"><div id="clockhand"></div>'+Array.from({length:12},(_,i)=>'<span style="left:'+(50+42*Math.sin(i*Math.PI/6))+'%;top:'+(50-42*Math.cos(i*Math.PI/6))+'%">'+i+'</span>').join('')+'</div><button id="clockplay">Повторить</button><p id="clockstatus">Нажми «Повторить».</p>');let t,seq=-1;q('clockplay').onclick=()=>{clearInterval(t);seq=-1;q('clockstatus').textContent='Смотри на остановки.';const next=()=>{seq++;if(seq===d.code.length){clearInterval(t);q('clockstatus').textContent='Последовательность окончена.';return}q('clockhand').style.transform='rotate('+d.code[seq]*30+'deg)'};next();t=setInterval(next,1300)};dispose=()=>clearInterval(t);break}
 case 'arcade':arcade(n,d);break;
 case 'glyph':glyph(n,d);break;
 case 'basement':basement(n,d);break;
 case 'patience':patience(n,d);break;
 case 'bb84':{panel('<table class="ostable"><tr><th>Отправитель</th><th>Получатель</th><th>Бит</th></tr>'+[['+','+',1],['×','+',0],['×','×',0],['+','×',1],['+','+',1],['×','×',1],['×','+',1],['+','+',0]].map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</table>');break}
 case 'gost':panel('<style>#gost62{--cardw:min(78%,320px);position:relative;min-height:max(510px,70vh);width:100%;overflow:hidden;border:1px solid #536e84;background:radial-gradient(ellipse at center,#1d3746,#081622);margin:14px 0}#gost62 .oscard{position:absolute;width:var(--cardw);box-sizing:border-box;margin:0!important;left:0;animation:gost62A 10s ease-in-out infinite alternate;will-change:left,top}#gost62 .oscard:nth-child(2){animation-name:gost62B;animation-duration:12s;animation-delay:-4s}#gost62 .oscard:nth-child(3){animation-name:gost62C;animation-duration:14s;animation-delay:-7s}@keyframes gost62A{0%{left:2%;top:3%}50%{left:calc((100% - var(--cardw))/2);top:7%}100%{left:calc(98% - var(--cardw));top:3%}}@keyframes gost62B{0%{left:calc(98% - var(--cardw));top:35%}50%{left:calc((100% - var(--cardw))/2);top:39%}100%{left:2%;top:33%}}@keyframes gost62C{0%{left:2%;top:65%}50%{left:calc((100% - var(--cardw))/2);top:70%}100%{left:calc(98% - var(--cardw));top:65%}}@media(max-width:500px){#gost62{min-height:560px;--cardw:82%}}@media(prefers-reduced-motion:reduce){#gost62{min-height:0;padding:8px}#gost62 .oscard{position:relative;animation:none;width:auto;margin:8px 0!important;left:auto;top:auto}}</style><div id="gost62"><div class="oscard"><b>А: блок 128 бит</b><p>1. Магма<br>2. Кузнечик<br>3. Стрибог</p></div><div class="oscard"><b>Б: блок 64 бита</b><p>1. Стрибог<br>2. Кузнечик<br>3. Магма</p></div><div class="oscard"><b>В: подпись</b><p>1. ГОСТ Р 34.10-2012<br>2. ГОСТ Р 34.11-2012<br>3. ГОСТ Р 34.12-2015</p></div></div><p class="tiny">Эта сборка проверяет знание стандартов. Полные криптографические задания ГОСТ будут нужны для релиза.</p>');break;
 case 'error64':panel('<div class="oserror"><h2>ERROR 64</h2><pre>'+esc(d.clue)+'</pre><p>Recovered blocks: 0/1</p></div>');break;
 case 'crypto312':cryptoLab63(n,d);break;
 case 'caesar-multi':caesarMulti65(d);break;
 case 'caesar':{const abc='АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ';let cipher=Array.from('СВЕТ',x=>abc[(abc.indexOf(x)+2)%abc.length]).reverse().join('');panel('<pre dir="ltr" class="osclue">'+cipher+'</pre><p>Отметки: <b>Д О К</b></p>');break}
 case 'vault312':vault(n,d,1);break;
 case 'calls':{panel('<p>Контрольная строка SAS: <b>H7Q2</b></p>'+[['A','Q1W3','прямой','9153'],['B','H7Q2','обратный','2714'],['C','X8P9','обратный','8888'],['D','L6Z1','прямой','1342']].map(([i,s,dir,t])=>'<div class="oscard"><b>Звонок '+i+' / '+s+'</b><p>'+dir+': '+t+'</p></div>').join('')+audioFiles(d));break}
 case 'mona':mona(n,d);break;
 case 'final':panel(clue(d)+'<button id="decode-final" type="button">Декодировать Base64</button><div id="decode-final-result" role="status"></div><p class="tiny">Серверное подтверждение и Discord будут отдельной интеграцией; не размещай секреты в публичном репозитории.</p>');q('decode-final').onclick=()=>{try{q('decode-final-result').textContent=atob(d.clue);q('osanswer').focus()}catch{q('decode-final-result').textContent='Ошибка чтения.'}};break;
 }
}
function radioIntercept59(n,d){
 const stations=[
  [4720,'ЛН-59','R4','8651','7304',68],[4760,'КВ-17','7B','6318','5205',86],[4810,'ЛН-59','7В','4172','3281',54],[4850,'ЛН-59','7B','7359','6216',94],[4910,'КВ-59','7B','5843','4690',73],[4960,'ЛН-59','B7','8329','7255',84],[5020,'ЛН-59','7E','1396','0153',61],[5080,'КВ-17','R4','2653','1094',78]
 ];
 const matches=x=>x[1]==='ЛН-59'&&x[2]==='7B';
 let captured=null,timer=null,seq=0,ac=null,nodes=[];
 const owner=generation;
 panel('<style>.r59console{background:#071d23;border:2px solid #547985;padding:14px;border-radius:8px}.r59scope{display:block;width:100%;height:auto;background:#051116;border:1px solid #36505e}.r59dial{width:100%;margin:12px 0}.r59display{font:700 clamp(20px,4vw,36px) monospace;color:#8ef0c8}.r59log{min-height:145px;background:#041313;color:#ade7ba;padding:14px;font:14px/1.6 monospace;white-space:pre-wrap;border:1px solid #476b57}.r59controls{display:flex;flex-wrap:wrap;gap:8px;align-items:center}</style><div class="r59console"><div class="eyebrow">ВИРТУАЛЬНЫЙ РАДИОПОСТ · ДИСПЕТЧЕРСКАЯ МЕТКА</div><p>Нужный позывной <b>ЛН-59</b>; контроль <b>7B</b> (латинская B).</p><svg class="r59scope" viewBox="0 0 640 130" xmlns="http://www.w3.org/2000/svg"><g stroke="#27464c">'+Array.from({length:11},(_,i)=>'<path d="M'+(20+i*60)+' 0V130"/>').join('')+'<path d="M0 110H640"/></g>'+stations.map(([f,_,__,___,____,amp])=>{let x=(f-4700)*1.5+20;return '<path d="M'+(x-10)+' 110 L'+x+' '+(110-amp)+' L'+(x+10)+' 110" fill="none" stroke="#77dfb2" stroke-width="2"/>'}).join('')+'<path id="r59marker" d="M20 0V130" stroke="#ffdf91" stroke-width="2"/></svg><div class="r59display"><span id="r59freq">4700</span> кГц</div><label>Настрой приёмник<input class="r59dial" id="r59tune" type="range" min="4700" max="5100" step="10" value="4700"></label><div class="r59controls"><button type="button" id="r59left">−10</button><button type="button" id="r59right">+10</button><button class="primary" type="button" id="r59capture">Перехватить передачу</button><label><input id="r59audio" type="checkbox" checked> Тихий звуковой сигнал</label></div><div id="r59status" role="status">Нет синхронизации.</div><pre id="r59log" class="r59log">ЛЕНТА ПРИЁМА / ОЖИДАНИЕ</pre></div><div class="oscard"><h3>Переговорная таблица</h3><table class="ostable"><tr><th>11</th><th>43</th><th>12</th><th>03</th></tr><tr><td>СВ</td><td>ЕТ</td><td>ЛУ</td><td>НЕ</td></tr></table><p>Цифровые группы читаются после вычитания гаммы по модулю 10.</p></div>');
 const tune=q('r59tune');tune.value='4700';
 const stop=()=>{clearInterval(timer);timer=null;seq++;for(const x of nodes)try{x.stop?.()}catch{}nodes=[];if(ac){ac.close?.().catch?.(()=>{});ac=null}};
 function update(){const f=Number(tune.value);q('r59freq').textContent=f;q('r59marker').setAttribute('d','M'+((f-4700)*1.5+20)+' 0V130');const s=stations.find(x=>x[0]===f);q('r59status').textContent=s?'Сигнал обнаружен · S'+s[5]:'Шум эфира · нет синхронизации';return s}
 tune.oninput=()=>{stop();update();q('r59log').textContent='ЛЕНТА ПРИЁМА / ОЖИДАНИЕ'};
 for(const [id,delta] of [['r59left',-10],['r59right',10]])q(id).onclick=()=>{tune.value=String(Math.max(4700,Math.min(5100,Number(tune.value)+delta)));tune.oninput()};
 function signal(code){
  if(!q('r59audio').checked)return;
  try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;ac=new Audio();ac.resume?.().catch?.(()=>{});let t=ac.currentTime+.05;const vol=ac.createGain();vol.gain.value=.04;vol.connect(ac.destination);for(const digit of code){for(const bit of morse[digit]){const osc=ac.createOscillator(),g=ac.createGain(),len=bit==='.'?.06:.18;osc.type='sine';osc.frequency.value=620;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.8,t+.008);g.gain.setValueAtTime(.8,t+len-.008);g.gain.linearRampToValueAtTime(0,t+len);osc.connect(g);g.connect(vol);osc.start(t);osc.stop(t+len);nodes.push(osc);t+=len+.055}t+=.12}}catch{}
 }
 q('r59capture').onclick=()=>{stop();const station=update(),id=seq;if(!station){q('r59log').textContent='▒▒▒▒▒▒▒▒\nКОНТАКТ НЕ УСТАНОВЛЕН';return}
  const [f,call,control,cipher,gamma]=station;
  const lines=['НАСТРОЙКА '+f+' кГц','ПОЗЫВНОЙ '+call,'КОНТРОЛЬ '+control,'РАДИОГРАММА '+cipher,'ГАММА '+gamma,'ПРИЁМ ЗАВЕРШЁН'];
  let k=0;q('r59log').textContent='';q('r59status').textContent='Перехват…';signal(cipher);timer=setInterval(()=>{if(owner!==generation||id!==seq){clearInterval(timer);return}q('r59log').textContent+=(k?'\n':'')+lines[k++];if(k>=lines.length){clearInterval(timer);timer=null;if(matches(station)){captured=station;q('r59status').textContent='Контроль совпал · подлинная радиограмма перехвачена.'}else q('r59status').textContent='Контроль не совпал · ложный сигнал.'}},420)
 };
 dispose=stop;update();form(n,d,async a=>captured!==null&&await digest(norm(a))===d.hash);
}

function cryptoLab63(n,d){
 const abc='ABCDEFGHIJKLMNOPQRSTUVWXYZ',v=c=>abc.indexOf(c)+1;
 const decode=r=>[Array.from(r[0],x=>abc[(abc.indexOf(x)+25)%26]).join(''),Array.from(r[1],x=>abc[25-abc.indexOf(x)]).join(''),atob(r[2])];
 const valid=([a,b,c])=>[a,b,c].every(x=>/^[A-Z]{3}$/.test(x))&&[a,b,c].map(x=>[...x].reduce((z,y)=>z+v(y),0)).join(',')==='41,17,54'&&a[1]===b[2]&&v(c[2])-v(a[0])===3&&v(c[0])-v(b[0])===10;
 let selected=-1;
 panel('<style>.c63grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:7px;max-height:520px;overflow:auto;padding:8px;border:1px solid #4d7186}.c63card{margin:0!important;min-width:0!important;padding:8px!important;color:#d4e5f0!important;text-align:left;background:#102433!important;border:1px solid #52687a!important}.c63card[aria-pressed=true]{border:2px solid #8ce9ce!important;background:#194743!important}.c63card code{display:block;font:600 13px monospace;letter-spacing:1px;margin-top:6px;color:#dfc999}.c63wide.c63-expanded{position:fixed;inset:10px;z-index:10000;background:#081624;padding:15px;overflow:auto;border:1px solid #78a7bd}.c63-expanded .c63grid{max-height:75vh;grid-template-columns:repeat(auto-fit,minmax(170px,1fr))}</style><section class="c63wide" id="c63wide"><div class="oscard"><h3>Контрольная запись · C / A / B64</h3><p>Для всех трёх уже расшифрованных слов используй A=1, B=2, …, Z=26.</p><ol><li>Сумма букв первого слова — 41.</li><li>Сумма букв второго — 17.</li><li>Сумма букв третьего — 54.</li><li>Вторая буква первого совпадает с третьей буквой второго.</li><li>Последняя буква третьего на 3 больше первой буквы первого.</li><li>Первая буква третьего на 10 больше первой буквы второго.</li></ol><button id="c63expand" type="button">Развернуть поле</button><div id="c63status" role="status">Выбери одну запись.</div></div><div class="c63grid" id="c63grid">'+d.records.map((r,i)=>'<button type="button" class="c63card" data-c63="'+i+'" aria-pressed="false"><b>Запись '+String(i+1).padStart(3,'0')+'</b><code>'+r.map(esc).join(' · ')+'</code></button>').join('')+'</div></section>');
 const root=q('c63wide');q('c63grid').onclick=e=>{const b=e.target.closest('[data-c63]');if(!b)return;selected=+b.dataset.c63;q('c63grid').querySelectorAll('[data-c63]').forEach(x=>x.setAttribute('aria-pressed',String(+x.dataset.c63===selected)));q('c63status').textContent='Выбрана запись '+String(selected+1).padStart(3,'0')};
 q('c63expand').onclick=()=>{const open=!root.classList.contains('c63-expanded');root.classList.toggle('c63-expanded',open);q('c63expand').textContent=open?'Свернуть поле':'Развернуть поле'};
 dispose=()=>root.classList.remove('c63-expanded');
 form(n,d,async a=>selected>=0&&valid(decode(d.records[selected]))&&norm(a)===decode(d.records[selected]).join('')&&await digest(norm(a))===d.hash);
}

function caesarMulti65(d){
 const abc='АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ',cipher=Array.from('СВЕТ',x=>abc[(abc.indexOf(x)+2)%abc.length]).reverse().join(''),cells=row=>row.map(c=>'<td>'+esc(c)+'</td>').join('');
 const poly='<table class="ostable"><thead><tr><th>↓ / →</th>'+Array.from({length:8},(_,i)=>'<th>'+(i+1)+'</th>').join('')+'</tr></thead><tbody>'+Array.from({length:4},(_,i)=>'<tr><th>'+(i+1)+'</th>'+cells([...abc.slice(i*8,i*8+8)])+'</tr>').join('')+'</tbody></table>';
 const vig='<div class="scroll"><table class="ostable"><thead><tr><th>Индекс</th>'+Array.from({length:32},(_,i)=>'<th>'+i+'</th>').join('')+'</tr></thead><tbody><tr><th>Буква</th>'+cells([...abc])+'</tr></tbody></table></div><table class="ostable"><tr><th>Шифртекст</th>'+cells([...d.vigenere])+'</tr><tr><th>Ключ</th>'+cells([...d.key])+'</tr></table>';
 const trans='<table class="ostable"><tr><th>№</th>'+d.columns.map(v=>'<th>'+v+'</th>').join('')+'</tr>'+d.grid.map((r,i)=>'<tr><th>'+(i+1)+'</th>'+cells(r)+'</tr>').join('')+'</table>';
 panel('<div class="oscard"><h3>Обратный Цезарь</h3><pre dir="ltr" class="osclue">'+cipher+'</pre><p>Отметки: <b>Д О К</b></p></div><div class="oscard"><h3>I · Полибий</h3><p>Первая цифра — строка, вторая — столбец.</p>'+poly+'<p class="osclue">'+esc(d.poly.join(' · '))+'</p></div><div class="oscard"><h3>II · Виженер</h3><p>Из индекса каждой шифрованной буквы вычитай индекс соответствующей буквы ключа. Отрицательный результат оберни по модулю 32.</p>'+vig+'</div><div class="oscard"><h3>III · Перестановка</h3><p>Восстанови порядок столбцов по номерам и читай строки слева направо.</p>'+trans+'</div>');
}

function recordingPuzzle(n,d){
 const name=d.audio[0],path='assets/'+name,src=window.os70Asset?window.os70Asset(path):path;
 const player='<p><audio id="puzzleRecording" controls preload="metadata" style="width:100%" src="'+esc(src)+'"></audio></p><p><a class="osbutton" download="'+esc(name)+'" href="'+esc(src)+'">Скачать WAV</a></p>';
 if(n===46){
  panel('<style>.call46-phone{max-width:380px;margin:12px auto;padding:18px;border:2px solid #6b8394;border-radius:26px;background:#071821;box-shadow:0 12px 30px #0006}.call46-screen{border:1px solid #456075;border-radius:12px;padding:20px;text-align:center;background:#132733}.call46-number{display:block;width:100%;margin:12px 0;font:700 28px monospace;letter-spacing:4px;color:#99edcb!important}.call46-actions{display:flex;justify-content:center;gap:12px;flex-wrap:wrap}.call46-actions button{margin:0}.call46-label{font-size:.76em;letter-spacing:.15em;color:#9eb5bf}</style><div class="call46-phone"><div class="call46-screen"><div class="call46-label">СТАНЦИЯ ЛН · ВНУТРЕННЯЯ ЛИНИЯ</div><button id="call46Number" class="call46-number" type="button" aria-expanded="false">046</button><div id="call46Status" role="status">Нажми на номер, чтобы открыть телефон.</div><div id="call46Controls" hidden><div class="call46-actions"><button type="button" id="call46Dial" class="primary">☎ Позвонить</button><button type="button" id="call46End">Завершить</button></div>'+player+'</div></div><p class="tiny">Виртуальный телефон игры. Вызов не отправляется в реальную телефонную сеть.</p></div>');
  const p=q('puzzleRecording'),controls=q('call46Controls'),status=q('call46Status'),number=q('call46Number');p.volume=.75;
  number.onclick=()=>{controls.hidden=false;number.setAttribute('aria-expanded','true');status.textContent='Линия открыта. Нажми «Позвонить».'};
  q('call46Dial').onclick=()=>{p.currentTime=0;status.textContent='Связь установлена · перехват сигнала';try{const promise=p.play?.();promise?.catch(()=>{status.textContent='Нажми кнопку воспроизведения в плеере.'})}catch{status.textContent='Нажми кнопку воспроизведения в плеере.'}};
  q('call46End').onclick=()=>{p.pause?.();p.currentTime=0;status.textContent='Связь завершена';};
  p.onended=()=>{status.textContent='Запись завершена. Можно повторить вызов.'};
  dispose=()=>{p.pause?.();p.onended=null};
 }else{
  panel('<div class="oscard"><b>Перехваченная запись · '+esc(name)+'</b>'+player+'<p class="tiny">Звук включается только вручную. Громкость можно изменить в плеере.</p></div>');
  q('puzzleRecording').volume=.75;
  dispose=()=>{const p=q('puzzleRecording');if(p)p.pause?.()};
 }
}
function frequency44(n,d){
 const freq=[{hz:800000,label:'0,8 МГц',kind:'Электромагнитный'},{hz:400000,label:'400 кГц',kind:'Электромагнитный'},{hz:1200000,label:'1,2 МГц',kind:'Электромагнитный'},{hz:800,label:'800 Гц',kind:'Механический'},{hz:2000,label:'2 кГц',kind:'Акустический'},{hz:8000000,label:'8 МГц',kind:'Высокочастотный'},{hz:80,label:'80 Гц',kind:'Низкочастотный'},{hz:80000,label:'80 кГц',kind:'Ультразвуковой'}];
 const extraHz=[1,2,5,10,15,20,30,40,50,60,90,120,160,200,250,315,400,500,630,1000,1250,1600,2500,3150,4000,5000,6300,8000,10000,12500,16000,18000,20000,25000,32000,40000,50000,64000,100000,125000,160000,200000,250000,320000,500000,600000,700000,900000,1500000,2000000,4000000,12000000];
 for(const hz of extraHz){const label=hz>=1000000?String(hz/1000000).replace('.',',')+' МГц':hz>=1000?String(hz/1000).replace('.',',')+' кГц':hz+' Гц';const kind=hz<20?'Инфранизкий':hz<200?'Механический':hz<=20000?'Акустический':hz<100000?'Ультразвуковой':'Электромагнитный';freq.push({hz,label,kind})}
 const totalSignals=100;
 const mods=[100,125,160,200,250,400],amps=[25,30,37.5,50,62.5,75],phases=[0,90,180,270];
 const sig=(f,m,a,p)=>({f,m,a,p}), good=sig(0,200,37.5,180);
 const valid=x=>freq[x.f].hz/x.m===4000&&1000/x.m===5&&x.a/100===3/8&&x.p===180;
 const candidates=[good];const used=new Set([JSON.stringify(good)]);
 const put=x=>{const k=JSON.stringify(x);if(candidates.length<totalSignals&&!valid(x)&&!used.has(k)){used.add(k);candidates.push(x)}};
 for(let i=1;i<freq.length;i++)put(sig(i,mods[(i*5)%mods.length],amps[(i*7)%amps.length],phases[i%phases.length]));
 for(const m of mods)put(sig(0,m,37.5,180));for(const a of amps)put(sig(0,200,a,180));for(const p of phases)put(sig(0,200,37.5,p));
 while(candidates.length<totalSignals)put(sig(rnd(freq.length),mods[rnd(mods.length)],amps[rnd(amps.length)],phases[rnd(phases.length)]));
 const configs=st().configs;let order=configs[44]?.order;if(configs[44]?.version!==2||!Array.isArray(order)||order.length!==totalSignals||new Set(order).size!==totalSignals||!order.every(i=>Number.isInteger(i)&&i>=0&&i<totalSignals)){order=Array.from({length:totalSignals},(_,i)=>i);for(let i=totalSignals-1;i>0;i--){let j=rnd(i+1);[order[i],order[j]]=[order[j],order[i]]}configs[44]={order,version:2};ctx.save()}
 // Stable decoy configurations for the current round, including revisits.
 if(configs[44].signals?.length===totalSignals)candidates.splice(0,totalSignals,...configs[44].signals);else{configs[44].signals=candidates;ctx.save()}
 const signals=order.map(i=>candidates[i]);let selected=-1,decoded=false;
 const opt=(arr,f)=>arr.map(x=>'<option value="'+x+'">'+f(x)+'</option>').join('');
 panel('<style>.s44grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:7px;margin:12px 0;max-height:560px;overflow:auto;padding:6px;border:1px solid #416887}.s44card{min-width:0!important;margin:0!important;padding:10px!important;border:1px solid #416887!important;background:#102234!important;text-align:left;color:#c9e6f4!important}.s44card[aria-pressed=true]{border:2px solid #7df6e1!important;background:#174b52!important}.s44small{font:12px monospace;line-height:1.55}.s44control{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px}.s44control select{width:100%;margin-top:5px}.s44scope{display:block;width:100%;height:auto;background:#06151a;border:1px solid #4d8890}.s44panel{border:1px solid #507b8c;padding:12px;margin:12px 0;background:#0e202b}</style><div class="s44panel"><b>ПРОТОКОЛ · ФИЛЬТР 44</b><p>100 записей · 60 различных несущих частот.</p><ol><li>Период модуляции равен 5 миллисекундам. Частота в герцах — обратная величина периода в секундах.</li><li>Несущая частота превышает частоту модуляции ровно в 4000 раз. 1 МГц = 1000 кГц = 1 000 000 Гц.</li><li>Амплитуда правого канала составляет 3/8 от максимальной.</li><li>Каналы L и R находятся в противофазе (половина колебательного периода).</li></ol><details id="s44filterHint"><summary>Подсказка к отбору сигналов</summary><p>Первый шаг: 5 мс = 0,005 с, поэтому f = 1 / 0,005 = 200 Гц. Начни с записей с такой модуляцией. Затем переведи несущую в герцы (не сравнивай число в МГц с числом в Гц), проверь отношение частот, амплитуду и фазу. Прослушивать все сто записей не требуется.</p></details></div><div class="s44grid" id="s44grid">'+signals.map((x,i)=>'<button type="button" class="s44card" data-s44="'+i+'" aria-pressed="false"><b>СИГНАЛ '+String(i+1).padStart(2,'0')+'</b><br><span class="s44small">'+freq[x.f].kind+'<br>Несущая: '+freq[x.f].label+'<br>Модуляция: '+x.m+' Гц<br>R: '+x.a+'% · фаза '+x.p+'°</span></button>').join('')+'</div><div class="s44panel"><h3>Осциллограф · настройка двух каналов</h3><svg class="s44scope" viewBox="0 0 640 180" xmlns="http://www.w3.org/2000/svg"><g stroke="#244750">'+Array.from({length:9},(_,j)=>'<path d="M'+(j*80)+' 0V180"/>').join('')+Array.from({length:7},(_,j)=>'<path d="M0 '+(j*30)+'H640"/>').join('')+'</g><path id="s44left" fill="none" stroke="#61f7cc" stroke-width="2"/><path id="s44right" fill="none" stroke="#f8ae69" stroke-width="2"/><text x="12" y="18" fill="#61f7cc">L</text><text x="12" y="108" fill="#f8ae69">R</text></svg><p class="tiny">Виртуальные высокие несущие переведены в слышимый диапазон. Модуляция, амплитуда и фазовый сдвиг соответствуют настройкам. Это учебная звуковая модель, не реальная радиопередача.</p><div class="s44control"><label>Несущая<select id="s44freq">'+opt(freq.map((_,i)=>i),i=>freq[i].label)+'</select></label><label>Частота модуляции<select id="s44mod">'+opt(mods,x=>x+' Гц')+'</select></label><label>Амплитуда R<select id="s44amp">'+opt(amps,x=>x+'%')+'</select></label><label>Сдвиг фазы R<select id="s44phase">'+opt(phases,x=>x+'°')+'</select></label></div><div class="oscontrols"><label>Форма волны<select id="s44wave"><option value="sine">Синус</option><option value="triangle">Треугольная</option><option value="square">Прямоугольная</option><option value="saw">Пилообразная</option></select></label><button id="s44playL" type="button">▶ L</button><button id="s44playR" type="button">▶ R</button><button id="s44playBoth" type="button">▶ Стерео</button><button id="s44stopSound" type="button">Остановить звук</button><label>Громкость<input id="s44volume" type="range" min="0" max="0.12" step=".01" value=".06"></label></div><div id="s44soundmsg" class="tiny" role="status">Прослушай выставленные параметры.</div><button id="s44check" type="button" class="primary">Синхронизировать сигнал</button><div id="s44msg" role="status">Выбери запись, затем настрой частоты и амплитуду.</div></div>');
 const settings=()=>sig(+q('s44freq').value,+q('s44mod').value,+q('s44amp').value,+q('s44phase').value);
 let soundContext=null,soundSource=null,soundGain=null;
 function stopSound(){if(soundSource){try{soundSource.stop()}catch{}soundSource=null}if(soundContext){try{soundContext.close?.().catch?.(()=>{})}catch{}soundContext=null}soundGain=null}
 async function playSound(mode){
  stopSound();const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio){q('s44soundmsg').textContent='Этот браузер не поддерживает Web Audio.';return}
  const x=settings(),carrier=freq[x.f];if(!carrier||!Number.isFinite(x.m+x.a+x.p))return;
  try{
   const context=new Audio();soundContext=context;await context.resume?.();if(soundContext!==context)return;
   const sampleRate=context.sampleRate||44100,length=Math.round(sampleRate*2.6),buf=context.createBuffer(2,length,sampleRate);
   const L=buf.getChannelData(0),R=buf.getChannelData(1),hz=180+110*Math.log10(carrier.hz),phase=x.p*Math.PI/180,waveType=q('s44wave').value;const wave=p=>{if(waveType==='triangle')return (8/(Math.PI*Math.PI))*(Math.sin(p)-Math.sin(3*p)/9+Math.sin(5*p)/25);if(waveType==='square')return .65*(Math.sin(p)+Math.sin(3*p)/3+Math.sin(5*p)/5);if(waveType==='saw')return .47*(Math.sin(p)-Math.sin(2*p)/2+Math.sin(3*p)/3-Math.sin(4*p)/4+Math.sin(5*p)/5);return Math.sin(p)};
   for(let i=0;i<length;i++){const t=i/sampleRate,env=Math.min(1,i/(.035*sampleRate),(length-1-i)/(.035*sampleRate)),am=.72+.28*Math.cos(2*Math.PI*x.m*t),p=2*Math.PI*hz*t;L[i]=mode==='R'?0:env*am*wave(p);R[i]=mode==='L'?0:env*am*(x.a/100)*wave(p+phase)}
   const source=context.createBufferSource(),gain=context.createGain();source.buffer=buf;const vol=Number(q('s44volume').value);gain.gain.value=Number.isFinite(vol)?Math.max(0,Math.min(.12,vol)):.06;source.connect(gain);gain.connect(context.destination);soundSource=source;soundGain=gain;source.onended=()=>{if(soundSource===source){q('s44soundmsg').textContent='Прослушивание завершено.';soundSource=null}};source.start();q('s44soundmsg').textContent=mode==='both'?'Стерео L/R · тихое воспроизведение':'Канал '+mode+' · тихое воспроизведение';
  }catch(e){stopSound();q('s44soundmsg').textContent='Не удалось включить звук. Попробуй снова.'}
 }
 q('s44playL').onclick=()=>playSound('L');q('s44playR').onclick=()=>playSound('R');q('s44playBoth').onclick=()=>playSound('both');q('s44stopSound').onclick=()=>{stopSound();q('s44soundmsg').textContent='Звук остановлен.'};q('s44volume').oninput=()=>{if(soundGain)soundGain.gain.value=Number(q('s44volume').value)};q('s44wave').onchange=stopSound;
 dispose=stopSound;
 const read=()=>{stopSound();decoded=false;setFormVisible(false);const x=settings(),cycles=2+x.m/100;
 function path(c,a,p){return Array.from({length:161},(_,i)=>{let t=i/160,y=c-a*Math.sin(2*Math.PI*cycles*t+p)*(.7+.3*Math.cos(2*Math.PI*t*(1+x.f%8)));return (i?'L':'M')+(i*4)+' '+y.toFixed(2)}).join(' ')}
 q('s44left').setAttribute('d',path(50,34,0));q('s44right').setAttribute('d',path(135,34*x.a/100,x.p*Math.PI/180));q('s44msg').textContent='Настройка изменена. Проверь синхронизацию.'};
 q('s44grid').onclick=e=>{const b=e.target.closest('[data-s44]');if(!b)return;selected=+b.dataset.s44;const grid=q('s44grid');grid.querySelectorAll('[data-s44]').forEach(x=>x.setAttribute('aria-pressed',String(+x.dataset.s44===selected)));decoded=false;setFormVisible(false);q('s44msg').textContent='Выбран сигнал '+String(selected+1).padStart(2,'0')+'. Воспроизведи его параметры на панели.'};
 for(const id of ['s44freq','s44mod','s44amp','s44phase'])q(id).onchange=read;
 const code='650789';setFormVisible(false);read();
 q('s44check').onclick=()=>{let x=settings(),s=signals[selected];if(!s||!valid(s)||JSON.stringify(x)!==JSON.stringify(s)){decoded=false;setFormVisible(false);q('s44msg').textContent='Синхронизация не установлена. Проверь четыре условия и параметры обоих каналов.';return}decoded=true;setFormVisible(true);q('s44msg').textContent='◆ Сигнал восстановлен. Код: '+code};
 form(n,d,a=>decoded&&a.trim()===code);
}

async function setupAES40(n,d){
 const owner=generation, stages=[15,18,30], extra=st().extra||{};
 const answers=Object.fromEntries(stages.map(i=>[i,norm(extra['h'+i]??'')]));
 const missing=stages.filter(i=>!answers[i]);
 if(missing.length){
  panel('<p>Не все скрытые метки найдены. Проверь мелкий текст на следующих этапах: '+missing.map(i=>'<button type="button" data-go="'+i+'">Этап '+i+'</button>').join(' ')+'</p><p>Ключ AES можно сформировать только после обнаружения всех трёх меток. Сам ключ здесь не показан.</p>');
  form(n,d,()=>false);return;
 }
 const shuffle=a=>{const b=a.slice();for(let i=b.length-1;i>0;i--){const j=rnd(i+1);[b[i],b[j]]=[b[j],b[i]]}return b};
 const book=st();book.configs??={};
 let cfg=book.configs[40];
 if(!cfg||cfg.version!=='rsa40-lock-v2'){
  const route=shuffle(Array.from({length:16},(_,i)=>i)).slice(0,3);
  const order=shuffle(stages),cells=Array.from({length:16},()=>stages[rnd(3)]);
  route.forEach((v,i)=>cells[v]=order[i]);
  const primes=[101,103,107,109,113,127,137,139,149,151,157,163,167,173,179,181,191,193,197,199,211,223,227,229,233,251,257,263,269,271,277,281,283,293].filter(p=>(p-1)%17!==0);
  const pair=shuffle(primes).slice(0,2),phi=(pair[0]-1)*(pair[1]-1),rsaE=17;
  let correct=1;while((rsaE*correct)%phi!==1)correct++;
  const set=new Set([correct]);while(set.size<312)set.add(1+rnd(phi-1));
  cfg=book.configs[40]={version:'rsa40-lock-v2',route,order,cells,rsaN:pair[0]*pair[1],rsaE,rsaCandidates:shuffle([...set]),routeOK:false,rsaOK:false,lastFailure:''};ctx.save();
 }
 const {route,order,cells,rsaN,rsaE,rsaCandidates}=cfg;
 let factor=2;while(rsaN%factor!==0)factor++;
 const rsaPhi=(factor-1)*(rsaN/factor-1);
 const rsaCorrect=rsaCandidates.find(v=>rsaE*v%rsaPhi===1);
 const secret=order.map(i=>Array.from(answers[i]).reverse().join('')).join('');
 const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
 const final=Array.from({length:8},(_,i)=>alphabet[rnd(alphabet.length)]).join('');
 const plain=Array.from(final).reverse().join('');
 const bits=v=>v.toString(2).padStart(2,'0');
 let selected=cfg.routeOK?route.slice():[],angle=cfg.routeOK?0:180,up=!!cfg.routeOK,routeOK=!!cfg.routeOK,rsaOK=!!cfg.rsaOK,rsaSelected=null,ready=false,decoded=false,busy=false;
 panel('<style> #aes40stage{background:#071021;border:1px solid #416884;color:#d4e5f4;padding:clamp(12px,2vw,24px)} #aes40stage h3{margin:0;color:#a8dded;font:600 clamp(17px,2.4vw,25px) Consolas,monospace} #aes40stage .aes40meta{font:12px Consolas,monospace;color:#92c6de;letter-spacing:.07em} .aes40head,.aes40controls{display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:space-between} .aes40layout{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:18px;margin:12px 0;align-items:start} .aes40north{grid-column:1;grid-row:1;display:grid;place-items:center;color:#ffdd9c;font:bold 16px Consolas,monospace}.aes40frame{display:grid;grid-template-columns:42px minmax(0,1fr);grid-template-rows:33px minmax(0,1fr);max-width:480px;margin:auto} .aes40col{grid-column:2;grid-row:1;display:grid;grid-template-columns:repeat(4,1fr);align-items:center;text-align:center;color:#ffdd9c;font:14px Consolas,monospace} .aes40row{grid-column:1;grid-row:2;display:grid;grid-template-rows:repeat(4,1fr);align-items:center;text-align:center;color:#ffdd9c;font:14px Consolas,monospace} #aes40board{grid-column:2;grid-row:2;display:grid;grid-template-columns:repeat(4,1fr);aspect-ratio:1;gap:6px;border:2px solid #5b879a;background:#12243a;padding:6px;transition:transform .35s ease;transform-origin:center} #aes40board.inverted{transform:rotate(180deg)}#aes40board button{margin:0!important;min-height:0;min-width:0;background:#1a3761;border:1px solid #7ab0c7;color:#e3eff4;font:600 clamp(19px,4vw,34px) Consolas,monospace;display:grid;place-items:center;position:relative;padding:0;cursor:pointer} #aes40board button small{position:absolute;top:3px;left:4px;font:10px Consolas,monospace;color:#95bcc9} #aes40board button[aria-pressed=true]{background:#e2bf7b;color:#061a28;border:2px solid #ffe4a0} #aes40board button[aria-pressed=true] small{color:#384c50}#aes40board button:focus-visible{outline:2px solid #8cebc4;outline-offset:1px} #aes40stage .aes40guide{padding:10px;border:1px solid #416884;background:#0b1c2c} #aes40stage .aes40guide ol{margin:12px 0;padding-left:28px;font:15px/1.6 Consolas,monospace} #aes40route{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin:12px 0} #aes40route button{margin:0!important;min-width:0;min-height:48px;color:#dcf4fb;font:600 19px Consolas,monospace;padding:6px} #aes40status,#aes40decryptstatus{padding:9px;min-height:42px;background:#102839;border-left:3px solid #6da2c7;overflow-wrap:anywhere} .aes40rsa-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(78px,1fr));gap:5px;max-height:52vh;overflow:auto;padding:7px;background:#06121f;border:1px solid #416884}.aes40rsa-grid button{margin:0!important;min-height:44px;background:#12314d;color:#dcf4fb;font:600 14px Consolas,monospace;padding:6px;border:1px solid #7195ae}.aes40rsa-grid button[aria-pressed=true]{background:#e2bf7b;color:#061a28;border:2px solid #ffe4a0}.aes40rsa-grid button[hidden]{display:none!important}.aes40rsa-grid button:focus-visible{outline:2px solid #8cebc4}.aes40rsa-lock{padding:12px;background:#091825;border:1px solid #416884;margin-top:12px}#aes40rsastatus{min-height:42px;padding:8px;background:#102839;border-left:3px solid #6da2c7;color:#e3eff4} #aes40stage .aes40packet{padding:12px;background:#091825;border:1px solid #416884;margin-top:12px} #aes40stage pre{white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-all;color:#c3dfec} #aes40stage input{width:min(100%,480px);max-width:100%;margin:8px 0} #aes40stage [hidden]{display:none!important}.aes40seal{background:#1b3050;color:#f8db9b;border:2px solid #bb935f;padding:14px;text-align:center;letter-spacing:.24em;font:bold clamp(18px,4vw,32px) Consolas,monospace;transform:rotate(180deg);margin:18px auto;max-width:380px} @media(max-width:720px){.aes40layout{grid-template-columns:1fr}}@media(prefers-reduced-motion:reduce){#aes40board{transition:none}} </style><section id="aes40stage"><div class="aes40head"><div><div class="aes40meta">РУБЕЖ 40 · КОНТРОЛЬНАЯ ПЕЧАТЬ</div><h3>Оптический блок AES</h3></div><b class="aes40meta">RSA-OAEP / AES-GCM</b></div><p>Рамка неподвижна. Метка ▲ определяет начало системы координат. Три записи отмечены бинарными кодами; совпадение рамки и внутренней метки необходимо для привязки.</p><div class="aes40layout"><div><div class="aes40frame"><div class="aes40north" aria-label="Метка начала рамки">▲</div><div class="aes40col">'+Array.from({length:4},(_,i)=>'<span>'+String(i+1)+'</span>').join('')+'</div><div class="aes40row">'+Array.from({length:4},(_,i)=>'<span>'+bits(i)+'</span>').join('')+'</div><div id="aes40board" class="inverted" role="group" aria-label="Матрица 4 на 4">'+cells.map((v,i)=>'<button type="button" data-aes40cell="'+i+'" disabled aria-label="Запись '+v+'" aria-pressed="false"><small>'+(i===0?'▲':'•')+'</small>'+v+'</button>').join('')+'</div></div><div class="aes40controls"><button type="button" id="aes40flip">Ручка оптики ↻</button><span id="aes40orientation" class="aes40meta">Метка не совпадает</span></div></div><div class="aes40guide"><h3>Координатная инструкция</h3><ol>'+route.map(i=>'<li>Ряд <b>'+bits(Math.floor(i/4))+'</b>, столбец <b>'+bits((i%4)^3)+'</b></li>').join('')+'</ol><p>Ряд указан двоичным числом (00–11). Для столбца сначала инвертируй оба бита, затем прочти число и прибавь 1. Например, <code>10 → 01 → 2</code>. Указатели рамки не поворачиваются.</p><p>Отметь три клетки в указанном порядке. Координатная рамка остаётся неподвижной.</p><div id="aes40route"></div><div class="aes40controls"><button type="button" id="aes40clear">Очистить выбор</button><button type="button" class="primary" id="aes40check">Подтвердить маршрут</button></div><p id="aes40status" role="status" aria-live="polite">Координатная сетка не привязана к рамке.</p></div></div><div id="aes40rsa" class="aes40rsa-lock" hidden><h3>Второй слой · RSA / 312 вариантов</h3><p>Учебная математическая модель RSA. Это отдельный кодовый замок перед настоящим гибридным пакетом RSA-OAEP/AES.</p><pre>n = '+rsaN+'\nе = '+rsaE+'</pre><p>Разложи n на два разных простых множителя p и q. Вычисли φ(n)=(p−1)(q−1). Найди единственный закрытый показатель d из списка, для которого <code>e × d mod φ(n) = 1</code>. Все 312 чисел положительны и меньше φ(n). Неверное подтверждение отправит к первому уровню; предыдущий прогресс останется.</p><div class="aes40controls"><label>Поиск по d <input id="aes40rsasearch" inputmode="numeric" autocomplete="off"></label><button type="button" id="aes40rsaclear">Сбросить поиск</button><span id="aes40rsacount">312 / 312</span></div><div class="aes40rsa-grid" id="aes40rsagrid" role="group" aria-label="312 кандидатов d">'+rsaCandidates.map(v=>'<button type="button" id="aes40rsa'+v+'" data-aes40rsa="'+v+'" aria-pressed="false">'+v+'</button>').join('')+'</div><p id="aes40rsastatus" role="status" aria-live="polite">Выбери один показатель.</p><button type="button" id="aes40rsacheck" class="primary" disabled>Проверить показатель d</button></div><div id="aes40packet" class="aes40packet" hidden><h3>Третий слой · RSA-OAEP / AES-256</h3><p>В восстановленном порядке записей выпиши <b>мелкие скрытые метки с этапов 15, 18 и 30</b>. Каждую метку прочти задом наперёд, затем соедини без разделителей. SHA-256 от материала открывает защищённый закрытый ключ RSA. RSA-OAEP восстанавливает случайный ключ AES, который расшифровывает контрольную печать.</p><div id="aes40cipher">Подготовка пакета…</div><label>Материал ключа<input id="aes40secret" inputmode="numeric" autocomplete="off" placeholder="Три скрытые метки в нужном порядке"></label><button type="button" id="decrypt40" disabled>Расшифровать</button><p id="aes40decryptstatus" role="status" aria-live="polite">Ожидается расшифровка.</p><div id="aes40seal" hidden><p>У печати встречное чтение: от правой грани к левой. Введи полученную последовательность ниже.</p><div id="aes40sealtext" class="aes40seal" aria-label="Перевёрнутая печать"></div><button type="button" id="aes40sealflip">Ручка печати ↻</button></div></div></section>');
 const board=q('aes40board'), strip=q('aes40route'), stat=q('aes40status');
 setFormVisible(false);
 const render=()=>{
  board.querySelectorAll('[data-aes40cell]').forEach(b=>{b.setAttribute('aria-pressed',String(selected.includes(+b.dataset.aes40cell)));b.disabled=!up||routeOK});
  strip.innerHTML=Array.from({length:3},(_,i)=>selected[i]===undefined?'<button type="button" disabled>·</button>':'<button type="button" data-aes40remove="'+i+'" '+(routeOK?'disabled':'')+'>'+cells[selected[i]]+'</button>').join('');
  if(!routeOK)stat.textContent=!up?'Координатная сетка не привязана к рамке.':'Выбрано '+selected.length+' / 3.';
 };
 q('aes40flip').onclick=()=>{if(routeOK)return;angle=(angle+90)%360;up=angle===0;selected=[];board.style.transform='rotate('+angle+'deg)';q('aes40orientation').textContent=up?'Метка совпадает':'Метка не совпадает';render()};
 board.onclick=e=>{const b=e.target.closest('[data-aes40cell]');if(!b||!up||routeOK)return;const v=+b.dataset.aes40cell,k=selected.indexOf(v);if(k>=0)selected.splice(k,1);else if(selected.length<3)selected.push(v);else return;render()};
 strip.onclick=e=>{const b=e.target.closest('[data-aes40remove]');if(!b||routeOK)return;selected.splice(+b.dataset.aes40remove,1);render()};
 q('aes40clear').onclick=()=>{if(!routeOK){selected=[];render()}};
 q('aes40check').onclick=()=>{
  if(routeOK)return;
  if(!up){stat.textContent='Координатная сетка не привязана к рамке.';return}
  if(selected.length!==3){stat.textContent='Выбери три клетки.';return}
  if(!route.every((v,i)=>selected[i]===v)){stat.textContent='Маршрут отвергнут: проверь двоичные координаты и их порядок.';return}
  routeOK=true;cfg.routeOK=true;ctx.save();unlockRoute();
 };
 function unlockRoute(){
  board.style.transform='rotate(0deg)';q('aes40orientation').textContent='Метка совпадает';render();
  stat.textContent='Маршрут подтверждён: '+order.join(' → ')+'.';
  q('aes40flip').disabled=true;q('aes40clear').disabled=true;q('aes40check').disabled=true;
  q('aes40rsa').hidden=false;
 }
 const rsaGrid=q('aes40rsagrid'),rsaStatus=q('aes40rsastatus');
 function penalty(reason){cfg.lastFailure=reason;ctx.save();ctx.show(0,false)}
 const selectRSA=v=>{if(rsaOK)return;if(rsaSelected!==null)q('aes40rsa'+rsaSelected)?.setAttribute('aria-pressed','false');rsaSelected=v;q('aes40rsa'+v)?.setAttribute('aria-pressed','true');rsaStatus.textContent='Выбран d = '+v;q('aes40rsacheck').disabled=false};
 rsaGrid.onclick=e=>{const b=e.target.closest('[data-aes40rsa]');if(!b||!routeOK||rsaOK)return;selectRSA(Number(b.dataset.aes40rsa))};
 const filterRSA=()=>{const term=q('aes40rsasearch').value.trim();let count=0;for(const v of rsaCandidates){const ok=!term||String(v).includes(term);q('aes40rsa'+v).hidden=!ok;if(ok)count++}q('aes40rsacount').textContent=count+' / 312'};
 q('aes40rsasearch').oninput=filterRSA;q('aes40rsaclear').onclick=()=>{q('aes40rsasearch').value='';filterRSA()};
 function unlockRSA(){rsaGrid.querySelectorAll('[data-aes40rsa]').forEach(x=>x.disabled=true);q('aes40rsacheck').disabled=true;rsaStatus.textContent='RSA-замок принят. Открыт настоящий гибридный пакет.';q('aes40packet').hidden=false}
 q('aes40rsacheck').onclick=()=>{
  if(!routeOK||rsaOK||rsaSelected===null)return;
  if(rsaSelected!==rsaCorrect){penalty('Неверный показатель RSA. Предыдущий прогресс сохранён.');return}
  rsaOK=true;cfg.rsaOK=true;cfg.lastFailure='';ctx.save();unlockRSA();
 };
 if(cfg.lastFailure)rsaStatus.textContent=cfg.lastFailure;
 if(routeOK)unlockRoute();if(rsaOK)unlockRSA();
 render();
 const raw=await crypto.subtle.digest('SHA-256',bytes(secret));
 const markKey=await crypto.subtle.importKey('raw',raw,{name:'AES-GCM'},false,['encrypt']);
 const pair=await crypto.subtle.generateKey({name:'RSA-OAEP',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['encrypt','decrypt']);
 const privateBytes=await crypto.subtle.exportKey('pkcs8',pair.privateKey), publicBytes=await crypto.subtle.exportKey('spki',pair.publicKey);
 const privateIV=crypto.getRandomValues(new Uint8Array(12)),protectedPrivate=await crypto.subtle.encrypt({name:'AES-GCM',iv:privateIV},markKey,privateBytes);
 const sessionBytes=crypto.getRandomValues(new Uint8Array(32)),wrappedSession=await crypto.subtle.encrypt({name:'RSA-OAEP'},pair.publicKey,sessionBytes);
 const sessionKey=await crypto.subtle.importKey('raw',sessionBytes,{name:'AES-GCM'},false,['encrypt']);
 const iv=crypto.getRandomValues(new Uint8Array(12)),cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},sessionKey,bytes(plain));
 if(owner!==generation)return;
 q('aes40cipher').innerHTML='<p><b>Гибридный пакет RSA-OAEP 2048 / AES-256-GCM</b></p><pre>AES IV '+hex(iv)+'\nAES CT '+hex(cipher)+'</pre><details><summary>Пакет ключей RSA и защищённый закрытый ключ</summary><pre>RSA SPKI '+hex(publicBytes)+'\nRSA WRAPPED '+hex(wrappedSession)+'\nPRIVATE IV '+hex(privateIV)+'\nPRIVATE CT '+hex(protectedPrivate)+'</pre></details>';ready=true;q('decrypt40').disabled=false;
 q('decrypt40').onclick=async()=>{
  if(!routeOK||!rsaOK||!ready||busy)return;
  busy=true;q('decrypt40').disabled=true;decoded=false;setFormVisible(false);q('aes40seal').hidden=true;
  const val=norm(q('aes40secret').value);q('aes40decryptstatus').textContent='Проверка подлинности…';
  try{
   const k=await crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',bytes(val)),{name:'AES-GCM'},false,['decrypt']);
   const recoveredPrivate=await crypto.subtle.decrypt({name:'AES-GCM',iv:privateIV},k,protectedPrivate);
   const privateKey=await crypto.subtle.importKey('pkcs8',recoveredPrivate,{name:'RSA-OAEP',hash:'SHA-256'},false,['decrypt']);
   const recoveredSession=await crypto.subtle.decrypt({name:'RSA-OAEP'},privateKey,wrappedSession);
   const aes=await crypto.subtle.importKey('raw',recoveredSession,{name:'AES-GCM'},false,['decrypt']);
   const out=await crypto.subtle.decrypt({name:'AES-GCM',iv},aes,cipher);
   if(owner!==generation)return;
   const token=new TextDecoder().decode(out);decoded=true;q('aes40decryptstatus').textContent='Закрытый ключ восстановлен, RSA-OAEP раскрыл материал AES. Печать открыта.';
   q('aes40sealtext').textContent=token;q('aes40sealtext').style.transform='rotate(180deg)';q('aes40seal').hidden=false;
   q('aes40sealflip').textContent='Ручка печати ↻';
   setFormVisible(true);
  }catch{if(owner===generation){q('aes40decryptstatus').textContent='Не удалось расшифровать. Проверь порядок этапов и обратную запись каждой метки.'}}
  finally{busy=false;if(owner===generation)q('decrypt40').disabled=false}
 };
 q('aes40sealflip').onclick=()=>{const el=q('aes40sealtext'),flipped=el.style.transform==='rotate(180deg)';el.style.transform=flipped?'none':'rotate(180deg)';q('aes40sealflip').textContent=flipped?'Ручка печати ↻':'Ручка печати ↻'};
 form(n,d,a=>{if(!routeOK||!rsaOK||!decoded)return false;if(norm(a)===final)return true;penalty('Неверная итоговая печать. Предыдущий прогресс сохранён.');return false});
}

function pixelPuzzle41(n,d){
 const font={'0':['111','101','101','101','111'],'1':['010','110','010','010','111'],'2':['111','001','111','100','111'],'6':['111','100','111','101','111'],'9':['111','101','111','001','111']};
 const rows=Array.from({length:5},(_,i)=>d.code.split('').map(x=>font[x][i]).join('0'));
 const parity=s=>[...s].reduce((a,c)=>a+(c==='1'),0)%2;
 const records=[];const randomBits=len=>Array.from({length:len},()=>String(rnd(2))).join('');
 function make(i,valid){let data=valid?rows[i]:randomBits(rows[0].length),arrow=rnd(2)?'←':'→';if(arrow==='←')data=[...data].reverse().join('');let tag=i.toString(2).padStart(3,'0'),check=parity(tag+data)^(valid?0:1);let bits=tag+data+check;
  return {i,valid,arrow,tag,data,check,bits,pixels:[...bits].map(b=>[rnd(256),rnd(256),b==='1'?245:12])}}
 for(let i=0;i<5;i++)records.push(make(i,true));for(let i=0;i<3;i++)records.push(make(rnd(5),false));for(let i=records.length-1;i>0;i--){let j=rnd(i+1);[records[i],records[j]]=[records[j],records[i]]}
 let filter='rgb',chosen=[],verified=false;setFormVisible(false);
 panel('<style>.pixel41{background:#050a14;border:1px solid #416884;padding:12px}.pixel41scope{border:3px double #5895bf;background:#050914;padding:12px;margin:12px auto;width:100%;max-width:660px}.pixel41row{display:flex!important;align-items:center;gap:6px;max-width:100%;margin:5px 0!important;padding:7px!important;text-align:left;background:#0a1a2e!important;width:100%;border:1px solid #447092!important}.pixel41row[aria-pressed=true]{border:2px solid #91e5ff!important;background:#143f61!important}.pixel41bits{display:flex;flex:1;align-items:center;min-width:0;gap:2px}.pixel41bits i{display:block;width:clamp(7px,2.1vw,22px);aspect-ratio:1;border:1px solid #223c56}.pixel41bits .tagend{margin-right:5px}.pixel41bits .checkbit{margin-left:7px}.pixel41arrow{font-size:20px;min-width:18px}.pixel41preview{display:grid;grid-template-rows:repeat(5,1fr);gap:2px;max-width:480px;margin:auto}.pixel41preview div{display:grid;grid-template-columns:repeat(15,1fr);gap:2px}.pixel41preview i{aspect-ratio:1;display:block}.pixel41preview .on{background:#e8f4ff}.pixel41preview .off{background:#0b1528}@media(max-width:500px){.pixel41row{gap:3px;padding:4px!important}.pixel41bits{gap:1px}.pixel41bits i{width:clamp(6px,3vw,12px)}}</style><div class="pixel41"><h3>TV / ERROR SYNC</h3><p>Восемь строк сигнала, три повреждены. Восстанови пять строк изображения. Служебные биты видны в третьем канале RGB.</p><div class="arc-control"><label>Канал<select id="pixel41filter"><option value="rgb">Цветные помехи</option><option value="r">R</option><option value="g">G</option><option value="b">B</option></select></label></div><details><summary>Служебное описание</summary><p>Три пикселя слева — двоичный номер строки (0–4); затем изображение; последний пиксель — контроль чётности. Сумма единиц номера, содержимого и контрольного бита должна быть чётной. Стрелка показывает направление полезных данных; служебный номер не переворачивается.</p></details><div class="pixel41scope" id="pixel41rows" aria-label="Повреждённые строки"></div><p id="pixel41selection" aria-live="polite"></p><div class="arc-control"><button id="pixel41clear" type="button">Очистить</button><button id="pixel41check" type="button">Восстановить синхронизацию</button></div><p id="pixel41status" role="status">Выбери пять неповреждённых строк в порядке номеров.</p><div id="pixel41preview"></div><p class="tiny">Проверяется визуальный сигнал; звуковая дорожка ещё не добавлена.</p></div>');
 function color(p){if(filter==='rgb')return 'rgb('+p.join(',')+')';let index={r:0,g:1,b:2}[filter],v=p[index]>127?245:12;return filter==='b'?(v===245?'#dcecff':'#08121e'):'rgb('+v+','+v+','+v+')'}
 function draw(){q('pixel41rows').innerHTML=records.map((r,j)=>'<button type="button" class="pixel41row" data-pixelrow="'+j+'" aria-pressed="'+chosen.includes(j)+'"><span class="pixel41arrow">'+r.arrow+'</span><span class="pixel41bits">'+r.pixels.map((p,k)=>'<i class="'+(k===2?'tagend':k===r.pixels.length-1?'checkbit':'')+'" style="background:'+color(p)+'"></i>').join('')+'</span></button>').join('');
 q('pixel41selection').textContent='Буфер: '+chosen.map(j=>String(j+1).padStart(2,'0')).join(' → ')+' ('+chosen.length+'/5)'}
 q('pixel41filter').onchange=()=>{filter=q('pixel41filter').value;draw()};
 q('pixel41rows').onclick=e=>{const b=e.target.closest('[data-pixelrow]');if(!b||verified)return;let j=+b.dataset.pixelrow,k=chosen.indexOf(j);if(k>=0)chosen.splice(k,1);else if(chosen.length<5)chosen.push(j);draw()};
 q('pixel41clear').onclick=()=>{if(!verified){chosen=[];draw()}};
 q('pixel41check').onclick=()=>{if(chosen.length!==5){q('pixel41status').textContent='Буфер должен содержать пять строк.';return}if(!chosen.every((j,i)=>records[j].valid&&records[j].i===i)){q('pixel41status').textContent='Синхронизация не установлена. Проверь контроль чётности и порядок.';return}verified=true;
 const lines=chosen.map(j=>records[j].arrow==='←'?[...records[j].data].reverse().join(''):records[j].data);
 q('pixel41preview').innerHTML='<div class="pixel41preview">'+lines.map(row=>'<div>'+[...row].map(c=>'<i class="'+(c==='1'?'on':'off')+'"></i>').join('')+'</div>').join('')+'</div>';
 q('pixel41status').textContent='Сигнал восстановлен. Введи четыре цифры.';setFormVisible(true);q('osanswer').focus()};
 form(n,d,a=>verified&&norm(a)===d.code);draw()
}

function greekNumber35(value){
 const groups=[['','α','β','γ','δ','ε','ϛ','ζ','η','θ'],['','ι','κ','λ','μ','ν','ξ','ο','π','ϟ'],['','ρ','σ','τ','υ','φ','χ','ψ','ω','ϡ']];
 return groups[2][Math.floor(value/100)%10]+groups[1][Math.floor(value/10)%10]+groups[0][value%10]+'ʹ';
}
function greekAmphora35(shards,code){
 const shape='M126 31 Q113 23 126 15 L194 15 Q207 23 194 31 L190 66 Q209 95 233 126 Q258 174 236 221 Q215 258 174 272 L174 288 L202 296 L202 308 L118 308 L118 296 L146 288 L146 272 Q104 257 84 221 Q62 174 87 126 Q112 95 130 66Z';
 const cuts=['M0 0 H320 V73 H0Z','M0 73 H320 V131 H0Z','M0 131 H320 V190 H0Z','M0 190 H320 V250 H0Z','M0 250 H320 V325 H0Z'];
 return '<svg viewBox="0 0 320 325" role="img" aria-label="Собранная амфора из пяти осколков" class="greekvase" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="vase35"><path d="'+shape+'"/></clipPath>'+cuts.map((x,i)=>'<clipPath id="shard35-'+i+'"><path d="'+x+'"/></clipPath>').join('')+'<linearGradient id="terracotta35" x1="0" x2="1"><stop stop-color="#7d3924"/><stop offset=".45" stop-color="#f8b86e"/><stop offset="1" stop-color="#a44c29"/></linearGradient></defs><path d="'+shape+'" fill="#13243b" stroke="#516a7e" stroke-width="2"/><path d="M132 62 C54 16 26 98 97 142 M188 62 C266 16 294 98 223 142" stroke="#5d606a" stroke-width="10" fill="none"/>'+cuts.map((_,i)=>shards>i?'<g clip-path="url(#shard35-'+i+')"><path d="M132 62 C54 16 26 98 97 142 M188 62 C266 16 294 98 223 142" stroke="#bd773d" stroke-width="10" fill="none"/><path d="'+shape+'" fill="url(#terracotta35)" stroke="#d7a26e" stroke-width="2"/><g clip-path="url(#vase35)" fill="#302320"><rect y="49" width="320" height="9"/><rect y="115" width="320" height="14"/><rect y="205" width="320" height="10"/><rect y="242" width="320" height="6"/><path d="M95 146h130v8H95zm0 38h130v8H95z"/><path d="M106 160 l16 17 16-17 16 17 16-17 16 17 16-17 16 17" stroke="#33241e" fill="none" stroke-width="6"/><rect y="286" width="320" height="8"/></g></g>':'').join('')+(shards===5?'<rect x="106" y="158" width="108" height="27" rx="4" fill="#36281d"/><text x="160" y="178" fill="#ffeac8" text-anchor="middle" font-size="17" font-family="monospace">'+esc(code)+'</text>':'')+'</svg>'
}
function greekPuzzle35(n,d){
 const required=[84,159,147,300,259],chosen=[];
 const config=st().configs[n]??={order:Array.from({length:312},(_,i)=>i+1),digits:Array.from({length:312},()=>String(rnd(10))),initialized:false};
 if(!config.initialized){for(let i=config.order.length-1;i>0;i--){let j=rnd(i+1);[config.order[i],config.order[j]]=[config.order[j],config.order[i]]}config.initialized=true;ctx.save()}
 const code=required.map(v=>config.digits[v-1]).join('');config.code=code;ctx.save();
 setFormVisible(false);
 panel('<style>.greek-stage{background:#0b1528;border:1px solid #866449;padding:15px}.greek-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(78px,1fr));gap:7px;max-height:min(65vh,620px);overflow:auto;padding:10px;background:#081121}.greek-grid button{margin:0!important;min-height:64px;background:linear-gradient(125deg,#b96e3e,#d5a26e 45%,#8d4a2d);color:#271c17;font-size:clamp(16px,2.6vw,23px);border:0;clip-path:polygon(5% 10%,87% 1%,100% 35%,82% 99%,0 87%);font-family:Georgia,serif}.greek-grid button[aria-pressed=true]{background:#7bd0e5;color:#061827;box-shadow:inset 0 0 0 3px #fff;clip-path:none}.greek-pieces{padding:10px;background:#131d2b;border:1px solid #b39269}.greek-pieces button{font-size:20px;min-width:55px}.greekvase{display:block;width:min(290px,100%);height:auto;margin:8px auto}.greek-stage ol{line-height:1.55}.greek-stage a{color:#8edaff}@media(max-width:500px){.greek-grid{grid-template-columns:repeat(4,1fr);gap:4px;padding:5px}.greek-grid button{font-size:16px;min-height:50px}}</style><div class="greek-stage"><h3>ἈΜΦΟΡΑ / 312 ОСКОЛКОВ</h3><p>Пять уцелевших осколков. Вычисли числа и найди их в греческой записи. Отметь пять фрагментов строго в порядке условий.</p><details><summary>Числовой словарь и мифы</summary><p>Система буквенных чисел: α–θ означают единицы, ι–ϟ десятки, ρ–ϡ сотни. Числа составляются сложением значений знаков.</p><p>α=1 β=2 γ=3 δ=4 ε=5 ϛ=6 ζ=7 η=8 θ=9<br>ι=10 κ=20 λ=30 μ=40 ν=50 ξ=60 ο=70 π=80 ϟ=90<br>ρ=100 σ=200 τ=300</p><p>G — число харит у Гесиода. M — число муз. N — число нереид. H — рук у одного сторукого великана.</p><p><a href="https://chs.harvard.edu/primary-source/hesiod-theogony-sb/" target="_blank" rel="noopener noreferrer">Гесиод, «Теогония» — Harvard Center for Hellenic Studies</a></p></details><ol><li>M² + G</li><li>N × G + M</li><li>H + N − G</li><li>H × M ÷ G</li><li>N × G + H + M</li></ol><p>Последняя проверка: сумма всех пятерых осколков равна <b>ϡμθʹ</b>.</p><div id="greekselected" class="greek-pieces" aria-live="polite"></div><div class="arc-control"><button type="button" id="greekcheck">Собрать амфору</button><button type="button" id="greekclear">Очистить выбор</button></div><div id="greekvase">'+greekAmphora35(0,'')+'</div><p id="greekstatus" role="status">Найдено 0 / 5.</p><label>Поиск по греческому знаку<input id="greeksearch" placeholder="Например, ρ"></label><div id="greekgrid" class="greek-grid" aria-label="Все 312 осколков"></div></div>');
 let ready=false;
 function render(){let term=q('greeksearch').value.trim().toLowerCase();q('greekgrid').innerHTML=config.order.filter(v=>!term||greekNumber35(v).toLowerCase().includes(term)).map(v=>'<button type="button" data-fragment="'+v+'" aria-pressed="'+chosen.includes(v)+'" aria-label="Осколок '+esc(greekNumber35(v))+'">'+greekNumber35(v)+'</button>').join('');
 q('greekselected').innerHTML=Array.from({length:5},(_,i)=>'<button type="button" '+(chosen[i]?'data-remove="'+i+'"':'disabled')+'>'+(chosen[i]?greekNumber35(chosen[i]):'·')+'</button>').join('');
 q('greekstatus').textContent=ready?'Амфора восстановлена. Введи печать.':'Выбрано '+chosen.length+' / 5.'}
 q('greekgrid').onclick=e=>{let b=e.target.closest('[data-fragment]');if(!b||ready)return;const v=+b.dataset.fragment,idx=chosen.indexOf(v);if(idx>=0)chosen.splice(idx,1);else if(chosen.length<5)chosen.push(v);render()};
 q('greekselected').onclick=e=>{const b=e.target.closest('[data-remove]');if(!b||ready)return;chosen.splice(+b.dataset.remove,1);render()};
 q('greeksearch').oninput=render;q('greekclear').onclick=()=>{if(!ready){chosen.length=0;render()}};
 q('greekcheck').onclick=()=>{if(chosen.length!==5){q('greekstatus').textContent='Найди все пять осколков.';return}const valid=required.every((v,i)=>chosen[i]===v);if(!valid){q('greekstatus').textContent='Осколки не сходятся. Проверь вычисления, сумму и порядок.';return}ready=true;let p=0;const t=setInterval(()=>{if(!q('greekvase')||p===5){clearInterval(t);return}p++;q('greekvase').innerHTML=greekAmphora35(p,code);if(p===5){q('greekstatus').textContent='Амфора восстановлена. Введи пятизначную печать.';setFormVisible(true);q('osanswer').focus();clearInterval(t)}},260);dispose=()=>clearInterval(t)};
 form(n,d,a=>ready&&norm(a)===code);render()
}

function arcade(n,d){
 panel('<div class="osarcade"><div class="eyebrow">DEAD TERMINAL / 1987</div><h3>ТРИ КАРТРИДЖА</h3><div id="arcmsg"></div><div id="arcarea"></div></div><style>.arc-menu{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px}.arc-menu button{min-height:110px;text-align:left;background:#0d2441;color:#c0e8ff;border:1px solid #5891bc;padding:14px}.arc-maze{display:grid;grid-template-columns:repeat(10,1fr);aspect-ratio:1;max-width:530px;gap:0;margin:10px auto;background:#050b19;border:2px solid #87bddb}.arc-cell{box-sizing:border-box;min-width:0;display:grid;place-items:center;position:relative;font-size:clamp(10px,2.4vw,16px);color:#89cbfb;border:solid #4c87b3;border-width:0;line-height:1}.arc-cell.player{background:#42a8c6;color:#071622}.arc-cell.goal{background:#164f42;color:#b8ffe6}.arc-control{display:flex;justify-content:center;flex-wrap:wrap;gap:5px;margin:12px 0}.arc-control button{min-width:54px}.sector-screen{display:block;width:min(100%,640px);height:auto;image-rendering:pixelated;margin:auto;border:3px solid #6996b9}.sector-mini{white-space:pre;font:13px monospace;letter-spacing:3px;text-align:center;margin:10px 0}.arc-result{background:#12374b;padding:12px;color:#c1f5ff}.arc-record[aria-pressed=true]{background:#126079!important;color:white}.arc-record{width:100%;margin:1px!important;text-align:left;white-space:normal}</style>');
 const saveState=st().configs[54]??={done:{},maze:null,mazePos:0,sectorPos:null};const done=saveState.done;
 let active='menu', maze=saveState.maze, pos=saveState.mazePos, rotation=0, sx=1,sy=1,angle=0;
 const area=()=>q('arcarea');
 function finishPart(k,v){done[k]=v;ctx.save();main()}
 function codes(){return ['maze','sector','lost'].map(k=>done[k]||'••').join(' · ')}
 function main(){
  active='menu';q('arcmsg').innerHTML='<p>Три фрагмента ключа: <b>'+codes()+'</b></p>';
  area().innerHTML='<div class="arc-menu">'+[['maze','01 / MAZE 100','100 комнат. Найди выход.'],['sector','02 / DEAD SECTOR','Исследуй коридоры от первого лица.'],['lost','03 / LOST PLAYER','Найди записи пропавшего игрока.']].map(([k,t,u])=>'<button type="button" data-choice="'+k+'"><strong>'+t+'</strong><p>'+u+'</p><small>'+(done[k]?'Картридж завершён':'Запустить')+'</small></button>').join('')+'</div>';
 }
 function createMaze(){
  const nodes=Array.from({length:100},()=>[1,1,1,1]),seen=new Set([0]),stack=[0],op=[2,3,0,1];
  while(stack.length){let k=stack.at(-1),x=k%10,y=Math.floor(k/10),next=[[0,y>0?k-10:-1],[1,x<9?k+1:-1],[2,y<9?k+10:-1],[3,x>0?k-1:-1]].filter(([,v])=>v>=0&&!seen.has(v));if(!next.length){stack.pop();continue}let [dir,v]=next[rnd(next.length)];nodes[k][dir]=0;nodes[v][op[dir]]=0;seen.add(v);stack.push(v)}
  return nodes
 }
 function showMaze(){
  active='maze';if(!maze){maze=createMaze();saveState.maze=maze;saveState.mazePos=0;pos=0;ctx.save()}
  area().innerHTML='<h3>MAZE 100 / Комната '+String(pos+1).padStart(3,'0')+'</h3><p>Дойди от 01 до 100. Стены блокируют переход; управление стрелками или кнопками.</p><div class="arc-maze" role="grid" aria-label="Лабиринт 10 на 10">'+maze.map((w,i)=>'<div role="gridcell" class="arc-cell '+(i===pos?'player ':'')+(i===99?'goal':'')+'" style="border-top-width:'+w[0]*2+'px;border-right-width:'+w[1]*2+'px;border-bottom-width:'+w[2]*2+'px;border-left-width:'+w[3]*2+'px" aria-label="Комната '+(i+1)+(i===pos?', игрок':'')+(i===99?', выход':'')+'">'+(i===pos?'◆':i===99?'✦':String(i+1).padStart(2,'0'))+'</div>').join('')+'</div><div class="arc-control">'+buttons([['mn','↑'],['mw','←'],['ms','↓'],['me','→'],['maze-reset','Начать заново'],['back','Меню']])+'</div><p id="mazeerror" role="status"></p>';
 }
 function mazeMove(dir){
  if(maze[pos][dir]){q('mazeerror').textContent='Стена. Выбери другой проход.';return}
  pos+=[-10,1,10,-1][dir];saveState.mazePos=pos;ctx.save();
  if(pos===99){finishPart('maze','19');return}showMaze()
 }
 const sectorMap=[
 '111111111',
 '100000001',
 '101110101',
 '101000101',
 '101010101',
 '100010001',
 '111011101',
 '100000001',
 '111111111'
 ];
 const goal=[7,7];
 function cell(x,y){return sectorMap[y]?.[x]!=='0'}
 function renderSector(){
  active='sector';
  area().innerHTML='<h3>DEAD SECTOR / ПОТЕРЯННЫЙ ОТСЕК</h3><p>Найди секретный терминал ⬡. Стрелки вверх/вниз — идти, влево/вправо — поворот. На телефоне доступны кнопки.</p><canvas id="sectorCanvas" class="sector-screen" width="360" height="230" aria-label="Коридор от первого лица"></canvas><div class="arc-control">'+buttons([['turnl','↶'],['forward','Вперёд'],['backward','Назад'],['turnr','↷'],['map','Карта'],['sector-reset','Сброс'],['back','Меню']])+'</div><p id="sectormsg" role="status">Координаты '+sx+':'+sy+'</p><div id="sectormap" class="sector-mini" hidden></div>';
  const c=q('sectorCanvas'),x=c.getContext('2d');x.fillStyle='#061327';x.fillRect(0,0,360,115);x.fillStyle='#0c2434';x.fillRect(0,115,360,115);
  let ox=sx+.5,oy=sy+.5;
  for(let col=0;col<360;col+=3){
   const a=angle+(col/360-.5)*Math.PI/2.5;
   let dist=.025;while(dist<12&&!cell(Math.floor(ox+Math.cos(a)*dist),Math.floor(oy+Math.sin(a)*dist)))dist+=.035;
   let h=Math.min(230,110/(dist*Math.cos(a-angle))),v=Math.max(16,Math.min(150,Math.floor(145/dist)));
   x.fillStyle='rgb('+Math.floor(v*.35)+','+Math.floor(v*.7)+','+v+')';x.fillRect(col,115-h/2,3,h);
  }
  x.fillStyle='#71d9ff';x.fillRect(178,113,4,4);
  if(sx===goal[0]&&sy===goal[1]){x.fillStyle='#a5ffe2';x.font='bold 20px monospace';x.fillText('TERMINAL 87',110,108);finishPart('sector','87')}
 }
 function sectorMove(delta){let nx=sx+Math.round(Math.cos(angle))*delta,ny=sy+Math.round(Math.sin(angle))*delta;if(cell(nx,ny)){q('sectormsg').textContent='Стена. Поверни.';return}sx=nx;sy=ny;renderSector()}
 function lost(){
  active='lost';const rows=[['ECHO','00310','03:11'],['LIN-A','9812','03:17'],['NORTH','6659','03:21'],['HARBOR','1295','03:22'],['FAR','5731','03:25'],['LIN-B','8304','03:17'],['ORBIT','7201','03:29'],['GHOST','9028','03:33'],['ZERO','2013','03:44'],['NIGHT','6067','03:49'],['SEA','1490','03:52'],['DUST','3458','03:59']];
  area().innerHTML='<h3>LOST PLAYER / РЕКОРДЫ</h3><p>Станция обнаружила две записи одного потерянного позывного, сделанные в одно и то же время. Отметь обе и введи последние цифры очков сверху вниз.</p><div>'+rows.map(([a,b,c])=>'<button type="button" class="arc-record" data-choice="rec-'+a+'" aria-pressed="false">'+a.padEnd(8,' ')+' / '+b+' / '+c+'</button>').join('')+'</div><label>Две цифры<input id="lostinput" inputmode="numeric" maxlength="2"></label><button type="button" data-choice="lostok">Проверить записи</button><button type="button" data-choice="back">Меню</button><p id="lostmsg" role="status"></p>';
 }
 let selected=new Set();
 area().onclick=e=>{
  let b=e.target.closest('[data-choice]'),v=b?.dataset.choice;if(!v)return;
  if(v==='maze'){showMaze()}else if(v==='sector'){sx=1;sy=1;angle=0;renderSector()}else if(v==='lost'){selected.clear();lost()}else if(v==='back'){main()}
  else if(['mn','me','ms','mw'].includes(v)){mazeMove(['mn','me','ms','mw'].indexOf(v))}
  else if(v==='maze-reset'){maze=createMaze();pos=0;saveState.maze=maze;saveState.mazePos=0;ctx.save();showMaze()}
  else if(v==='turnl'||v==='turnr'){angle+=(v==='turnl'?-1:1)*Math.PI/2;renderSector()}
  else if(v==='forward'||v==='backward'){sectorMove(v==='forward'?1:-1)}
  else if(v==='sector-reset'){sx=1;sy=1;angle=0;renderSector()}
  else if(v==='map'){const m=q('sectormap');m.hidden=!m.hidden;m.textContent=sectorMap.map((r,y)=>Array.from(r,(z,x)=>x===sx&&y===sy?'◆':x===goal[0]&&y===goal[1]?'⬡':z==='1'?'■':'·').join('')).join('\n')}
  else if(v.startsWith('rec-')){const a=v.slice(4);if(selected.has(a))selected.delete(a);else selected.add(a);b.setAttribute('aria-pressed',String(selected.has(a)))}
  else if(v==='lostok'){if(selected.size===2&&selected.has('LIN-A')&&selected.has('LIN-B')&&q('lostinput').value.trim()==='24')finishPart('lost','24');else q('lostmsg').textContent='Проверь время, позывной и последние цифры.'}
 };
 function onKey(e){if(!q('arcarea')||e.target?.tagName==='INPUT'||e.target?.tagName==='TEXTAREA'||e.target?.tagName==='SELECT')return;let k=e.key;if(active==='maze'&&['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].includes(k)){e.preventDefault();mazeMove(['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(k))}else if(active==='sector'&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k)){e.preventDefault();if(k==='ArrowUp'||k==='ArrowDown')sectorMove(k==='ArrowUp'?1:-1);else{angle+=(k==='ArrowLeft'?-1:1)*Math.PI/2;renderSector()}}}
 document.addEventListener('keydown',onKey);dispose=()=>document.removeEventListener('keydown',onKey);
 form(n,d,async a=>Object.keys(done).length===3&&norm(a)===codes().replace(/\D/g,''));main()
}

function glyph(n,d){
 setFormVisible(false);
 const symbols=['𓀀','𓀉','𓀐','𓀛','𓀩','𓀳','𓀞','𓀡','𓀦','𓀫','𓀰','𓀿'];const target=[0,5,4,2,1,3];let picked=[];
 panel('<p>Образец: <b class="glyphsample">'+target.map(x=>symbols[x]).join(' ')+'</b></p><p id="glyphprogress">0 / 6</p><div class="osglyph" id="glyphgrid"></div>');
 const render=()=>{let a=symbols.slice().sort(()=>rnd(3)-1);q('glyphgrid').innerHTML=a.map(x=>'<button type="button" data-choice="'+esc(x)+'">'+x+'</button>').join('')};render();
 q('glyphgrid').onclick=e=>{let v=e.target.closest('[data-choice]')?.dataset.choice;if(!v)return;if(v===symbols[target[picked.length]])picked.push(v);else picked=[];if(picked.length===6)return complete(n,'6');q('glyphprogress').textContent=picked.length+' / 6';render()};
 const timer=setInterval(()=>{if(q('glyphgrid'))render()},2500);dispose=()=>clearInterval(timer)
}
function basement(n,d){
 setFormVisible(false);const missing=st().configs[n]??=(5+rnd(7));ctx.save();
 panel('<img class="oswide" src="assets/basement.png" alt="Мрачный подвал с ящиками и вещами"><p>Осмотри дальнюю секцию (увеличение).</p><div id="potato" class="ospotatoes"></div><p id="potmsg" role="status"></p>');
 q('potato').innerHTML=Array.from({length:18},(_,i)=>'<button data-choice="'+i+'" aria-label="Клубень '+(i+1)+'" style="transform:rotate('+((i*17)%40-20)+'deg)"><i></i>'+(i===missing?'':'<span class="spot"></span>')+'</button>').join('');
 q('potato').onclick=e=>{const x=e.target.closest('[data-choice]');if(!x)return;if(+x.dataset.choice===missing)complete(n,'Точка');else q('potmsg').textContent='Эта отметка на месте.'}
}
function patience(n,d){
 panel('<p>Чем больше говоришь, тем меньше её остаётся. Что это?</p><p id="wait58" role="status"></p>');
 let armed=false,timer,elapsed=0;
 q('osform').onsubmit=e=>{e.preventDefault();if(norm(q('osanswer').value)!=='ТИШИНА')return say('Попробуй ещё.');if(armed)return;armed=true;q('osform').hidden=true;q('wait58').textContent='Станция измеряет выдержку. Не касайся экрана.';let origin=Date.now();const tick=()=>{elapsed=Math.floor((Date.now()-origin)/1000);q('wait58').textContent='Выдержка: '+elapsed+' с';if(elapsed>=15){cleanup();complete(n,'15')}};timer=setInterval(tick,250);const reset=()=>{origin=Date.now();q('wait58').textContent='Попытка начата заново.'};function cleanup(){clearInterval(timer);document.removeEventListener('pointerdown',reset);document.removeEventListener('keydown',reset)}setTimeout(()=>{if(armed){document.addEventListener('pointerdown',reset);document.addEventListener('keydown',reset)}},50);dispose=()=>{armed=false;cleanup()}}
}
async function vault(n,d,modeCount){
 const owner=generation, total=312, num=1+rnd(total), mode=1+rnd(modeCount), code=''+(100000+rnd(900000));
 // All secrets are exactly 39 bytes (312 bits), rendered as 78 hexadecimal characters.
 const candidates=[], used=new Set();
 const uniqueSecret=()=>{let x;do{x=randomHex(39)}while(used.has(x));used.add(x);return x};
 for(let i=0;i<total;i++)candidates.push(uniqueSecret());
 const metrics=(x,i)=>{
  const a=x.match(/../g).map(v=>parseInt(v,16));
  return [i%7,i%11,a.reduce((s,v)=>s+v,0)%13,a.reduce((s,v)=>s^v,0)&15,a.filter(v=>(v&1)===0).length%7,a[0]%17];
 };
 const target=metrics(candidates[num-1],num);
 const matches=(x,i)=>metrics(x,i).every((v,k)=>v===target[k]);
 // Verify the six clues identify exactly one candidate, even in the improbable case of a tie.
 for(let i=0;i<total;i++)if(i!==num-1){while(matches(candidates[i],i+1))candidates[i]=uniqueSecret()}
 const secret=candidates[num-1], raw=await crypto.subtle.digest('SHA-256',bytes(secret+'|'+mode));
 const key=await crypto.subtle.importKey('raw',raw,{name:'AES-GCM'},false,['encrypt','decrypt']);
 const iv=crypto.getRandomValues(new Uint8Array(12)),cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,bytes(code));
 if(owner!==generation)return;
 const labels=['Индекс по модулю 7','Индекс по модулю 11','Сумма 39 байтов по модулю 13','XOR всех байтов: младшие 4 бита','Число чётных байтов по модулю 7','Первый байт по модулю 17'];
 const card=(x,i)=>'<button type="button" class="vault66-key" id="vkey'+(i+1)+'" data-vindex="'+(i+1)+'" aria-pressed="false" aria-label="Секрет '+(i+1)+'"><b>#'+String(i+1).padStart(3,'0')+'</b><code>'+x+'</code></button>';
 const modeField=modeCount>1?'<label>Режим <input id="vmode" type="number" min="1" max="'+modeCount+'" value="1"></label><p class="tiny">Режим: десяток '+Math.floor((mode-1)/10)+'; последняя цифра '+(mode%10)+'.</p>':'<input id="vmode" type="hidden" value="1"><span class="vault66-status">РЕЖИМ 1</span>';
 panel('<style> #vault66{background:#030b0f;color:#cbe9df;border:1px solid #31574e;padding:clamp(12px,2.4vw,25px);font:14px/1.5 Consolas,monospace;box-sizing:border-box} #vault66 *{box-sizing:border-box}#vault66.vault66-full{position:fixed;inset:0;z-index:10000;overflow:auto;overscroll-behavior:contain;border:0} #vault66:fullscreen{overflow:auto;width:100%;height:100%;border:0}#vault66 h3{font-size:clamp(15px,2vw,22px);margin:0;color:#91f0ca} .vault66-top,.vault66-toolbar,.vault66-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:space-between} #vault66 .vault66-status{font-size:12px;color:#91f0ca;letter-spacing:.1em} #vault66 label{display:flex;gap:8px;align-items:center;flex-wrap:wrap}#vault66 input{min-width:0;max-width:100%;padding:9px;color:#e3fff2;background:#09191d;border:1px solid #41675c} #vault66 #vsearch{width:min(380px,80vw)}#vault66 button{height:auto;white-space:normal;cursor:pointer} .vault66-layout{display:grid;grid-template-columns:minmax(0,1.8fr) minmax(270px,1fr);gap:14px;margin-top:12px;align-items:start} .vault66-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:5px;max-height:58vh;overflow:auto;padding:6px;border:1px solid #2a5349;background:#071317} .vault66-key{background:#0b1c20;border:1px solid #345a50;border-radius:4px;padding:8px;text-align:left;color:#cbe9df;min-width:0;display:block;font:12px/1.4 Consolas,monospace} .vault66-key b{display:block;color:#a1e2c6;margin-bottom:4px;font-size:12px} .vault66-key code{font:11px/1.35 Consolas,monospace;overflow-wrap:anywhere;word-break:break-all;display:block;color:#9ebcb4} .vault66-key:hover,.vault66-key:focus-visible{outline:2px solid #8cebc4;outline-offset:1px} .vault66-key[aria-pressed=true]{border:2px solid #ffce86;background:#332a17;color:#fff4d8} .vault66-key[aria-pressed=true] code{color:#fff4d8}.vault66-key[hidden]{display:none!important} .vault66-side{border:1px solid #31574e;background:#08171b;padding:12px;min-width:0} .vault66-clues{display:grid;gap:6px;margin:10px 0;padding:0;list-style:none} .vault66-clues li{border-left:2px solid #5b9984;padding:5px 8px;background:#10292a;font-size:12px} .vault66-clues strong{float:right;color:#f5d99e;margin-left:10px}.vault66-clues li span{display:inline-block} #vselected,#vcipher{overflow-wrap:anywhere;word-break:break-all;white-space:pre-wrap;background:#020b0e;padding:9px;border:1px solid #294c43;font-size:12px;margin:8px 0;max-width:100%} #vmetrics{margin:8px 0;font-size:12px;color:#bad7cc}#vmetrics li{margin:2px 0}#vstatus{min-height:44px;padding:8px;border:1px solid #294c43;margin:8px 0;overflow-wrap:anywhere} .vault66-final{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;align-items:center}.vault66-final input{width:100%;font-size:18px;letter-spacing:.12em} @media(max-width:850px){.vault66-layout{grid-template-columns:1fr}.vault66-side{grid-row:1}.vault66-grid{max-height:55vh;grid-template-columns:repeat(auto-fill,minmax(105px,1fr))}} </style><section id="vault66" aria-label="Криптографическое хранилище 312 бит"><div class="vault66-top"><div><div class="vault66-status">СЕКТОР 66 // АРХИВ 312</div><h3>Криптографическое хранилище</h3></div><button type="button" id="vfull">На весь экран</button></div><p>312 секретов по 312 бит. Ровно один удовлетворяет шести ограничениям и даёт корректную расшифровку AES-GCM. Нужен вывод из секретного ключа, а не сам ключ.</p><div class="vault66-layout"><div><div class="vault66-toolbar"><label>Поиск по номеру или HEX <input id="vsearch" autocomplete="off" spellcheck="false" placeholder="Например: 042 или afe8" aria-controls="vgrid"></label><button type="button" id="vclear">Сбросить поиск</button><span id="vcount" role="status">312 / 312</span></div><div class="vault66-grid" id="vgrid" role="group" aria-label="312 секретов">'+candidates.map(card).join('')+'</div></div><aside class="vault66-side"><h3>6 контрольных условий</h3><ol class="vault66-clues">'+labels.map((label,i)=>'<li><span>'+label+'</span><strong>'+target[i]+'</strong></li>').join('')+'</ol><div class="vault66-actions"><span class="vault66-status">ВЫБРАННЫЙ СЕКРЕТ</span><button type="button" id="vcopy" disabled>Копировать</button></div><pre id="vselected">Секрет не выбран</pre><button type="button" id="vanalyze" disabled>Анализировать выбранный</button><div id="vmetrics" hidden></div>'+modeField+'<details><summary>Зашифрованный пакет AES-GCM</summary><pre id="vcipher">IV '+hex(iv)+'\nCT '+hex(cipher)+'</pre></details><button type="button" id="vdecode" disabled>Расшифровать пакет</button><div id="vstatus" role="status" aria-live="polite">Ожидается выбор кандидата.</div><div class="vault66-final"><label for="vfinal">Расшифрованный код</label><input id="vfinal" inputmode="numeric" autocomplete="off" maxlength="6" placeholder="000000"><button type="button" id="vsubmit">Подтвердить ответ</button></div></aside></div></section>');
 const root=q('vault66'), grid=q('vgrid'), vstat=q('vstatus'), modeInput=q('vmode');
 let selected=0, busy=false;
 const updateStatus=t=>{vstat.textContent=t;say(t)};
 const choose=i=>{
  if(i<1||i>total)return;
  if(selected)q('vkey'+selected)?.setAttribute('aria-pressed','false');
  selected=i;q('vkey'+i)?.setAttribute('aria-pressed','true');
  q('vselected').textContent='#'+String(i).padStart(3,'0')+'\n'+candidates[i-1];
  q('vmetrics').hidden=true;q('vcopy').disabled=false;q('vanalyze').disabled=false;q('vdecode').disabled=false;
  updateStatus('Кандидат '+String(i).padStart(3,'0')+' выбран.'); 
 };
 grid.onclick=e=>{const b=e.target.closest('[data-vindex]');if(b)choose(+b.dataset.vindex)};
 q('vanalyze').onclick=()=>{if(!selected)return;const m=metrics(candidates[selected-1],selected);q('vmetrics').innerHTML='<ol>'+labels.map((v,i)=>'<li>'+v+': <b>'+m[i]+'</b></li>').join('')+'</ol>';q('vmetrics').hidden=false};
 q('vcopy').onclick=async()=>{if(!selected)return;try{await navigator.clipboard.writeText(candidates[selected-1]);updateStatus('Секрет скопирован.')}catch{updateStatus('Буфер обмена недоступен. Выдели секрет вручную.')}};
 const filter=()=>{const v=q('vsearch').value.trim().toLowerCase();let count=0;for(let i=1;i<=total;i++){const text=String(i).padStart(3,'0'), ok=!v||text.includes(v)||String(i)===v||candidates[i-1].includes(v);q('vkey'+i).hidden=!ok;if(ok)count++}q('vcount').textContent=count+' / 312'};
 q('vsearch').oninput=filter;q('vclear').onclick=()=>{q('vsearch').value='';filter();q('vsearch').focus()};
 const leaveFull=()=>{root.classList.remove('vault66-full');if(document.fullscreenElement===root)document.exitFullscreen?.().catch(()=>{});q('vfull').textContent='На весь экран'};
 q('vfull').onclick=async()=>{if(root.classList.contains('vault66-full')||document.fullscreenElement===root){leaveFull();return}try{if(root.requestFullscreen)await root.requestFullscreen();else root.classList.add('vault66-full')}catch{root.classList.add('vault66-full')}q('vfull').textContent='Выйти из полноэкранного режима'};
 const escFull=e=>{if(e.key==='Escape'&&root.classList.contains('vault66-full'))leaveFull()};
 const fsChange=()=>{if(!document.fullscreenElement&&!root.classList.contains('vault66-full')&&q('vfull'))q('vfull').textContent='На весь экран'};
 document.addEventListener('keydown',escFull);document.addEventListener('fullscreenchange',fsChange);
 dispose=()=>{document.removeEventListener('keydown',escFull);document.removeEventListener('fullscreenchange',fsChange);if(document.fullscreenElement===root)document.exitFullscreen?.().catch(()=>{});root.classList.remove('vault66-full')};
 q('vdecode').onclick=async()=>{if(busy||!selected)return;const i=selected,m=Number(modeInput.value);if(!Number.isInteger(m)||m<1||m>modeCount){updateStatus('Некорректный режим.');return}busy=true;q('vdecode').disabled=true;updateStatus('Проверка подлинности…');try{const k=await crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',bytes(candidates[i-1]+'|'+m)),{name:'AES-GCM'},false,['decrypt']);const p=await crypto.subtle.decrypt({name:'AES-GCM',iv},k,cipher);if(owner!==generation)return;if(selected!==i||Number(modeInput.value)!==m){updateStatus('Выбор изменился. Повтори проверку.');return}updateStatus('Подлинность подтверждена. Получен код: '+new TextDecoder().decode(p))}catch{if(owner===generation)updateStatus('Комбинация отвергнута. Проверь шесть условий.')}finally{busy=false;if(owner===generation)q('vdecode').disabled=!selected}};
 const valid=a=>selected===num&&Number(modeInput.value)===mode&&a.trim()===code;
 form(n,d,valid);
 const submit=()=>{const a=q('vfinal').value;if(!valid(a)){updateStatus('Код не принят. Проверь выбранный секрет и расшифровку.');return}leaveFull();complete(n,a)};
 q('vsubmit').onclick=submit;q('vfinal').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();submit()}};
}

function mona(n,d){
 panel('<canvas id="monacanvas" class="osportrait" aria-label="Мона Лиза"></canvas><div class="oscontrols"><label>Фильтр<select id="monafilter"><option value="-1">Оригинал</option><option value="0">Красный, младший бит</option><option value="1">Зелёный, младший бит</option><option value="2">Синий, младший бит</option></select></label><button id="monadownload" type="button">Скачать PNG</button></div><p class="tiny">Портрет Леонардо да Винчи, Wikimedia Commons, public domain. Подсказка: в лесу ищут зелень.</p>');
 const owner=generation,img=new Image();img.src='assets/mona-lisa.jpg';let original,cv=q('monacanvas'),cx=cv.getContext('2d',{willReadFrequently:true});
 img.onload=()=>{if(owner!==generation)return;cv.width=img.width;cv.height=img.height;cx.drawImage(img,0,0);original=cx.getImageData(0,0,cv.width,cv.height);const mc=document.createElement('canvas');mc.width=cv.width;mc.height=cv.height;let m=mc.getContext('2d');m.fillStyle='black';m.fillRect(0,0,mc.width,mc.height);m.fillStyle='white';m.font='bold 34px monospace';m.fillText(d.code,14,110);const mask=m.getImageData(0,0,cv.width,cv.height).data;
 for(let y=55;y<125;y++)for(let x=5;x<105;x++){let i=4*(y*cv.width+x);original.data[i+1]=(original.data[i+1]&254)|(mask[i]>127?1:0)}cx.putImageData(original,0,0)};
 q('monafilter').onchange=()=>{if(!original)return;let ch=+q('monafilter').value;if(ch<0){cx.putImageData(original,0,0);return}let im=new ImageData(new Uint8ClampedArray(original.data),cv.width,cv.height);for(let y=55;y<125;y++)for(let x=5;x<105;x++){let i=4*(y*cv.width+x),v=(im.data[i+ch]&1)*255;im.data[i]=im.data[i+1]=im.data[i+2]=v}cx.putImageData(im,0,0)};
 q('monadownload').onclick=()=>{if(!original)return;let mc=document.createElement('canvas');mc.width=cv.width;mc.height=cv.height;mc.getContext('2d').putImageData(original,0,0);mc.toBlob(b=>download('mona-lisa-level69.png',b),'image/png')};form(n,d,a=>norm(a)===d.code)
}
return {attach,show,tabs,permitted,dispose:()=>{dispose();dispose=()=>{};generation++},st,norm,digest};
})();
