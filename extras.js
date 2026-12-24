'use strict';
window.OS70Extras=(()=>{
let ctx;const q=x=>document.getElementById(x);
const rand=n=>crypto.getRandomValues(new Uint32Array(1))[0]%n;
const hex=a=>Array.from(new Uint8Array(a),v=>v.toString(16).padStart(2,'0')).join('');
const bytes=x=>new TextEncoder().encode(x);
function shell(title,html){let sec=document.createElement('section');sec.id='osoldextra';sec.className='osextra';sec.innerHTML='<div class="eyebrow">ДОПОЛНИТЕЛЬНОЕ ИСПЫТАНИЕ</div><h3>'+title+'</h3>'+html; q('doc').append(sec);return sec}
function result(n,code,next){shell('Фрагмент принят','<p>Запиши фрагмент: <b>'+code+'</b></p>'+(next?'<button data-go="'+next+'">Продолжить →</button>':''))}
function formHTML(){return '<form id="osoldform"><label>Код<input id="osoldanswer" autocomplete="off" required></label><button class="primary">Проверить →</button><div id="osoldreply" role="status"></div></form>'}
function finish(n,v){ctx.extra()[n]=v;ctx.save();ctx.show(n,false)}
function steg(n){
 const extra=ctx.extra();if(extra[n])return result(n,extra[n],n===12?13:n+1);
 const ch=n===12?1:2;
 let code=String(1000+rand(9000));
 shell(n===12?'Скрытые пиксели':'Цветовой слой','<p>В потоке спрятана четырёхзначная метка. Найди её в младшем бите '+(ch===1?'зелёного':'синего')+' канала.</p><canvas id="ossteg" width="240" height="90"></canvas><label>Режим<select id="osstegmode"><option value="-1">Изображение</option><option value="0">Красный LSB</option><option value="1">Зелёный LSB</option><option value="2">Синий LSB</option></select></label>'+formHTML());
 const cv=q('ossteg'),cx=cv.getContext('2d');const mask=document.createElement('canvas');mask.width=240;mask.height=90;const m=mask.getContext('2d');m.fillStyle='black';m.fillRect(0,0,240,90);m.fillStyle='white';m.font='bold 54px monospace';m.fillText(code,40,65);
 const v=m.getImageData(0,0,240,90).data, original=cx.createImageData(240,90);
 for(let i=0;i<original.data.length;i+=4){for(let c=0;c<3;c++)original.data[i+c]=60+rand(120);original.data[i+ch]=(original.data[i+ch]&254)|(v[i]>127?1:0);original.data[i+3]=255}
 function draw(){let k=+q('osstegmode').value;if(k<0)return cx.putImageData(original,0,0);let t=new ImageData(new Uint8ClampedArray(original.data),240,90);for(let i=0;i<t.data.length;i+=4){const x=(t.data[i+k]&1)*255;t.data[i]=t.data[i+1]=t.data[i+2]=x}cx.putImageData(t,0,0)}draw();q('osstegmode').onchange=draw;
 q('osoldform').onsubmit=e=>{e.preventDefault();if(q('osoldanswer').value.trim()===code)finish(n,code);else q('osoldreply').textContent='Код не принят.'}
}
async function setVault(){
 const n=20,ext=ctx.extra();if(ext[n])return result(n,ext[n],21);
 const owner=ctx.state(),index=1+rand(312),mode=1+rand(154),code=String(1000+rand(9000)),secrets=Array.from({length:312},()=>hex(crypto.getRandomValues(new Uint8Array(32))));
 const CYR='АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ',LAT='ABCDEFGHIJKLMNOPQRSTUVWXYZ',NUM='0123456789',alphabet=CYR+LAT+NUM;
 const shuffle=arr=>{const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
 // All letters and digits occur on the board at least once. Eight hidden route symbols
 // additionally guarantee a mix of Cyrillic, Latin and digits.
 const chosenCols=Array.from({length:8},()=>rand(12)+1);
 const hidden=Array.from({length:8},(_,r)=>{const a=[CYR,LAT,NUM,NUM,CYR,LAT,NUM,NUM][r];return a[rand(a.length)]});
 const all=shuffle(Array.from(alphabet));while(all.length<88)all.push(alphabet[rand(alphabet.length)]);
 const fillers=shuffle(all);
 const rows=Array.from({length:8},(_,r)=>Array.from({length:12},(_,c)=>c+1===chosenCols[r]?hidden[r]:fillers.pop()));
 const rowOrder=shuffle(Array.from({length:8},(_,r)=>r));
 const rowTag=r=>r.toString(2).padStart(3,'0');
 const glyphType=x=>NUM.includes(x)?'ЦИФ':CYR.includes(x)?'КИР':'LAT';
 let selected=[],gridSolved=false,vaultReady=false;
 const sec=shell('Ключевой сейф 312 × 154','<style> #os20puzzle{background:#071521;border:1px solid #3c7282;padding:clamp(10px,2vw,20px);color:#c7e9ef} .os20head{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap} .os20head h3{margin:0;color:#7ce6da}#os20puzzle .os20meta{font:12px Consolas,monospace;color:#a6c4df} .os20row{display:grid;grid-template-columns:112px repeat(12,minmax(43px,1fr));gap:4px;align-items:stretch;margin-bottom:4px;min-width:685px} .os20row button{margin:0!important;padding:5px 2px;min-width:0;background:#11263d;border:1px solid #406a7c;border-radius:4px;color:#dcf4fb;font:600 clamp(14px,2vw,20px) Consolas,monospace;line-height:1.15} .os20row button small{display:block;color:#a3b4c8;font-size:8px;letter-spacing:.03em;margin-top:3px} .os20row button[aria-pressed=true]{background:#e8c174;color:#131d2b;border-color:#fff1b7}.os20row button[aria-pressed=true] small{color:#563e13} .os20row button:focus-visible{outline:2px solid #8cebc4;outline-offset:1px} .os20mark{background:#142c3d;padding:5px;font:12px/1.35 Consolas,monospace;color:#d0eafb} .os20mark strong{color:#9ff0e0}.os20mark span{display:block} .os20column{display:grid;place-items:center;min-height:20px;font:12px Consolas,monospace;color:#b1d6e5} #os20board{overflow-x:auto;border:1px solid #31516a;padding:6px;max-width:100%} #os20selected{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:5px;margin:12px 0} #os20selected button{min-width:0;margin:0!important;font:700 20px Consolas,monospace;min-height:48px;color:#cfebf4;background:#13263a;padding:4px} #os20selected button small{display:block;font:10px Consolas,monospace;color:#9bbbd0} #os20selected button:disabled{opacity:.55}#os20status{padding:10px;background:#102839;border-left:3px solid #65b8c5;min-height:45px} .os20controls{display:flex;flex-wrap:wrap;gap:7px}.os20controls button{margin:0} #os20vault[hidden]{display:none!important}.os20done{color:#a5f8cb;border:1px solid #376955;padding:9px} @media(max-width:600px){#os20selected{grid-template-columns:repeat(4,minmax(0,1fr))}.os20row{grid-template-columns:92px repeat(12,minmax(39px,1fr));min-width:630px}} </style><section id="os20puzzle" aria-label="Перемешанные символы"><div class="os20head"><div><div class="os20meta">ЭТАП 20 / ПРОТОКОЛ 01</div><h3>Перемешанный алфавит</h3></div><b class="os20meta">96 ЯЧЕЕК / 8 СИМВОЛОВ</b></div><p>Кириллица, латиница и цифры перемешаны. Найди восемь скрытых символов; лишние буквы и цифры — помехи.</p><details open><summary>Правило чтения — восстановить координаты</summary><ol><li>Метки рядов даны в двоичной системе. Читай их по возрастанию: <code>000 → 001 → … → 111</code>, независимо от их расположения.</li><li>Номер столбца <b>C</b> — от 1 до 12. У каждой метки указаны два остатка: <code>C mod 3</code> и <code>C mod 4</code>. Найди столбец, удовлетворяющий обоим условиям.</li><li>Нажми нужные символы строго в порядке меток. Например, остатки <code>2</code> и <code>1</code> означают столбец <code>5</code>.</li></ol><p class="tiny">КИР — кириллица; LAT — латиница; ЦИФ — цифра. В таблице присутствуют все 33 русские буквы, 26 латинских и 10 цифр.</p></details><div id="os20board"><div class="os20row"><div class="os20column">МЕТКА / C</div>'+Array.from({length:12},(_,i)=>'<div class="os20column">'+String(i+1).padStart(2,'0')+'</div>').join('')+'</div>'+rowOrder.map(r=>'<div class="os20row"><div class="os20mark"><strong>'+rowTag(r)+'</strong><span>mod 3 : '+(chosenCols[r]%3)+'</span><span>mod 4 : '+(chosenCols[r]%4)+'</span></div>'+rows[r].map((x,c)=>'<button type="button" data-os20cell="'+r+','+c+'" aria-pressed="false" aria-label="Ряд '+rowTag(r)+', столбец '+(c+1)+', '+glyphType(x)+' '+x+'">'+x+'<small>'+glyphType(x)+'</small></button>').join('')+'</div>').join('')+'</div><p>Восстановленная последовательность:</p><div id="os20selected" role="group" aria-label="Выбранные символы"></div><div class="os20controls"><button type="button" id="os20clear">Очистить выбор</button><button type="button" id="os20check" class="primary">Проверить последовательность</button></div><p id="os20status" role="status" aria-live="polite"></p></section><div id="os20vault" hidden><h3>Протокол 02 — Ключевой сейф</h3><p>48 048 сочетаний. Список меняется при возвращении до принятия правильного решения. RSA-проверка — отдельный этап релиза; здесь секреты по 256 бит и реальное AES-GCM.</p><div id="osvaultready">Создание шифротекста…</div>'+formHTML()+'</div>');
 const board=q('os20board'), strip=q('os20selected'), status=q('os20status');
 function render(){
  board.querySelectorAll('[data-os20cell]').forEach(b=>b.setAttribute('aria-pressed',String(selected.includes(b.dataset.os20cell))));
  strip.innerHTML=Array.from({length:8},(_,i)=>{if(!selected[i])return '<button type="button" disabled><small>'+String(i+1).padStart(2,'0')+'</small>·</button>';const [r,c]=selected[i].split(',').map(Number),x=rows[r][c];return '<button type="button" data-os20remove="'+i+'" '+(gridSolved?'disabled':'')+'><small>'+String(i+1).padStart(2,'0')+' · '+glyphType(x)+'</small>'+x+'</button>'}).join('');
  if(!gridSolved)status.textContent='Выбрано '+selected.length+' / 8.';
 }
 board.onclick=e=>{const b=e.target.closest('[data-os20cell]');if(!b||gridSolved)return;const id=b.dataset.os20cell,i=selected.indexOf(id);if(i>=0)selected.splice(i,1);else if(selected.length<8)selected.push(id);else {status.textContent='Восемь символов уже выбраны. Удали лишний.';return}render()};
 strip.onclick=e=>{const b=e.target.closest('[data-os20remove]');if(!b||gridSolved)return;selected.splice(Number(b.dataset.os20remove),1);render()};
 q('os20clear').onclick=()=>{if(!gridSolved){selected=[];render()}};
 q('os20check').onclick=()=>{
  if(gridSolved)return;
  if(selected.length!==8){status.textContent='Выбери все восемь символов.';return}
  if(!chosenCols.every((c,r)=>selected[r]===r+','+(c-1))){status.textContent='Координаты или порядок неверны. Проверь двоичные метки и оба остатка.';return}
  gridSolved=true;render();status.className='os20done';status.textContent='Последовательность восстановлена: '+hidden.join('')+'. Сейф открыт для расшифровки.';
  q('os20clear').disabled=true;q('os20check').disabled=true;board.querySelectorAll('[data-os20cell]').forEach(b=>b.disabled=true);
  q('os20vault').hidden=false;q('os20vault').scrollIntoView?.({behavior:'smooth',block:'start'});
 };
 render();
 // Original real AES-GCM vault and 312×154 search remain gated behind the grid.
 const raw=await crypto.subtle.digest('SHA-256',bytes(secrets[index-1]+'|'+mode)),iv=crypto.getRandomValues(new Uint8Array(12));const key=await crypto.subtle.importKey('raw',raw,{name:'AES-GCM'},false,['encrypt']);const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,bytes(code));
 if(owner!==ctx.state()||!sec.isConnected)return;
 q('osvaultready').innerHTML='<ol><li>Индекс: десяток '+Math.floor((index-1)/10)+'</li><li>Последняя цифра '+index%10+'</li><li>Проверка по модулю 7: '+index%7+'</li><li>Режим: десяток '+Math.floor((mode-1)/10)+'</li><li>Последняя цифра режима '+mode%10+'</li><li>Сумма по модулю 13: '+((index+mode)%13)+'</li></ol><label>Ключ<select id="osvselect">'+secrets.map((s,i)=>'<option value="'+(i+1)+'">'+(i+1)+' / '+s+'</option>').join('')+'</select></label><label>Режим<input id="osvmode" type="number" min="1" max="154" value="1"></label><pre>IV '+hex(iv)+'\nCT '+hex(cipher)+'</pre><button id="osvdec" type="button">Расшифровать</button>';
 vaultReady=true;
 q('osvdec').onclick=async()=>{if(!gridSolved||!vaultReady)return;try{const i=+q('osvselect').value,m=+q('osvmode').value,k=await crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',bytes(secrets[i-1]+'|'+m)),{name:'AES-GCM'},false,['decrypt']);const p=await crypto.subtle.decrypt({name:'AES-GCM',iv},k,cipher);if(owner===ctx.state()&&sec.isConnected)q('osoldreply').textContent='Получен фрагмент: '+new TextDecoder().decode(p)}catch{if(owner===ctx.state()&&sec.isConnected)q('osoldreply').textContent='Не тот ключ или режим.'}};
 q('osoldform').onsubmit=e=>{e.preventDefault();if(!gridSolved||!vaultReady){q('osoldreply').textContent='Сначала восстанови восемь символов.';return}if(+q('osvselect').value===index&&+q('osvmode').value===mode&&q('osoldanswer').value.trim()===code)finish(n,code);else q('osoldreply').textContent='Сочетание отвергнуто.'}
}

async function aes30(){
 const extra=ctx.extra();if(extra[30])return result(30,extra[30],31);
 if(![12,15,20].every(n=>extra[n])){shell('AES — первый рубеж','<p>Нужно собрать фрагменты на 12-м, 15-м и 20-м, а также метку 18-го.</p><button data-go="12">12 →</button><button data-go="15">15 →</button><button data-go="18">18 →</button><button data-go="20">20 →</button>');return}
 if(!extra[18]){shell('AES — первый рубеж','<p>Не хватает скрытой метки из 18-й записи.</p><button data-go="18">Уровень 18 →</button>');return}
 const owner=ctx.state(),secret=[12,15,18,20].map(n=>extra[n]).join(''),alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
 const token=Array.from({length:6},(_,i)=>alphabet[i===0?1+rand(25):rand(26)]).join('');
 const code=Array.from(token).reduce((a,c)=>a*32n+BigInt(alphabet.indexOf(c)),0n).toString();
 const sec=shell('AES — первый промежуточный рубеж','<p>Adventure and Encryption Standard. Соедини четыре фрагмента строго в порядке 12, 15, 18, 20. Из этого материала получается ключ AES-256.</p><p>Шифротекст откроет буквенную последовательность. Введи её значение в десятичной системе счисления, считая её одним числом с основанием 32, а не текстом.</p><details><summary>Числовой алфавит</summary><p>Алфавит совпадает с Base32: A=0, B=1, …, Z=25, 2=26, …, 7=31. Каждому символу соответствуют пять битов. Нормализация RFC 4648 здесь используется только как набор знаков; задача именно на позиционную систему счисления.</p><p>Для ориентира: BA = 1×32+0 = 32.</p></details><div id="os30aes">Подготовка...</div>'+formHTML());
 const iv=crypto.getRandomValues(new Uint8Array(12));const key=await crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',bytes(secret)),{name:'AES-GCM'},false,['encrypt','decrypt']);const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,bytes(token));if(owner!==ctx.state()||!sec.isConnected)return;
 q('os30aes').innerHTML='<pre>IV '+hex(iv)+'\nCT '+hex(cipher)+'</pre><label>Материал ключа AES<input id="os30secret" autocomplete="off" placeholder="Четыре фрагмента без пробелов"></label><button id="os30dec" type="button">Расшифровать</button><pre id="os30plaintext" role="status"></pre>';
 let revealed=false;
 q('os30dec').onclick=async()=>{try{const x=q('os30secret').value.replace(/\s/g,''),key=await crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',bytes(x)),{name:'AES-GCM'},false,['decrypt']);const p=await crypto.subtle.decrypt({name:'AES-GCM',iv},key,cipher);q('os30plaintext').textContent='Буквенная печать: '+new TextDecoder().decode(p)+'\nПереведи эту печать из основания 32 в основание 10.';revealed=true;q('osoldanswer').focus()}catch{q('os30plaintext').textContent='Не тот секрет. Проверь четыре фрагмента.';revealed=false}};
 q('osoldform').onsubmit=e=>{e.preventDefault();if(revealed&&/^\d+$/.test(q('osoldanswer').value.trim())&&BigInt(q('osoldanswer').value.trim()).toString()===code)finish(30,code);else q('osoldreply').textContent=revealed?'Нужно десятичное значение буквенной печати.':'Сначала расшифруй печать правильным секретом.'}
}

function add(i){
 if(q('osoldextra'))q('osoldextra').remove();
 const state=ctx.state(),ext=ctx.extra();
 if(i===12&&state.sol.length===12)steg(12);
 if(i===15&&state.night[2])steg(15);
 if(i===18){const value=ext[18]??='1709';ctx.save();shell('Запись на обороте','<p>На границе ленты: <span style="color:#56758a;letter-spacing:.3em">'+value+'</span>. Сохрани, она пригодится на рубеже.</p>')}
 if(i===20&&state.night[7])setVault();
 if(i===30&&state.back?.length===6)aes30();
}
return {attach:c=>ctx=c,add}
})();
