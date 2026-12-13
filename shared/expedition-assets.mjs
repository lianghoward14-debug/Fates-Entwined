// Each stock line has a stable ID until its owner refreshes the shop.
export const assets=Object.fromEntries([
 ['intel','Intelligence Network',145,1,'Inspect the next opponent’s deck.'],
 ['contract','Supply Contract',140,0,'Take 10% off remaining store prices per copy.'],
 ['extract','Emergency Extraction',110,0,'Prevent one Endurance loss automatically.'],
 ['quarter','Quartermaster',130,0,'Add one offer to future stores.'],
 ['transfer','Trade Agreement',80,1,'Send Marks to another party member.'],
 ['market','Black Market Contacts',90,0,'One 25-Mark reroll per shop cycle per copy.'],
 ['insurance','Field Insurance',95,0,'Receive 30 Marks per copy on defeat.'],
 ['map','Cartographer',120,1,'See the next eight opponents and their styles.'],
 ['salvage','Salvage Rights',90,1,'Sell reserve copies for 5 Marks each.'],
 ['requisition','Supply Requisition',55,0,'Choose the booster pack category for your next store refresh.'],
 ['reserve','Supply Reservation',65,0,'Carry one unsold offer into the next stock.'],
 ['skip','Diplomatic Immunity',190,0,'Skip a stage and collect its base points.'],
 ['interest','Compound Interest',160,0,'Earn 5% per copy on victory, up to 30 Marks total.'],
 ['archive','Shared Archives',110,1,'Propose a one-for-one exchange of reserve cards.'],
 ['change','Change of Plans',65,0,'Replace this opponent with a random challenger.'],
 ['outpost','Forward Outpost',165,0,'Start with +3 Fate in Zone I per copy.'],
 ['spirit','Veteran Corps',180,0,'Start with +5 Morale per copy.'],
 ['handPlus','Expanded Satchel',450,3,'Draw one extra opening card per copy. Limit 3.']
].map(([kind,name,price,cap,description])=>[kind,{kind,name,price,cap,description}]));
export const count=(p,k)=>p.assets?.[k]||0;
export function spare(p){
 const ids=p.collection.slice();
 for(const id of p.deck){const i=ids.indexOf(id);if(i>=0)ids.splice(i,1);}
 return ids;
}
export function stock(run,p,base,random){
 const choices=Object.values(assets).filter(a=>
   (!a.cap||count(p,a.kind)<a.cap)&&
   (run.party[1]||!['transfer','archive'].includes(a.kind))&&
   (p.id===run.hostId||!['skip','change'].includes(a.kind)));
 const offers=base.slice();
 for(let i=0;i<2+count(p,'quarter');i++){
   const a=choices.length?choices.splice(random(choices.length),1)[0]:base[0];
   offers.push({...a,id:'asset-'+i});
 }
 p.stock=offers.concat((p.holds||[]).map((o,i)=>({...o,id:'held-'+i,held:true})));
 p.holds=[];p.purchases=[];
}
export function prices(run,p){
 return (p.stock||run.offers).map(o=>({...o,price:Math.max(1,Math.ceil(o.price*Math.pow(.9,count(p,'contract'))))}));
}
export function assetView(run,p){
 return {catalog:assets,allies:run.party.filter(q=>q&&q!==p).map(q=>({
   id:q.id,marks:count(p,'transfer')?q.embers:undefined,
   reserve:count(p,'archive')?spare(q):undefined
 })),trades:(run.trades||[]).filter(t=>t.to===p.id||t.from===p.id),spare:spare(p)};
}
function take(p,id){
 if(!spare(p).includes(id))throw Error('Only reserve copies are available.');
 p.collection.splice(p.collection.indexOf(id),1);
}
export function useAsset(run,p,input,ops){
 const {key,peer,amount,give,want,offerId}=input;
 if(!['map','shop'].includes(run.phase)||p.ready)throw Error('Unready before using assets.');
 const q=run.party.find(m=>m&&m!==p&&m.id===peer);
 const fail=msg=>{throw Error(msg);};
 const trades=run.trades??=[];
 if(key==='accept'||key==='decline'){
   const t=trades.find(t=>t.id===input.trade);
   if(!t||!(t.to===p.id||t.from===p.id))fail('Exchange no longer available.');
   if(key==='accept'){
     const sender=run.party.find(m=>m?.id===t.from);
     if(t.to!==p.id||sender.ready)fail('Both players must be unready.');
     take(sender,t.give);take(p,t.want);
     p.collection.push(t.give);sender.collection.push(t.want);
   }
   trades.splice(trades.indexOf(t),1);return;
 }
 if(!Object.hasOwn(assets,key)||!count(p,key))fail('Asset unavailable.');
 switch(key){
 case 'transfer':
   if(!q||!Number.isSafeInteger(amount)||amount<1||amount>p.embers)fail('Choose an ally and an affordable amount.');
   p.embers-=amount;q.embers+=amount;break;
 case 'archive':
   if(!q||!spare(p).includes(give)||!spare(q).includes(want))fail('Select one reserve card on each side.');
   if(trades.some(t=>t.from===p.id&&t.to===peer))fail('An offer is already pending.');
   trades.push({id:run.revision,from:p.id,to:peer,give,want});break;
 case 'salvage':
   take(p,give);p.embers+=5;break;
 case 'requisition':{
   if(p.nextPack)fail('A pack is already on order.');
   const group=ops.groups.find(g=>g.id===input.category);
   if(!group)fail('Choose an available pack category.');
   p.nextPack=group.id;
   p.assets[key]--;
   break;
 }
 case 'reserve':{
   const o=p.stock?.find(o=>o.id===offerId);
   if(!o||p.purchases.includes(offerId)||o.reserved)fail('Select an available offer.');
   (p.holds??=[]).push({...o,reserved:false});o.reserved=true;p.assets.reserve--;break;
 }
 case 'market':
   if((p.rerolls||0)>=count(p,key)||p.embers<25)fail('No rerolls left or insufficient Marks.');
   p.embers-=25;p.rerolls=(p.rerolls||0)+1;ops.reroll();break;
 case 'skip':case 'change':
   if(run.phase!=='map'||run.hostId!==p.id||run.party.some(m=>m?.ready))fail('Only the host can change stages. Unready the party first.');
   p.assets[key]--;ops[key]();break;
 default:fail('This asset applies automatically.');
 }
}
