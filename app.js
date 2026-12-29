const $=id=>document.getElementById(id);
const icon=name=>`<svg aria-hidden="true"><use href="#i-${name}"/></svg>`;
const reduce=window.matchMedia('(prefers-reduced-motion:reduce)');
const products=[
 ['Amber Invoice','Billing & inventory','receipt-text','Manage sales and keep stock up to date as you bill customers in a shop or restaurant.',17,28,-17,-10],
 ['Safarix','Travel & fleet','van','Manage bookings, drivers, maintenance and expenses for your travel fleet.',59,11,5,3],
 ['SwarnaSuraksha','Pledge management','gem','Organise pledge records, follow repayments and check the balance for each customer.',84,28,20,11],
 ['Trade Easy','Trade promotions','megaphone','Create promotional posters and manage the offers you share with trade customers.',86,66,20,9],
 ['Update Cars','Vehicle service','car-front','Keep job cards, service progress, customer records and workshop billing together.',15,68,-20,-12]
];
const services=[
 ['panels-top-left','Custom web applications','Build screens, roles and approval steps around the rules your team already follows.'],
 ['database','Data integration & ETL','Bring records from separate tools into one place and automate recurring imports.'],
 ['smartphone','Responsive websites & PWAs','Give staff and customers a consistent experience on phones, tablets and desktops.'],
 ['workflow','Business automation','Replace repeated manual steps with workflows and notifications.'],
 ['chart-no-axes-combined','Dashboards & reporting','Turn daily records into reports that help your team track performance and exceptions.'],
 ['cloud-check','Deployment & support','Get help preparing your application for launch, deploying it and maintaining it over time.']
];
$('servicesList').innerHTML=services.map(([i,h,p],n)=>`<details name="services" ${n===0?'open':''}><summary>${icon(i)}${h}${icon('plus')}</summary><p>${p}</p></details>`).join('');
$('year').textContent=new Date().getFullYear();
$('shelf').innerHTML=products.map(([name,category],i)=>`<button class="tile" data-open="${i}" aria-haspopup="dialog" aria-label="Try ${name}"><span class="photo p${i}"></span><span class="open">${icon('plus')}</span><b>${name}</b><span class="category">${category}</span></button>`).join('');
$('floating').innerHTML=products.map(([name,,glyph,,x,y,lean,tilt],i)=>`<button class="node" data-open="${i}" style="left:${x}%;top:${y}%;--lean:${lean}deg;--rz:${tilt}deg" aria-label="Try ${name}" aria-haspopup="dialog"><span class="key">${icon(glyph)}</span><span class="tip">${name}</span></button>`).join('');
$('tabs').innerHTML=products.map(([name],i)=>`<button data-open="${i}">${name}</button>`).join('');
for(const el of document.querySelectorAll('.tile')){
 el.onpointermove=e=>{
 if(reduce.matches||e.pointerType==='touch')return;
 const r=el.getBoundingClientRect();
 el.style.setProperty('--ry',((e.clientX-r.x)/r.width-.5)*15+'deg');
 el.style.setProperty('--rx',(.5-(e.clientY-r.y)/r.height)*15+'deg');
 };
 el.onpointerleave=()=>el.removeAttribute('style');
}
const money=n=>'₹'+Number(n).toLocaleString('en-IN',{maximumFractionDigits:2});
const render=s=>{$('demo').innerHTML=s};
const heading=(title,hint)=>`<h3>${title}</h3><p>${hint}</p>`;
const summary=label=>`<div class="summary" aria-live="polite">${label}<strong id="value"></strong></div>`;
const choice=(xs,n=0)=>`<div class="choices">${xs.map((x,i)=>`<button data-opt="${i}" aria-pressed="${i===n}">${x}</button>`).join('')}</div>`;
function choose(cb){
 let buttons=[...$('demo').querySelectorAll('[data-opt]')];
 buttons.forEach((b,i)=>b.onclick=()=>{buttons.forEach(x=>x.setAttribute('aria-pressed',x===b));cb(i)});
}
const demos=[
 ()=>{
 const menu=[['Filter coffee',45,18],['Masala dosa',85,12],['Fresh lime',50,10]];
 const cart=[2,1,0];
 render(heading('Build a café bill','Change quantities to see the bill and available stock update together.')+menu.map(([n,price],i)=>`<div class="step"><div><b>${n}</b><small>${money(price)} · <span id="left${i}"></span> left</small></div><div class="actions"><button class="round" id="sub${i}" aria-label="Remove one ${n}">${icon('minus')}</button><output id="qty${i}"></output><button class="round" id="add${i}" aria-label="Add one ${n}">${icon('plus')}</button></div></div>`).join('')+summary('Bill total'));
 function update(){
 let total=0;
 menu.forEach(([,price,max],i)=>{
 $('qty'+i).textContent=cart[i];$('left'+i).textContent=max-cart[i];total+=cart[i]*price;
 $('sub'+i).disabled=cart[i]===0;$('add'+i).disabled=cart[i]>=max;
 });
 $('value').textContent=money(total);
 }
 menu.forEach((_,i)=>{ $('sub'+i).onclick=()=>{cart[i]--;update()};$('add'+i).onclick=()=>{cart[i]++;update()} });
 update();
 },
 ()=>{
 render(heading('Review a trip','Switch bookings and adjust the recorded fuel expense.')+choice(['Trichy to Salem','Trichy to Chennai'])+'<div class="step">Vehicle<b id="vehicle"></b></div><div class="step">Driver<b id="driver"></b></div><div class="step">Tolls & parking<b id="tolls"></b></div><label>Fuel expense (₹)<input id="fuel" type="number" min="0" max="99999" step="1"></label>'+summary('Trip expenses'));
 function trip(i){
 let [car,driver,toll,fuel]=[['12-seat van','Meena',350,1800],['7-seat SUV','Ravi',690,2950]][i];
 $('vehicle').textContent=car;$('driver').textContent=driver;$('tolls').textContent=money(toll);$('fuel').value=fuel;
 $('fuel').oninput=()=>{$('value').textContent=$('fuel').value&&$('fuel').validity.valid?money(+$('fuel').value+toll):'Enter ₹0 to ₹99,999'};
 $('fuel').oninput();
 } choose(trip);trip(0)
 },
 ()=>{
 render(heading('Review a pledge','Try a payment against an example record. The interest shown is a sample entry.')+'<div class="step">Pledged item<b>Gold bangle</b></div><div class="step">Principal<b>₹25,000</b></div><div class="step">Interest recorded<b>₹500</b></div><label>Payment amount <output id="paid"></output><input type="range" aria-label="Payment amount" id="amount" min="0" max="25500" step="500" value="5000"></label>'+summary('Balance remaining'));
 $('amount').oninput=()=>{$('paid').textContent=money($('amount').value);$('value').textContent=money(25500-$('amount').value)};
 $('amount').oninput()
 },
 ()=>{
 render(heading('Design a trade offer','Edit the headline and choose a colour for a sample poster.')+'<label>Offer headline<input id="offer" maxlength="32" value="Weekend sale"></label>'+choice(['Berry','Ocean','Saffron'])+'<div class="poster" id="poster"><b id="headline"></b><strong>20% off</strong></div>');
 choose(i=>{$('poster').style.background=['#87264a','#125a68','#a9430c'][i]});
 $('offer').oninput=()=>{$('headline').textContent=$('offer').value.trim()||'Your offer'};$('offer').oninput();
 },
 ()=>{
 render(heading('Update a job card','Follow a sample hatchback through service. Mark each job complete to prepare its bill.')+'<div class="step"><b>Job card #108</b><output id="phase"></output></div>'+[['Oil change',1800],['Brake inspection',600],['Wheel alignment',750]].map(([label,v],i)=>`<label class="step" style="display:flex;cursor:pointer;margin:0"><span style="display:flex;align-items:center;gap:10px"><input type="checkbox" style="width:19px;height:19px;accent-color:#f4c576" value="${v}" ${i===0?'checked':''}>${label}</span>${money(v)}</label>`).join('')+summary('Completed work'));
 const list=[...$('demo').querySelectorAll('input')];
 function update(){let done=list.filter(x=>x.checked);$('phase').textContent=['Open','In service','In service','Ready to bill'][done.length];$('value').textContent=money(done.reduce((t,x)=>t+Number(x.value),0))}
 list.forEach(el=>el.onchange=update);update()
 }
];
let active=0;
const dialog=$('explorer');
function explore(i){
 active=i;
 const [name,,,desc]=products[i];
 $('demoTitle').textContent=name;$('description').textContent=desc;$('selectedPhoto').className='photo p'+i;
 [...$('tabs').children].forEach((b,n)=>b.setAttribute('aria-pressed',n===i));
 demos[i]();
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
 const btn=$('tabs').children[i];
 $('tabs').scrollLeft=btn.offsetLeft-$('tabs').offsetLeft-12;
}
document.querySelectorAll('[data-open]').forEach(btn=>btn.onclick=()=>explore(Number(btn.dataset.open)));
$('reset').onclick=()=>demos[active]();
$('close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}};
let prev='';
$('ask').onclick=()=>{
 dialog.close();
 const field=$('message');
 const next='I’m interested in '+products[active][0]+'. Could you arrange a demo and share the pricing?';
 const rest=field.value.startsWith(prev)?field.value.slice(prev.length).trim():field.value.trim();
 field.value=next+(rest?'\n'+rest:'');prev=next;
 location.hash='contact';$('contact').scrollIntoView();$('contactForm').elements.namedItem('name').focus({preventScroll:true})
};
function menu(open){$('menu').setAttribute('aria-expanded',open);$('nav').classList.toggle('show',open);$('menu').innerHTML=icon(open?'x':'menu')}
$('menu').onclick=()=>menu(!$('nav').classList.contains('show'));
document.addEventListener('click',e=>{if(!e.composedPath().includes($('menu'))&&$('nav').classList.contains('show'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
const links=[...$('nav').children];
function highlight(){let cur=links.filter(a=>document.querySelector(a.hash).getBoundingClientRect().top<150).pop()||links[0];links.forEach(a=>a.classList.toggle('active',a===cur&&$('contact').getBoundingClientRect().top>200))}
addEventListener('scroll',highlight,{passive:true});highlight();
$('contactForm').onsubmit=e=>{
 e.preventDefault();
 const form=e.currentTarget;
 for(const el of form.querySelectorAll('[required]')){if(!el.value.trim()){el.setCustomValidity('Please enter a value.');el.reportValidity();el.oninput=()=>el.setCustomValidity('');return}}
 const data=new FormData(form);
 const body=['Hello Mynam Soft Solutions,','',data.get('message').trim(),'',data.get('name').trim(),data.get('company').trim(),data.get('email').trim()].join('\n').replace(/\n{3,}/g,'\n\n');
 const encoded=encodeURIComponent(body);
 if(e.submitter?.value==='wa')window.open('https://wa.me/919994612323?text='+encoded,'_blank','noopener,noreferrer');
 else location.href='mailto:contact_us@mynamsoft.com?subject=Business%20enquiry&body='+encoded;
 $('notice').textContent='Send the draft in your app to finish. If it didn’t open, email contact_us@mynamsoft.com.';
};
