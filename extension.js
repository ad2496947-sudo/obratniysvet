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
  panel(clue(d));if(n===70)q('oscertificate').onclick=()=>download('Obratny-svet-certificate.txt',new Blob(['ОБРАТНЫЙ СВЕТ\nЛокальное прохождение 70 этапов\n'+new Date().toISOString()+'\nНе является публично подтверждённым результатом.'],{type:'text/plain'}));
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
 case 'final':panel(clue(d)+'<p class="tiny">Серверное подтверждение и Discord будут отдельной интеграцией; не размещай секреты в публичном репозитории.</p>');break;
 }
}
function arcade(n,d){
 panel('<div class="osarcade"><div class="eyebrow">DEAD TERMINAL / 1987</div><h3>三 / ТРИ СИГНАЛА</h3><div id="arcmsg"></div><div id="arcarea"></div></div>');
 const done={};let room=1;let sector=0;
 function main(){q('arcmsg').textContent='Фрагменты: '+Object.values(done).join(' · ');q('arcarea').innerHTML=buttons([['maze','Maze 100'],['sector','Dead Sector'],['lost','Lost Player']])}
 function maze(){q('arcarea').innerHTML='<h3>Комната '+room+' / 100</h3><p>Маршрут задне чисел: +9, +10, +9, +10. Начало 1.</p>'+buttons([['m9','+9'],['m10','+10'],['m1','+1'],['back','Назад']])}
 function sectorGame(){q('arcarea').innerHTML='<div class="oscorridor"><h3>DEAD SECTOR / '+sector+'</h3><div class="osdoor">▥</div></div><p>Над безопасными дверьми номера простых чисел: сначала 2, затем 3, затем 5.</p>'+buttons([['s2','Дверь 2'],['s3','Дверь 3'],['s4','Дверь 4'],['s5','Дверь 5'],['back','Назад']])}
 function lost(){q('arcarea').innerHTML='<h3>LOST PLAYER / Таблица</h3><p>Последние цифры очков игроков с одинаковой фамилией: прочти сверху вниз.</p><table class="ostable"><tr><td>LIN_A</td><td>182</td></tr><tr><td>FAX</td><td>553</td></tr><tr><td>LIN_B</td><td>674</td></tr></table><input id="lostinput" placeholder="Две цифры"><button data-choice="lostok">Проверить</button><button data-choice="back">Назад</button>'}
 let mIndex=0;
 q('arcarea').onclick=e=>{let v=e.target.closest('[data-choice]')?.dataset.choice;if(!v)return;if(v==='maze'){room=1;mIndex=0;maze()}else if(v==='sector'){sector=0;sectorGame()}else if(v==='lost'){lost()}else if(v==='back'){main()}else if(v.startsWith('m')){const a=+v.slice(1);if(a!==[9,10,9,10][mIndex]){room=1;mIndex=0;maze();return}room+=a;mIndex++;if(mIndex===4){done.maze='19';main()}else maze()}else if(v.startsWith('s')){const a=+v.slice(1);if(a!==[2,3,5][sector])sector=0;else sector++;if(sector===3){done.sector='87';main()}else sectorGame()}else if(v==='lostok'){if(q('lostinput').value.trim()==='24'){done.lost='24';main()}}};
 form(n,d,async a=>Object.keys(done).length===3&&norm(a)==='198724');main()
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
 const owner=generation, num=1+rnd(312),mode=1+rnd(modeCount),code=''+(100000+rnd(900000));
 const candidates=Array.from({length:312},()=>randomHex(39));
 const secret=candidates[num-1],raw=await crypto.subtle.digest('SHA-256',bytes(secret+'|'+mode));
 const key=await crypto.subtle.importKey('raw',raw,{name:'AES-GCM'},false,['encrypt','decrypt']);
 const iv=crypto.getRandomValues(new Uint8Array(12));const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,bytes(code));
 if(owner!==generation)return;
 panel('<p>Ключей: 312 / режимов: '+modeCount+'</p><ol><li>Индекс лежит в десятке '+Math.floor((num-1)/10)+'</li><li>Остаток индекса при делении на 10: '+(num%10)+'</li><li>Индекс по модулю 7: '+(num%7)+'</li><li>Режим: десяток '+Math.floor((mode-1)/10)+'</li><li>Последняя цифра режима: '+(mode%10)+'</li><li>Контроль: остаток суммы индекса и режима по 13 равен '+((num+mode)%13)+'</li></ol><label>Кандидат<select id="vcand">'+candidates.map((x,i)=>'<option value="'+(i+1)+'">'+(i+1)+' / '+x+'</option>').join('')+'</select></label><label>Режим<input id="vmode" type="number" min="1" max="'+modeCount+'" value="1"></label><pre>IV '+hex(iv)+'\nCT '+hex(cipher)+'</pre><button type="button" id="vdecode">Декодировать</button>');
 q('vdecode').onclick=async()=>{let i=+q('vcand').value,m=+q('vmode').value;try{const k=await crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',bytes(candidates[i-1]+'|'+m)),{name:'AES-GCM'},false,['decrypt']);const p=await crypto.subtle.decrypt({name:'AES-GCM',iv},k,cipher);say('Получен ключ: '+new TextDecoder().decode(p))}catch{say('Комбинация отвергнута.')}};
 form(n,d,a=>q('vcand').value===String(num)&&+q('vmode').value===mode&&a.trim()===code)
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
