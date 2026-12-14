const cities = ['Astana','Almaty','Shymkent','Karaganda','Uralsk','Aktobe','Atyrau','Aktau','Pavlodar','Semey','Oskemen','Kostanay','Kyzylorda','Taraz','Petropavl','Kokshetau','Turkistan','Taldykorgan','Zhezkazgan','Konaev'];
const cards = document.querySelector('#listings');
const filter = document.querySelector('#cityFilter');
const message = document.querySelector('#message');
for (const city of cities) {
  for (const select of [filter, document.querySelector('#newCity')]) {
    const option = document.createElement('option'); option.value = city; option.textContent = city; select.append(option);
  }
}
function chooseCity(city) { filter.value = city; loadListings(); document.querySelector('#homes').scrollIntoView({behavior:'smooth'}); }
for (const city of cities.slice(0,5)) {
  const button = document.createElement('button'); button.className='city-card';
  const title = document.createElement('strong'); title.textContent=city;
  const sub = document.createElement('span'); sub.textContent='Explore rentals →';
  button.append(title,sub); button.addEventListener('click',()=>chooseCity(city)); document.querySelector('#cityCards').append(button);
}
for (const button of document.querySelectorAll('[data-city]')) button.addEventListener('click',()=>chooseCity(button.dataset.city));
const photos = {1:1,2:2,3:3,4:4,5:5,6:6,7:7,8:8,9:9};
function render(items) {
  cards.replaceChildren(); document.querySelector('#count').textContent=`${items.length} listings found`;
  if (!items.length) { const p=document.createElement('p'); p.textContent='No listings in this city yet. Try another city.'; cards.append(p); }
  items.forEach((item,index)=>{
    const card=document.createElement('article'); const art=document.createElement('div'); art.className='room-art'; const photo = photos[item.id]; if (photo) { const img = document.createElement('img'); img.src = `/images/interior-${photo}.webp`; img.alt = 'Reference interior for this sample listing'; img.loading = 'lazy'; art.append(img); } else { art.classList.add('no-photo'); art.textContent = 'QONAQ / PHOTO COMING SOON'; } card.append(art);
    const body=document.createElement('div'); body.className='card-body';
    for(const [tag,text,cls] of [['span',item.city,'tag'],['h3',item.title,''],['p',`${item.pricePerMonth.toLocaleString('en-US')} ₸ / month`,'price'],['p',`${item.rooms} room(s) · ${item.furnished?'Furnished':'Unfurnished'}`,'']]) { const el=document.createElement(tag);el.textContent=text;el.className=cls;body.append(el); }
    const link=document.createElement('a');link.className='details';link.href='/api/listings/'+encodeURIComponent(item.id);link.textContent='View listing details →';body.append(link); card.append(body); cards.append(card);
  });
}
async function loadListings() {
  try { const response=await fetch('/api/listings'+(filter.value?'?city='+encodeURIComponent(filter.value):''));const items=await response.json();if(!response.ok)throw new Error(items.error);render(items);document.querySelector('#loadError').textContent=''; }
  catch(error){document.querySelector('#loadError').textContent=error.message;}
}
document.querySelector('#filter').addEventListener('submit',event=>{event.preventDefault();chooseCity(filter.value);});
document.querySelector('#reset').addEventListener('click',()=>chooseCity(''));
document.querySelector('#add').addEventListener('submit',async event=>{
  event.preventDefault();const form=event.target;
  const data={title:form.elements.title.value,city:form.elements.city.value,rooms:Number(form.elements.rooms.value),pricePerMonth:Number(form.elements.pricePerMonth.value),furnished:form.elements.furnished.checked};
  try{const response=await fetch('/api/listings',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const result=await response.json();if(!response.ok)throw new Error(result.error);form.reset();filter.value='';message.textContent='Listing published successfully!';message.style.color='#d4ba87';await loadListings();}
  catch(error){message.textContent=error.message;message.style.color='#ffb2a6';}
});
loadListings();
