const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=file=>fs.readFileSync('src/scripts/'+file+'.js','utf8');
const data=read('01-data-and-state'),profile=read('03-profile-and-progression');
const start=data.indexOf('const CARDS = ['),pathStart=profile.indexOf('const PFP_PATH =');
const ctx=vm.createContext({window:{}});
vm.runInContext(data.slice(start,data.indexOf('];',start)+2)+profile.slice(pathStart,profile.indexOf('\n};',pathStart)+3)+read('render-v2/22-activation-banner'),ctx);
const cards=vm.runInContext('CARDS',ctx),resolve=ctx.window.FateActivationBanner.portraitFor;
const files=new Set(fs.readdirSync('pfp')),seen=new Set();
for(const c of cards){
 const url=resolve(c),file=url.split('?')[0];
 assert(file.startsWith('pfp/')&&files.has(file.slice(4)),c.id+' '+c.name+' '+file);
 assert.equal(resolve({id:c.id}),url,c.name);
 assert(!seen.has(file),'Duplicate '+file);seen.add(file);
 if(c.id==='128')assert.equal(file,'pfp/card-128-portrait.svg');
}
console.log(cards.length,'distinct portraits,',cards.filter(c=>c.type!=='Supporter').length,'non-supporters');