const KEY='mengnoi_shipping_standalone_v1', SETTINGS='mengnoi_shipping_settings_v1';
const $=id=>document.getElementById(id), today=()=>new Date().toISOString().slice(0,10);
let records=[],settings={senderName:'ร้านเหม่งน้อย แฮนด์เมด',senderPhone:'',senderAddress:'',defaultPaper:'a4'};
const money=n=>'฿'+Number(n||0).toLocaleString('th-TH',{minimumFractionDigits:2,maximumFractionDigits:2});
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function save(){localStorage.setItem(KEY,JSON.stringify(records));renderHistory()}
function load(){try{records=JSON.parse(localStorage.getItem(KEY)||'[]');if(!Array.isArray(records))records=[];settings={...settings,...JSON.parse(localStorage.getItem(SETTINGS)||'{}')}}catch(e){records=[]}}
function tab(name){document.querySelectorAll('.panel').forEach(p=>p.classList.toggle('active',p.id===name));document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active',b.dataset.tab===name))}
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>tab(b.dataset.tab));
function addLine(item={name:'',qty:1,price:0}){const div=document.createElement('div');div.className='line';div.innerHTML=`<div class="linegrid"><div class="product"><label>ชื่อสินค้า</label><input class="ln-name" required value="${esc(item.name)}" placeholder="ชื่อสินค้า"></div><div><label>จำนวน</label><input class="ln-qty" type="number" min="0.01" step="0.01" value="${Number(item.qty)||1}"></div><div><label>ราคาต่อชิ้น</label><input class="ln-price" type="number" min="0" step="0.01" value="${Number(item.price)||0}"></div><div><label>รวม</label><div class="line-total">฿0.00</div><button class="btn danger remove-line" type="button">ลบ</button></div></div>`;$('lines').appendChild(div);div.querySelectorAll('input').forEach(x=>x.oninput=calc);div.querySelector('.remove-line').onclick=()=>{div.remove();if(!$('lines').children.length)addLine();calc()};calc()}
function calc(){let sum=0;document.querySelectorAll('.line').forEach(d=>{let q=Number(d.querySelector('.ln-qty').value)||0,p=Number(d.querySelector('.ln-price').value)||0,t=q*p;sum+=t;d.querySelector('.line-total').textContent=money(t)});$('grandTotal').textContent='ยอดรวม '+money(sum);return sum}
$('addLine').onclick=()=>addLine();
function reset(){ $('shipForm').reset();$('editId').value='';$('shipDate').value=today();$('lines').innerHTML='';addLine();$('formTitle').textContent='สร้างใบส่งสินค้าใหม่'}
$('resetForm').onclick=reset;
function formData(){let items=[...document.querySelectorAll('.line')].map(d=>({name:d.querySelector('.ln-name').value.trim(),qty:Number(d.querySelector('.ln-qty').value),price:Number(d.querySelector('.ln-price').value)})).filter(x=>x.name);return {id:$('editId').value||uid(),date:$('shipDate').value,order:$('orderNo').value.trim(),recipient:$('recipient').value.trim(),phone:$('recipientPhone').value.trim(),address:$('recipientAddress').value.trim(),tracking:$('tracking').value.trim(),status:$('status').value,note:$('note').value.trim(),items,total:items.reduce((s,x)=>s+x.qty*x.price,0),updatedAt:new Date().toISOString()}}
$('shipForm').onsubmit=e=>{e.preventDefault();let x=formData();if(!x.items.length){alert('กรุณาเพิ่มสินค้าอย่างน้อย 1 รายการ');return}if(x.items.some(a=>a.qty<=0||a.price<0)){alert('กรุณาตรวจสอบจำนวนและราคา');return}let i=records.findIndex(r=>r.id===x.id);if(i>=0)records[i]=x;else records.unshift(x);save();reset();alert('บันทึกใบส่งสินค้าแล้ว');tab('history')};
function renderHistory(){let q=($('search')?.value||'').toLowerCase();let rows=records.filter(x=>[x.order,x.recipient,x.tracking,x.phone].join(' ').toLowerCase().includes(q));$('historyList').innerHTML=rows.length?rows.map(x=>`<div class="item"><div class="itemtop"><b>${esc(x.order)} · ${esc(x.recipient)}</b><strong>${money(x.total)}</strong></div><div class="muted">${esc(x.date)} · ${esc(x.status)} · ${x.items.length} รายการ</div><div class="muted">เลขพัสดุ: ${esc(x.tracking||'-')}</div><div class="actions"><button class="btn alt" onclick="editRecord('${x.id}')">แก้ไข</button><button class="btn" onclick="printRecord('${x.id}','${settings.defaultPaper}')">พิมพ์ตามค่าเริ่มต้น</button><button class="btn alt" onclick="choosePrint('${x.id}')">เลือกรูปแบบพิมพ์</button><button class="btn danger" onclick="deleteRecord('${x.id}')">ลบ</button></div></div>`).join(''):'<div class="empty">ยังไม่มีประวัติใบส่งสินค้า</div>'}
$('search').oninput=renderHistory;
window.editRecord=id=>{let x=records.find(r=>r.id===id);if(!x)return;$('editId').value=x.id;$('shipDate').value=x.date;$('orderNo').value=x.order;$('recipient').value=x.recipient;$('recipientPhone').value=x.phone;$('recipientAddress').value=x.address;$('tracking').value=x.tracking;$('status').value=x.status;$('note').value=x.note;$('lines').innerHTML='';x.items.forEach(addLine);$('formTitle').textContent='แก้ไขใบส่งสินค้า';tab('create');window.scrollTo(0,0)};
window.deleteRecord=id=>{if(confirm('ยืนยันลบใบส่งสินค้านี้?')){records=records.filter(r=>r.id!==id);save()}};
window.choosePrint=id=>{let p=prompt('พิมพ์รูปแบบใด? พิมพ์ a4, 58, 80 หรือ label','a4');if(p&&['a4','58','80','label'].includes(p.toLowerCase()))printRecord(id,p.toLowerCase());else if(p)alert('กรุณาเลือก a4, 58, 80 หรือ label')};
function printRecord(id,paper){
 let x=records.find(r=>r.id===id);if(!x)return;
 const cat=`<svg class="cat-doodle" viewBox="0 0 64 64" aria-hidden="true"><path d="M12 25 9 7l17 9q6-2 12 0l17-9-3 19q5 7 3 17-4 15-25 15T5 42q-2-10 7-17Z" fill="none" stroke="#111" stroke-width="3" stroke-linejoin="round"/><path d="M22 34h1m18 0h1M26 44q6 6 12 0M4 37l13 2m-12 5 13-1m42-6-13 2m12 5-13-1" stroke="#111" stroke-width="2.5" stroke-linecap="round"/><path d="m30 39 2-2 2 2-2 2Z" fill="#111"/></svg>`;
 let sender=`<div><b>${esc(settings.senderName||'ร้านเหม่งน้อย แฮนด์เมด')}</b><br>${esc(settings.senderPhone||'088-972-8281')}<br>${esc(settings.senderAddress||'')}</div>`;
 let receiver=`<div><b>${esc(x.recipient)}</b><br>${esc(x.phone)}<br>${esc(x.address).replace(/\n/g,'<br>')}</div>`;
 let productBlocks=x.items.map(a=>`<div class="product-block"><div class="product-name">${esc(a.name)}</div><div class="receipt-row"><span>จำนวน</span><span>${a.qty} ชิ้น</span></div><div class="receipt-row"><span>ราคา</span><span>${money(a.price)} / ชิ้น</span></div><div class="receipt-row total-row"><span>ยอดรวม</span><span>${money(a.qty*a.price)}</span></div></div>`).join('');
 let label=paper==='label';
 let content=label
 ? `<div class="paper-label"><div class="receipt-head">♡ ร้านเหม่งน้อย แฮนด์เมด ♡</div><div class="receipt-sub">ใบปะหน้าพัสดุ</div><div class="dash"></div><div class="label-block"><b>ผู้ส่ง</b>${sender}</div><div class="label-block"><b>ผู้รับ</b>${receiver}</div><div class="p-section"><div class="p-row"><b>เลขออเดอร์</b><b>${esc(x.order)}</b></div><div class="p-row"><b>เลขพัสดุ</b><b>${esc(x.tracking||'-')}</b></div></div></div>`
 : `<div class="paper-${paper} receipt-wrap">
 <div class="receipt-catline">${cat}<div class="receipt-head">♡ ร้านเหม่งน้อย แฮนด์เมด ♡</div>${cat}</div>
 <div class="receipt-catline"><div class="receipt-sub">ใบส่งสินค้า / ใบแจ้งยอดชำระ</div></div>
 <div class="dash"></div>
 ${productBlocks}
 <div class="receipt-row total-row"><span>ยอดรวมสุทธิ</span><span>${money(x.total)}</span></div>
 <div class="dash"></div>
 <div class="payment-detail">
 <div>ชื่อบัญชี : นิรากร เกวียนวงษ์</div>
 <div>เลขบัญชี : 524-2-210-397</div>
 <div>ธนาคาร : กสิกรไทย</div>
 <div>ชื่อไลน์ : เหม่งน้อย</div>
 <div>เบอร์โทร : 088-972-8281</div>
 </div>
 <div class="dash"></div>
 <div class="payment"><div style="font-size:1.15em">≽ PromptPay ≼</div><img src="./promptpay-qr.png" alt="QR PromptPay"></div>
 <div class="thanks">${cat}<span>ขอบคุณที่อุดหนุนนะคะ ♡</span>${cat}</div>
 <div class="dash"></div>
 <div style="text-align:center;font-size:.85em;margin-top:5px">เลขที่ออเดอร์ ${esc(x.order)} · ${esc(x.date)}</div>
 ${x.tracking?`<div style="text-align:center;font-size:.85em">เลขพัสดุ ${esc(x.tracking)}</div>`:''}
 </div>`;
 $('printArea').innerHTML=content;
 document.body.classList.add('printing');
 const img=$('printArea').querySelector('img');
 const doPrint=()=>{window.print();setTimeout(()=>document.body.classList.remove('printing'),700)};
 if(img&&!img.complete)img.onload=doPrint;else doPrint();
}
window.printRecord=printRecord;
$('saveSettings').onclick=()=>{settings={senderName:$('senderName').value.trim(),senderPhone:$('senderPhone').value.trim(),senderAddress:$('senderAddress').value.trim(),defaultPaper:$('defaultPaper').value};localStorage.setItem(SETTINGS,JSON.stringify(settings));renderHistory();alert('บันทึกข้อมูลผู้ส่งแล้ว')};
function fillSettings(){$('senderName').value=settings.senderName;$('senderPhone').value=settings.senderPhone;$('senderAddress').value=settings.senderAddress;$('defaultPaper').value=settings.defaultPaper}
function download(name,data,type){let a=document.createElement('a'),u=URL.createObjectURL(new Blob([data],{type}));a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1200)}
$('exportJson').onclick=()=>download('mengnoi-shipping-backup-'+today()+'.json',JSON.stringify({records,settings},null,2),'application/json');
$('exportCsv').onclick=()=>{let rows=[['วันที่','เลขออเดอร์','ผู้รับ','เบอร์โทร','ที่อยู่','สินค้า','จำนวน','ราคาต่อชิ้น','รวมรายการ','ยอดรวม','เลขพัสดุ','สถานะ']];records.forEach(x=>x.items.forEach(a=>rows.push([x.date,x.order,x.recipient,x.phone,x.address,a.name,a.qty,a.price,a.qty*a.price,x.total,x.tracking,x.status])));let csv='\ufeff'+rows.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(',')).join('\r\n');download('mengnoi-shipping-'+today()+'.csv',csv,'text/csv;charset=utf-8')};
$('importJson').onchange=async e=>{let f=e.target.files[0];if(!f)return;try{let d=JSON.parse(await f.text());if(!Array.isArray(d.records)||!d.settings)throw Error();if(confirm('นำเข้าและแทนที่ข้อมูลปัจจุบันใช่หรือไม่?')){records=d.records;settings={...settings,...d.settings};localStorage.setItem(KEY,JSON.stringify(records));localStorage.setItem(SETTINGS,JSON.stringify(settings));fillSettings();renderHistory();alert('นำเข้าข้อมูลสำเร็จ')}}catch(err){alert('ไฟล์สำรองไม่ถูกต้อง')}e.target.value=''};
function network(){$('network').textContent=navigator.onLine?'ออนไลน์':'ออฟไลน์ • พร้อมใช้'}addEventListener('online',network);addEventListener('offline',network);
load();fillSettings();$('shipDate').value=today();addLine();renderHistory();network();
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(console.error);
