const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
(async()=>{
 const {SUPPORT_COMPANY_CATEGORIES:categories}=await import('../shared/support-company.mjs');
 const {headmasterRecruitmentBudget}=await import('../shared/ai/headmaster-recruitment.mjs');
 const cards=require('./fate-card-catalog.js').getCardCatalog().cards;
 const {buildRandomizedDeck}=require('../shared/randomized-deck.js');
 for(let i=0;i<200;i++){
  const deck=buildRandomizedDeck(cards,categories);assert.equal(deck?.length,40);assert.equal(deck.filter(id=>cards.find(c=>c.id===id).rarity==='star').length,1);
  const entries=deck.map(id=>cards.find(c=>c.id===id));assert(entries.filter(c=>c.type==='Supporter').length>=entries.reduce((n,c)=>n+(c.type==='Supporter'?0:Number(c.cost)||0),0));
 }
 const game={turn:1,_fourPlayer:true,aiEnabled:true,aiPlayer:1,players:[{}, {hand:[],name:'Headmaster'}],_moralePressure:{morale:[200,400]}};
 const context={G:game,window:{},headmasterRecruitmentBudget,busy:false,CARDS:[{id:'05'}],SUPPORT_COMPANY_CATEGORIES:[{id:'bolster'}],supportCompanyOffers:()=>['05'],aiRankSupportCompanyOffers:()=>[{card:{id:'05'},score:1}],createCardInstance:c=>({...c}),addCardToHand:(p,c)=>game.players[p].hand.push(c),renderGame:()=>{},context:()=>({game,active:true,morale:400,available:{call:true}})};
 context.window.presentSupportCompanyUse=async()=>{};
 vm.createContext(context);
 const source=fs.readFileSync('src/scripts/support-company.mjs','utf8').match(/window.tryAiSupportCompany = async function\(player\)\{[\s\S]*?\n\};/)[0];
 vm.runInContext(source,context);
 assert.equal(await context.window.tryAiSupportCompany(1),true);
 for(let i=0;i<5;i++)assert.equal(await context.window.tryAiSupportCompany(1),false);
 game.turn=2;assert.equal(await context.window.tryAiSupportCompany(1),true);assert.equal(game.players[1].hand.length,2);
 console.log('PASS: 200 randomized decks meet size, Star, and reinforcement criteria');
 console.log('PASS: local Headmaster recruits once per turn, including repeated AI restarts');
 const handContext={G:{_fourPlayer:true,players:[{hand:[1]},{hand:[]}]},window:{getFourPlayerVisiblePlayer:()=>({hand:[1,2,3,4]})}};
 vm.createContext(handContext);vm.runInContext(fs.readFileSync('src/scripts/34-hand-viewer.js','utf8').match(/function handCount\(playerIndex\)\{[^\n]+/)[0]+'\nthis.count=handCount;',handContext);
 assert.equal(handContext.count(0),4);handContext.G._fourPlayerOnline={seatId:0};handContext.window.getLiveFourPlayerVisiblePlayer=()=>({hand:[1,2]});assert.equal(handContext.count(0),2);
 console.log('PASS: local and live hand counts follow the viewed ally');
})().catch(error=>{console.error(error);process.exitCode=1});
