const cities = ['Astana','Almaty','Shymkent','Karaganda','Uralsk','Aktobe','Atyrau','Aktau','Pavlodar','Semey','Oskemen','Kostanay','Kyzylorda','Taraz','Petropavl','Kokshetau','Turkistan','Taldykorgan','Zhezkazgan','Konaev'];
const $ = selector => document.querySelector(selector);
const cards = $('#listings');
const filter = $('#cityFilter');
const form = $('#add');
const message = $('#message');
let page = 1, totalPages = 1, editingId = null, viewingId = null, loadVersion = 0;
for (const city of cities) {
  for (const select of [filter, $('#newCity')]) {
    const option = document.createElement('option'); option.value = city; option.textContent = city; select.append(option);
  }
}
function element(tag, text, cls) { const el = document.createElement(tag); el.textContent = text; if (cls) el.className = cls; return el; }
function button(text, action) { const el = element('button', text, 'outline'); el.type = 'button'; el.addEventListener('click',action); return el; }
async function api(path = '', options = {}) {
  const response = await fetch('/api/listings' + path, options);
  if (response.status === 204) return null;
  const data = await response.json();
  if (!response.ok) throw new Error(data.details?.map(d=>`${d.field}: ${d.message}`).join('; ') || data.message || data.error);
  return data;
}
const bodyOptions = (method, data) => ({method, headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
function chooseCity(city) { filter.value = city; page = 1; loadListings(); $('#homes').scrollIntoView({behavior:'smooth'}); }
for (const city of cities.slice(0,5)) {
  const btn = button('',()=>chooseCity(city)); btn.className = 'city-card'; btn.append(element('strong',city),element('span','Explore rentals →')); $('#cityCards').append(btn);
}
for (const btn of document.querySelectorAll('[data-city]')) btn.addEventListener('click',()=>chooseCity(btn.dataset.city));
function render(items) {
  cards.replaceChildren();
  if (!items.length) cards.append(element('p','No matching listings. Try another search.'));
  for (const item of items) {
    const card = document.createElement('article');
    const art = element('div','','room-art');
    const photo = Number.isInteger(item.id) && item.id >= 1 && item.id <= 9 ? item.id : null;
    if (photo) { const img = document.createElement('img'); img.src = `/images/interior-${photo}.webp`; img.alt = 'Reference interior'; img.loading = 'lazy'; art.append(img); }
    else { art.classList.add('no-photo'); art.textContent = 'QONAQ / PHOTO COMING SOON'; }
    const body = element('div','','card-body');
    body.append(element('span',item.city,'tag'),element('h3',item.title),element('p',`${item.pricePerMonth.toLocaleString('en-US')} ₸ / month`,'price'),element('p',`${item.rooms} room(s) · ${item.furnished?'Furnished':'Unfurnished'}`));
    const actions = element('div','','card-actions');
    actions.append(button('Details',()=>showDetails(item.id)),button('Edit',()=>startEdit(item.id)),button('Delete',()=>deleteListing(item.id))); body.append(actions); card.append(art,body); cards.append(card);
  }
}
async function loadStats() {
  try { const s = await api('/stats'); $('#stats').replaceChildren(...[['Listings',s.total],['Cities',s.cities],['Average monthly price',s.averagePrice.toLocaleString('en-US')+' ₸'],['Viewing requests',s.viewingRequests]].map(([label,value])=>{const el=element('div','','stat');el.append(element('strong',String(value)),element('span',label));return el;})); }
  catch(err) { $('#stats').textContent = 'Statistics unavailable: '+err.message; }
}
async function loadListings() {
  const version = ++loadVersion; $('#count').textContent = 'Loading…'; $('#loadError').textContent = '';
  const query = new URLSearchParams({sort:$('#sort').value,order:$('#order').value,page:String(page),limit:$('#limit').value});
  if (filter.value) query.set('city',filter.value); if ($('#searchText').value.trim()) query.set('search',$('#searchText').value.trim());
  try { const result = await api('?'+query); if (version !== loadVersion) return; totalPages = result.pagination.totalPages; if(page>Math.max(1,totalPages)){page=Math.max(1,totalPages);return loadListings();} render(result.data); $('#count').textContent = `${result.pagination.totalItems} listings found`; $('#pageInfo').textContent = `Page ${page} of ${Math.max(1,totalPages)}`; $('#prev').disabled = page<=1; $('#next').disabled = page>=totalPages; }
  catch(err) { if(version===loadVersion){cards.replaceChildren();$('#count').textContent='Unable to load listings';$('#loadError').textContent=err.message;} }
}
$('#filter').addEventListener('submit',e=>{e.preventDefault();chooseCity(filter.value);});
$('#controls').addEventListener('submit',e=>{e.preventDefault();page=1;loadListings();});
$('#reset').addEventListener('click',()=>{ $('#searchText').value='';$('#sort').value='id';$('#order').value='asc';chooseCity(''); });
$('#prev').addEventListener('click',()=>{if(page>1){page--;loadListings();}});
$('#next').addEventListener('click',()=>{if(page<totalPages){page++;loadListings();}});
function resetForm() { editingId=null;form.reset();$('#formTitle').textContent='Publish a listing';$('#submitListing').textContent='Publish listing →';$('#cancelEdit').hidden=true; }
$('#cancelEdit').addEventListener('click',()=>{resetForm();message.textContent='';});
async function startEdit(id) {
  try { const item=await api('/'+encodeURIComponent(id));editingId=id;for(const key of ['title','city','rooms','pricePerMonth'])form.elements[key].value=item[key];form.elements.furnished.checked=item.furnished;$('#formTitle').textContent='Edit listing';$('#submitListing').textContent='Save changes';$('#cancelEdit').hidden=false;message.textContent='';$('#publish').scrollIntoView({behavior:'smooth'}); }
  catch(err){$('#loadError').textContent=err.message;}
}
form.addEventListener('submit',async e=>{
  e.preventDefault();const data={title:form.elements.title.value,city:form.elements.city.value,rooms:Number(form.elements.rooms.value),pricePerMonth:Number(form.elements.pricePerMonth.value),furnished:form.elements.furnished.checked};
  $('#submitListing').disabled=true;
  try {const isEdit=editingId!==null;await api(isEdit?'/'+encodeURIComponent(editingId):'',bodyOptions(isEdit?'PUT':'POST',data));resetForm();message.textContent=isEdit?'Listing updated successfully!':'Listing published successfully!';filter.value='';$('#searchText').value='';page=1;await Promise.all([loadListings(),loadStats()]);}
  catch(err){message.textContent=err.message;} finally{$('#submitListing').disabled=false;}
});
async function deleteListing(id) {
  if(!confirm('Delete this listing?'))return;
  try{await api('/'+encodeURIComponent(id),{method:'DELETE'});if(editingId===id)resetForm();await Promise.all([loadListings(),loadStats()]);$('#loadError').textContent='Listing deleted successfully.';}catch(err){$('#loadError').textContent=err.message;}
}
async function showDetails(id) {
  try{const item=await api('/'+encodeURIComponent(id));viewingId=id;$('#detailContent').replaceChildren(element('h2',item.title),element('p',item.city),element('p',`${item.rooms} room(s) · ${item.furnished?'Furnished':'Unfurnished'}`),element('p',`${item.pricePerMonth.toLocaleString('en-US')} ₸ / month`));$('#viewingForm').reset();$('#viewingForm').elements.date.min=new Date().toISOString().slice(0,10);$('#viewingMessage').textContent='';$('#detailsDialog').showModal();}catch(err){$('#loadError').textContent=err.message;}
}
$('#closeDetails').addEventListener('click',()=>$('#detailsDialog').close());
$('#viewingForm').addEventListener('submit',async e=>{e.preventDefault();const f=e.target;try{await api('/'+encodeURIComponent(viewingId)+'/viewings',bodyOptions('POST',{name:f.elements.name.value,date:f.elements.date.value}));$('#viewingMessage').textContent='Viewing requested successfully.';f.reset();loadStats();}catch(err){$('#viewingMessage').textContent=err.message;}});
loadListings(); loadStats();
