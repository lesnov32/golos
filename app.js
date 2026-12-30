const names=['Андрей','Мария','Сергей'], years=['8 лет','5 лет','12 лет'], chats=[[],[],[]]
const icon=name=>'<i data-lucide="'+name+'"></i>'
const refresh=()=>lucide.createIcons()
function show(html){
 bodybox.innerHTML=html
 refresh()
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
document.addEventListener('click',e=>{if(!e.target.closest('.menu'))document.querySelector('nav').classList.remove('open')})
function person(i){
 return '<span class="avatar a'+i+'"></span><span><strong>'+names[i]+'</strong><small class="years">'+years[i]+' трезвости</small></span>'
}
function draw(){
 cards.replaceChildren()
 names.forEach((name,i)=>{
 const el=document.createElement('article')
 el.innerHTML=`<button class="person" onclick="profile(${i})">${person(i)}</button>
 <p>«${i===3?lines[i].slice(0,100).replaceAll('<','&lt;'):lines[i].split('. ').slice(1,3).join('. ').replace(/[.]+$/, '')}…»</p>
 <div class="player"><button class="play" aria-label="Слушать">${icon('play')}</button>
 <div class="wave">${Array.from({length:54},(_,n)=>'<span style="height:'+(5+Math.abs(Math.sin(n*3.8+i)*Math.cos(n*.16+i))*31)+'px"></span>').join('')}<input type="range" min="0" max="100" value="0" aria-label="Позиция записи"></div><time>0:16</time></div>
 <audio preload="metadata"></audio><details><summary>Читать расшифровку</summary></details>
 <button class="outline" onclick="chat(${i})">${icon('message-circle')}Написать</button>`
 const get=s=>el.querySelector(s), audio=get('audio'),btn=get('.play'),slider=get('input')
 audio.src=i<3?i+'.mp3':demoURL
 btn.onclick=async()=>{
 if(!audio.paused)return audio.pause()
 document.querySelectorAll('audio').forEach(a=>a.pause())
 try{await audio.play()}catch{show('Не удалось открыть аудио. Попробуй другую запись.')}
 }
 audio.onplay=audio.onpause=()=>{
 btn.innerHTML=icon(audio.paused?'play':'pause')
 btn.ariaLabel=audio.paused?'Слушать':'Пауза'
 refresh()
 }
 slider.oninput=()=>{if(audio.duration)audio.currentTime=slider.value*audio.duration/100}
 audio.ontimeupdate=audio.onloadedmetadata=()=>{
 if(!isFinite(audio.duration))return
 const t=Math.floor(audio.duration-audio.currentTime)
 get('time').textContent=Math.floor(t/60)+':'+String(t%60).padStart(2,'0')
 slider.value=audio.currentTime/audio.duration*100
 el.querySelectorAll('.wave span').forEach((s,j)=>s.style.background=j/54<slider.value/100?'#216451':'')
 }
 get('details').append(lines[i])
 cards.append(el)
 })
 refresh()
}
topic.onchange=()=>[...cards.children].forEach((el,i)=>{
 const hide=topic.selectedIndex&&topic.selectedIndex!==i+1
 el.style.display=hide?'none':'flex'
 if(hide)el.querySelector('audio').pause()
})
function profile(i){
 show(`<div class="person">${person(i)}</div><p></p><button class="solid" onclick="chat(${i})">Написать анонимно</button>`)
 bodybox.querySelector('p').textContent=lines[i]
}
function chat(i){
 show(`<h2>${names[i]}</h2><p class="note">Ответ на вступление · Демо. Наставник не получит сообщение. До перезагрузки страницы текст виден в этой вкладке. Не вводи личные данные.</p><div id="thread"></div>
 <form><textarea maxlength="1500" required aria-label="Сообщение" placeholder="Можно начать с простого «Привет»"></textarea>
 <button class="solid">Отправить в демо</button></form>
 <button onclick="contacts(${i})">Предложить обмен контактами</button><button onclick="chats[${i}]=[];inbox()">Очистить диалог</button>`)
 chats[i].forEach(msg=>{const p=document.createElement('p');p.className='bubble';p.textContent=msg;thread.append(p)})
 bodybox.querySelector('form').onsubmit=e=>{
 e.preventDefault()
 const msg=e.target.elements[0].value.trim()
 if(msg){chats[i].push(msg);chat(i);modal.scrollTop=modal.scrollHeight}
 }
}
function contacts(i){
 show(`<h2>Обмен контактами</h2><p>Только по взаимному согласию. Личный аккаунт может раскрыть твоё имя. В демо можно отправить пример запроса без настоящих данных.</p><button class="solid" id="invite">Предложить обмен</button><button onclick="chat(${i})">Назад</button>`)
 invite.onclick=()=>{chats[i].push('Запрос на обмен контактами · Ожидает согласия (демо)');chat(i)}
}
function inbox(){
 show('<h2>Мои диалоги</h2>'+(chats.some(a=>a.length)?'':'<p>Пока сообщений нет. Выбери наставника, чтобы начать диалог.</p>')+names.map((n,i)=>`<button class="outline" onclick="chat(${i})">${n} · ${chats[i].length||'Начать диалог'}</button>`).join(''))
}
function about(){
 show('<h2>Как это работает</h2><p>1. Выбери тему или послушай вступления наставников.</p><p>2. Нажми «Читать расшифровку», если удобнее читать.</p><p>3. Нажми «Написать», чтобы попробовать анонимный диалог.</p><p>Это прототип с вымышленными историями и синтетическими голосами. Живых консультантов здесь нет. Поддержка равных не заменяет медицинскую помощь.</p><button class="solid" onclick="modal.close();location.hash=\'stories\'">К историям</button>')
}
function helpNow(){
 show('<h2>Мне сейчас тяжело</h2><p>При судорогах, галлюцинациях, спутанности сознания, потере сознания или трудностях с дыханием немедленно вызови экстренную помощь.</p><a class="solid" href="tel:112">Позвонить 112 в России</a><p>В другой стране звони по местному номеру экстренной помощи. Резкая отмена алкоголя при зависимости может быть опасна. Обратись за медицинской помощью.</p><p>Если можешь, попроси близкого человека побыть рядом. Этот сайт демонстрационный, здесь никто не ответит.</p><button class="outline" id="listen">Послушать Андрея</button>')
 listen.onclick=()=>{modal.close();topic.selectedIndex=0;topic.onchange();location.hash='stories';let a=cards.querySelector('audio');if(a.paused)cards.querySelector('.play').click()}
}
let demoURL
function studio(){
 show(`<h2>Кабинет наставника</h2><p>Попробуй добавить вступление. Запись видна только в этой вкладке до обновления страницы. Используй тестовые данные.</p>
 <form>Псевдоним<input required maxlength="20" pattern="[а-яА-ЯёЁa-zA-Z -]+" title="Буквы, пробел и дефис">
 Аудиозапись<input type="file" accept="audio/*" required>
 Расшифровка<textarea required maxlength="2000"></textarea><button class="solid">Показать в каталоге</button></form>`)
 bodybox.querySelector('form').onsubmit=e=>{
 e.preventDefault()
 const [n,f,t]=e.target.elements
 if(!n.value.trim()||!t.value.trim())return
 if(demoURL)URL.revokeObjectURL(demoURL)
 demoURL=URL.createObjectURL(f.files[0])
 names[3]=n.value.trim();years[3]='Демо · история';lines[3]=t.value.trim();chats[3]=[]
 modal.close();topic.selectedIndex=0;draw();cards.lastChild.scrollIntoView()
 }
}
draw()
