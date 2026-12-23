const items=[
 ['Пепперони','Пикантная пепперони, моцарелла и томатный соус',490],
 ['Маргарита','Спелые томаты, моцарелла, базилик и томатный соус',390],
 ['Четыре сыра','Моцарелла, пармезан, чеддер, дорблю и сливочный соус',550]
];
const sizes=[25,30,35], extra=[0,150,280], key='forno.cart.v1';
let cart={},memoryOnly=false,receipt=null;
try{
 const raw=JSON.parse(localStorage.getItem(key)||'{}');
 for(const [id,n] of Object.entries(raw))
  if(/^[0-2]-[0-2]$/.test(id)&&Number.isSafeInteger(n)&&n>0&&n<=99)cart[id]=n;
}catch{cart={}}
function save(){
  try{localStorage.setItem(key,JSON.stringify(cart));memoryOnly=false}
  catch{memoryOnly=true}
}
function total(){
  return Object.entries(cart).reduce((sum,[id,n])=>{
    const [i,s]=id.split('-');
    return sum+n*(items[i][2]+extra[s])},0);
}
function change(id,delta){
  const n=(cart[id]||0)+delta;
  if(n>99)return alert('Максимум 99 штук одного вида');
  if(n>0)cart[id]=n;
  else delete cart[id];
  save();
  render(); return true;
}
function pizza(i){
 let art='<circle r="98" fill="#c6692e"/><circle r="95" fill="#f3af52"/><circle r="86" fill="#b63a19"/><circle r="83" fill="#ffda82"/>';
 for(let k=0;k<110;k++){
  const a=k*137.5,r=Math.sqrt(k)*8.8;
  art+='<ellipse transform="rotate('+a+')" cy="'+r+'" rx="'+(2+k%6)+'" ry="3" fill="'+(k%2?'#a53913':'#fff8cb')+'" opacity=".32"/>'
 }
 for(let k=0;k<15;k++){
  let r=k<10?64:k<14?32:0;
  art+='<g transform="rotate('+(k<10?k*36:k*90+15)+') translate(0 '+r+')">'+[
   '<circle r="15" fill="#a82616"/><circle r="13" fill="#ce4021"/><path d="M-6 2l4 4M3 -6l4 3M5 6l2 -2" stroke="#f08c57" stroke-width="3"/>',
   '<circle r="16" fill="#ec5230"/><circle r="11" cx="7" cy="5" fill="#fff3cd"/><path d="M0 0Q-22 5 -14 -14Q1 -13 0 0" fill="#39703a"/>',
   '<rect x="-13" y="-13" width="23" height="23" rx="6" fill="#fff1bc"/><path d="M-3 -5L18 6L0 15Z" fill="#efa627"/><circle cx="-10" r="4" fill="#808359"/>'
  ][i]+'</g>'
 }
 return '<svg viewBox="-101 -101 202 202" aria-hidden="true">'+art+'</svg>'
}
const main=document.querySelector('main'),btn=(href,t)=>'<a class="btn" href="#'+href+'">'+t+'</a>';
const banner=(tag,title,sub)=>'<div class="hero"><div><span class="tag">'+tag+'</span><strong>'+title+'</strong>'+sub+'</div><div class="stamp">Forno<br>Pizza</div></div>';
const back='<a class="back" href="#menu">← В меню</a>';
const bill=(action)=>'<aside><h2>Ваш заказ</h2>'+Object.entries(cart).map(([id,n])=>'<p>'+items[id[0]][0]+' · '+sizes[id[2]]+' см × '+n+'</p>').join('')+'<div class="row"><b>Итого</b><b>'+total()+' ₽</b></div>'+action+'</aside>';
function render(){
 let [page,j]=location.hash.slice(1).split('/');
 let count=Object.values(cart).reduce((a,b)=>a+b,0);
 document.querySelector('nav').innerHTML='<a class="logo" href="#menu">Forno.</a><a href="#info">Доставка</a>'+btn('cart','Корзина · '+count);
 if(page==='pizza'&&/^[012]$/.test(j)){
  const [name,desc,price]=items[j];
  main.innerHTML=back+'<div class="split"><div class="food">'+pizza(j)+'</div><aside><h1>'+name+'</h1><p>'+desc+'</p><label>Диаметр<select>'+sizes.map((d,k)=>'<option value="'+k+'">'+d+' см</option>').join('')+'</select></label><button></button></aside></div>';
  const s=main.querySelector('select'),b=main.querySelector('button');
  s.onchange=()=>b.textContent='В корзину · '+(price+extra[s.value])+' ₽';s.onchange();
  b.onclick=()=>{if(change(j+'-'+s.value,1))location.hash='cart'};
 }else if(page==='cart'||page==='checkout'&&!count){
  main.innerHTML=back+'<h1>Корзина</h1>'+(count?'<div class="split"><article>'+Object.entries(cart).map(([id,n])=>'<div class="line">'+pizza(id[0])+'<b>'+items[id[0]][0]+'<small>'+sizes[id[2]]+' см · '+(items[id[0]][2]+extra[id[2]])+' ₽ за шт.</small></b><div class="step"><button aria-label="Уменьшить" onclick="change(\''+id+'\',-1)">−</button>'+n+'<button aria-label="Увеличить" onclick="change(\''+id+'\',1)">+</button></div></div>').join('')+'<small>Чтобы удалить позицию, уменьшите количество до нуля.</small></article>'+bill(btn('checkout','Оформить заказ'))+'</div>':'<article><h2>Здесь пока пусто</h2><p>Выберите пиццу и укажите размер.</p>'+btn('menu','Выбрать пиццу')+'</article>');
 }else if(page==='checkout'){
  main.innerHTML='<a class="back" href="#cart">← В корзину</a><h1>Оформление</h1><div class="split"><article><form id="order"><label>Имя<input required pattern=".*\\S.*" maxlength="40" placeholder="Ваше имя"></label><label>Телефон · 11 цифр<input type="tel" required pattern="[0-9]{11}" placeholder="79000000000"></label><label>Способ получения<select><option>Доставка</option><option>Самовывоз</option></select></label><label>Адрес доставки<input required pattern=".*\\S.*" placeholder="Улица, дом, квартира"></label><small>Учебная форма. Используйте вымышленные данные.</small></form></article>'+bill('<button form="order">Подтвердить</button>')+'</div>';
  const f=main.querySelector('form'),a=f.querySelectorAll('input')[2],s=f.querySelector('select');
  s.onchange=()=>a.parentNode.hidden=a.disabled=!!s.selectedIndex;
  f.onsubmit=e=>{e.preventDefault();receipt=[s.value,total(),count];cart={};save();location.hash='done'};
 }else if(page==='done'&&receipt){
  main.innerHTML=banner('ГОТОВО','Заказ сформирован','Учебная демонстрация завершена')+'<h1>Итоги заказа</h1><article><h2>'+receipt[0]+' · '+receipt[2]+' шт. · '+receipt[1]+' ₽</h2><p>Данные не отправлены в пиццерию. Оплата не проводилась.</p>'+btn('menu','Вернуться в меню')+'</article>';
 }else if(page==='info'){
  main.innerHTML=back+banner('КАЖДЫЙ ДЕНЬ','С 10:00 до 22:00','Условия учебной пиццерии')+'<h1>Как получить заказ</h1><div class="split"><article><h2>Доставка</h2><p>Укажите улицу, дом и квартиру. В учебном примере доставка бесплатная, время ожидания от 40 до 60 минут.</p></article><article><h2>Самовывоз</h2><p>Ул. Печная, 5. Ориентировочное время приготовления 20 минут. Адрес в форме не нужен.</p></article></div>';
 }else main.innerHTML=banner('ПИЦЦЕРИЯ　 /　 FORNO','Из печи к вашему столу','Три вкуса, три размера. Выберите свой.')+'<h1>Пицца</h1><div class="grid">'+items.map(([name,desc,p],i)=>'<article><div class="food">'+pizza(i)+'</div><h2>'+name+'</h2><p>'+desc+'</p><div class="row"><b>от '+p+' ₽</b>'+btn('pizza/'+i,'Выбрать')+'</div></article>').join('')+'</div>';
 if(memoryOnly)main.insertAdjacentHTML('afterbegin','<p>Корзина доступна только до перезагрузки.</p>');
 scrollTo(0,0)
}
window.onhashchange=render;render();
