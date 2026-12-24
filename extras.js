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
 const sec=shell('Ключевой сейф 312 × 154','<p>48 048 сочетаний. Список меняется при возвращении до принятия правильного решения. RSA-проверка — отдельный этап релиза; здесь секреты по 256 бит и реальное AES-GCM.</p><div id="osvaultready">Создание шифротекста…</div>'+formHTML());
 const raw=await crypto.subtle.digest('SHA-256',bytes(secrets[index-1]+'|'+mode)),iv=crypto.getRandomValues(new Uint8Array(12));const key=await crypto.subtle.importKey('raw',raw,{name:'AES-GCM'},false,['encrypt']);const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,bytes(code));
 if(owner!==ctx.state()||!sec.isConnected)return;
 q('osvaultready').innerHTML='<ol><li>Индекс: десяток '+Math.floor((index-1)/10)+'</li><li>Последняя цифра '+index%10+'</li><li>Проверка по модулю 7: '+index%7+'</li><li>Режим: десяток '+Math.floor((mode-1)/10)+'</li><li>Последняя цифра режима '+mode%10+'</li><li>Сумма по модулю 13: '+((index+mode)%13)+'</li></ol><label>Ключ<select id="osvselect">'+secrets.map((s,i)=>'<option value="'+(i+1)+'">'+(i+1)+' / '+s+'</option>').join('')+'</select></label><label>Режим<input id="osvmode" type="number" min="1" max="154" value="1"></label><pre>IV '+hex(iv)+'\nCT '+hex(cipher)+'</pre><button id="osvdec" type="button">Расшифровать</button>';
 q('osvdec').onclick=async()=>{try{const i=+q('osvselect').value,m=+q('osvmode').value,k=await crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',bytes(secrets[i-1]+'|'+m)),{name:'AES-GCM'},false,['decrypt']);const p=await crypto.subtle.decrypt({name:'AES-GCM',iv},k,cipher);q('osoldreply').textContent='Получен фрагмент: '+new TextDecoder().decode(p)}catch{q('osoldreply').textContent='Не тот ключ или режим.'}};
 q('osoldform').onsubmit=e=>{e.preventDefault();if(+q('osvselect').value===index&&+q('osvmode').value===mode&&q('osoldanswer').value.trim()===code)finish(n,code);else q('osoldreply').textContent='Сочетание отвергнуто.'}
}
async function aes30(){
 const extra=ctx.extra();if(extra[30])return result(30,extra[30],31);
 if(![12,15,20].every(n=>extra[n])){shell('AES — первый рубеж','<p>Нужно собрать фрагменты на 12-м, 15-м и 20-м, а также метку 18-го.</p><button data-go="12">12 →</button><button data-go="15">15 →</button><button data-go="18">18 →</button><button data-go="20">20 →</button>');return}
 if(!extra[18]){shell('AES — первый рубеж','<p>Не хватает скрытой метки из 18-й записи.</p><button data-go="18">Уровень 18 →</button>');return}
 let owner=ctx.state(),secret=[12,15,18,20].map(n=>extra[n]).join(''),code=String(1000+rand(9000));const sec=shell('AES — первый промежуточный рубеж','<p>Adventure and Encryption Standard. Соедини четыре фрагмента строго в порядке 12, 15, 18, 20. Из этого материала получается ключ AES-256.</p><div id="os30aes">Подготовка...</div>'+formHTML());
 let iv=crypto.getRandomValues(new Uint8Array(12));const k=await crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',bytes(secret)),{name:'AES-GCM'},false,['encrypt','decrypt']);const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},k,bytes(code));if(owner!==ctx.state()||!sec.isConnected)return;
 q('os30aes').innerHTML='<pre>IV '+hex(iv)+'\nCT '+hex(cipher)+'</pre><button id="os30dec" type="button">Расшифровать введённым секретом</button>';
 q('os30dec').onclick=async()=>{try{let x=q('osoldanswer').value.replace(/\s/g,''),key=await crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',bytes(x)),{name:'AES-GCM'},false,['decrypt']);let p=await crypto.subtle.decrypt({name:'AES-GCM',iv},key,cipher);q('osoldreply').textContent='Расшифрованный код: '+new TextDecoder().decode(p)}catch{q('osoldreply').textContent='Не тот секрет.'}};
 q('osoldform').onsubmit=e=>{e.preventDefault();if(q('osoldanswer').value.trim()===code)finish(30,code);else q('osoldreply').textContent='Введи расшифрованный код.'}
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
