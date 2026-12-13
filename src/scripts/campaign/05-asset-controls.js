window.ExpeditionAssets.bind=function(root,r,page,sel,open,use){
 root.querySelectorAll('.ea-face').forEach(img=>img.onerror=()=>{img.onerror=null;img.src='blank.png';});
 const ally=r.assetInfo.allies.find(m=>m.id===sel.peer)||r.assetInfo.allies[0];
 root.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>open(b.dataset.page,{},true));
 root.querySelectorAll('[data-field]').forEach(b=>b.onclick=()=>{
   const {field,value}=b.dataset;
   open(page,{...(field==='peer'?{}:sel),[field]:value});
 });
 const input=root.querySelector('input');
 if(input)input.oninput=()=>{
   const n=Number(input.value);
   sel.amount=n;
   root.querySelector('[data-sender]').textContent=r.inventory.marks-n;
   root.querySelector('[data-recipient]').textContent=ally.marks+n;
   root.querySelector('[data-use="transfer"]').disabled=r.inventory.ready||!Number.isSafeInteger(n)||n<1||n>r.inventory.marks;
 };
 root.querySelectorAll('[data-use]').forEach(b=>b.onclick=()=>use({
   key:b.dataset.use,peer:sel.peer||ally?.id,trade:Number(b.dataset.trade),
   category:sel.category,amount:sel.amount,give:sel.give,want:sel.want,offerId:sel.offerId
 }));
};