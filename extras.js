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
 const n=20,ext=ctx.extra();if(ext[n]){shell('Архив подтверждён','<p>✓ ARCHIWUM</p><p>Запиши фрагмент для последующих уровней: <b>'+ext[n]+'</b></p><button data-go="21">Продолжить →</button>');return}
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
 let selected=[],gridSolved=false,vaultReady=false,vaultDecoded=false;
 const sec=shell('Ключевой сейф 312 × 154','<style> #os20puzzle{background:#071521;border:1px solid #3c7282;padding:clamp(10px,2vw,20px);color:#c7e9ef} .os20head{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap} .os20head h3{margin:0;color:#7ce6da}#os20puzzle .os20meta{font:12px Consolas,monospace;color:#a6c4df} .os20row{display:grid;grid-template-columns:112px repeat(12,minmax(43px,1fr));gap:4px;align-items:stretch;margin-bottom:4px;min-width:685px} .os20row button{margin:0!important;padding:5px 2px;min-width:0;background:#11263d;border:1px solid #406a7c;border-radius:4px;color:#dcf4fb;font:600 clamp(14px,2vw,20px) Consolas,monospace;line-height:1.15} .os20row button small{display:block;color:#a3b4c8;font-size:8px;letter-spacing:.03em;margin-top:3px} .os20row button[aria-pressed=true]{background:#e8c174;color:#131d2b;border-color:#fff1b7}.os20row button[aria-pressed=true] small{color:#563e13} .os20row button:focus-visible{outline:2px solid #8cebc4;outline-offset:1px} .os20mark{background:#142c3d;padding:5px;font:12px/1.35 Consolas,monospace;color:#d0eafb} .os20mark strong{color:#9ff0e0}.os20mark span{display:block} .os20column{display:grid;place-items:center;min-height:20px;font:12px Consolas,monospace;color:#b1d6e5} #os20board{overflow-x:auto;border:1px solid #31516a;padding:6px;max-width:100%} #os20selected{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:5px;margin:12px 0} #os20selected button{min-width:0;margin:0!important;font:700 20px Consolas,monospace;min-height:48px;color:#cfebf4;background:#13263a;padding:4px} #os20selected button small{display:block;font:10px Consolas,monospace;color:#9bbbd0} #os20selected button:disabled{opacity:.55}#os20status{padding:10px;background:#102839;border-left:3px solid #65b8c5;min-height:45px} .os20controls{display:flex;flex-wrap:wrap;gap:7px}.os20controls button{margin:0} #os20vault[hidden]{display:none!important}.os20done{color:#a5f8cb;border:1px solid #376955;padding:9px} @media(max-width:600px){#os20selected{grid-template-columns:repeat(4,minmax(0,1fr))}.os20row{grid-template-columns:92px repeat(12,minmax(39px,1fr));min-width:630px}} </style><section id="os20puzzle" aria-label="Перемешанные символы"><div class="os20head"><div><div class="os20meta">ЭТАП 20 / ПРОТОКОЛ 01</div><h3>Перемешанный алфавит</h3></div><b class="os20meta">96 ЯЧЕЕК / 8 СИМВОЛОВ</b></div><p>Кириллица, латиница и цифры перемешаны. Найди восемь скрытых символов; лишние буквы и цифры — помехи.</p><details open><summary>Правило чтения — восстановить координаты</summary><ol><li>Метки рядов даны в двоичной системе. Читай их по возрастанию: <code>000 → 001 → … → 111</code>, независимо от их расположения.</li><li>Номер столбца <b>C</b> — от 1 до 12. У каждой метки указаны два остатка: <code>C mod 3</code> и <code>C mod 4</code>. Найди столбец, удовлетворяющий обоим условиям.</li><li>Нажми нужные символы строго в порядке меток. Например, остатки <code>2</code> и <code>1</code> означают столбец <code>5</code>.</li></ol><p class="tiny">КИР — кириллица; LAT — латиница; ЦИФ — цифра. В таблице присутствуют все 33 русские буквы, 26 латинских и 10 цифр.</p></details><div id="os20board"><div class="os20row"><div class="os20column">МЕТКА / C</div>'+Array.from({length:12},(_,i)=>'<div class="os20column">'+String(i+1).padStart(2,'0')+'</div>').join('')+'</div>'+rowOrder.map(r=>'<div class="os20row"><div class="os20mark"><strong>'+rowTag(r)+'</strong><span>mod 3 : '+(chosenCols[r]%3)+'</span><span>mod 4 : '+(chosenCols[r]%4)+'</span></div>'+rows[r].map((x,c)=>'<button type="button" data-os20cell="'+r+','+c+'" aria-pressed="false" aria-label="Ряд '+rowTag(r)+', столбец '+(c+1)+', '+glyphType(x)+' '+x+'">'+x+'<small>'+glyphType(x)+'</small></button>').join('')+'</div>').join('')+'</div><p>Восстановленная последовательность:</p><div id="os20selected" role="group" aria-label="Выбранные символы"></div><div class="os20controls"><button type="button" id="os20clear">Очистить выбор</button><button type="button" id="os20check" class="primary">Проверить последовательность</button></div><p id="os20status" role="status" aria-live="polite"></p></section><div id="os20vault" hidden><h3>Протокол 02 — Ключевой сейф</h3><p>48 048 сочетаний. Список меняется при возвращении до принятия правильного решения. RSA-проверка — отдельный этап релиза; здесь секреты по 256 бит и реальное AES-GCM.</p><div id="osvaultready">Создание шифротекста…</div>'+formHTML()+'</div>');
 q('osoldanswer').placeholder='Архивное слово';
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
 const raw=await crypto.subtle.digest('SHA-256',bytes(secrets[index-1]+'|'+mode)),iv=crypto.getRandomValues(new Uint8Array(12));const key=await crypto.subtle.importKey('raw',raw,{name:'AES-GCM'},false,['encrypt']);const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,bytes('ARCHIWUM | '+code));
 if(owner!==ctx.state()||!sec.isConnected)return;
 q('osvaultready').innerHTML='<ol><li>Индекс: десяток '+Math.floor((index-1)/10)+'</li><li>Последняя цифра '+index%10+'</li><li>Проверка по модулю 7: '+index%7+'</li><li>Режим: десяток '+Math.floor((mode-1)/10)+'</li><li>Последняя цифра режима '+mode%10+'</li><li>Сумма по модулю 13: '+((index+mode)%13)+'</li></ol><label>Ключ<select id="osvselect">'+secrets.map((s,i)=>'<option value="'+(i+1)+'">'+(i+1)+' / '+s+'</option>').join('')+'</select></label><label>Режим<input id="osvmode" type="number" min="1" max="154" value="1"></label><pre>IV '+hex(iv)+'\nCT '+hex(cipher)+'</pre><button id="osvdec" type="button">Расшифровать</button>';
 vaultReady=true;
 q('osvdec').onclick=async()=>{if(!gridSolved||!vaultReady)return;try{const i=+q('osvselect').value,m=+q('osvmode').value,k=await crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',bytes(secrets[i-1]+'|'+m)),{name:'AES-GCM'},false,['decrypt']);const p=await crypto.subtle.decrypt({name:'AES-GCM',iv},k,cipher);if(owner===ctx.state()&&sec.isConnected){vaultDecoded=true;q('osoldreply').textContent='Архивный ответ и печать: '+new TextDecoder().decode(p)}}catch{vaultDecoded=false;if(owner===ctx.state()&&sec.isConnected)q('osoldreply').textContent='Не тот ключ или режим.'}};
 q('osoldform').onsubmit=e=>{e.preventDefault();if(!gridSolved||!vaultReady){q('osoldreply').textContent='Сначала восстанови восемь символов.';return}if(+q('osvselect').value===index&&+q('osvmode').value===mode&&vaultDecoded&&q('osoldanswer').value.trim().toUpperCase()==='ARCHIWUM')finish(n,code);else q('osoldreply').textContent='Сочетание отвергнуто.'}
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

function setupOptics6(){
 const doc=q('doc');if(!doc||ctx.state().sol[5])return;
 const glass0=['4КА2М4','1ОТ3ЕЦ','Г2ОЧ56','ТР81ВЯ','Ж2У38Н','Я1ГТНБ'].map(s=>[...s]);
 const mask0=['▪○○▪○○','▪▪▪▪○▪','○▪▪▪▪▪','▪○○▪○▪','▪▪▪▪▪▪','▪▪▪▪▪▪'].map(s=>[...s]);
 const copy=a=>a.map(r=>r.slice()), flat=a=>a.flat().join(''),num=v=>/^\d$/.test(v)?+v:0;
 const glassSig=a=>[a.reduce((z,r,i)=>z+num(r[i]),0),a.reduce((z,r,i)=>z+num(r[5-i]),0),a.flat().filter(x=>['2','3','5','7'].includes(x)).length,a.reduce((z,row,i)=>z+row.reduce((t,v,j)=>t+((i===0||i===5||j===0||j===5)?num(v):0),0),0)];
 const maskSig=a=>[...a.map(r=>r.filter(c=>c==='○').length),...Array.from({length:6},(_,j)=>a.filter(r=>r[j]==='○').length)];
 const baseG=glassSig(glass0),baseM=maskSig(mask0);
 const eq=(a,b)=>a.join(':')===b.join(':');
 function shuffled(a){for(let i=a.length-1;i>0;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
 const glass=[glass0],masks=[mask0],seenG=new Set([flat(glass0)]),seenM=new Set([flat(mask0)]);
 const pool='АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ0123456789';
 while(glass.length<12){let a=copy(glass0),p=rand(36),j=rand(36),k=rand(36);[a[Math.floor(p/6)][p%6],a[Math.floor(j/6)][j%6]]=[a[Math.floor(j/6)][j%6],a[Math.floor(p/6)][p%6]];a[Math.floor(k/6)][k%6]=pool[rand(pool.length)];const key=flat(a);if(!seenG.has(key)&&!eq(glassSig(a),baseG)){seenG.add(key);glass.push(a)}}
 while(masks.length<8){let a=copy(mask0),p=rand(36),j=rand(36);if(a[Math.floor(p/6)][p%6]===a[Math.floor(j/6)][j%6])continue;[a[Math.floor(p/6)][p%6],a[Math.floor(j/6)][j%6]]=[a[Math.floor(j/6)][j%6],a[Math.floor(p/6)][p%6]];let key=flat(a);if(!seenM.has(key)&&!eq(maskSig(a),baseM)){seenM.add(key);masks.push(a)}}
 shuffled(glass);shuffled(masks);
 let gi=-1,mi=-1;
 const bits=xs=>xs.map(v=>v.toString(2).padStart(3,'0')).join(' · ');
 const table=a=>'<div class="opt6-board">'+a.flat().map(c=>'<span>'+c+'</span>').join('')+'</div>';
 const sec=document.createElement('section');sec.id='opt6lab';sec.className='osextra';
 sec.innerHTML='<style>#doc.opt6locked>:not(.eyebrow):not(h2):not(.quote):not(#opt6lab){display:none!important}.opt6cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:7px;max-height:440px;overflow:auto;padding:8px;background:#06111d}.opt6card{padding:7px!important;margin:0!important;min-width:0;border:1px solid #576d86!important;background:#112437!important;color:#c2ddff}.opt6card[aria-pressed=true]{border:2px solid #85e6ff!important;background:#194970!important}.opt6-board{display:grid;grid-template-columns:repeat(6,1fr);gap:1px;margin:5px auto;max-width:180px}.opt6-board span{display:grid;place-items:center;min-height:20px;font:clamp(11px,2vw,15px) monospace;background:#050d1c;border:1px solid #30475a}.opt6ray{display:block;width:100%;height:auto;background:#030c19;border:1px solid #466a88;margin:10px 0}.opt6controls{display:flex;flex-wrap:wrap;gap:12px;align-items:center}.opt6controls label{flex:1;min-width:145px}.opt6controls select{display:block;width:100%}.opt6controls input{max-width:100%}</style><div class="eyebrow">06 / ОПТИЧЕСКАЯ МАСТЕРСКАЯ · ДОПУСК К ЛУЧУ</div><h3>Ложные пластины</h3><p>Двенадцать стекол и восемь трафаретов выглядят почти одинаково. Вычисли подлинную пару и настрой призму. Только этот оптический тракт открывает старую запись.</p><svg class="opt6ray" viewBox="0 0 640 145" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="prism6" x1="0" x2="1"><stop stop-color="#6b8ebd" stop-opacity=".85"/><stop offset="1" stop-color="#e4ecff" stop-opacity=".15"/></linearGradient></defs><rect x="15" y="52" width="72" height="43" rx="8" fill="#192d4a" stroke="#718fae"/><text x="50" y="78" fill="#dbe9ff" text-anchor="middle" font-size="12">ЛУЧ</text><path d="M88 73H248" stroke="#fef8d5" stroke-width="4"/><path d="M248 114 L300 18 L358 114 Z" fill="url(#prism6)" stroke="#bce6ff" stroke-width="2"/><path d="M350 73 L565 100" id="opt6beam" stroke="#ff4545" stroke-width="5"/><rect x="565" y="27" width="55" height="91" fill="#162233" stroke="#e9b182"/><text x="592" y="76" font-size="11" fill="#dfe9ff" text-anchor="middle" transform="rotate(-90 592 76)">ЭКРАН</text></svg><p><b>Калибровка:</b> четверть оборота минус одна двенадцатая; длина волны = 2⁸ + 214 нм.</p><div class="opt6controls"><label>Поворот призмы <span id="opt6angleLabel">30°</span><input id="opt6angle" type="range" min="0" max="90" step="15" value="30"></label><label>Фильтр<select id="opt6color"><option value="650">Красный · 650 нм</option><option value="530">Зелёный · 530 нм</option><option value="470">Синий · 470 нм</option></select></label></div><h4>Стёкла · 12 вариантов</h4><p>Контроль: сумма цифр на главной диагонали = <b>'+baseG[0].toString(2)+'</b>₂; на побочной = <b>'+baseG[1].toString(2)+'</b>₂; число клеток с однозначным простым числом = <b>'+baseG[2]+'</b>; сумма всех цифр на внешнем краю (углы считать один раз) = <b>'+baseG[3]+'</b>.</p><div id="opt6glass" class="opt6cards"></div><h4>Трафареты · 8 вариантов</h4><p>○ пропускает свет, ▪ задерживает. Читай число открытых окон в каждой строке сверху вниз и каждом столбце слева направо. Код записан в двоичной системе:</p><pre style="white-space:pre-wrap">Строки: '+bits(baseM.slice(0,6))+'\nСтолбцы: '+bits(baseM.slice(6))+'</pre><div id="opt6mask" class="opt6cards"></div><button id="opt6check" class="primary" type="button">Запустить луч через выбранную пару</button><div id="opt6msg" role="status">Выбери одно стекло и один трафарет.</div>';
 doc.classList.add('opt6locked');doc.append(sec);
 function paint(){q('opt6glass').innerHTML=glass.map((a,i)=>'<button class="opt6card" type="button" data-plate="'+i+'" aria-pressed="'+(gi===i)+'"><b>Стекло '+String(i+1).padStart(2,'0')+'</b>'+table(a)+'</button>').join('');q('opt6mask').innerHTML=masks.map((a,i)=>'<button class="opt6card" type="button" data-mask="'+i+'" aria-pressed="'+(mi===i)+'"><b>Трафарет '+String(i+1).padStart(2,'0')+'</b>'+table(a)+'</button>').join('')}
 q('opt6glass').onclick=e=>{const b=e.target.closest('[data-plate]');if(!b)return;gi=+b.dataset.plate;paint()};q('opt6mask').onclick=e=>{const b=e.target.closest('[data-mask]');if(!b)return;mi=+b.dataset.mask;paint()};
 function ray(){let a=+q('opt6angle').value,c=q('opt6color').value;q('opt6angleLabel').textContent=a+'°';q('opt6beam').setAttribute('d','M350 73 L565 '+(115-a*.65));q('opt6beam').setAttribute('stroke',{'650':'#ff4545','530':'#69df74','470':'#73baff'}[c])}
 q('opt6angle').oninput=ray;q('opt6color').onchange=ray;paint();ray();
 q('opt6check').onclick=()=>{if(gi<0||mi<0){q('opt6msg').textContent='Выбери оба образца.';return}const valid=eq(glassSig(glass[gi]),baseG)&&eq(maskSig(masks[mi]),baseM)&&+q('opt6angle').value===60&&q('opt6color').value==='470';if(!valid){q('opt6msg').textContent='Свет рассеялся. Проверь контроль, спектр и угол; ложные образцы похожи на настоящий.';return}doc.classList.remove('opt6locked');sec.innerHTML='<div class="eyebrow">ОПТИЧЕСКИЙ ТРАКТ ВОССТАНОВЛЕН</div><h3>◆ Стекло и трафарет подлинные</h3><p>Теперь выполни исходное испытание: прочти четыре отпечатка луча и введи ответ.</p>';};
}

function addHidden40(i){
 if(![15,18,30].includes(i))return;
 const markId='h'+i,ext=ctx.extra(),label={15:'XV',18:'XVIII',30:'XXX'}[i];
 if(!ext[markId]){ext[markId]=String(1000+rand(9000));ctx.save()}
 const marker=document.createElement('span');marker.className='archive-mark-40';
 marker.style.cssText='display:block;text-align:right;font-size:0.625rem;line-height:1.35;letter-spacing:0.045em;color:inherit;opacity:.64;margin:16px 3px 1px';
 marker.textContent=label+' · '+ext[markId];q('doc').append(marker)
}
function matrix25Model(ticket){
 let seed=2166136261;for(const c of String(ticket)){seed=Math.imul(seed^c.charCodeAt(0),16777619)>>>0}
 const pick=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n};
 const val=()=>10+pick(80), sum=a=>a.reduce((x,y)=>x+y,0), series=[[0,1,2,3],[0,5,10,15],[3,6,9,12],[0,3,12,15]];
 const sig=a=>series.map(p=>sum(p.map(i=>a[i])));
 const base=Array.from({length:16},val), target=sig(base), free=[4,7,8,11,13,14], constrained=[0,1,2,3,5,6,9,10,12,15];
 const make=()=>{let a=base.slice();for(const n of free)a[n]=val();return a};
 const eq=a=>sig(a).every((x,i)=>x===target[i]), seen=new Set(), boards=[];
 for(let i=0;i<32;){const a=make();if(i>=2){const n=constrained[pick(constrained.length)], old=a[n];a[n]=old===89?88:old+1+pick(Math.min(8,89-old));if(i%3===0){let m=constrained[pick(constrained.length)];if(m!==n)a[m]=a[m]===89?88:a[m]+1}}
 const k=a.join(',');if(seen.has(k)||eq(a)!==(i<2))continue;seen.add(k);boards.push(a);i++}
 for(let i=31;i>0;i--){const j=pick(i+1);[boards[i],boards[j]]=[boards[j],boards[i]]}
 const valid=boards.map((a,i)=>eq(a)?i:-1).filter(i=>i>=0);
 return {boards,target,valid,code:sum(valid.flatMap(i=>boards[i]))};
}
function matrix25Legacy(frame,dial,alphabet){
 let word='',pin='';frame.lines.slice().reverse().forEach((line,i)=>{
  let bits=line.slice(0,30);if(line[30]==='1')bits=[...bits].reverse().join('');
  const b=(Number(dial)-1+i)%6;word+=alphabet[parseInt(bits.slice(5*b,5*b+5),2)];
  if(i<4){const n=(b+1)%6;pin+=parseInt(bits.slice(5*n,5*n+5),2)%10}
 });return {word,pin};
}
function setupMatrix25(){
 const box=q('doc'),s=ctx.state(),ext=ctx.extra(),owner=s;
 if(typeof mirrorSlides==='undefined'||!mirrorSlides[0]||typeof idx==='undefined'||idx!==25)return;
 if(s.back[0]){
  box.innerHTML='<div class="eyebrow">25 / МАТРИЦА ПРИЛИВА</div><h2>Две подлинные матрицы</h2><div class="result"><p>◆ Уровень пройден'+(ext.matrix25?' · Сумма: '+ext.matrix25:'')+'</p><p>Печать вахты: <strong>'+s.back[0].pin+'</strong></p><button class="primary" data-go="26">Слайд 26 →</button></div>';return;
 }
 const m=matrix25Model(s.ticket);let chosen=new Set(),busy=false;
 box.innerHTML='<style>.m25grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px;margin:16px 0}.m25card{min-width:0!important;padding:9px!important;background:#102234!important;border:1px solid #536e84!important;color:#c9dfed!important;text-align:center}.m25card[aria-pressed=true]{border:2px solid #8ceaf6!important;background:#244c5d!important}.m25cells{display:grid;grid-template-columns:repeat(4,1fr);gap:3px;margin:8px 0 2px}.m25cells span{background:#07131f;padding:5px 2px;font:600 13px monospace;color:#e8f4ff;text-align:center}.m25hints{padding:10px 24px;border:1px solid #516d80;background:#101d2c}.m25hints li{margin:8px 0}.m25submit{position:sticky;bottom:0;background:#111e2c;padding:12px;border:1px solid #516d80;z-index:2;display:flex;flex-wrap:wrap;gap:8px;align-items:end}.m25submit input{width:180px;max-width:100%}</style><div class="eyebrow">25 / ВАХТА III · ЧИСЛОВАЯ ЛАБОРАТОРИЯ</div><h2>Матрица прилива</h2><p class="quote">Тридцать две записи. Только две не были подменены.</p><p>Отыщи две матрицы 4 × 4, каждая из которых удовлетворяет всем четырём контрольным условиям. Отметь обе, затем сложи все 32 числа из двух выбранных матриц. Введи обычную десятичную сумму.</p><ol class="m25hints"><li>Сумма верхней строки равна <b>'+m.target[0]+'</b>.</li><li>Сумма главной диагонали (слева сверху вправо вниз) равна <b>'+m.target[1]+'</b>.</li><li>Сумма побочной диагонали (справа сверху влево вниз) равна <b>'+m.target[2]+'</b>.</li><li>Сумма четырёх углов равна <b>'+m.target[3]+'</b>.</li></ol><div class="m25grid" id="matrix25grid">'+m.boards.map((a,i)=>'<button type="button" class="m25card" data-m25="'+i+'" aria-pressed="false"><b>МАТРИЦА '+String(i+1).padStart(2,'0')+'</b><span class="m25cells">'+a.map(v=>'<span>'+v+'</span>').join('')+'</span></button>').join('')+'</div><form id="matrix25form" class="m25submit"><label>Общая сумма<input id="matrix25answer" inputmode="numeric" pattern="[0-9]+" autocomplete="off" required></label><button class="primary" type="submit">Проверить →</button><span id="matrix25count">Выбрано 0 / 2</span><div id="matrix25msg" role="status"></div></form>';
 q('matrix25grid').onclick=e=>{const b=e.target.closest('[data-m25]');if(!b||busy)return;const i=+b.dataset.m25;if(chosen.has(i)){chosen.delete(i);b.setAttribute('aria-pressed','false')}else if(chosen.size<2){chosen.add(i);b.setAttribute('aria-pressed','true')}else{q('matrix25msg').textContent='Сними одну из выбранных матриц.';return}q('matrix25count').textContent='Выбрано '+chosen.size+' / 2';q('matrix25msg').textContent=''};
 q('matrix25form').onsubmit=async e=>{e.preventDefault();if(busy)return;let reply=q('matrix25msg');if(chosen.size!==2||!m.valid.every(i=>chosen.has(i))||q('matrix25answer').value.trim()!==String(m.code)){reply.textContent='Контроль не сошёлся. Проверь обе матрицы и их полную сумму.';return}
 busy=true;try{const entry=matrix25Legacy(mirrorSlides[0],s.ticket[0],data.abc),next=await accept30(0,mirrorSlides[0],entry);if(ctx.state()!==owner||idx!==25)return;await loadFrame30(1,next);if(ctx.state()!==owner||idx!==25)return;s.back[0]=entry;ext.matrix25=String(m.code);ctx.save();ctx.show(25,false)}
 catch(err){console.error(err);reply.textContent='Не удалось открыть следующую запись. Попробуй снова.'}finally{busy=false}};
}

const hints70=[
 '',
 'Попробуй одну группу отдельно: 00100 = 4, поскольку горит лампа с весом 4. Затем найди букву с индексом 4 в таблице; так же обработай остальные группы.',
 'Увеличь изображение и сравни отдельные цветовые каналы. Меньший вес может содержать информацию, которую не видно на исходном снимке. Индексы в лоции считай с единицы.',
 'Сравнивай огни попарно: одинаковые дают 0, разные — 1. Переведи пять полученных битов в номер ячейки; уже открытые ряды показывают порядок чтения.',
 'Составь таблицу «время — номер буя — буква — цифра». Отсортируй по времени, но записывай цифры только с указанных вспышек.',
 'Отдельно выпиши адрес каждой буквы и саму букву. Переставляй буквы по адресам, а четыре цифры оставь в исходном порядке.',
 'Сначала отфильтруй похожие стёкла по четырём контрольным значениям, затем трафареты по числу отверстий в строках и столбцах. Оптические параметры вычисляй отдельно.',
 'Заполняй сначала строки или столбцы, где группы скал почти целиком занимают длину линии. После этого проверь пересечения с другими линиями.',
 'Представь шесть граней как пары противоположностей. После каждого перекатывания запиши верхнюю, нижнюю, северную и восточную грани, не обнуляя положение куба.',
 'Проверь, в каких из четырёх цепей нарушена чётность. Номер неисправной лампы должен принадлежать именно этим цепям. Сортируй строки по старой карте.',
 'Начни со строк, где число видимых крыш равно 1 или максимальному. Такие ограничения дают точные позиции самых высоких домов; только затем читай спираль.',
 'Используй журнал своих предыдущих ответов. Раздели буквенные части и печати, затем перестрой записи по последовательности буёв.',
 'Вернись к квадрату на негативе. В строке с разностями удобно назначить одному номеру переменную и выразить соседние через неё; проверь все варианты до 16.',
 'Составь две колонки переводов. Совпадение смысла, а не похожее написание, соединяет ленты. Порядок всегда задаёт польская сторона.',
 'Веди координаты после каждого отрезка. Выход за край не означает остановку: продолжай с противоположной стороны и записывай знак лишь после обоих шагов.',
 'Сравни не только корень слова, но и направление движения или положение. В венгерском это часто определяется концом слова; похожая форма может быть ложной.',
 'Разделяй данные левого и правого каналов и учитывай направление каждой записи. Не пытайся считывать одновременно высоту и цифру времени.',
 'Длину польского слова используй как номер строки, венгерского перевода — как номер столбца. Диграфы считай по правилу, указанному в карточке.',
 'Сделай черновик с пятью тактами. Для каждого имени и слова отметь возможные позиции, затем исключай повторения и противоречия.',
 'Прежде чем складывать точки, отрази венгерскую полосу целиком. В результате остаётся точка только там, где исходные два значения различаются.',
 'Сначала восстанови слова и порядок их архивных адресов. Во второй части работай с символьной решёткой и её проверками, не перебирая все ключи сейфа.',
 'Суммы левого и правого крыла — независимые координаты. Запиши их в таблицу; при чтении дневника игнорируй пробелы, но не диакритические знаки.',
 'Не читай четыре кадра в порядке их появления. Сначала определи их адреса и собери фрагменты одного знака, затем переходи к следующему.',
 'Сопоставь значения четырёх языков до заполнения квадрата. Ограничения на строки и столбцы аналогичны латинскому квадрату; Брайль применяй отдельно.',
 'Сначала восстанови порядок пар по печатям прошлых уровней. Для каждой буквы считай количество поднятых точек Брайля; это длина шага, а не номер буквы.',
 'Не складывай сразу все матрицы. Сравни сперва сумму верхней строки у каждой записи, отбрось несовпадения, затем проверь обе диагонали и углы.',
 'Последовательность действий надо отменять в обратном порядке. Сначала восстанови ориентацию стекла, отдельно отметь четыре угла, затем читай остальные знаки.',
 'Четыре контрольные отметки помогут отсеять ложные строки. Работай с одной подлинной строкой и одинаковой длиной битов; не теряй ведущие нули.',
 'У противоположных записей есть общий контроль. Найди пары между столбцами, вычеркни совпавшие и прочитай только требуемые уцелевшие строки.',
 'Каждый настоящий отрывок должен иметь один уникальный адрес. Если два источника говорят о разных позициях одного знака, запись подозрительна.',
 'Для исходных лент используй печати предыдущих вахт и контролируй порядок знаков. В дополнительном рубеже Base32 каждый новый символ умножает накопленное значение на 32, после чего прибавляется его индекс.',
 'Раздели табличку на числа и названия предметов. Первую часть прочитай числовым способом, а вторую переведи на английский.',
 'Составь пары польских слов и венгерских переводов по смыслу. В результат бери номера строк, а не сами слова.',
 'Первое аккадское слово обозначает число. Оно указывает одну и ту же позицию в каждой последующей группе.',
 'Используй указанную рядом со словом транслитерацию. Индекс отсчитывай от первой буквы, а не от внешне похожего готского знака.',
 'Греческие числа записаны буквенными значениями. Сначала вычисли числовые ответы пяти загадок, затем отыщи их буквенные записи.',
 'В таблице Морзе у каждой цифры ровно пять знаков. Раздели передачу на группы до перевода.',
 'Запись сделана с конца. Учитывай отдельно направление очередности групп и направление знаков внутри группы.',
 'Позывной станции — это фильтр. Сначала убери все строки с чужой меткой и лишь потом переводь оставшийся Морзе.',
 'Не объединяй сигналы двух цветов. Считай только выбранный цвет лампы, сохраняя порядок вспышек.',
 'Сравни архивные метки с расположением в схеме. Не доверяй порядку, в котором нашёл фрагменты. Для RSA проверь, выполняется ли e·d ≡ 1 по модулю φ(n).',
 'Проверяй контрольную чётность отдельно для каждой строки. Вектор задаёт ориентацию уцелевшего фрагмента, а нужен указанный цветовой канал.',
 'Направление чтения относится к целому сообщению. Сравни, что изменится, если читать последнюю позицию первой.',
 'Помехи за границами контрольных отметок не относятся к передаче. Оставь только содержимое между ними без лишних символов.',
 'Приведи частоты к герцам до сравнения. Период 5 мс нужно сначала перевести в секунды; амплитуда и фаза — отдельные условия, не частота.',
 'Посмотри первые байты файла в шестнадцатеричном редакторе и сравни с сигнатурой ZIP. Комментарий архива находится отдельно от распакованных файлов.',
 'Каждая фраза даёт ровно одну цифру. Решай четыре маленькие задачи независимо и записывай результаты в порядке произнесения.',
 'Достоверной считается подпись, которая проходит проверку предоставленным открытым ключом. Сам факт наличия блока подписи ещё ничего не гарантирует.',
 'Числительное в одном языке задаёт позицию, а инструкция на другом объясняет, как читать группы. Переведи их отдельно.',
 'У двух частей противоположные направления чтения. Не меняй порядок самих языковых блоков.',
 'В каждой строке скрыта кириллица. Отдели её от соседних языков и возьми только первую подходящую букву.',
 'Проверь все пути побега чёрного короля после предполагаемого хода. Мат означает, что он под шахом и не имеет ни одной законной защиты.',
 'У каждого элемента дома четырёхбитная группа. Переводи их по отдельности и соблюдай указанный порядок обхода.',
 'Наблюдай только остановки, не промежуточные положения стрелки. Циферблат использует двенадцать символов: после 9 идут буквы.',
 'У терминала три независимых источника. Записывай короткие фрагменты отдельно; в Lost Player сравни повторяющиеся позывные и время.',
 'Запомни не позиции кнопок, а контуры самих шести символов. После перестановки ищи те же формы последовательно.',
 'Клинопись рядом служит отвлекающим слоем. Выдели только китайские числительные и переведи их по одному.',
 'Внимательно сравни предметы последней секции: у нужного отсутствует деталь, общая для остальных.',
 'Обрати внимание на формулировку: иногда действие само нарушает условие. После запуска ожидания не трогай интерфейс.',
 'Вычитай цифры гаммы по отдельности; если разность отрицательна, прибавь 10. Только потом разбивай результат на пары.',
 'Сначала переведи двоичные адреса в номера и проверь печати по реестру. Каждая позиция должна встретиться только один раз. После сборки шифртекста следуй двум перестановкам.',
 'Сравнивай не значения переданных битов, а знаки измерительных баз. Оставь бит только в тех столбцах, где базы одинаковы.',
 'Сначала различи шифрование и цифровую подпись. Размер блока относится к блочному шифру, а не к подписи.',
 'У каждого столбца свой метод. Сначала расшифровывай только первый столбец и проверяй его сумму, затем переходи ко второму и третьему. Сравнения применяются к уже восстановленным буквам.',
 'У Base64 ограниченный алфавит и длина, кратная четырём. Подставляй допустимый символ и проверяй, получается ли осмысленное английское слово.',
 'Не применяй Цезаря ко всем таблицам. У Полибия координаты, у Виженера вычитание индексов, у перестановки порядок столбцов. Соединяй части в порядке их появления.',
 'Не вычисляй сумму или хеш всех 312 секретов по очереди. Сначала сузь номера по математическим условиям, затем проверь AES только оставшегося кандидата.',
 'Простое число имеет ровно два положительных делителя: единицу и себя. Единица сама по себе не простая.',
 'Сначала сравни короткие контрольные строки. Направление записи имеет смысл проверять только у подлинного разговора.',
 'В редакторе изображения смотри каналы отдельно и сравни младшие биты. Обычный фильтр яркости не всегда показывает скрытые цифры.',
 'Base64 — это кодировка, а не шифр с секретным ключом. Используй встроенный декодер, затем введи полученную строку без лишних пробелов.'
];
function hintMarkup70(n){
 const h=hints70[n];if(!h)return '';
 return '<details class="os-universal-hint" id="osHint70" style="display:block!important;border:1px solid rgba(123,162,183,.55);border-radius:8px;margin:18px 0 7px;padding:12px;background:rgba(13,37,48,.67)"><summary style="cursor:pointer;color:#a8e0f0;font-weight:600">Подсказка (необязательно)</summary><p style="font-size:.92em;line-height:1.55;margin-bottom:0">'+h+'</p></details>';
}
function appendHint70(n,override){
 const box=q('doc');if(!box||!hints70[n])return;
 if(q('osHint70'))q('osHint70').remove();
 const host=document.createElement('div');host.setAttribute('style','display:block!important');host.innerHTML=override?hintMarkup70(n).replace(hints70[n],override):hintMarkup70(n);box.append(host);
}

let guide17Original=[];
function blindLabels17(text){
 const pairs=[
 ['у поляка ушло три литеры. У венгерки тоже три','у первого наборщика ушло три литеры. У второго тоже три'],
 ['Польский набор определяет строку, венгерский — столбец.','Набор, к которому относится первое слово на полосе, определяет строку. Второй набор — столбец.'],
 ['поменяв языки осями. В этой кассе Венгрия задаёт строку, Польша — столбец.','поменяв наборы осями. В этой кассе второй набор задаёт строку, первый — столбец.'],
 ['Соедини польское слово на А с венгерским переводом на Б.','Соедини слово на А с его переводом на Б.'],
 ['В Гданьске положили стекло лицом вверх, в Будапеште — лицом вниз.','Первое стекло положили лицом вверх, второе — лицом вниз.'],
 ['отрази венгерскую полосу','отрази полосу второго оттиска'],
 ['Прежде чем складывать точки, отрази венгерскую полосу целиком.','Прежде чем складывать точки, отрази полосу второго оттиска целиком.'],
 ['Национальные знаки польского и венгерского Брайля здесь не нужны.','Национальные варианты Брайля здесь не нужны.'],
 ['Точное звучание польского sz и венгерского s немного различается.','Точное звучание sz из первого набора и s из второго немного различается.'],
 ['Польские sz, cz состоят из двух букв.','В первом наборе sz, cz состоят из двух букв.'],
 ['Венгерские cs, gy, ny, sz, ty, zs в данных словах считаются одной буквой.','Во втором наборе cs, gy, ny, sz, ty, zs в данных словах считаются одной буквой.'],
 ['Польские формы меняются','Формы первого набора меняются'],
 ['Венгерские окончания','Окончания второго набора'],
 ['Венгерский пример для сада','Пример для сада из второго набора'],
 ['венгерскую карточку','карточку второго набора'],
 ['Длину польского слова используй как номер строки, венгерского перевода — как номер столбца.','Длину слова первого набора используй как номер строки, его перевода из второго набора — как номер столбца.']
 ];
 let out=String(text);for(const [a,b] of pairs)out=out.split(a).join(b);
 out=out.replace(/\bPL\b/g,'А').replace(/\bHU\b/g,'Б');
 return out;
}
function restoreLanguageGuide17(){for(const [node,original] of guide17Original)node.nodeValue=original;guide17Original=[]}
function hideLanguages17(){
 const walk=(root,remember)=>{if(!root)return;
  if(typeof document.createTreeWalker==='function'){
   const it=document.createTreeWalker(root,4);let node;
   while((node=it.nextNode())){const old=node.nodeValue,newText=blindLabels17(old);if(newText!==old){if(remember)guide17Original.push([node,old]);node.nodeValue=newText}}
  }else if(root.childNodes){const visit=node=>{if(node.nodeType===3){const old=node.nodeValue,newText=blindLabels17(old);if(newText!==old){if(remember)guide17Original.push([node,old]);node.nodeValue=newText}}else for(const c of node.childNodes||[])visit(c)};visit(root)}
 };
 walk(q('doc'),false);walk(q('inside'),true);
}

function setupProto19(){
 const box=q('doc'),s=ctx.state(),j=6;
 if(typeof idx==='undefined'||idx!==19||typeof night==='undefined'||!night[j])return;
 q('lookup').hidden=true;
 if(s.night[j]){
  box.innerHTML='<div class="eyebrow">19 / ДВА ПРАЯЗЫКА</div><h2>След общего предка</h2><div class="result"><p>◆ Архивная запись восстановлена.</p><p><strong>'+s.night[j][0]+'</strong> · Печать '+s.night[j][1]+'</p><button class="primary" data-go="20">Слайд 20 →</button></div>';return
 }
 // Reconstructed numeral forms in a simplified scholarly transcription, W. P. Lehmann.
 const a=[['*oinos','G'],['*dwo-','A'],['*treies','S'],['*kwetwōr','2'],['*penkwe','2'],['*seks','0'],['*septm','1'],['*oktō','1']];
 const b=[['*ains','D'],['*twa-','N'],['*þreis','K'],['*fidwōr','6'],['*fimf','4'],['*sehs','3'],['*sibun','0'],['*ahto','8']];
 const left=[4,1,6,0,7,3,2,5],right=[1,7,3,5,0,6,4,2];
 box.innerHTML='<style>.p19table{width:100%;border-collapse:collapse}.p19table th,.p19table td{padding:9px;border:1px solid #536e84;text-align:left}.p19table th{background:#142c3d}.p19tag{font-family:monospace;color:#e3c682;white-space:nowrap}.p19row:nth-child(even){background:rgba(20,50,62,.45)}.p19strip{font-size:.92em;line-height:1.55}</style><div class="eyebrow">19 / АРХИВ РЕКОНСТРУКЦИЙ</div><h2>След общего предка</h2><p class="quote">Две письменные реконструкции. Восемь значений, но строки перепутаны.</p><p>Звёздочка означает, что форма реконструирована. В каждой колонке представлены восемь числительных. Сопоставь слова с одинаковым значением, расположи пары от меньшего к большему и соедини метки: сначала левая, затем правая.</p><table class="p19table"><thead><tr><th>Строка</th><th>Набор А</th><th>Набор Б</th></tr></thead><tbody>'+left.map((v,i)=>'<tr class="p19row"><td>'+(i+1)+'</td><td>'+a[v][0]+' <span class="p19tag">['+a[v][1]+']</span></td><td>'+b[right[i]][0]+' <span class="p19tag">['+b[right[i]][1]+']</span></td></tr>').join('')+'</tbody></table><p class="p19strip">Первые десять знаков: шесть латинских букв и четыре цифры. Следующие четыре — архивная печать. Последние две цифры — контрольная сумма всех цифр первых четырнадцати знаков.</p><details><summary>Научный справочник (по желанию)</summary><p>Использованы упрощённые формы по сравнительной таблице В. П. Лемана. <a href="https://lrc.la.utexas.edu/books/pgmc/6-semantics" target="_blank" rel="noopener noreferrer">Открыть академический справочник</a>.</p></details><form id="proto19form"><label>Все 16 знаков<input id="proto19answer" autocomplete="off" maxlength="24" required></label><button class="primary">Проверить →</button><div id="proto19msg" role="status"></div></form>';
 let busy=false;
 q('proto19form').onsubmit=async ev=>{ev.preventDefault();if(busy)return;const x=ascii(q('proto19answer').value),msg=q('proto19msg');if(!/^[A-Z]{6}\d{10}$/.test(x)){msg.textContent='Нужно шестнадцать знаков указанного формата.';return}
  const main=x.slice(0,10),pin=x.slice(10,14),check=x.slice(14);if(String([...x.slice(0,14)].filter(c=>/\d/.test(c)).reduce((n,c)=>n+Number(c),0)).padStart(2,'0')!==check){msg.textContent='Контрольная сумма не совпала.';return}
  busy=true;try{const next=await decode24(j,[main,pin]);if(ctx.state()!==s||idx!==19)return;night[j+1]=next;s.night[j]=[main,pin];ctx.save();ctx.show(19,false)}catch{msg.textContent='Пары или порядок неверны.'}finally{busy=false}
 };
}
function setupArchive20(){
 const box=q('doc'),s=ctx.state(),j=7;if(typeof idx==='undefined'||idx!==20||typeof night==='undefined'||!night[j])return;
 q('lookup').hidden=true;
 if(s.night[j]){box.innerHTML='<div class="eyebrow">20 / АРХИВ</div><h2>Архив переставленных слов</h2><div class="result"><p>◆ Восемь архивных записей восстановлены.</p><p>Последняя ступень — ключевой сейф.</p></div>';return}
 const words=[...(s.night[0]||[]).slice(0,2),...s.night.slice(1,7).map(x=>x[0])].map(v=>String(v).slice(0,6));
 if(words.length!==8)return;
 const shuffle=arr=>{const out=arr.slice();for(let i=out.length-1;i>0;i--){const j=rand(i+1);[out[i],out[j]]=[out[j],out[i]]}return out};
 const shuffled=shuffle(words.map(w=>{const a=shuffle([...w]);return a.join('')===w?a.slice(1).concat(a[0]).join(''):a.join('')}));
 box.innerHTML='<style>.archive20words{display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:7px;margin:12px 0}.archive20words span{border:1px solid #547985;padding:12px;text-align:center;background:#122d3e;color:#a6eccc;font:600 19px monospace;letter-spacing:2px}.archive20entry{display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:8px}.archive20entry input{width:100%;box-sizing:border-box}</style><div class="eyebrow">20 / АРХИВ</div><h2>Архив переставленных слов</h2><p>Восемь слов прежних записей рассыпались. В каждой карточке буквы одного слова перемешаны. Восстанови каждое слово и расположи их в первоначальном порядке: записи 01–08. Для сверки используй журнал предыдущих этапов.</p><div class="archive20words">'+shuffled.map(w=>'<span>'+w+'</span>').join('')+'</div><form id="archive20form"><div class="archive20entry">'+words.map((_,i)=>'<label>Запись '+String(i+1).padStart(2,'0')+'<input id="archive20word'+i+'" maxlength="6" autocomplete="off" spellcheck="false" required></label>').join('')+'</div><button class="primary">Восстановить архив</button><div id="archive20msg" role="status"></div></form>';
 for(let i=0;i<8;i++){const field=q('archive20word'+i);field.value=s.cells['archive20word'+i]||'';field.oninput=()=>{s.cells['archive20word'+i]=field.value;ctx.save()}}
 let busy=false;q('archive20form').onsubmit=async ev=>{ev.preventDefault();if(busy)return;const input=words.map((_,i)=>ascii(q('archive20word'+i).value));if(input.some((v,i)=>v!==words[i])){q('archive20msg').textContent='Одно или несколько слов стоят не на своём месте.';return}
  busy=true;try{const vals=atob('TU9TVEhJRFRFUkFaTU9TVHxaQVBBTEdZVUpUUzAzMzV8NjUxNQ==').toUpperCase().split('|'),next=await decode24(j,vals);if(ctx.state()!==s||idx!==20)return;night[j+1]=next;s.night[j]=vals;ctx.save();ctx.show(20,false)}catch{q('archive20msg').textContent='Не удалось открыть следующую архивную запись.'}finally{busy=false}
 };
}

function setupCoordinates21(){
 const box=q('doc'),s=ctx.state(),j=8;
 if(typeof idx==='undefined'||idx!==21||typeof night==='undefined'||!night[j])return;
 q('lookup').hidden=true;
 if(s.night[j]){
  box.innerHTML='<div class="eyebrow">21 / ЦИКАДА · КООРДИНАТЫ</div><h2>Крылья 3301</h2><div class="result"><p>◆ Подлинные координаты найдены.</p><button class="primary" data-go="22">Слайд 22 →</button></div>';return
 }
 const body=night[j].parts[0].body,svg=body.match(/<svg[\s\S]*?<\/svg>/)?.[0];
 if(!svg)return;
 const weights={330:1,278:2,226:4,174:8,470:1,522:2,574:4,626:8};
 const circles=[...svg.matchAll(/<circle cx="(330|278|226|174|470|522|574|626)" cy="\d+" r="9" fill="#(ffcc7e|0b1e29)"/g)];
 if(circles.length!==96)return;
 let X=0,Y=0;for(const [,cx,fill] of circles){if(fill==='ffcc7e'){if(+cx<400)X+=weights[cx];else Y+=weights[cx]}}
 const sites=['YouTube','ВКонтакте','Wikipedia','Google','GitHub','OpenStreetMap','NASA','Reddit','Twitch','Apple','Microsoft','Bing','Mozilla','Internet Archive','Britannica','Steam','Discord','Instagram','Facebook','Telegram','GitLab','Stack Overflow','W3Schools','MDN','Wolfram','Duolingo','Khan Academy','Coursera','edX','BBC','Reuters','AP','Google Maps','Flickr','Vimeo','Dailymotion','Pinterest','Tumblr','SoundCloud','Bandcamp','Deezer','Spotify','Netflix','IMDb','Letterboxd','Goodreads','Project Gutenberg','Wikidata','Wikimedia Commons','Wiktionary','OpenLibrary','GitHub Pages','WordPress','Medium','Blogger','Notion','Trello','Figma','Canva','Dropbox','OneDrive','Google Drive','Yandex'];
 const cards=[{x:X,y:Y,correct:true},{x:Y,y:X,correct:true},{x:X+1,y:Y,broken:true},{x:X,y:Y+1,broken:true},{x:Y+1,y:X,broken:true},{x:Y,y:X+1,broken:true}];
 const seen=new Set(cards.map(v=>v.x+','+v.y));
 for(let row=0;row<8&&cards.length<64;row++)for(let col=0;col<8&&cards.length<64;col++){
  const x=X+row-3,y=Y+col-3,key=x+','+y;if(seen.has(key))continue;seen.add(key);cards.push({x,y,site:sites[cards.length-6]})
 }
 for(let i=cards.length-1;i>0;i--){const j=rand(i+1);[cards[i],cards[j]]=[cards[j],cards[i]]}
 box.innerHTML='<style>.coord21grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:8px;margin:12px 0;max-height:480px;overflow:auto;padding:6px;border:1px solid #536e84}.coord21card{margin:0!important;padding:15px 6px!important;min-width:0!important;background:#11263d!important;border:1px solid #536e84!important;color:#cbe9ef!important;font:600 16px monospace}.coord21card:hover,.coord21card:focus-visible{border-color:#f5d487!important;background:#244052!important}.coord21wing svg{display:block;width:100%;max-width:780px;height:auto;margin:auto}</style><div class="eyebrow">21 / ЦИКАДА · КООРДИНАТЫ</div><h2>Крылья 3301</h2><p class="quote">Шестьдесят четыре направления. Два пути ведут к следующей записи; достаточно одного.</p><div class="coord21wing">'+svg+'</div><p>Сложи веса всех светлых точек левого крыла во всех двенадцати рядах — это X. Отдельно сложи веса правого крыла — это Y. Допускается обычный порядок (X; Y) или зеркальный (Y; X). Из шести близких направлений четыре повреждены.</p><p class="fine">Ложные направления могут привести к имитации популярных сайтов. Выходить из игры не требуется.</p><div class="coord21grid" id="coord21grid">'+cards.map((v,i)=>'<button type="button" class="coord21card" data-coord21="'+i+'">('+v.x+' ; '+v.y+')</button>').join('')+'</div><div id="coord21msg" role="status"></div>';
 let busy=false;q('coord21grid').onclick=async ev=>{const el=ev.target.closest('[data-coord21]');if(!el||busy)return;const card=cards[+el.dataset.coord21],msg=q('coord21msg');if(!card)return;
  if(!card.correct){msg.innerHTML='<div class="oscard"><div class="eyebrow">'+(card.broken?'ПОВРЕЖДЁННЫЙ МАРШРУТ':'ЛОЖНЫЙ МАРШРУТ')+'</div><h3>'+(card.broken?'ОШИБКА СОЕДИНЕНИЯ':card.site)+'</h3><p>'+(card.broken?'Линия повреждена. Попробуй другое направление.':'Координаты открыли не следующий слайд.')+'</p><button id="coord21back" type="button">Вернуться к координатам</button></div>';q('coord21back').onclick=()=>{msg.textContent='';q('coord21grid').scrollIntoView?.({block:'center'})};return}
  busy=true;msg.textContent='Координаты подтверждены. Открываю следующую запись…';try{const vals=atob('U0tSWllETE8yNDEzfDQyMjY=').split('|'),next=await decode24(j,vals);if(ctx.state()!==s||idx!==21)return;night[j+1]=next;s.night[j]=vals;ctx.save();ctx.show(22,true)}catch{msg.textContent='Связь не установлена. Повтори попытку.'}finally{busy=false}
 };
}

function setupChannel22(){
 const box=q('doc'),s=ctx.state(),j=9;
 if(typeof idx==='undefined'||idx!==22||typeof night==='undefined'||!night[j])return;
 q('lookup').hidden=true;clearInterval(timerId);
 if(s.night[j]){
  box.innerHTML='<div class="eyebrow">22 / КАНАЛ 0 · 0</div><h2>Канал Крипера</h2><div class="result"><p>◆ Передача восстановлена.</p><p><strong>'+s.night[j][0]+'</strong> · Печать '+s.night[j][1]+'</p><button class="primary" data-go="23">Слайд 23 →</button></div>';return
 }
 const asset='assets/channel-22.wav',src=window.os70Asset?window.os70Asset(asset):asset;
 box.innerHTML='<style>.c22terminal{border:2px solid #516d58;background:#030a07;color:#9be0af;padding:14px}.c22glitch{margin:12px 0;padding:16px;background:#020704;border:1px solid #2f5440;font:700 clamp(16px,3vw,25px)/1.8 monospace;letter-spacing:4px;overflow-wrap:anywhere;white-space:pre-wrap;min-height:130px;color:#8cdfa5}.c22tiny{color:#93b7a3;font-size:.8rem}</style><div class="eyebrow">22 / КАНАЛ 0 · 0</div><h2>Канал Крипера</h2><p class="quote">Четыре кадра на один сигнал. Текст всё время меняется. Неповреждённая передача осталась в звуковой дорожке.</p><div class="c22terminal"><div class="c22tiny">ПЕРЕХВАТ / НЕСТАБИЛЬНАЯ ТЕЛЕТАЙПНАЯ ЛЕНТА</div><pre id="c22glitch" class="c22glitch" aria-hidden="true"></pre><p>Экран не хранит ключ. Скачай или прослушай запись: сначала идут два знака адреса, затем пауза и один знак сообщения. Пакеты перемешаны; запись с адресом 00 содержит четырёхзначную печать.</p><audio id="c22audio" controls preload="metadata" style="width:100%" src="'+src+'"></audio><p><a class="osbutton" download="channel-22.wav" href="'+src+'">Скачать WAV</a></p><p class="c22tiny">12 архивных пакетов и одна служебная запись. Звук не запускается автоматически.</p></div><form id="c22form"><label>Сообщение · 8 латинских букв и 4 цифры<input id="c22word" maxlength="24" autocomplete="off" required></label><label>Печать · 4 цифры<input id="c22pin" maxlength="4" inputmode="numeric" required></label><button class="primary">Проверить передачу →</button><div id="c22msg" role="status"></div></form>';
 q('c22audio').volume=.8;
 const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789▒░▓·#',glitch=q('c22glitch');
 const pulses=[true,false,true,true,true,false,false,true,false,false,false];let pulseIndex=0,wasOn=false;
 function paint(){if(!glitch.isConnected){clearInterval(timerId);return}const on=pulses[pulseIndex++%pulses.length];if(on&&!wasOn)glitch.textContent=Array.from({length:3},()=>Array.from({length:22},()=>alphabet[rand(alphabet.length)]).join('')).join('\n');else if(!on)glitch.textContent='';wasOn=on}
 paint();if(!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)timerId=setInterval(paint,610);
 const word=q('c22word'),pin=q('c22pin');word.value=s.cells.c22word||'';pin.value=s.cells.c22pin||'';
 word.oninput=()=>{s.cells.c22word=word.value;ctx.save()};pin.oninput=()=>{s.cells.c22pin=pin.value;ctx.save()};
 let busy=false;q('c22form').onsubmit=async ev=>{ev.preventDefault();if(busy)return;const x=ascii(word.value),p=pin.value.trim(),msg=q('c22msg');if(!/^[A-Z]{8}\d{4}$/.test(x)||!/^\d{4}$/.test(p)){msg.textContent='Проверь формат сообщения и четырёхзначной печати.';return}
  busy=true;try{const next=await decode24(j,[x,p]);if(ctx.state()!==s||idx!==22)return;q('c22audio')?.pause?.();night[j+1]=next;s.night[j]=[x,p];ctx.save();ctx.show(22,false)}catch{msg.textContent='Передача не совпала. Проверь порядок пакетов.'}finally{busy=false}
 };
}

// The opening watch teaches the core puzzles without an additional map gate.
let openingMapPatched=false;
function simplifyOpeningWatch(i){
 if(!openingMapPatched){
  const oldDevice=device,oldReady=readyCourse,oldCourse=courseOK;
  device=function(stage){if(stage>=1&&stage<=12)return;return oldDevice(stage)};
  readyCourse=function(stage,reply){if(stage>=1&&stage<=12)return true;return oldReady(stage,reply)};
  courseOK=function(stage){if(stage>=1&&stage<=12)return true;return oldCourse(stage)};
  const manual=q('manual');if(manual){manual.innerHTML=manual.innerHTML.replace('В каждой передаче две части. Найди ответ по материалам дела и нанеси путь на карту. Программа проверяет их вместе. Если связь не установлена, проверь обе части.','На уровнях 1–12 достаточно решить основную головоломку и ввести ответ. Начиная со второй вахты, когда показан пеленгатор, дополнительно нанеси путь на карту.').replace('Номер вахты и сигналы на карте меняются.','Номер вахты и сигналы поздних карт меняются.')}
  openingMapPatched=true;
 }
 if(i>=0&&i<12){
  q('bearing')?.remove();
  const form=q('form');if(form&&typeof form.onsubmit==='function'){
   const check=form.onsubmit;form.onsubmit=async function(e){await check.call(this,e);const reply=q('reply');if(reply?.textContent===miss)reply.textContent='Ответ не принят. Проверь решение головоломки.'};
  }
 }
}
function add(i){
 simplifyOpeningWatch(i);
 restoreLanguageGuide17();
 q('doc')?.classList?.remove('opt6locked');
 if(q('osoldextra'))q('osoldextra').remove();
 const state=ctx.state(),ext=ctx.extra();
 if(i===25){setupMatrix25();appendHint70(25);return}
 if(i===5&&!state.sol[5])setupOptics6();
 if(i===12&&state.sol.length===12)steg(12);
 if(i===15&&state.night[2])steg(15);
 if(i===18){const value=ext[18]??='1709';ctx.save();shell('Запись на обороте','<p>На границе ленты: <span style="color:#56758a;letter-spacing:.3em">'+value+'</span>. Сохрани, она пригодится на рубеже.</p>')}
 if(i===19){setupProto19();return}
 if(i===20){setupArchive20();if(state.night[7])setVault();appendHint70(20,'Восстанови слова по журналу старых записей, затем используй условия символьной решётки и сейфа.');return}
 if(i===21){setupCoordinates21();appendHint70(21,'Светлые точки на двух крыльях нужно складывать отдельно: получатся две координаты.');return}
 if(i===30&&state.back?.length===6)aes30();
 addHidden40(i);
 appendHint70(i<12?i+1:i===12?12:i,i===12?'В дополнительном испытании данные спрятаны в младшем бите указанного цветового канала. Используй переключатель каналов.':undefined);
 if(i===17)hideLanguages17();
 if(i===22){setupChannel22();appendHint70(22,'Различай короткие и длинные звуки. Длинные паузы разделяют адрес, знак и соседние пакеты.');return}
}
if(window.OS70?.show){const show70=window.OS70.show;window.OS70.show=function(...args){restoreLanguageGuide17();return show70.apply(this,args)}}
return {attach:c=>ctx=c,add,hintMarkup:hintMarkup70,blindLabels17,restoreLanguageGuide17}
})();
