'use strict';
const cfg=window.SURABHI_CONFIG||{};
const number=String(cfg.whatsappNumber||'').replace(/\D/g,'');
const configured=/^[1-9]\d{7,14}$/.test(number);
const products=['Milk','Curd','Ghee','Paneer','Kalakand'];
const counts=Object.fromEntries(products.map(p=>[p,0]));
const byId=id=>document.getElementById(id);
const dialog=byId('order-dialog');
let timer;
function notify(msg){const toast=byId('toast');toast.textContent=msg;toast.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>toast.classList.remove('show'),2500)}
function update(){byId('cart-count').textContent=Object.values(counts).reduce((a,b)=>a+b,0);const root=byId('order-items');root.replaceChildren();for(const name of products){const row=document.createElement('div');row.className='order-row';const label=document.createElement('span');label.textContent=name;const qty=document.createElement('div');qty.className='qty';for(const [text,delta] of [['−',-1],['+',1]]){const b=document.createElement('button');b.type='button';b.textContent=text;b.setAttribute('aria-label',`${delta===1?'Add':'Remove'} ${name}`);b.disabled=delta===-1?counts[name]===0:counts[name]===99;b.onclick=()=>{counts[name]=Math.min(99,Math.max(0,counts[name]+delta));update();invalidate()};qty.append(b);if(delta===-1){const v=document.createElement('span');v.textContent=counts[name];qty.append(v)}}row.append(label,qty);root.append(row)}}
function invalidate(){byId('message-preview').hidden=true;byId('order-status').textContent=''}
function openOrder(plan){if(plan)byId('plan-select').value=plan;invalidate();update();if(!dialog.open)dialog.showModal()}
function getMessage(){const selected=products.filter(p=>counts[p]>0).map(p=>`- ${p}: ${counts[p]}`);const plan=byId('plan-select').value;const notes=byId('notes').value.trim();if(!selected.length&&!plan&&!notes){byId('order-status').textContent='Select a product, a plan or enter your requirements.';return ''}return ['Hello Surabhi Dairy & Sweets,','I would like to enquire about:',...selected,plan?`Plan: ${plan}`:'',notes?`Requirements: ${notes}`:'','Please confirm prices, availability and delivery options.'].filter(Boolean).join('\n')}
function preview(message){const p=byId('message-preview');p.value=message;p.hidden=false;return p}
for(const b of document.querySelectorAll('[data-product]'))b.addEventListener('click',()=>{const name=b.dataset.product;counts[name]=Math.min(99,counts[name]+1);update();invalidate();notify(`${name} added to your enquiry`)});
for(const b of document.querySelectorAll('[data-open-order]'))b.addEventListener('click',()=>openOrder());
for(const b of document.querySelectorAll('[data-plan]'))b.addEventListener('click',()=>openOrder(b.dataset.plan));
byId('close-dialog').onclick=()=>dialog.close();
byId('plan-select').onchange=invalidate;byId('notes').oninput=invalidate;
byId('order-form').addEventListener('submit',e=>{e.preventDefault();const msg=getMessage();if(!msg)return;preview(msg);if(configured){window.open(`https://wa.me/${number}?text=${encodeURIComponent(msg)}`,'_blank','noopener,noreferrer');byId('order-status').textContent='WhatsApp opened with your enquiry. Send it there to contact Surabhi.'}else{byId('order-status').textContent='Your enquiry is ready. WhatsApp contact has not been configured; copy the message for now.'}});
byId('copy-order').onclick=async()=>{const msg=getMessage();if(!msg)return;const p=preview(msg);try{if(!navigator.clipboard||!window.isSecureContext)throw Error('clipboard unavailable');await navigator.clipboard.writeText(msg);byId('order-status').textContent='Enquiry copied.'}catch{p.focus();p.select();let copied=false;try{copied=document.execCommand('copy')}catch{}byId('order-status').textContent=copied?'Enquiry copied.':'Message selected. Press Ctrl+C or Cmd+C to copy.'}};
const menu=byId('menu'),nav=byId('navlinks');menu.onclick=()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open))};for(const link of nav.querySelectorAll('a'))link.onclick=()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false')};
if(configured)byId('send-order').textContent='Open WhatsApp';if(cfg.serviceArea)byId('service-area').textContent=`Delivery area: ${cfg.serviceArea}`;
const info=byId('contact-info');const contact=[];if(configured)contact.push(`WhatsApp: +${number}`);if(cfg.email)contact.push(cfg.email);if(contact.length)info.textContent=contact.join(' • ');
byId('year').textContent=new Date().getFullYear();update();
