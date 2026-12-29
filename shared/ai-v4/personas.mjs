import {personalityFor} from '../ai/personality.mjs';
import {cardRule} from '../engine/cards/registry.mjs';
import {zoneScore} from '../engine/scoring.mjs';
import {boardEntries,controllerOf} from '../engine/selectors.mjs';

// Identity is independent of the deck assigned by the matchmaker.
export const rivals=new Map([
  ["Anxiety Wreck Carolyn",["cautious","cautious"]],
  ["Incelic Jimmy",["reckless","reckless"]],
  ["Protector of Bird-Kind Makenna",["distracted","distracted"]],
  ["Housekeeper Wojciech",["laid-back","laid-back"]],
  ["Monarch Louis LeJuene",["aloof","aloof"]],
  ["Explorer Anicka Konvicka",["methodical","methodical"]],
  ["High Envoy Chloe Kirk",["adaptive","adaptive"]],
  ["El Matador Santiago Alvarez",["disciplined","disciplined"]],
  ["Great Oak Teacher Mr. Secules",["reasonable","reasonable"]],
  ["Poli Sci Major Lydia",["resourceful","quarantine"]],
  ["Postmodernist Dylan",["disruptive","disruptive"]],
  ["Prime Minister Marie L'amboure",["diplomatic","diplomatic"]],
  ["Cheez Its Overlord Cathy",["resourceful","resourceful"]],
  ["Swordsmaster Li Hua",["disciplined","blockade"]],
  ["Twin Monarch Zsofia Szocs",["commanding","formation"]],
  ["Queen Felicyta Janowicz",["commanding","commanding"]],
  ["Diplomat Anne Stone",["calculating","calculating"]],
  ["Fighter Alondra Hopkins",["relentless","relentless"]],
  ["General Hseih Ling",["bombastic","bombastic"]],
  ["Bookworm Kazumi",["empathetic","empathetic"]],
  ["Financial Consultant Phil",["efficient","efficient"]],
  ["Codebreaker Agent K",["elusive","elusive"]],
  ["Divine Entity Cosmic GF",["visionary","visionary"]],
  ["Master of Disguises Taylor",["adaptive","pivot"]],
  ["ALPINE Scientist Isaac Perez",["methodical","furnace"]],
  ["Mastermind Duncan Heyward",["inevitable","inevitable"]],
  ["Field Marshall Achille Laurent",["omniscient","omniscient"]],
  ["Commander Maja Kaminska",["overwhelming","overwhelming"]],
  ["Neo Comintern Leader Henry Dong",["commanding","exchange"]],
  ["King Alexander the Magnificient",["relentless","conquest"]]
]);
const aliases={'laid-back':'cautious',aloof:'tempo',reasonable:'control',bombastic:'aggro',empathetic:'diplomatic'};
export function personaFor(ai){
 const name=typeof ai==='string'?ai:ai?.name||ai?.username;
 const [style,plan]=rivals.get(name)||[ai?.style||name||'balanced',ai?.style||name||'balanced'];
 return {name,style,plan,traits:personalityFor(aliases[style]||style)};
}
// Operate on the planner's sampled world. Never reveal hands or override
// forced choices, final-turn search or the steps of a proven sequence.
export function preference(s,p,who){
 if(!who||s.turn>=s.maxTurns-1)return ()=>0;
 const field=boardEntries(s),me=s.players[p],enemy=s.players[1-p];
 const cards=new Map([...me.hand,...me.deck,...me.discard,...field.map(e=>e.card)].map(c=>[c.iid,c]));
 const mine=field.filter(e=>controllerOf(e.card)===p);
 const zones=[0,1,2].map(z=>zoneScore(s,z,p)),rival=zones.map((_,z)=>zoneScore(s,z,1-p));
 const early=s.turn<=8,late=s.turn>=s.maxTurns-7,low=(s.moralePressure?.morale??[200,200])[p]<70;
 const memo=new Map();
 return c=>{
   const t=c.payload,d=t.destination;
   const card=cards.get(t.cardIid||t.sourceIid||t.selectedIid||t.selectedIids?.[0]);
   if(!card||!d&&c.type!=='ANSWER_PROMPT'&&c.type!=='ACTIVATE_EFFECT')return 0;
   if(!memo.has(card.id))memo.set(card.id,(cardRule(card.id,s)?.operations||[]).join(' '));
   const ops=memo.get(card.id),z=d?.z,gap=zones[z]-rival[z];
   const contested=d?.r===1, safe=d&&!contested, thin=rival[z]===Math.min(...rival);
   const close=Math.abs(gap)<=5, fresh=zones[z]===0, behind=gap<0;
   const heavy=rival[z]>0&&rival[z]===Math.max(...rival), pay=t.tributeIids?.length||0;
   const support=card.type==='Supporter',engine=card.type==='Coordinator';
   const draw=/DRAW|SEARCH|ADD_TO_HAND/.test(ops),deny=/DISCARD|STATUS|MOVE_CARD/.test(ops);
   const pressure=/MORALE/.test(ops)||card.type==='Dauntless';
   const copies=mine.some(e=>e.card.id===card.id);
   const swing=behind&&gap+Number(card.baseFate??card.fate)>=0;
   switch(who.plan){
    case 'cautious':return safe?12:contested?-12:-pay;
    case 'reckless':return contested?9:pressure?6:0;
    case 'distracted':return early?(support?6:2):fresh?3:0;
    case 'laid-back':return !late&&safe&&(engine||support)?7:late&&close?5:0;
    case 'aloof':return pressure&&pay<=2?7:contested?3:0;
    case 'methodical':return swing?8:close&&safe?5:draw?3:0;
    case 'adaptive':return behind&&close?8:heavy&&deny?6:fresh?3:0;
    case 'disciplined':return early&&draw?7:!fresh&&close?5:0;
    case 'reasonable':return heavy&&deny?9:close?4:0;
    case 'quarantine':return enemy.hand.length&&/DISCARD/.test(ops)?10:deny?5:0;
    case 'disruptive':return deny?heavy?10:6:contested&&heavy?4:0;
    case 'diplomatic':return low&&safe?6:deny&&close?8:draw?3:0;
    case 'resourceful':return me.hand.length<5&&draw?9:pay>1?-4:swing?6:0;
    case 'blockade':return heavy&&contested?9:deny&&!fresh?7:0;
    case 'formation':return early&&engine?8:!fresh&&contested&&gap<8?6:0;
    case 'commanding':return zones[z]===Math.min(...zones)&&!heavy?7:close?4:0;
    case 'calculating':return enemy.hand.length>=4&&deny?8:swing?6:0;
    case 'relentless':return pressure&&close?9:heavy&&behind?5:0;
    case 'bombastic':return draw||deny?8:contested?5:0;
    case 'empathetic':return deny&&enemy.hand.length<=4?9:safe?4:0;
    case 'efficient':return swing?10:gap>8?-5:pay>2?-3:0;
    case 'elusive':return fresh&&contested?8:behind&&safe?5:0;
    case 'visionary':return !late&&engine?9:fresh?5:0;
    case 'pivot':return contested&&behind&&close?10:gap>6?-6:0;
    case 'furnace':return engine&&safe?10:!fresh&&support?5:0;
    case 'inevitable':return late&&close?10:!late&&(draw||engine)&&safe?8:0;
    case 'omniscient':return heavy&&deny?10:enemy.hand.length>2&&deny?7:swing?5:0;
    case 'overwhelming':return pressure&&contested?10:engine&&!fresh?6:0;
    case 'exchange':return early&&support?7:pay&&close?9:0;
    case 'conquest':return thin&&gap<7?9:pressure&&behind?6:0;
    case 'aggro':return early&&contested?9:pressure?4:0;
    case 'control':return deny?8:safe?3:0;
    case 'defensive':return safe?7:contested?-4:0;
    case 'tempo':return swing?9:close&&pressure?5:0;
    case 'disruption':return deny?9:0;
    case 'blitz':return early&&(pressure||contested)?10:0;
    case 'lockdown':return heavy&&deny?10:heavy?4:0;
    case 'zone_specialist':return swing?10:close?6:gap>8?-5:0;
    case 'hoarder':return draw?9:!late&&pay?-5:0;
    case 'gambler':return behind&&!close&&pressure?10:contested?4:0;
    case 'bully':return thin?8:0;
    case 'turtle':return safe&&!heavy?8:pay&&!late?-4:0;
    case 'combo':return draw||engine?8:0;
    case 'swarm':return support&&fresh?9:support?5:0;
    case 'sniper':return heavy&&(pressure||deny)?10:0;
    case 'collector':return copies?8:draw?6:0;
    case 'sacrificial':return pay?Math.min(10,3*pay):0;
    case 'opportunist':return swing?10:thin&&behind?6:0;
    case 'chaotic':return d?((s.turn+3*z+5*d.c+d.r)%11)-5:0;
    default:return 0;
   }
 };
}
