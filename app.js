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

function makeReceiptImage(x,paper){
 return new Promise((resolve,reject)=>{
  const mm={a4:190,"58":48,"80":72,label:100};
  const width={a4:718,"58":181,"80":272,label:378}[paper]||718;
  const scale=3, pad=paper==="58"?13:paper==="80"?18:34;
  const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");
  const W=width,HUGE=3200;
  canvas.width=W*scale;canvas.height=HUGE*scale;
  ctx.scale(scale,scale);
  ctx.fillStyle="#fff";ctx.fillRect(0,0,W,HUGE);
  ctx.fillStyle="#111";ctx.strokeStyle="#111";ctx.textBaseline="top";
  const fontFamily='"Arial","Leelawadee UI","Tahoma",sans-serif';
  let y=pad;
  const fontSize=paper==="58"?12:paper==="80"?15:paper==="label"?17:20;
  const lineH=fontSize*1.55;
  function text(t,x,y,size=fontSize,bold=false,align="left"){
   ctx.font=`${bold?"700":"400"} ${size}px ${fontFamily}`;
   ctx.textAlign=align;ctx.fillText(String(t??""),x,y);
  }
  function wrap(t,x,y,maxW,size=fontSize,bold=false){
   ctx.font=`${bold?"700":"400"} ${size}px ${fontFamily}`;
   const words=String(t??"").split(/\s+/);let line="";
   for(const word of words){
    const test=line?line+" "+word:word;
    if(ctx.measureText(test).width>maxW&&line){text(line,x,y,size,bold);y+=lineH;line=word;}
    else line=test;
   }
   if(line){text(line,x,y,size,bold);y+=lineH;}
   return y;
  }
  function dash(){
   ctx.save();ctx.setLineDash([7,6]);ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(pad,y+3);ctx.lineTo(W-pad,y+3);ctx.stroke();ctx.restore();y+=16;
  }
  function solid(){
   ctx.beginPath();ctx.lineWidth=1;ctx.moveTo(pad,y+2);ctx.lineTo(W-pad,y+2);ctx.stroke();y+=12;
  }
  function cat(cx,cy,size){
   ctx.save();ctx.translate(cx,cy);ctx.scale(size/64,size/64);
   ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(12,25);ctx.lineTo(9,7);ctx.lineTo(26,16);ctx.quadraticCurveTo(32,13,38,16);ctx.lineTo(55,7);ctx.lineTo(52,26);ctx.quadraticCurveTo(63,40,53,52);ctx.quadraticCurveTo(32,66,11,52);ctx.quadraticCurveTo(1,40,12,25);ctx.stroke();
   ctx.beginPath();ctx.arc(23,34,1.7,0,Math.PI*2);ctx.arc(41,34,1.7,0,Math.PI*2);ctx.fill();
   ctx.beginPath();ctx.moveTo(29,41);ctx.lineTo(32,43);ctx.lineTo(35,41);ctx.stroke();
   ctx.beginPath();ctx.arc(32,43,7,0.2,Math.PI-0.2);ctx.stroke();ctx.restore();
  }
  function center(t,size=fontSize,bold=false){
   text(t,W/2,y,size,bold,"center");y+=size*1.55;
  }
  function row(left,right,size=fontSize,bold=false){
   text(left,pad,y,size,bold,"left");text(right,W-pad,y,size,bold,"right");y+=size*1.6;
  }
  function sectionLabel(t){
   text(t,pad,y,fontSize,true);y+=lineH;
  }

  if(paper==="label"){
   center("♡ ร้านเหม่งน้อย แฮนด์เมด ♡",fontSize+3,true);
   center("ใบปะหน้าพัสดุ",fontSize+1,true);dash();
   sectionLabel("ผู้ส่ง");
   y=wrap(settings.senderName||"ร้านเหม่งน้อย แฮนด์เมด",pad,y,W-pad*2,fontSize,true);
   y=wrap(settings.senderPhone||"088-972-8281",pad,y,W-pad*2);
   y=wrap(settings.senderAddress||"",pad,y,W-pad*2);dash();
   sectionLabel("ผู้รับ");
   y=wrap(x.recipient,pad,y,W-pad*2,fontSize,true);
   y=wrap(x.phone,pad,y,W-pad*2);
   y=wrap(x.address,pad,y,W-pad*2);dash();
   row("เลขออเดอร์",x.order,fontSize,true);
   row("เลขพัสดุ",x.tracking||"-",fontSize,true);
  }else{
   cat(pad+13,y+13,26);cat(W-pad-13,y+13,26);
   center("♡ ร้านเหม่งน้อย แฮนด์เมด ♡",fontSize+2,true);
   center("ใบส่งสินค้า / ใบแจ้งยอดชำระ",fontSize);
   dash();
   const items=x.items||[];
   items.forEach((it,i)=>{
    const name=String(it.name||"สินค้า");
    y=wrap(name,pad,y,W-pad*2,fontSize+1,true);
    row("จำนวน",`${it.qty} ชิ้น`);
    row("ราคา",`${money(it.price)} / ชิ้น`);
    row("ยอดรวม",money(it.qty*it.price),fontSize,true);
    if(i<items.length-1)solid();
   });
   dash();
   row("ยอดรวมสุทธิ",money(x.total),fontSize+2,true);
   dash();
   sectionLabel("ชื่อบัญชี : นิรากร เกวียนวงษ์");
   sectionLabel("เลขบัญชี : 524-2-210-397");
   sectionLabel("ธนาคาร : กสิกรไทย");
   sectionLabel("ชื่อไลน์ : เหม่งน้อย");
   sectionLabel("เบอร์โทร : 088-972-8281");
   dash();
   center("≽ PromptPay ≼",fontSize+1,true);
   const qr=new Image();
   qr.onload=()=>{
    const qrSize=Math.min(W-pad*2,paper==="58"?145:paper==="80"?205:280);
    ctx.drawImage(qr,(W-qrSize)/2,y,qrSize,qrSize);y+=qrSize+12;
    cat(pad+13,y+12,25);cat(W-pad-13,y+12,25);
    center("ขอบคุณที่อุดหนุนนะคะ ♡",fontSize+1,true);
    dash();
    center(`เลขที่ออเดอร์ ${x.order} · ${x.date}`,fontSize-1);
    if(x.tracking)center(`เลขพัสดุ ${x.tracking}`,fontSize-1);
    finish();
   };
   qr.onerror=()=>reject(new Error("ไม่สามารถโหลดภาพ QR PromptPay ได้"));
   qr.src="./promptpay-qr.png";
   return;
  }
  finish();

  function finish(){
   const finalHeight=Math.ceil((y+pad)*scale);
   const out=document.createElement("canvas");
   out.width=canvas.width;out.height=finalHeight;
   out.getContext("2d").drawImage(canvas,0,0,canvas.width,finalHeight,0,0,canvas.width,finalHeight);
   resolve({data:out.toDataURL("image/png"),widthMm:mm[paper]||190});
  }
 });
}
function printRecord(id,paper){
 let x=records.find(r=>r.id===id);if(!x)return;
 makeReceiptImage(x,paper).then(result=>{
  const area=$("printArea");
  area.innerHTML="";
  const img=document.createElement("img");
  img.alt="ใบเสร็จร้านเหม่งน้อย";
  img.style.cssText=`display:block;width:${paper==="a4"?"190mm":result.widthMm+"mm"};max-width:100%;height:auto;margin:0 auto`;
  img.onload=()=>setTimeout(()=>window.print(),150);
  img.onerror=()=>{document.body.classList.remove("printing");alert("ไม่สามารถเตรียมภาพใบเสร็จสำหรับพิมพ์ได้");};
  area.appendChild(img);
  document.body.classList.add("printing");
  img.src=result.data;
  setTimeout(()=>document.body.classList.remove("printing"),5000);
 }).catch(err=>alert("สร้างภาพใบเสร็จไม่สำเร็จ: "+err.message));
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
