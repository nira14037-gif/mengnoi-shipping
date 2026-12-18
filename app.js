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
window.choosePrint=id=>{
 const p=prompt('เลือกรูปแบบพิมพ์: a4, 58, 80 หรือ label\nlabel = ใบผู้ส่งและใบผู้รับ 2 ใบ ขนาด 58 × 85 มม.','a4');
 if(p&&['a4','58','80','label'].includes(p.toLowerCase()))printRecord(id,p.toLowerCase());
 else if(p)alert('กรุณาเลือก a4, 58, 80 หรือ label');
};

function makeReceiptImage(x,paper){
 return new Promise((resolve,reject)=>{
  const mm={a4:190,"58":48,"80":72};
  const width={a4:718,"58":181,"80":272}[paper]||718;
  const scale=3,pad=paper==="58"?18:paper==="80"?25:42;
  const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");
  const W=width,HUGE=4200;
  canvas.width=W*scale;canvas.height=HUGE*scale;ctx.scale(scale,scale);
  ctx.fillStyle="#fff";ctx.fillRect(0,0,W,HUGE);
  ctx.fillStyle="#111";ctx.strokeStyle="#111";ctx.textBaseline="top";
  const family='"Arial","Leelawadee UI","Tahoma",sans-serif';
  const fs=paper==="58"?11:paper==="80"?14:19;
  let y=pad;
  function txt(t,xx,yy,size=fs,bold=false,align="left"){
   ctx.font=`${bold?"700":"400"} ${size}px ${family}`;ctx.textAlign=align;ctx.fillText(String(t??""),xx,yy);
  }
  // Wrap by Thai characters so long Thai words never spill beyond the paper.
  function wrap(t,xx,yy,maxW,size=fs,bold=false){
   ctx.font=`${bold?"700":"400"} ${size}px ${family}`;
   const paragraphs=String(t??"").split("\n");
   for(const para of paragraphs){
    let line="";
    for(const ch of Array.from(para)){
     const test=line+ch;
     if(ctx.measureText(test).width>maxW&&line){
      txt(line,xx,yy,size,bold);yy+=size*1.42;line=ch;
     }else line=test;
    }
    if(line){txt(line,xx,yy,size,bold);yy+=size*1.42;}
   }
   return yy;
  }
  function dash(){
   ctx.save();ctx.setLineDash([5,4]);ctx.lineWidth=1.15;
   ctx.beginPath();ctx.moveTo(pad,y+2);ctx.lineTo(W-pad,y+2);ctx.stroke();ctx.restore();y+=12;
  }
  function dotted(){
   ctx.save();ctx.setLineDash([1,3]);ctx.lineWidth=1;
   ctx.beginPath();ctx.moveTo(pad,y+1);ctx.lineTo(W-pad,y+1);ctx.stroke();ctx.restore();y+=7;
  }
  function solid(){
   ctx.save();ctx.setLineDash([]);ctx.lineWidth=1;
   ctx.beginPath();ctx.moveTo(pad,y+1);ctx.lineTo(W-pad,y+1);ctx.stroke();ctx.restore();y+=8;
  }
  function row(l,r,size=fs,bold=false){
   txt(l,pad,y,size,bold);txt(r,W-pad,y,size,bold,"right");y+=size*1.48;
  }
  function center(t,size=fs,bold=false){txt(t,W/2,y,size,bold,"center");y+=size*1.45;}
  function heart(cx,cy,size){
   ctx.save();ctx.font=`${size}px ${family}`;ctx.textAlign="center";ctx.fillText("♡",cx,cy);ctx.restore();
  }
  function cat(cx,cy,s){
   ctx.save();ctx.translate(cx,cy);ctx.scale(s/34,s/34);ctx.lineWidth=1.5;
   ctx.beginPath();ctx.moveTo(7,13);ctx.lineTo(5,3);ctx.lineTo(14,8);ctx.quadraticCurveTo(17,6,20,8);ctx.lineTo(29,3);ctx.lineTo(27,14);ctx.quadraticCurveTo(34,23,27,29);ctx.quadraticCurveTo(17,35,7,29);ctx.quadraticCurveTo(1,23,7,13);ctx.stroke();
   ctx.beginPath();ctx.arc(13,19,1,0,Math.PI*2);ctx.arc(22,19,1,0,Math.PI*2);ctx.stroke();
   ctx.beginPath();ctx.moveTo(15,24);ctx.lineTo(17,25);ctx.lineTo(19,24);ctx.stroke();
   ctx.beginPath();ctx.moveTo(7,21);ctx.lineTo(1,20);ctx.moveTo(7,24);ctx.lineTo(1,25);ctx.moveTo(27,21);ctx.lineTo(33,20);ctx.moveTo(27,24);ctx.lineTo(33,25);ctx.stroke();
   ctx.restore();
  }
  // Header: exactly the open, borderless receipt style in the supplied sample.
  heart(pad+7,y+1,fs+7);
  heart(W-pad-7,y+1,fs+7);
  center("ร้านเหม่งน้อย แฮนด์เมด",fs+3,true);
  const subY=y+1;
  cat(pad+3,subY+2,18);
  cat(W-pad-3,subY+2,18);
  txt("ใบส่งสินค้า / ใบแจ้งยอดชำระ",W/2,subY+4,Math.max(8,fs-2),false,"center");
  y+=fs*2.0;
  dash();

  // One product gets a prominent centered title; multiple products are listed cleanly.
  if((x.items||[]).length===1){
   const it=x.items[0];
   y=wrap(it.name||"สินค้า",pad,y,W-pad*2,fs+4,true);
   solid();
   row("จำนวน",`${it.qty} ชิ้น`,fs+1,false);dotted();
   row("ราคา",`${money(it.price)} / ชิ้น`,fs+1,false);dotted();
   row("ยอดรวม",money(it.qty*it.price),fs+2,true);
  }else{
   (x.items||[]).forEach((it,i)=>{
    y=wrap(it.name||"สินค้า",pad,y,W-pad*2,fs+1,true);
    row("จำนวน",`${it.qty} ชิ้น`);
    row("ราคา",`${money(it.price)} / ชิ้น`);
    row("ยอดรวม",money(it.qty*it.price),fs+1,true);
    if(i<(x.items||[]).length-1)solid();
   });
  }
  dash();
  ["ชื่อบัญชี : นิราภร เกวียนวงษ์","เลขบัญชี : 524-2-210-397","ธนาคาร : กสิกรไทย","ชื่อไลน์ : เหม่งน้อย","เบอร์โทร : 088-972-8281"].forEach(t=>{y=wrap(t,pad,y,W-pad*2,fs+1,false);});
  dash();
  center("≽ PromptPay ≼",fs+2,false);
  const qr=new Image();
  qr.onload=()=>{
   const q=Math.min(W-pad*2,paper==="58"?116:paper==="80"?190:270);
   ctx.imageSmoothingEnabled=false;
   ctx.drawImage(qr,(W-q)/2,y,q,q);y+=q+8;
   cat(pad+12,y+1,29);
   cat(W-pad-41,y+1,29);
   txt("ขอบคุณที่อุดหนุนนะคะ ♡",W/2,y+5,fs+1,false,"center");
   y+=fs*2.0;
   dash();
   center(`เลขที่ออเดอร์ ${x.order} · ${x.date}`,Math.max(8,fs-1));
   if(x.tracking)center(`เลขพัสดุ ${x.tracking}`,Math.max(8,fs-1));
   const h=Math.ceil((y+pad)*scale),out=document.createElement("canvas");
   out.width=canvas.width;out.height=h;
   const o=out.getContext("2d");o.drawImage(canvas,0,0,canvas.width,h,0,0,canvas.width,h);
   // No side frame: only the horizontal dashed separators from the reference.
   resolve({data:out.toDataURL("image/png"),widthMm:mm[paper]||190});
  };
  qr.onerror=()=>reject(new Error("โหลด QR PromptPay ไม่สำเร็จ"));
  qr.src="./promptpay-qr.png";
 });
}

function makeAddressLabel(x,kind){
 return new Promise(resolve=>{
  const W=219,H=321,S=3,p=18,c=document.createElement("canvas"),ctx=c.getContext("2d");
  c.width=W*S;c.height=H*S;ctx.scale(S,S);ctx.fillStyle="#fff";ctx.fillRect(0,0,W,H);
  ctx.fillStyle="#111";ctx.strokeStyle="#111";ctx.textBaseline="top";
  const f='"Arial","Leelawadee UI","Tahoma",sans-serif';
  function t(v,xx,yy,z,b=false,a="left"){ctx.font=`${b?"700":"400"} ${z}px ${f}`;ctx.textAlign=a;ctx.fillText(String(v||""),xx,yy);}
  function wrap(v,yy,z,b=false){
   const max=W-p*2;ctx.font=`${b?"700":"400"} ${z}px ${f}`;
   let line="",words=String(v||"").split(/\s+/);
   for(let word of words){
    let test=line?line+" "+word:word;
    if(ctx.measureText(test).width>max&&line){t(line,p,yy,z,b);yy+=z*1.35;line=word;}else line=test;
   }
   if(line){t(line,p,yy,z,b);yy+=z*1.35;}return yy;
  }
  // Dashed border and small corner sprigs are deliberately outside the text safe zone.
  ctx.save();ctx.lineWidth=1.5;ctx.setLineDash([5,4]);ctx.strokeRect(5,5,W-10,H-10);ctx.restore();
  function sprig(x0,y0,flipX,flipY){
   ctx.save();ctx.translate(x0,y0);ctx.scale(flipX,flipY);ctx.lineWidth=1.1;
   ctx.beginPath();ctx.moveTo(0,22);ctx.quadraticCurveTo(3,10,18,0);ctx.stroke();
   for(let k=0;k<3;k++){let yy=5+k*6;ctx.beginPath();ctx.ellipse(5+k*4,yy,2,4,-.6,0,Math.PI*2);ctx.stroke();}
   ctx.restore();
  }
  sprig(10,10,1,1);sprig(W-10,10,-1,1);sprig(10,H-10,1,-1);sprig(W-10,H-10,-1,-1);
  // Ribbon header
  const ribbonY=28;ctx.beginPath();ctx.moveTo(22,ribbonY+5);ctx.lineTo(9,ribbonY+2);ctx.lineTo(16,ribbonY+17);ctx.lineTo(9,ribbonY+31);ctx.lineTo(22,ribbonY+27);ctx.lineTo(W-22,ribbonY+27);ctx.lineTo(W-9,ribbonY+31);ctx.lineTo(W-16,ribbonY+17);ctx.lineTo(W-9,ribbonY+2);ctx.lineTo(W-22,ribbonY+5);ctx.closePath();ctx.stroke();
  t("♡",W/2,9,17,true,"center");t("ร้านเหม่งน้อย แฮนด์เมด",W/2,ribbonY+8,13,true,"center");
  const isSender=kind==="sender", label=isSender?"ผู้ส่ง":"ผู้รับ";
  const name=isSender?(settings.senderName||"ร้านเหม่งน้อย แฮนด์เมด"):x.recipient;
  const phone=isSender?(settings.senderPhone||"088-972-8281"):x.phone;
  const address=isSender?(settings.senderAddress||""):x.address;
  let y=82;
  t(isSender?"□ ผู้ส่ง":"⌂ ผู้รับ",p,y,17,true);t(phone,W-p,y-1,17,true,"right");y+=36;
  y=wrap(name,y,18,true);y+=8;
  y=wrap(address,y,13,false);y+=7;
  ctx.save();ctx.setLineDash([4,3]);ctx.beginPath();ctx.moveTo(p,y);ctx.lineTo(W-p,y);ctx.stroke();ctx.restore();y+=10;
  if(!isSender){y=wrap("เลขออเดอร์ "+x.order,y,9,true);y=wrap("เลขพัสดุ "+(x.tracking||"-"),y,9,false);}
  t("ร้านเหม่งน้อย แฮนด์เมด",W/2,H-24,10,true,"center");
  resolve(c.toDataURL("image/png"));
 });
}

function printRecord(id,paper){
 const x=records.find(r=>r.id===id);if(!x)return;
 const area=$("printArea");area.innerHTML="";
 document.body.classList.add("printing");
 if(paper==="label"){
  Promise.all([makeAddressLabel(x,"sender"),makeAddressLabel(x,"receiver")]).then(images=>{
   images.forEach((src,i)=>{
    const page=document.createElement("div");page.className="label-page";
    const img=document.createElement("img");img.src=src;img.alt=i===0?"ใบผู้ส่ง":"ใบผู้รับ";
    page.appendChild(img);area.appendChild(page);
   });
   setTimeout(()=>window.print(),250);
  }).catch(err=>{document.body.classList.remove("printing");alert("สร้างใบปะหน้าไม่สำเร็จ: "+err.message);});
  return;
 }
 makeReceiptImage(x,paper).then(result=>{
  const img=document.createElement("img");img.alt="ใบเสร็จร้านเหม่งน้อย";
  img.style.cssText=`display:block;width:${result.widthMm}mm;height:auto;max-width:100%;margin:0 auto`;
  img.onload=()=>setTimeout(()=>window.print(),150);
  img.onerror=()=>{document.body.classList.remove("printing");alert("เตรียมภาพพิมพ์ไม่สำเร็จ");};
  area.appendChild(img);img.src=result.data;
 }).catch(err=>{document.body.classList.remove("printing");alert("สร้างภาพใบเสร็จไม่สำเร็จ: "+err.message);});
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
