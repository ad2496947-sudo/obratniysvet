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
function hints(d){return d.hints?.length?'<details><summary>Подсказки</summary>'+d.hints.map(x=>'<p>'+esc(x)+'</p>').join('')+'</details>':''}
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
 case 'aes':{panel('<p>Рубеж AES. Исходные ответы предыдущих этапов не показываются здесь.</p><div id="aesbox">Подготовка шифротекста…</div>'); const secret=d.source.map(k=>norm(st().sol[k]||'')).join('');const expected=secret;const plain='RUBEGH40';let key,iv,cipher;let owner=generation;(async()=>{if(!secret)return;key=await crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',bytes(secret)),{name:'AES-GCM'},false,['encrypt','decrypt']);iv=crypto.getRandomValues(new Uint8Array(12));cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,bytes(plain));if(owner!==generation)return;q('aesbox').innerHTML='<pre>'+hex(cipher)+'</pre><p>IV: '+hex(iv)+'</p><button id="decrypt40" type="button">Расшифровать по введённому секрету</button>';q('decrypt40').onclick=async()=>{const a=norm(q('osanswer').value);try{const k=await crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',bytes(a)),{name:'AES-GCM'},false,['decrypt']);const out=await crypto.subtle.decrypt({name:'AES-GCM',iv},k,cipher);say('Получено: '+new TextDecoder().decode(out));}catch{say('Не удалось расшифровать.')}};})();form(n,d,a=>norm(a)===plain);break}
 case 'pixels':{const font={'0':['111','101','101','101','111'],'1':['010','110','010','010','111'],'2':['111','001','111','100','111'],'6':['111','100','111','101','111'],'9':['111','101','111','001','111']};panel('<div id="tv" class="ostv"></div><button id="tvclean" type="button">Восстановить порядок строк</button><p class="tiny">Визуальная модель пиксельного сигнала.</p>');const rows=Array.from({length:5},(_,i)=>d.code.split('').map(x=>font[x][i]).join('0'));const draw=noise=>{q('tv').innerHTML=(noise?rows.map((r,j)=>r.split('').sort(()=>rnd(3)-1).join('')):rows).map(r=>'<div>'+Array.from(r,x=>'<i style="background:'+(x==='1'?'#dcecff':noise?['#00a4c9','#000','#ce2348','#c0cb12'][rnd(4)]:'#07111d')+'"></i>').join('')+'</div>').join('')};draw(true);q('tvclean').onclick=()=>draw(false);break}
 case 'audio':panel(clue(d)+audioFiles(d));break;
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
 case 'gost':panel('<div class="oscard"><b>А: блок 128 бит</b><p>1. Магма<br>2. Кузнечик<br>3. Стрибог</p></div><div class="oscard"><b>Б: блок 64 бита</b><p>1. Стрибог<br>2. Кузнечик<br>3. Магма</p></div><div class="oscard"><b>В: подпись</b><p>1. ГОСТ Р 34.10-2012<br>2. ГОСТ Р 34.11-2012<br>3. ГОСТ Р 34.12-2015</p></div><p class="tiny">Эта сборка проверяет знание стандартов. Полные криптографические задания ГОСТ будут нужны для релиза.</p>');break;
 case 'error64':panel('<div class="oserror"><h2>ERROR 64</h2><pre>'+esc(d.clue)+'</pre><p>Recovered blocks: 0/1</p></div>');break;
 case 'caesar':{const abc='АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ';let cipher=Array.from('СВЕТ',x=>abc[(abc.indexOf(x)+2)%abc.length]).reverse().join('');panel('<pre dir="ltr" class="osclue">'+cipher+'</pre><p>Отметки: <b>Д О К</b></p>');break}
 case 'vault312':vault(n,d,1);break;
 case 'calls':{panel('<p>Контрольная строка SAS: <b>H7Q2</b></p>'+[['A','Q1W3','прямой','9153'],['B','H7Q2','обратный','2714'],['C','X8P9','обратный','8888'],['D','L6Z1','прямой','1342']].map(([i,s,dir,t])=>'<div class="oscard"><b>Звонок '+i+' / '+s+'</b><p>'+dir+': '+t+'</p></div>').join('')+audioFiles(d));break}
 case 'mona':mona(n,d);break;
 case 'final':panel(clue(d)+'<button id="decode-final" type="button">Декодировать Base64</button><div id="decode-final-result" role="status"></div><p class="tiny">Серверное подтверждение и Discord будут отдельной интеграцией; не размещай секреты в публичном репозитории.</p>');q('decode-final').onclick=()=>{try{q('decode-final-result').textContent=atob(d.clue);q('osanswer').focus()}catch{q('decode-final-result').textContent='Ошибка чтения.'}};break;
 }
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
