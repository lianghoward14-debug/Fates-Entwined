//  CARD DATABASE
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// Affiliations: third_great_war | eventide | expanded_worlds | reality
// Types: Supporter | Initiator | Coordinator | Dauntless | Improvisor
// Rarity: circle | triangle | square | star
// fateBase: base fate value (all supporters = 1 unless effect changes)
// cost: supporters = 0, others = number of supporters needed
// colorKey: used for card background

// Effects now resolve automatically in both the shipping single-player flow
// and the authoritative multiplayer flow.  Keep the switch here, before both
// systems load, so a manual-effect regression can be reproduced without
// selecting a different multiplayer implementation.
(function configureAutomaticEffects(){
  const key = 'fateAutoActivateEffects';
  const readQuery = function(){
    try {
      const value = new URLSearchParams(window.location.search).get(key);
      if(value == null) return null;
      return !['0','false','off','no'].includes(String(value).trim().toLowerCase());
    } catch(error) { return null; }
  };
  window.fateAutoActivateEffectsEnabled = function(){
    const queryValue = readQuery();
    if(queryValue != null) return queryValue;
    if(typeof window.FATE_AUTO_ACTIVATE_EFFECTS === 'boolean') return window.FATE_AUTO_ACTIVATE_EFFECTS;
    try {
      const stored = window.localStorage.getItem(key);
      if(stored != null) return !['0','false','off','no'].includes(String(stored).trim().toLowerCase());
    } catch(error) {}
    return true;
  };
  window.setFateAutoActivateEffects = function(enabled){
    const next = !!enabled;
    window.FATE_AUTO_ACTIVATE_EFFECTS = next;
    try { window.localStorage.setItem(key, next ? '1' : '0'); } catch(error) {}
    try { window.renderGame?.({board:true, hand:true, topbar:true, effects:true}); } catch(error) {}
    try { window.FatePhase7CurrentMultiplayerUi?.ensureInteractionUi?.(); } catch(error) {}
    return next;
  };
})();

// One authoritative browser-side definition for effects that are deliberately
// player-timed. Automatic set/draw resolution may expose their legal command,
// but must never submit it. These effects only run from their explicit board
// action button.
window.FATE_PLAYER_TIMED_MANUAL_EFFECT_CARD_IDS = Object.freeze(['20', '36', '38', '40', '86', '93', '103', '104', '105', '120', '121', '128', 'bh01', 'bh16']);
window.fateEffectRequiresManualActivationId = function(cardOrId){
  if(cardOrId && typeof cardOrId === 'object'){
    const ids = [
      cardOrId.id,
      cardOrId.counters?.copiedEffectId,
      cardOrId.counters?.copiedPassiveId,
      cardOrId._copiedPassiveId
    ].filter(Boolean).map(String);
    return ids.some(function(id){ return window.FATE_PLAYER_TIMED_MANUAL_EFFECT_CARD_IDS.includes(id); });
  }
  return window.FATE_PLAYER_TIMED_MANUAL_EFFECT_CARD_IDS.includes(String(cardOrId || ''));
};

const CARDS = [
  // â”€â”€ SET 1: MAIN SET â”€â”€
  {id:'01',name:'Felicyta Janowicz',ability:'The White Eagle',type:'Coordinator',aff:'third_great_war',
    fate:6,cost:3,rarity:'square',effectClass:'ADJACENCY_BONUS',
    effect:'All cards you control that are adjacent to this card gains 4 Fate.',
    flavor:'"There is no leader in the world, whether of democracies or monarchies, more humble than the Queen of Poland-Lithuania"',img:'1.png'},
  {id:'02',name:'Anicka Konvicka',ability:'The Starlit Path',type:'Initiator',aff:'eventide',
    fate:6,cost:3,rarity:'star',
    effect:'Create an extra safe row for yourself in this zone. Your cards placed in that generated row gain 4 Fate, and consolidating into that row costs 2 less Reinforcement.',
    flavor:'"These Seas were not always feared - Once, they were called Pacifique"',img:'2.png?v=20260831a'},
  {id:'03',name:'Howard',ability:'Moffitt Inspiration',type:'Initiator',aff:'reality',
    fate:5,cost:2,rarity:'star',
    effect:'Select one card in this zone; double its current Fate permanently, then increase its Fate by another 5 permanently.',
    flavor:'"The glorious Moffitt King"',img:'3.png'},
  {id:'04',name:'Zoe',ability:'INTJ Stare',type:'Initiator',aff:'reality',
    fate:4,cost:2,rarity:'triangle',
    effect:'Select one square in this card\'s zone; your opponent\'s cards on that square cannot leave the field.',
    flavor:'"She\'s definitely Caitlyn\'s mom"',img:'4.png?v=20260830b'},
  {id:'05',name:'17th British Regiment of Africa',ability:'Liberators of Rwanda',type:'Supporter',aff:'third_great_war',
    fate:1,cost:0,rarity:'circle',
    effect:'When set, select one card in this card\'s zone; it gains 3 Fate permanently.',
    flavor:'"The first into Rwanda, and the last out"',img:'5.png?v=card5-0f83ee2'},
  {id:'06',name:'Jorge Alvarez',ability:'The West Caribbea Trading Company',type:'Initiator',aff:'eventide',
    fate:1,cost:1,rarity:'square',
    effect:'Search the deck for a card and add it to your hand. You cannot add Star cards.',
    flavor:'"In Caribbea, the sun never sets"',img:'6.png'},
  {id:'07',name:'Maja Kaminska',ability:'Oblique Order',type:'Initiator',aff:'third_great_war',
    fate:3,cost:1,rarity:'star',
    effect:'This card can also be set from the deck at no cost. This card cannot be set in a contested row. When set, add three supporters from the deck to your hand, and they all gain 4 Fate. For this turn, you can set two extra supporters.',
    flavor:'"If Napoleon Bonaparte wore pink ribbons in his hair and listened to My Chemical Romance, he would be Kaminska"',img:'7.png'},
  {id:'08',name:'Lina',ability:'Autistic Femcel Rizz',type:'Initiator',aff:'reality',
    fate:2,cost:2,rarity:'square',
    effect:'Search for any "Reality" affiliated card from the deck or discard pile and set it with no cost.',
    flavor:'"The Ultimate bed-rotter and Denji Cosplayer in one"',img:'8.png'},
  {id:'09',name:'United Nations 5th Army',ability:'The Battle of Bremen',type:'Supporter',aff:'third_great_war',
    fate:1,cost:0,rarity:'circle',
    effect:'This card counts as 2 Reinforcement',
    flavor:'"Led under the command of Maja Kaminska, the 5th Army of the United Nations have won dazzling victories in the European theatre"',img:'9.png'},
  {id:'10',name:'Post-Modernist Dylan',ability:'Esoteric Annihilation',type:'Coordinator',aff:'expanded_worlds',
    fate:5,cost:2,rarity:'triangle',
    effect:'While on the field: all of your opponent\'s cards in this zone lose 3 Fate.',
    flavor:'"Destroy. Obliterate. Exterminate. Eradicate. Annihilate. End all"',img:'10.png'},
  {id:'11',name:'Anne Stone',ability:'Coordination',type:'Coordinator',aff:'eventide',
    fate:6,cost:2,rarity:'triangle',
    effect:'All Supporters you control in this zone gain 3 Fate.',
    flavor:'"A cunning and intelligent diplomat known for her superior efficiency"',img:'11.png'},
  {id:'12',name:'Makenna',ability:'Robo en la Noche',type:'Coordinator',aff:'expanded_worlds',
    fate:5,cost:1,rarity:'triangle',
    effect:'Select up to two cards in this card\'s zone; they are immune to your opponent\'s effects.',
    flavor:'"An ardent protector of Bird-kind"',img:'12.png'},
  {id:'13',name:'Johnathan Kirby',ability:'The Christmas Day Charter',type:'Initiator',aff:'third_great_war',
    fate:2,cost:1,rarity:'square',
    effect:'When set: search your deck for up to 2 Supporter cards and add them to your hand.',
    flavor:'"As one of Dylan Kirby\'s fourteen Children, he seems to have inherited his father\'s persuasiveness"',img:'13.png'},
  {id:'14',name:'Alondra Hopkins',ability:'Unseen Strikes',type:'Dauntless',aff:'eventide',
    fate:16,cost:4,rarity:'triangle',
    effect:'While this card is on the field, your opponent cannot set any Supporter adjacent to this card. Any opponent Supporter card that was adjacent or diagonal to this card when it is set are discarded, and this card gains 3 Fate for each one.',
    flavor:'"Unmatched speed and agility - her body count is in the thousands"',img:'14.png?v=20261128-3-fate'},
  {id:'15',triggeredFateCoordinator:true,name:'Zsofia Szocs',ability:'Blue Danube Waltz',type:'Coordinator',aff:'third_great_war',
      fate:5,cost:2,rarity:'triangle',
      effect:'Each time you would set a Coordinator in this zone, all cards you control in this zone gain 1 Fate.',
      flavor:'"The Beautiful Danube, clear and blue"',img:'15.png?v=20260723a'},
  {id:'16',havanoAffectsOpponent:true,name:'MINAE Death Squad',ability:'Preserving the Environment',type:'Supporter',aff:'expanded_worlds',
    fate:1,cost:0,rarity:'circle',
    effect:'When set, you can discard an opponent\'s Supporter in this zone.',
    flavor:'"The Ministry of the Environment strives for the reduction of harmful emissions to protect our Sensitive Wildlife - At all costs"',img:'16.png'},
  {id:'17',name:'Carolyn',ability:'Entropic Chaos',type:'Initiator',aff:'expanded_worlds',
    fate:2,cost:3,rarity:'triangle',
    effect:'Select any one open square on the field; that square cannot be used for the rest of the game.',
    flavor:'"All logic breaks down, and all possibilities become equalized"',img:'17.png?v=20260912a'},
  {id:'18',havanoAffectsOpponent:true,name:'1st US Marines',ability:'Semper Fidelis',type:'Supporter',aff:'third_great_war',
    fate:1,cost:0,rarity:'circle',
    effect:'When set, suppress all opposing Supporter effects for this turn and your opponent’s next turn, including ongoing effects.',
    flavor:'"The de-facto shock troops of America - Loyal, brave, and true"',img:'18.png?v=20260907-marines'},
  {id:'19',name:'Kv\u011btka Svoboda',ability:'The Vltava\'s Story',type:'Coordinator',aff:'third_great_war',
    fate:4,cost:2,rarity:'triangle',
    effect:'All Coordinators you control in this card\'s zone gains 3 Fate.',
    flavor:'"The Queen of Czechoslovakia, once a Street Urchin in Prague"',img:'19.png'},
  {id:'20',name:'South Wind Spearman',ability:'Shield Wall',type:'Supporter',aff:'eventide',
    fate:1,cost:0,rarity:'circle',
    effect:'During your turn, activate this effect to become immune to all Morale Damage for this turn and your opponent’s next turn, except Morale payments and Desperate Reinforcement. (2 uses)',
    flavor:'"In Pacifica, the South Wind Spearmen are the textbook definition of a disciplined and well organized army"',img:'20.png?v=20261211-shield-wall'},
  {id:'21',name:'Henry Dong',ability:'The Last Revolution',type:'Dauntless',aff:'third_great_war',
    fate:0,cost:5,rarity:'triangle',
    effect:'For every card in your discard pile, this card gains 2 Fate',
    flavor:'"Our workers\' revolution, this final revolution to usurp Capitalism\'s golden throne - will bring the end of history"',img:'21.png?v=20261226-x'},
  {id:'22',name:'Isaac Perez',ability:'A Scientist\'s Inquiry',type:'Initiator',aff:'expanded_worlds',
    fate:1,cost:1,rarity:'triangle',
    effect:'Select up to two cards you control in this zone; permanently increase their Fate by 4.',
    flavor:'"The Head Scientist of Alpine\'s experimental method is simple - Always look for another possibility"',img:'22.png?v=20261124-new-art'},
  {id:'23',name:'Cathy',ability:'Cardigan Onslaught',type:'Coordinator',aff:'reality',
    fate:3,cost:2,rarity:'triangle',
    effect:'All Characters you control in this zone gain 2 Fate.',
    flavor:'"Her crippling Cheez-Itz addiction fuels her voracious appetite for Cardigans"',img:'23.png'},
  {id:'24',copyableFieldPassive:true,name:'Ralph\'s Courtesy Clerk',ability:'"Make it Right"',type:'Supporter',aff:'reality',
      fate:1,cost:0,rarity:'circle',effectClass:'ADJACENCY_BONUS',
      effect:'While this card is on the field, Supporters adjacent to this card are worth 1 extra reinforcement.',
      flavor:'"An unprecedented master of cart pushing, bagging, and floor sweeps"',img:'24.png?v=card24-1784050604'},
  {id:'25',copyableFieldPassive:true,name:'Zimbabwean Honor Guard',ability:'Africa, United',type:'Supporter',aff:'third_great_war',
    fate:1,cost:0,rarity:'circle',
    effect:'While active, each card you control that is adjacent to another card you control of the same affiliation gains 1 Fate.',
    flavor:'"It is time for Africa to take to the world stage - No more will it be the plaything of foreign powers"',img:'25.png'},
  {id:'26',havanoAffectsOpponent:true,name:'UCPD',ability:'A Safer Community',type:'Supporter',aff:'reality',
    fate:1,cost:0,rarity:'circle',
    effect:'When set, reveal your opponent\'s hand.',
    flavor:'"Keeping the Students of the University Safe, one tweaker at a time"',img:'26.png'},
  {id:'27',name:'Kazumi',ability:'Fables of the Old Age',type:'Initiator',aff:'eventide',
    fate:1,cost:1,rarity:'square',
    effect:'Draw 3 cards.',
    flavor:'"An eager bookworm, always willing to raid the local library for any piece of Old Age history she can snag"',img:'27.png'},
  {id:'28',name:'2nd Polish-Lithuanian Army',ability:'The Army of Exiles',type:'Supporter',aff:'third_great_war',
    fate:1,cost:0,rarity:'circle',
    effect:'Once per turn, this card can be set from the deck without counting towards the Supporter set limit for that turn.',
    flavor:'"The entire Polish Army fights from outside their own homeland - and yet they fight no less patriotically"',img:'28.png?v=20260829a'},
  {id:'29',name:'Dylan Kirby',ability:'Leader of the Free World',type:'Initiator',aff:'third_great_war',
    fate:3,cost:1,rarity:'square',
    effect:'Add up to two "Third Great War" cards from the deck or discard pile to your hand.',
    flavor:'"Once again, the sleeping giant awakes - The Arsenal of Democracy"',img:'29.png'},
  {id:'30',name:'Santiago',ability:'El Matador del Mares',type:'Initiator',aff:'eventide',
    fate:5,cost:3,rarity:'triangle',
    effect:'Select one of your opponent\'s cards in this zone\'s contested row; discard it.',
    flavor:'"The leader of the Cook Islands has quite a ferocious approach to his diplomacy"',img:'30.png'},
  {id:'31',name:'Oathbound Noble Fighter',ability:'Hemorrhaging Wound',type:'Supporter',aff:'eventide',
    fate:1,cost:0,rarity:'circle',
    effect:'When set, select any card in this card\'s zone; it loses 4 Fate permanently.',
    flavor:'"These mercenaries fight not for money, but for the thrill of battle"',img:'31.png?v=20260909-four'},
  {id:'32',name:'Temecula Resident',ability:'Wine Country Fanaticism',type:'Supporter',aff:'reality',
    fate:1,cost:0,rarity:'circle',
    effect:'When set, draw 1 card.',
    flavor:'"Life of a Temecula resident: Promenade, Old Town, Pechanga Casino, Walmart on Temecula Parkway, repeat"',img:'32.png'},
  {id:'33',name:'West Caribbea Infantry',ability:'The Company\'s Finest',type:'Supporter',aff:'eventide',
    fate:1,cost:0,rarity:'circle',
    effect:'When set, recover 16 Morale.',
    flavor:'"The company\'s soldiers are above all, highly motivated and highly paid"',img:'33.png'},
  {id:'34',name:'Rozsi Szocs',ability:'Hungarian Dance',type:'Coordinator',aff:'third_great_war',
    fate:4,cost:2,rarity:'triangle',
    effect:'Declare an affiliation—all cards you control in this zone with that affiliation inflict 2 Morale Damage every Morale Calculation.',
    flavor:'"Rozsi\'s charisma counterparts his sister\'s administrative abilities. Together, the Twin Monarchs are a capable duo"',img:'34.png?v=20261007-balance'},
  {id:'35',name:'Alexander the Magnificient',ability:'Hellenic Glory',type:'Dauntless',aff:'third_great_war',
      fate:12,cost:3,rarity:'triangle',
      effect:'Every Morale Calculation, half of this card\'s total Fate is inflicted as Morale Damage.',
      flavor:'"He is the heir to Alexander the Great, not by blood but by blade"',img:'35.png?v=20260828a'},
  {id:'36',counterResourceKey:'deterranceCounters',name:'Marie L\'amboure',ability:'Deterrance',type:'Improvisor',aff:'third_great_war',
    fate:6,cost:3,rarity:'triangle',
    effect:'Whenever your opponent would consolidate a card in this card’s zone, put a counter on this card. During your turn, remove one counter to decrease your opponent’s Zone Fate here by 4.',
    flavor:'"Another of Dylan Kirby\'s many offspring - L\'amboure is known for the rearmament of the Maginot Line"',img:'36.png?v=20261122-counter-art'},
  {id:'37',name:'6th French Fusiliers',ability:'The Anchor of Verdun',type:'Supporter',aff:'third_great_war',
    fate:1,cost:0,rarity:'circle',
    effect:'When set, select any Supporter on the field with a "While this card is on the field" effect, or Wodny Potok Youth, and copy that effect for this card.',
    flavor:'"Thanks to their adaptive defensive doctrine, the 6th French Fusiliers held off the German advance at Verdun for 67 days"',img:'37.png'},
  {id:'38',name:'Jake',ability:'I\'m Fat',type:'Dauntless',aff:'reality',
    fate:1,cost:3,rarity:'triangle',
    effect:'Once a turn, you can send a Supporter from your field to the discard to permanently increase this card\'s Fate by 4.',
    flavor:'"Let my body become a totem to Bacchus"',img:'38.png'},
  {id:'39',name:'Juan Carlos',ability:'Costa Rica\'s Finest Abs',type:'Initiator',aff:'expanded_worlds',
    fate:3,cost:2,rarity:'square',
    effect:'Move any of your opponent\'s cards to any open square in this card\'s zone.',
    flavor:'"A truly divine being - Only he could have toppled Makenna\'s Fascist Costa Rica"',img:'39.png'},
  {id:'40',name:'Christopher Erbs',ability:'Hard Times, Strong Men',type:'Improvisor',aff:'expanded_worlds',
    fate:3,cost:2,rarity:'triangle',
    effect:'At any time during your turn, you can activate this effect; The next card you draw gains 7 Fate Permanently (2 uses).',
    flavor:'"Leader of an elite mercenary group who patrols the wastes of Temecula, purging it of zombie hordes"',img:'40.png?v=20260909-balance'},
  {id:'41',name:'Jimmy',ability:'A True Incel\'s Wrath',type:'Dauntless',aff:'reality',
    fate:0,cost:3,rarity:'triangle',
    effect:'This card gains 3 Fate for each time you reduced the Fate of your opponent\'s cards this game (each card counts once, and can count again after being recycled from the discard pile).',
    flavor:'"Inside of Jimmy\'s head, the abyss gazes back"',img:'41.png'},
  {id:'42',name:'West German Soldier',ability:'For a Free Germany',type:'Supporter',aff:'third_great_war',
    fate:1,cost:0,rarity:'circle',
    effect:'When set, draw three cards, then discard three cards.',
    flavor:'"No more will Germans be passive bystanders - we must avenge history"',img:'42.png?v=20260907a'},
  {id:'43',name:'Mark Kemper',ability:'Elephant Movie 2',type:'Initiator',aff:'reality',
    fate:4,cost:1,rarity:'triangle',
    effect:'Add a new safe square underneath the safe zone in this card\'s zone. Later Marks in that zone add to the same row until it is full.',
    flavor:'"The lucid mastermind behind Elephant Movie One"',img:'43.png?v=20260826a'},
  {id:'44',copyableFieldPassive:true,name:'Soviet Grenadiers',ability:'The Bears of Russia',type:'Supporter',aff:'third_great_war',
    fate:1,cost:0,rarity:'circle',effectClass:'ADJACENCY_BONUS',
    effect:'While this card is on the field, declare a card type. If this card is adjacent to a card of that type you control, this card and one random matching adjacent card you control gain 3 Fate (max 1 target).',
    flavor:'"Only the strongest and tallest men are worthy of the title, Grenadier"',img:'44.png?v=20261007-balance'},
  {id:'45',name:'Chingachlook',ability:'The Last Mohican',type:'Dauntless',aff:'eventide',
    fate:14,cost:2,rarity:'triangle',
    effect:'This is the only character card you can control in this zone. Only one copy of this card can be played.',
    flavor:'"Through him, the entire history, legacy, and traditions of the Mohican people will live on. When he dies, so will they"',img:'45.png?v=20261127-fate14-art'},
  {id:'46',name:'Phil',ability:'The Monarchist Manifesto',type:'Dauntless',aff:'reality',
    fate:1,cost:3,rarity:'square',
    effect:'For every one of your Draw phases that passes after this card is set, this card permanently gains 3 Fate.',
    flavor:'"Let the rot of modernity fail, and reveal the only truth — The Holy Spirit"',img:'46.png?v=20261122-new-art'},
  {id:'47',havanoAffectsOpponent:true,name:'Great Oak Infantry',ability:'"We Bleed Red"',type:'Supporter',aff:'expanded_worlds',
    fate:1,cost:0,rarity:'circle',
    effect:'When set, inflict 10 Morale Damage to your opponent.',
    flavor:'"During a zombie apocalypse, the best thing a high schooler could ask for are some football pads and a pointy piece of metal"',img:'47.png'},
  {id:'48',name:'Cosmic GF',ability:'The Kitchen at the End of Time',type:'Initiator',aff:'expanded_worlds',
    fate:3,cost:1,rarity:'square',
    effect:'Add any "Expanded Worlds" card from the deck to the hand, then add one non-Star "Expanded Worlds" card from the discard pile to the hand.',
    flavor:'"Each egg is a universe - but it seems that even high-omnipotent beings cannot escape the looming specter of gender roles"',img:'48.png'},
  {id:'49',copyableFieldPassive:true,name:'Irvine Businessman',ability:'The Thousand Year Company',type:'Supporter',aff:'reality',
    fate:1,cost:0,rarity:'circle',
    effect:'While this card is on the field, character cards in this card\'s zone can be used for consolidation, each worth 1 Reinforcement.',
    flavor:'"These soul-less automatons are the lapdogs of the Irvine Company"',img:'49.png'},
  {id:'50',havanoAffectsOpponent:true,name:'Berkeley CS Major',ability:'Artillery Distance',type:'Supporter',aff:'reality',
    fate:1,cost:0,rarity:'circle',
    effect:'When set, select any zone; on your opponent\'s next turn, they can no longer set or consolidate cards there, or activate effects.',
    flavor:'"Berkeley hoodie? Check. Boba addiction? Check. Anime fan? Check. Bonus section: virgin and leetcode? Check."',img:'50.png'},
  {id:'51',name:'Rivera',ability:'Jorge\'s Right Hand Man',type:'Initiator',aff:'eventide',
    fate:3,cost:2,rarity:'square',
    effect:'Declare any affiliation; for the next three of your turns, any character you set with that affiliation gains 4 Fate, including characters that would have their affiliation changed to the declared affiliation.',
    flavor:'"Everything that Rivera fights for is to ensure his daughter a bright future in West Caribbea"',img:'51.png'},
  {id:'52',havanoAffectsOpponent:true,name:'The Vigilantes',ability:'Marked for Death',type:'Supporter',aff:'eventide',
    fate:1,cost:0,rarity:'circle',
    effect:'When set, select one card your opponent controls in this zone. When it leaves the field, discard one random card from your opponent\'s hand.',
    flavor:'"One with the Sea... One with the Sea..."',img:'52.png'},
  {id:'53',havanoAffectsOpponent:true,havanoPassiveEntry:true,copyableFieldPassive:true,name:'Colombo Thug',ability:'Thieves and Bullies',type:'Supporter',aff:'eventide',
    fate:1,cost:0,rarity:'circle',
    effect:'While this card is on the field, your opponent\'s consolidations in this zone cannot use cards from outside zones.',
    flavor:'"Everyone in Colombo is poor, but only some are morally bankrupt"',img:'53.png'},
  {id:'54',name:'Wolf Creek Light Infantry',ability:'Elusive Movements',type:'Supporter',aff:'expanded_worlds',
    fate:1,cost:0,rarity:'circle',
    effect:'When set, you can select one card you control in this zone and move it to any open square on your side of the field, or swap its location with any card you control on the field.',
    flavor:'"The motto of the Light Infantry is simple - When in doubt, run away"',img:'54.png'},
  {id:'55',name:'Bobby Jones',ability:'Cosmic Convergence',type:'Dauntless',aff:'expanded_worlds',
    fate:5,cost:1,rarity:'triangle',
    effect:'If you control a minimum of 3 cards in this zone and they all have the same affiliation (excluding this card), this card gains 5 Fate.',
    flavor:'"A divine being, whose golden hair is said to harbor entire galaxies"',img:'55.png'},
  {id:'56',name:'Lydia',ability:'Berknomaly!?@#',type:'Improvisor',aff:'expanded_worlds',
    fate:7,cost:2,rarity:'star',
    effect:'Whenever your opponent would activate the effect of any card, you can negate that effect and suppress its source permanently (3 uses).',
    flavor:'"How is life with a floating magical sword following me everywhere I go? Not really that bad actually..."',img:'56.png'},
  {id:'57',name:'Jeremiah Jones',ability:'ALPINE, The Future',type:'Coordinator',aff:'expanded_worlds',
    fate:3,cost:3,rarity:'square',
    effect:'All Coordinators you control in this zone have their zone auras gain 1 Fate in potency.',
    flavor:'"Through Science and technology, ALPINE will become the future hope for all of mankind"',img:'57.png'},
  {id:'58',name:'Crossroads Worker',ability:'Picking Up the Scraps',type:'Supporter',aff:'reality',
    fate:1,cost:0,rarity:'circle',
    effect:'When set, pay 15 Morale, then search for any Supporter in your discard and add it to your hand.',
    flavor:'"Truly, nothing matches the brain numbing agony of DRA..."',img:'58.png'},
  {id:'59',copyableFieldPassive:true,name:'Czechoslovak "Maroon Knights"',ability:'Heraldry of the Lion',type:'Supporter',aff:'third_great_war',
    fate:1,cost:0,rarity:'circle',
    effect:'While this card is on the field, all Supporters you control in this card\'s zone gain 1 Fate.',
    flavor:'"Chivalric knights who protect their country and their honor"',img:'59.png'},
  {id:'60',name:'IB Student',ability:'College App Frenzy',type:'Supporter',aff:'reality',
    fate:1,cost:0,rarity:'circle',
    effect:'When set, search your deck for a Supporter and add it to your hand.',
    flavor:'"Maybe the true benefit of IB was the 4000 word essay we wrote along the way"',img:'60.png'},
  {id:'61',name:'Maria Song',ability:'Precise Shot',type:'Dauntless',aff:'eventide',
    fate:10,cost:2,rarity:'triangle',
    effect:'When set, reveal all Character cards in your opponent\'s hand and select one. All copies of that card everywhere permanently lose 9 Fate.',
    flavor:'"That giant cleaver is cool and all but what\'s the point if I just blow your brains out from over here?"',img:'61.png?v=20261127-fate10-art'},
  {id:'62',name:'Berkeley Homeless',ability:'People\'s Park',type:'Supporter',aff:'reality',
    fate:1,cost:0,rarity:'circle',
    effect:'When set, you can move this card to any open square in any zone your opponent controls. Neither player can use this card for consolidation. Your opponent can only discard this card by discarding 2 cards from their hand.',
    flavor:'"Can you spare a dollar?"',img:'62.png'},
  {id:'63',name:'Greek Hoplite',ability:'Sons of Macedon',type:'Supporter',aff:'third_great_war',
    fate:1,cost:0,rarity:'circle',
    effect:'This card gains 2 Fate for each copy of this card you control in this zone.',
    flavor:'"Ares, in all of his intrepid fervour, is once again realized"',img:'63.png'},
  {id:'64',name:'Cook Islands Duelist',ability:'Blade Dance',type:'Supporter',aff:'eventide',
    fate:1,cost:0,rarity:'circle',effectClass:null,
    effect:'When set, on the next Morale Damage Calculation, double the amount of Morale Damage you inflict.',
    flavor:'"Dueling takes a very ostentatious appearance in the Cook Islands, trading practicality for flashiness"',img:'64.png?v=20260830a'},
  {id:'66',name:'Mark Menz',ability:'Beyond Drawings',type:'Initiator',aff:'reality',
    fate:3,cost:1,rarity:'triangle',
    effect:'Declare an affiliation; change as many cards you control in this zone to that affiliation. This card gains 1 Fate for each card changed this way.',
    flavor:'"Steph Curry... MY GOAT!"',img:'66.png?v=20260723a'},
  {id:'67',name:'Mr. Secules',ability:'"You Just Said Nothing"',type:'Improvisor',aff:'reality',
    fate:5,cost:1,rarity:'triangle',
    effect:'Once, when your opponent would activate a character\'s Initiator effect or a Supporter\'s when-set effect, negate it.',
    flavor:'"Breathe. Relax your shoulders. Unclench your jaw"',img:'67.png?v=20260829a'},
  {id:'68',name:'Great Oak High Schooler',ability:'Home of the Wolfpack',type:'Supporter',aff:'reality',
    fate:1,cost:0,rarity:'circle',
    effect:'When set, add any Coordinator from the deck to your hand, excluding Star cards.',
    flavor:'"The infamous Jumbotron is a testament to the mediocrity of the school\'s football program"',img:'68.png'},
  {id:'69',name:'Breakfast Republic Busser',ability:'Corner! Behind!',type:'Supporter',aff:'reality',
    fate:1,cost:0,rarity:'circle',
    effect:'When set, pay 25 Morale to add any Initiator from the Discard to the hand.',
    flavor:'"May I take/grab/snag/ that Plate for you?"',img:'69.png?v=20260829a'},
  {id:'70',havanoAffectsOpponent:true,name:'Wine Country Guerilla',ability:'A Gun Behind Every Grapevine',type:'Supporter',aff:'expanded_worlds',
    fate:1,cost:0,rarity:'circle',
    effect:'When this card is discarded by any method, you can move this card to your opponent\'s hand. It remains in your opponent\'s hand for 5 turns, where every turn it randomly reduces the Fate of a random card in your opponent\'s hand at the start of the turn by 3. After 5 effect uses, this card is sent to your discard. This card is immune to all effects and cannot be set.',
    flavor:'"Jorge\'s Personal Soldiers—Can they hold back the forces of Shenck?"',img:'70.png?v=20261205-rebalance'},
  {id:'71',havanoAffectsOpponent:true,name:'Fort Calvin Watcher',ability:'All Eyes on the I-15',type:'Supporter',aff:'expanded_worlds',
    fate:1,cost:0,rarity:'circle',
    effect:'When set, reveal the next 3 cards your opponent draws during only the Draw Phase. On the next revealed Character, send it to the bottom of the deck. This effect expires after the third eligible draw.',
    flavor:'"These men only have one job - To monitor the flow of traffic on the I-15"',img:'71.png'},
  {id:'72',havanoAffectsOpponent:true,name:'Robo en la Noche',ability:'Bane of Birds',type:'Supporter',aff:'expanded_worlds',
    fate:1,cost:0,rarity:'circle',
    effect:'When set, take a card at random from your opponent\'s hand and add it to your hand. After that card is set, when it leaves the field, it returns to its original owner\'s discard.',
    flavor:'"Who is the mysterious thief in the shadows? The Robo en la Noche?"',img:'72.png'},
  {id:'73',name:'ALPINE Expeditionary',ability:'Global Missions',type:'Supporter',aff:'expanded_worlds',
    fate:1,cost:0,rarity:'circle',
    effect:'When this card would be used in the consolidation of a Character, that card gains 4 Fate Permanently.',
    flavor:'"Superior technology and equipment allows for these individuals to be dropped anywhere on earth and easily survive for years"',img:'73.png?v=20260830a'},
  {id:'74',name:'Selva Islands Pirate',ability:'A New Pacifica',type:'Supporter',aff:'eventide',
    fate:1,cost:0,rarity:'circle',
    effect:'When you draw or add this card in any way to your hand, you can set one extra Supporter for this turn only.',
    flavor:'"Serving under the infamous Richard Fleur, these men are the sworn rivals of the Cook Islands Confederation"',img:'74.png'},
  {id:'77',name:'Duncan Heyward',ability:'A Hundred Lives of Men',type:'Coordinator',aff:'eventide',
    fate:6,cost:3,rarity:'square',
    effect:'When set, declare any affiliation. While this card is on the field, any card you control in this zone with that declared affiliation gains 4 Fate.',
    flavor:'"Among all men in Pacifica, Heyward is the most respected, feared, and influential. And yet, it seems a tired shadow clings to him..."',img:'77.png'},
  {id:'78',name:'Chaparral Hoplite',ability:'The Underground Resistance',type:'Supporter',aff:'expanded_worlds',
    fate:1,cost:0,rarity:'circle',
    effect:'When set, if you have at least 10 Fate in this zone and your opponent has at least 3 times your Fate in this zone, trigger a Call to Arms.',
    flavor:'"Despite being surrounded and cut off from the rest of Temecula by Zombie hordes, these kids will still fight with heart"',img:'78.png?v=20261008-art'},
  {id:'79',name:'Havano Citizen',ability:'A True Freedom',type:'Supporter',aff:'eventide',
    fate:1,cost:0,rarity:'circle',
    effect:'Whenever your opponent would target you or one of your cards with the effect of a Supporter, you can negate and permanently suppress that effect, then set this card at no cost immediately.',
    flavor:'"The citizens of Havano are known for their distinctive use of colorful ribbons - it is a symbol for their cherished freedom"',img:'79.png?v=20261123-new-effect'},
  {id:'80',name:'Apparition of Berkeley',ability:'Political Ramblings',type:'Supporter',aff:'expanded_worlds',
    fate:1,cost:0,rarity:'circle',
    effect:'When set, you can discard any Character card you control in this zone to draw 2 cards.',
    flavor:'"You\'d think that wrathful apparitions would be a cause for concern, but all they do is ramble about neo-liberalism"',img:'80.png'},
  {id:'81',name:'Wojciech',ability:'Pierogi Barrage',type:'Initiator',aff:'expanded_worlds',
    fate:4,cost:2,rarity:'triangle',
    effect:'For each card your opponent set or consolidated last turn, add a Pierogi Token to your hand. Pierogi Tokens stay in your hand for 6 turns, are immune to all effects, and cannot be discarded by your opponent. They can be placed in contested squares or any square your opponent owns, including added squares, and stay there for 3 of their turns.',
    flavor:'"Wojciech\'s advanced age has given him ample time to refine his pierogi craft - He is a true artist!"',img:'81.png?v=20261225'},
  {id:'82',name:'Felicyta Janowicz (Youth)',ability:'A Quaint Polish Village',type:'Initiator',aff:'expanded_worlds',
    fate:4,cost:3,rarity:'square',
    effect:'Change the landscape to any of your choice.',
    flavor:'"Snow-capped peaks, picturesque rivers, and pine trees as far as the horizon..."',img:'82.png'},
  {id:'83',name:'Sebastyen Janowicz',ability:'Visegrad',type:'Initiator',aff:'expanded_worlds',
    fate:3,cost:2,rarity:'triangle',
    effect:'All Character cards you control in this zone gain 2 Fate permanently.',
    flavor:'"Sebastyen\'s vision was to see an autonomous Eastern Europe, one that didn\'t have to bow to foreign powers like the European Union"',img:'83.png'},
  {id:'84',name:'Kv\u011btka Svoboda (Youth)',ability:'Flower Picking',type:'Initiator',aff:'expanded_worlds',
    fate:3,cost:1,rarity:'square',
    effect:'This card always appears in your opening hand. When set, if your original deck list contains no cards with a Draw effect, search your deck for any card and add it to your hand.',
    flavor:'"Felicytaaa! Look outside, its snowing, its snowing! Hurry up and wake up we have to go play with everyone!"',img:'84.png?v=20260916-youth'},
  {id:'85',name:'Felicyta Janowicz (Specters)',ability:'A Specter\'s Lament',type:'Dauntless',aff:'expanded_worlds',
    fate:6,cost:4,rarity:'square',
    effect:'This card gains 2 Fate for the total amount of times your opponent set a Supporter this game.',
    flavor:'"A blood-stained axe, a shattered bayonet, a burning flag - I saw the last thing they saw in the fleeting moments of their lives"',img:'85.png?v=20261123-specters'},
  {id:'86',counterResourceKey:'boleslawCounters',name:'Boleslaw Kopewicz',ability:'A Bombastic Character',type:'Improvisor',aff:'expanded_worlds',
    fate:4,cost:2,rarity:'triangle',
    effect:'Whenever you set or consolidate an Expanded Worlds Character in this card\'s zone, put a counter on this card. At any time during your turn, remove 2 counters to activate a random When Set effect played this game.',
    flavor:'"Boleslaw is the de facto uncle of the Janowicz family—controversial and disruptive, but charismatic and amusing."',img:'86.png?v=20261126-set-or-consolidate'},
  {id:'87',name:'Kv\u011btka Svoboda (Ukulele)',ability:'A Noble Effort at a Ballad',type:'Initiator',aff:'expanded_worlds',
    fate:3,cost:2,rarity:'triangle',
    effect:'Starting now, when you would consolidate a card, it gains 3 Fate permanently, and this bonus continues until you set a Supporter.',
    flavor:'"Let me sing you a song! It goes like... em... ughhh... something... wow!"',img:'87.png?v=20260830a'},
  {id:'88',name:'Rozsi Szocs (Youth)',ability:'Terrible Twins: Toy Sword',type:'Dauntless',aff:'expanded_worlds',
    fate:1,cost:3,rarity:'square',
    effect:'This card gains 2 Fate for each Character card you control on the field.',
    flavor:'"This sword is a priceless antique from the late Matthias I of Hungary... with it, all of the Danube is mine!"',img:'88.png'},
  {id:'89',name:'Zsofia Szocs (Youth)',ability:'Terrible Twins: Diva',type:'Dauntless',aff:'expanded_worlds',
    fate:8,cost:2,rarity:'triangle',
    effect:'As long as you activate less than 10 Supporter effects this game, this card gains 8 Fate.',
    flavor:'"Ummm can you tell Rozsi to read somewhere else in the house? His aura is giving me bad skin..."',img:'89.png?v=20260909-youth-art'},
  {id:'90',name:'Wojciech (Fisherman)',ability:'Catch of the Day',type:'Initiator',aff:'expanded_worlds',
    fate:3,cost:1,rarity:'triangle',
    effect:'Declare any affiliation. Two random cards with that affiliation are added to your hand from the deck, and they both gain 3 Fate.',
    flavor:'"Wojciech, a retired Army General, now but a simple fisherman who enjoys the gentle trickling of humble mountain streams"',img:'90.png'},
  {id:'91',name:'Wodny Potok Villager',ability:'A Snowy Village',type:'Supporter',aff:'expanded_worlds',
    fate:1,cost:0,rarity:'circle',
    effect:'When you would draw or add this card to your hand in any way, search your deck for any card other than Wodny Potok Villager whose effect involves a landscape, add it to your hand, and reduce its consolidation cost by 2.',
    flavor:'"Life in Wodny Potok is straight out of a children\'s Christmas novel"',img:'91.png?v=20260910-new-art'},
  {id:'92',copyableFieldPassive:true,name:'Wodny Potok Lumberjack',ability:'Wood for the Hearth',type:'Supporter',aff:'expanded_worlds',
    fate:1,cost:0,rarity:'circle',
    effect:'While this card is on the field, any Supporter you set in this zone has their effect negated or suppressed, but gains 1 Reinforcement',
    flavor:'"In the cold of the Polish winter, there is no home without a roaring hearth"',img:'92.png'},
  {id:'93',havanoAffectsOpponent:true,copyableFieldPassive:true,name:'Wodny Potok Youth',ability:'Snowball Fight',type:'Supporter',aff:'expanded_worlds',
    fate:1,cost:0,rarity:'circle',
    effect:'While this card is on the field, you can select any card your opponent controls on the field and reduce its Fate by 1, once a turn.',
    flavor:'"The Wodny Potok youth spend their time throwing snowballs and pestering their parents to take them to the city"',img:'93.png?v=20260801'},
  {id:'94',name:'Wodny Potok Mailman',ability:'Mail Delivery',type:'Supporter',aff:'expanded_worlds',
    fate:1,cost:0,rarity:'circle',
    effect:'When set, select any Triangle card in your deck. That card will be added to your hand after four of your turns.',
    flavor:'"Through frigid blizzards and overly inquisitive seniors, your mail will be delivered!"',img:'94.png'},
  {id:'95',name:'Carpathian Specters',ability:'Thousand Year Sorrow',type:'Supporter',aff:'expanded_worlds',
    fate:1,cost:0,rarity:'circle',
    effect:'For each of your Draw phases that passes from turn 14 onwards, this card gains 1 Fate permanently.',
    flavor:'"The shadows of those who fell in forgotten battles, condemned to an eternity of lamentation"',img:'95.png?v=20260908-draw'},
  {id:'96',name:'Wodny Potok Snow Shoveler',ability:'Shovel',type:'Supporter',aff:'expanded_worlds',
    fate:1,cost:0,rarity:'triangle',
    effect:'When set, return four random cards in your discard pile to your deck, excluding Star cards.',
    flavor:'"Maybe the real Christmas miracle is how Sebastyen is able to convince a group of grown adults to shovel snow for minimum wage"',img:'96.png'},
  {id:'97',havanoAffectsOpponent:true,name:'Visegrad Politician',ability:'Administrative Bloat',type:'Supporter',aff:'expanded_worlds',
    fate:1,cost:0,rarity:'circle',
    effect:'When set, your opponent\'s next two consolidations cost 1 more Reinforcement.',
    flavor:'"Every week, these fat men in suits come to have dinner parties with dad - they are all so boring!!!"',img:'97.png'},
  {id:'98',name:'Wodny Potok Skier',ability:'Avalanche Escape',type:'Supporter',aff:'expanded_worlds',
    fate:1,cost:0,rarity:'circle',
    effect:'This card will always appear in your opening hand as an additional card.',
    flavor:'"Pine trees are the leading cause of fatal accidents in Wodny Potok"',img:'98.png'},
  {id:'99',name:'Rozsi and Zsofia (Youth)',ability:'The Blame Game',type:'Initiator',aff:'expanded_worlds',
    fate:4,cost:2,rarity:'triangle',
    effect:'For the next five turns, your Supporters are classified as Characters. If you control any Rozsi or Zsofia card, this card has no cost. This card uses Characters for its consolidation.',
    flavor:'',img:'99.png?v=20260801'},
  {id:'100',pfpId:100,name:'Felicyta and Kv\u011btka (Youth)',ability:'Wintertide',type:'Dauntless',aff:'expanded_worlds',
    fate:15,cost:2,rarity:'square',
    effect:'This card gains 2 Fate for each of your turns that the "Snow on the Carpathians" landscape is active. If you control any Felicyta or Kv\u011btka card, this card gains 5 Fate. This card uses Characters for its consolidation.',
    flavor:'',img:'100.png?v=20261126-wintertide-art'},
  {id:'101',pfpId:126,name:'Jorge Alvarez (El Hombre Piña)',ability:'El Viaje Del Hombre Piña',type:'Dauntless',aff:'eventide',
    fate:1,cost:4,rarity:'square',effectClass:'MORALE_HEAL_FATE_CONVERSION',
    effect:'One third of all Morale healed from this zone is transferred to this card’s Fate (rounded down).',
    flavor:'"For the impoverished and sick of Caribbea, the Pineapple Man brings hope"',img:'101.png?v=20261021-printed'},
  {id:'102',pfpId:127,name:'Anne Stone (Anarchist)',ability:'The Black Rose',type:'Improvisor',aff:'eventide',
    fate:4,cost:1,rarity:'square',effectClass:'HIDDEN_NEXT_TURN_SQUARE_TRAP',canEnterFaceDown:true,
    effect:'At any time during your turn, mark up to three squares on the field. Your opponent cannot see this mark, and they cannot see the activation of this effect. On your opponent\'s next turn, if a card is set or consolidated on any of those marked squares, that card is discarded and its effect does not activate. When this card is put on the field in any way, you can put it face down.',
    flavor:'"A commitment to Social Justice, backed by the blunt Cordiality of hand grenades"',img:'102.png'},
  {id:'104',pfpId:129,cinematicPortrait:'pfp/card-104-portrait.png?v=20261009',name:'Rivera (Revolutionary)',ability:'A Brighter Future',type:'Improvisor',aff:'eventide',
    fate:2,cost:1,rarity:'square',canEnterFaceDown:true,
    effect:'At any time during your turn, you can activate this effect. On your opponent’s next turn, whenever another card gains Fate, this card gains the same amount. The original card keeps its gain. This includes new continuous Fate bonuses. When this card is put on the field in any way, you can put it face down.',
    flavor:'Today, I fight for not only my family, but for all of the People of Caribbea',img:'104.png?v=20261010-rivera-copy'},
  {id:'105',pfpId:130,cinematicPortrait:'pfp/card-105-portrait.png?v=20261009',name:'Jorge Alvarez (Revolutionary)',ability:'A Caribbea for All',type:'Improvisor',aff:'eventide',
    fate:3,cost:1,rarity:'triangle',canEnterFaceDown:true,
    effect:'At any time during your turn, you can activate this effect. Declare a character card type, and if your opponent consolidates a card of that type on their next turn, trigger a Call to Arms for yourself. When this card is put on the field in any way, you can put it face down.',
    flavor:'The Old Elite must be deposed. For too long has their greed caused pain and woe to all the people of Caribbea.',img:'105.png?v=20261009-triangle'},
  {id:'107',pfpId:132,cinematicPortrait:'pfp/card-107-portrait.svg?v=20261010',name:'Anne Stone (Revolutionary)',ability:'Strategy of a Revolution',type:'Initiator',aff:'eventide',
    fate:2,cost:1,rarity:'triangle',canEnterFaceDown:true,
    effect:'At any time during your turn, you can activate this effect. Declare an effect: Draw, Search, Fate Increase/Decrease, Movement, Status Effect Activation, or Morale Increase/Decrease. The first time your opponent performs the declared action through an effect on their next turn, this card gains 8 Fate. Only effects qualify; normal draws and other normal game actions do not count. (2 uses.) When this card is put on the field in any way, you can put it face down.',
    flavor:'I’ve made mistakes in the past. Let me atone for them.',img:'107.png?v=20261011'},
  {id:'106',pfpId:131,cinematicPortrait:'pfp/card-106-portrait.png?v=20261009',name:'Jose Garcia',ability:'The Long Game',type:'Coordinator',aff:'eventide',
    fate:4,cost:3,rarity:'square',
    effect:'Every turn, pay 5 Morale. All cards you control in this card’s zone gain 1 Fate for every 3 turns this card has been on the field.',
    flavor:'I believe with adequate time, this protest will simply resolve itself—as it always does',img:'106.png?v=1a1e0a223fc3'},
  {id:'103',counterResourceKey:'santiagoSupporterCounters',pfpId:128,cinematicPortrait:'pfp/card-103-portrait.png?v=20261023-tight-crop',name:'Santiago Alvarez (General)',ability:'Sangre Por Victoria',type:'Improvisor',aff:'eventide',
    fate:3,cost:2,rarity:'triangle',
    effect:'Whenever one of your Supporters would be discarded, except as a consolidation tribute, put a counter on this card (once per turn). At any time during your turn, remove 2 counters to select any card you control on the field. Inflict Morale damage equal to 1.5 times that card\'s Fate (rounded down). You can only select each card once.',
    flavor:'"An upstart general, dedicated to the Loyalist cause—and willing to shed blood."',img:'103.png?v=20261126-no-consolidation'},
  {id:'65',copyableFieldPassive:true,name:'1st West Caribbea Marines',ability:'Sea-Men',type:'Supporter',aff:'eventide',
    fate:1,cost:0,rarity:'circle',contestedOnly:false,
    effect:'While this card is on the field, inflict 3 Morale Damage at the start of each of your turns.',
    flavor:'"Hand picked from the veterans of the Caribbea Revolution, these men are capable of braving any tempest"',img:'65.png?v=20261205-rebalance'},
  {id:'75',name:'The Ledger-keepers',ability:'The Hidden Archive',type:'Supporter',aff:'eventide',
    fate:1,cost:0,rarity:'circle',
    effect:'When set, reveal the top five cards of your deck and rearrange them in any order.',
    flavor:'"Everyone who has ever lived and died in Pacifica - Has an archival record kept and maintained by the Ledger Keepers"',img:'75.png?v=20260907-ledger2'},
  {id:'76',name:'ALPINE Infantry',ability:'Infiltration',type:'Supporter',aff:'expanded_worlds',
    fate:1,cost:0,rarity:'circle',
    effect:'When set, this card gains 5 Fate. However this card cannot be used for Consolidation, it cannot be discarded, it cannot be counted for any bonuses, and is immune to all effects.',
    flavor:'"A mere company of these futuristic soldiers could overthrow a small country"',img:'76.png?v=20260830a'},
  {id:'108',pfpId:133,cinematicPortrait:'pfp/card-108-portrait.png?v=20261025-clean-crops',name:'Sofia',ability:'Childlike Whimsy',type:'Initiator',aff:'eventide',
    fate:2,cost:3,rarity:'triangle',
    effect:'Your deck becomes your opponent’s original deck. Discard your entire hand, then draw 6 cards.',
    flavor:'"Daddy, come home safe! I want to play catch soon!"',img:'108.png?v=3a31783c0a90'},
  {id:'109',pfpId:134,cinematicPortrait:'pfp/card-109-portrait.png?v=20261025-clean-crops',name:'Don Julio',ability:'An Oligarch’s Gamble',type:'Dauntless',aff:'eventide',
    fate:8,cost:3,rarity:'triangle',
    effect:'Whenever your opponent would set a Supporter in this card’s zone, roll a 6-sided die. This card gains Fate equal to the result.',
    flavor:'"To quell a revolution, you have to be revolutionary."',img:'109.png?v=20261109-new-art'},
  {id:'110',pfpId:135,cinematicPortrait:'pfp/card-110-portrait.png?v=20261025-clean-crops',name:'Sebastián',ability:'Fishmonger',type:'Improvisor',aff:'eventide',
    fate:2,cost:2,rarity:'triangle',
    effect:'Whenever you would consolidate a card, add a Fish Token to your hand. Fish Tokens count as 1 Reinforcement and can be set for free.',
    flavor:'"A longtime friend of Jorge Alvarez, working in the dockyards of Havano."',img:'110.png?v=20261122-new-art'},
  {id:'111',pfpId:136,cinematicPortrait:'pfp/card-111-portrait.png?v=20261025-clean-crops',name:'West Caribbea Villager',ability:'Till the Land',type:'Supporter',aff:'eventide',
    fate:1,cost:0,rarity:'circle',
    effect:'When set, select a Landscape. It becomes active for this turn and your opponent’s next turn.',
    flavor:'"Much of the population of Caribbea resides in the countryside as farmers."',img:'111.png?v=74d40b6aa868'},
  {id:'112',pfpId:137,cinematicPortrait:'pfp/card-112-portrait.png?v=20261025-clean-crops',name:'Caribbea Revolutionary',ability:'The Revolution Victorious!',type:'Supporter',aff:'eventide',
    fate:1,cost:0,rarity:'circle',
    effect:'When set, for this turn, all cards you flip face up gain 4 Fate permanently.',
    flavor:'"For the first time in our lives, our spirits may now soar freely."',img:'112.png?v=e4f6f817509c'},
  {id:'113',havanoAffectsOpponent:true,pfpId:138,cinematicPortrait:'pfp/card-113-portrait.png?v=20261025-clean-crops',name:'Old Elite Oligarch',ability:'Oppression of the Old Elite',type:'Supporter',aff:'eventide',
    fate:1,cost:0,rarity:'circle',
    effect:'When set, rearrange the top 5 cards of your opponent’s deck.',
    flavor:'"For those that sit upon that high seat in Havano, all water is wine."',img:'113.png?v=6f1a7a14be76'},
  {id:'114',havanoAffectsOpponent:true,havanoPassiveEntry:true,copyableFieldPassive:true,pfpId:139,cinematicPortrait:'pfp/card-114-portrait.png?v=20261025-clean-crops',name:'Loyalist Soldier',ability:'Suppression',type:'Supporter',aff:'eventide',
    fate:1,cost:0,rarity:'circle',
    effect:'While this card is on the field, all of your opponent’s newly set Supporters on the field cannot be used for consolidation until at least one of their turns has passed. This effect can stack.',
    flavor:'"These soldiers are too well paid to let abstract moral quandaries influence their line of work."',img:'114.png?v=311af41dcce1'},
  {id:'115',pfpId:140,cinematicPortrait:'pfp/card-115-portrait.png?v=20261025-clean-crops',name:'Caribbea Loyalist',ability:'Loyalty to Tradition',type:'Supporter',aff:'eventide',
    fate:1,cost:0,rarity:'circle',
    effect:'When set, if your original deck has 30 or more cards of the same affiliation, initiate a Call to Arms.',
    flavor:'"Particularly amongst the artisans and merchants, there is a belief that Caribbea couldn’t have survived the tribulations of the Ash Age without the Old Elite."',img:'115.png?v=b85cd436dea2'},
  {id:'116',pfpId:141,cinematicPortrait:'pfp/card-116-portrait.png?v=b779d5cc4592',name:'Anarquista Revolutionary',ability:'The Underground Resistance',type:'Supporter',aff:'eventide',
    fate:1,cost:0,rarity:'circle',
    effect:'When set, on your next consolidation, you can choose for the card to be set face down on the field.',
    flavor:'"A good man is not one that never goes to war—rather he is one that knows when he has to raise a sword in the face of great injustice."',img:'116.png?v=b779d5cc4592'},
  {id:'117',pfpId:142,cinematicPortrait:'pfp/card-117-portrait.png?v=c69ad94a9997',name:'Anarquista Saboteur',ability:'Covert Operations',type:'Supporter',aff:'eventide',
    fate:1,cost:0,rarity:'circle',
    effect:'When set, for this turn and your opponent’s next turn, your opponent cannot see your card actions. This effect does not activate after turn 20.',
    flavor:'"They call it a tantrum—we call it fighting for our future."',img:'117.png?v=4b8a523f8e83'},
  {id:'118',pfpId:143,cinematicPortrait:'pfp/card-118-portrait.png?v=20261025-clean-crops',name:'Caribbea Fisherman',ability:'Treacherous Seas',type:'Supporter',aff:'eventide',
    fate:1,cost:0,rarity:'circle',effect:'When set, a random card from your opponent’s deck is added to your hand.',
    flavor:'"Even during the harshest winters, there are few who are willing to brave the maelstroms of the Western Seas"',img:'118.png?v=3c4bd09948da'},
  {id:'119',pfpId:145,cinematicPortrait:'pfp/card-119-portrait.png?v=18a38d2fef25',name:'Havano Merchant',ability:'Art of the Deal',type:'Supporter',aff:'eventide',fate:1,cost:0,rarity:'circle',
    effect:'When set, trigger a Call to Arms, but forgo drawing a card for your next three Draw Phases.',
    flavor:'"In the open air markets of Havano, a discount means market price"',img:'119.png?v=18a38d2fef25'},
  {id:'120',pfpId:144,cinematicPortrait:'pfp/card-120-portrait.png?v=b549245e0626',name:'The Emerald Eyed Children',ability:'The Story Never Ends',type:'Supporter',aff:'eventide',
    fate:1,cost:0,rarity:'circle',effect:'At any time during your turn, put one counter on a face-up card with a counter ability. (Two uses.)',flavor:"Their eyes shining emerald green even on this cloudy day, illustrated heroic adventures and epic voyages destined to pass.",img:'120.png?v=20261122-counter-art',},
  {id:'121',counterResourceKey:'infernoCounters',pfpId:146,cinematicPortrait:'pfp/card-121-portrait.png?v=20261116-new-art',name:'Seventh Magician (Sasabiki)',ability:'Blazing Inferno',type:'Improvisor',aff:'reality',set:'brave_horizons',
    fate:8,cost:4,rarity:'square',effect:"Whenever you would inflict Morale Damage, put a counter on this card. During your turn, remove one counter to discard the top card of your opponent's deck.",
    flavor:'"I am the Strongest"',img:'121.png?v=20261122-new-art'},
  {id:'122',pfpId:147,cinematicPortrait:'pfp/card-122-portrait.png?v=20261122',name:'Sharia Ellie (Sasabiki)',ability:'Call of the Haunted',type:'Initiator',aff:'reality',set:'brave_horizons',
    fate:4,cost:1,rarity:'triangle',effect:'When set, select any card in your discard pile. Set it at no cost, but its effects are disabled.',
    flavor:'"The darkness is extremely dark, you know?"',img:'122.png?v=20261122'},
  {id:'123',pfpId:148,cinematicPortrait:'pfp/card-123-portrait.png?v=20261118',name:'Kotoha and Beast (choyo)',ability:"Yokai’s Judgement",type:'Dauntless',aff:'reality',set:'brave_horizons',
    fate:9,cost:3,rarity:'star',effect:"When set, select one card on your opponent’s field; reduce its current Fate to 0, then this card gains Fate equal to the Fate reduced.",
    flavor:'"Will someone appear who can see right through your heart?"',img:'123.png?v=20261117'},
  {id:'124',pfpId:149,cinematicPortrait:'pfp/card-124-portrait.png?v=20261118',name:'Pony in a Shell (choyo)',ability:'Farmhouse Fun',type:'Dauntless',aff:'reality',set:'brave_horizons',
    fate:12,cost:2,rarity:'square',effect:"This card is immune to all of your opponent’s effects.",
    flavor:'"Hello"',img:'124.png?v=20261117'},
  {id:'125',pfpId:150,cinematicPortrait:'pfp/card-125-portrait.png?v=20261118',name:'The Detective (choyo)',ability:'Investigation',type:'Dauntless',aff:'reality',set:'brave_horizons',
    fate:0,cost:5,rarity:'triangle',effect:"When set, select up to 15 unique cards from the full card catalog. For every card you select that matches a card in your opponent’s original deck, this card gains 3 Fate.",
    flavor:'"The answer is bound to be somewhere..."',img:'125.png?v=20261122-new-art'},
  {id:'126',pfpId:152,cinematicPortrait:'pfp/card-126-portrait.png?v=20261122-full-art',name:'Cipher (choyo)',ability:'Flaming Lightning Storm',type:'Initiator',aff:'reality',set:'brave_horizons',
    fate:3,cost:1,rarity:'triangle',effect:"When set, select up to two cards from your deck and send them to the discard pile, then discard up to two random cards from your opponent's hand.",
    flavor:'"Dragon Cipher!"',img:'126.png?v=20261121'},
  {id:'127',pfpId:153,cinematicPortrait:'pfp/card-127-portrait.png?v=20261122',name:'Titan Ex (choyo)',ability:'Recalibration',type:'Initiator',aff:'reality',set:'brave_horizons',
    fate:2,cost:4,rarity:'square',effect:"When set, restore your opponent's board to how it was at the beginning of their previous turn.",
    flavor:'"I. am. Unstoppable!"',img:'127.png?v=20261122'},
  {id:'128',cinematicPortrait:'pfp/card-128-portrait.svg',name:'Custard (choyo)',ability:'Pampered Kitty',type:'Improvisor',aff:'reality',set:'brave_horizons',
    fate:3,cost:1,rarity:'triangle',effect:"At any time during your turn, activate this effect: for this turn, your cards are immune to all opponent effects (2 uses). This card’s effect cannot be negated.",
    flavor:'"Meow"',img:'128.png?v=6d09e4276551'},
  {id:'130',triggeredFateCoordinator:true,pfpId:151,cinematicPortrait:'pfp/card-130-portrait.png?v=20261122-art-refresh',name:'Nytress (Sasabiki)',ability:'Elemental Mastery',type:'Coordinator',aff:'reality',set:'brave_horizons',
    fate:4,cost:4,rarity:'triangle',effect:"Declare two affiliations. When you set or consolidate a card in this card’s zone with either declared affiliation, all cards you control in this zone gain 1 Fate.",
    flavor:'"I will protect people"',img:'130.png?v=20261122-art-refresh'},
  {"id":"129","name":"Skittish Mushroom (choyo)","ability":"Poison Poison Fruit","type":"Supporter","fate":1,"cost":0,"rarity":"circle","effect":"When set, your opponent’s next turn timer is halved after all other timer modifiers.","aff":"reality","set":"brave_horizons","pfpId":154,"cinematicPortrait":"pfp/card-129-portrait.png?v=20261211","img":"129.png?v=20261211","flavor":"\"It's Scary\""},
  {"id":"131","name":"Sandoman (choyo)","ability":"Lightning Charge","type":"Initiator","fate":6,"cost":2,"rarity":"triangle","effect":"Three random cards in your deck gain 4 Fate permanently.","aff":"reality","set":"brave_horizons","pfpId":155,"cinematicPortrait":"pfp/card-131-portrait.png?v=20261211","img":"131.png?v=20261211","flavor":"\"Ga ga ga ga ga\""},
  {"id":"132","name":"Chef Tanaka (Sasabiki)","ability":"Magic Steak","type":"Initiator","fate":1,"cost":1,"rarity":"square","effect":"Select any active Status Effect; clear it, and recover 28 Morale.","aff":"reality","set":"brave_horizons","pfpId":156,"cinematicPortrait":"pfp/card-132-portrait.png?v=20261211","img":"132.png?v=20261211","flavor":"\"Let's eat and smile!\""},
  {"id":"133","name":"Panda and Basketball (choyo)","ability":"Jump Ball","type":"Supporter","fate":1,"cost":0,"rarity":"circle","effect":"Whichever player has more copies of this card in their original deck wins the Coin Flip. If tied, nothing changes.","aff":"reality","set":"brave_horizons","pfpId":157,"cinematicPortrait":"pfp/card-133-portrait.png?v=20261211","img":"133.png?v=20261211","flavor":"\"I can't wait to play basketball!\""},
  {"id":"135","name":"Shiba Inu and Human (choyo)","ability":"Docile Temperament","type":"Supporter","fate":1,"cost":0,"rarity":"circle","effect":"When set, on your next Call to Arms, you can choose to reroll the result.","aff":"reality","set":"brave_horizons","pfpId":158,"cinematicPortrait":"pfp/card-135-portrait.png?v=20261211","img":"135.png?v=20261211","flavor":"\"Look there's a dog way over there!\""},
  {"id":"136","pfpId":160,"cinematicPortrait":"pfp/card-136-portrait.png","name":"Onana Fua (choyo)","ability":"The School's Flower Bed","type":"Coordinator","fate":7,"cost":4,"rarity":"square","effect":"For every unoccupied square in this card's zone, this card provides a 3 Fate Aura to all cards you control in this zone","aff":"reality","set":"brave_horizons","img":"136.png","flavor":"\"Flowers bring good luck! I love flowers!\""},
  {"id":"134","counterResourceKey":"gatchaCounters","pfpId":163,"cinematicPortrait":"pfp/card-134-portrait.png","name":"Meromero (choyo)","ability":"Gatcha!","type":"Improvisor","fate":5,"cost":2,"rarity":"triangle","effect":"Whenever you would consolidate or set a Dauntless or Coordinator, put a counter on this card. At any time, during your time, you can remove two counters to inflict a random negative Status Effect on your opponent","aff":"eventide","set":"brave_horizons","img":"134.png","flavor":"\"Ready to roll!\""},
  {"id":"137","pfpId":161,"cinematicPortrait":"pfp/card-137-portrait.png?v=sasabiki2","name":"Sorcerer of Curses (Sasabiki)","ability":"Time Stop","type":"Initiator","fate":8,"cost":3,"rarity":"triangle","effect":"Your opponent's next Draw phase is skipped, and any of their effects that would rely on the passage of a turn or phase is skipped","aff":"reality","set":"brave_horizons","img":"137.png","flavor":"\"It’s no use trying to hide. Everything is visible\""},
  {"id":"138","pfpId":162,"cinematicPortrait":"pfp/card-138-portrait.png","name":"Mikanchan Guntai (choyo)","ability":"Poking Attack!","type":"Improvisor","fate":9,"cost":3,"rarity":"triangle","effect":"Whenever you would consolidate a card in this card's zone, place a \"Parakeet\" Token in your opponent's hand. In your opponent's hand, it can't be discarded. During each of your opponent's Draw phases, while the \"Parakeet\" Token is in your opponent's hand, inflict 5 Morale Damage. The token can be set, counting as 1 Reinforcement, but it uses a Set","aff":"reality","set":"brave_horizons","img":"138.png","flavor":"\"Lock on! Pecking attack!\""},
  {"id":"140","name":"Chicken-kun (choyo)","ability":"Poop Throw","type":"Supporter","fate":1,"cost":0,"rarity":"circle","effect":"When set, for one turn on your opponent's next turn, their hand cards are shuffled and obscured.","aff":"reality","set":"brave_horizons","pfpId":164,"cinematicPortrait":"pfp/card-140-portrait.png","img":"140.png","flavor":"\"Gorilla\""},
  {"id":"141","name":"Umbrella Flying Squirrel (Sasabiki)","ability":"Mobile Umbrella","type":"Supporter","fate":1,"cost":0,"rarity":"circle","effect":"When set, the next effect your opponent activates which would target one of your individual cards is redirected to this card instead. This card can be set face down.","aff":"reality","set":"brave_horizons","pfpId":165,"cinematicPortrait":"pfp/card-141-portrait.png","img":"141.png","flavor":"\"Let me be your Umbrella\""},
  {"id":"142","name":"NEET Man (choyo)","ability":"Societal Parasite","type":"Supporter","fate":1,"cost":0,"rarity":"circle","effect":"Select a card on the field. While this card is on the field, at the start of each of your Draw phases, leech 1 Fate. This effect ends if the target leaves the field.","aff":"reality","set":"brave_horizons","pfpId":166,"cinematicPortrait":"pfp/card-142-portrait.png","img":"142.png","flavor":"\"Give me your money\""},
  {"id":"139","name":"Sly Fox (choyo)","ability":"To Deceive","type":"Supporter","fate":1,"cost":0,"rarity":"circle","effect":"When set, on your next turn, all Supporters you set can be set facedown.","aff":"reality","set":"brave_horizons","pfpId":159,"cinematicPortrait":"pfp/card-139-portrait.png?v=20261212-fox","img":"139.png?v=20261212-fox","flavor":"\"Kon\""},
  // Brave Horizons
  {id:'bh01',counterResourceKey:'braveHorizonsCounters',name:'Ani\u010dka Konvi\u010dka (Voyager)',ability:'Brave Horizons',type:'Improvisor',aff:'eventide',
    fate:13,cost:2,rarity:'star',set:'brave_horizons',
    effect:'This card can move to any open square on the field once a turn. Each time this card moves, put a counter on it and it gains 1 Fate. At any time during your turn, remove 2 counters to trigger a Call to Arms.',
    flavor:'"Infinity beckons, but I already see all Ends"',img:'bh1.png?v=20261122-counter-art'},
  {id:'bh02',triggeredFateCoordinator:true,name:'Joie',ability:'Thousand Reel Stare',type:'Coordinator',aff:'reality',
    fate:2,cost:2,rarity:'square',set:'brave_horizons',
    effect:'Each time you would activate a draw effect, all cards you control in this zone gain 1 Fate.',
    flavor:'"You\'re so fake"',img:'bh2.png?v=20261122-cost2-art'},
  {id:'bh03',name:'Ali, The Indomitable',ability:'He, Who is Unyielding',type:'Improvisor',aff:'expanded_worlds',
    fate:2,cost:3,rarity:'triangle',set:'brave_horizons',
    effect:'When this card appears in your hand, it transfers to your opponent\'s hand, where it is immune to all effects. While in your opponent\'s hand, this card prevents your opponent\'s hand from exceeding 6 cards. This card loses its immunity when set.',
    flavor:'"A completely normal man, impervious to all manner of weaponry"',img:'bh3.png?v=bh3-20260723'},
  {id:'bh04',name:'Anicka Konvicka (Selva Island)',ability:'The Destruction of Paradise',type:'Initiator',aff:'eventide',
    fate:6,cost:3,rarity:'triangle',set:'brave_horizons',
    effect:'Declare a card type. All cards your opponent controls in this zone of that type lose 24 Fate split evenly, permanently.',
    flavor:'"Everything I do...its all to find Kazumi and bring her home"',img:'bh4.png?v=20261007-balance'},
  {id:'bh05',name:'Taylor',ability:'The Art of Mimicry',type:'Initiator',aff:'expanded_worlds',
    fate:5,cost:1,rarity:'star',set:'brave_horizons',
    effect:'When this card is added to your hand by being searched or drawn, a second copy of it appears. When set, this card copies the effect of a card in your hand or deck that costs fewer than 4 Reinforcements.',
    flavor:'"Empathetic and brave, a master of disguises-Taylor is one of ALPINE\'s most valuable operatives"',img:'bh5.png?v=20261007-copy-limit'},
  {id:'bh06',name:'Achille Laurent',ability:'Adaptive Tactics',type:'Initiator',aff:'third_great_war',
    fate:2,cost:2,rarity:'triangle',set:'brave_horizons',
    effect:'This effect cannot be activated until turn 6. When set, add 3 "Adaptive Tactics" tokens to your hand. These tokens have no set limit and 2 Fate each. When they are set, they can become any card type, placement type, affiliation, and rarity',
    flavor:'"The Swallow of France is known for his ability to adapt to any battlefield"',img:'bh6.png?v=20260830a'},
  {id:'bh07',name:'Agent-K',ability:'Overclock',type:'Coordinator',aff:'expanded_worlds',
    fate:3,cost:3,rarity:'square',set:'brave_horizons',effectClass:'ADJACENCY_BONUS',
    effect:'For each Dauntless card this card is adjacent to, all cards you control in this zone gain 2 Fate.',
    flavor:'"A prodigious talent in hacking and code breaking"',img:'bh7.png?v=20260830a'},
  {id:'bh08',triggeredFateCoordinator:true,name:'Maja Kaminska (University)',ability:'Mischievous Activities',type:'Coordinator',aff:'expanded_worlds',
    fate:4,cost:4,rarity:'square',set:'brave_horizons',
    effect:'Each time you would negate or suppress an opponent\'s card, all cards you control in this card\'s zone gain 2 Fate.',
    flavor:'"We shall draw silly faces on the Palace of Science and Culture"',img:'bh8.png?v=20261007-balance-v2'},
  {id:'bh09',name:'Alondra Hopkins (Mercenary)',ability:'The Child of War',type:'Dauntless',aff:'eventide',
    fate:0,xFate:true,cost:3,rarity:'square',set:'brave_horizons',
    effect:'When set, select any zone—this card gains Fate equal to your total Fate in that zone subtracted by your opponent\'s total Fate in that zone.',
    flavor:'"From the moment I was born, I was never given a choice"',img:'bh9.png'},
  {id:'bh10',name:'Francisek',ability:'Chauffeur',type:'Initiator',aff:'expanded_worlds',
    fate:1,cost:1,rarity:'square',set:'brave_horizons',
    effect:'Open a card catalog with every Supporter in the game. Select one to add to your hand.',
    flavor:'"A reliable chauffeur for the Janowicz family"',img:'bh10.png?v=20261009-chauffeur'},
  {id:'bh11',name:'Felicyta Janowicz (University)',ability:'Superior Marks',type:'Coordinator',aff:'expanded_worlds',
    fate:3,cost:2,rarity:'triangle',set:'brave_horizons',effectClass:'ADJACENCY_BONUS_MULTIPLIER',
    effect:'Double all adjacency bonuses you control in this card\'s zone.',
    flavor:'"Her arduous background in Political Science makes her a Superior Pupil"',img:'bh11.png'},
  {id:'bh12',name:'Louis LeJeune',ability:'The Flower King',type:'Coordinator',aff:'third_great_war',
    fate:1,cost:1,rarity:'triangle',set:'brave_horizons',effectClass:'ADJACENCY_BONUS',
    effect:'Choose a square adjacent to this card; while this card is on the field, any card you set on that square gains 6 Fate.',
    flavor:'"The only thing that man can rule is his own garden"',img:'bh12.png?v=20260823a'},
  {id:'bh13',name:'Hugh Roberts',ability:'Smart Investments',type:'Initiator',aff:'expanded_worlds',
    fate:1,cost:1,rarity:'triangle',set:'brave_horizons',
    effect:'Send up to three cards in your hand back into the Deck—each of those cards permanently gain 9 Fate.',
    flavor:'"He\'s slimy, shady, and unapologetically self-interested—the perfect type of man to run the finances of your top secret military facility in the Alps"',img:'bh13.png?v=20261122-new-art'},
  {id:'bh14',name:'Chloe Kirk',ability:'Charter of the United Nations',type:'Initiator',aff:'third_great_war',
    fate:2,cost:2,rarity:'triangle',set:'brave_horizons',
    effect:'Declare a card type, and select as many cards in your hand as you want to become that card type.',
    flavor:'"Her bold and scathing remarks contrast the relative meekness of previous High Commissioners of the UN"',img:'bh14.png?v=20260823a'},
  {id:'bh15',name:'Hsei-Ling',ability:'The Chinese MacArthur',type:'Improvisor',aff:'third_great_war',
    fate:3,cost:2,rarity:'triangle',set:'brave_horizons',
    effect:'Whenever you would increase the Fate of any card you control, increase that card\'s Fate by 2. This card cannot proc off other copies of this card.',
    flavor:'"Despite their comparisons, Ling\'s invasion of Qingdao and conquest of China in 2035 overshadow MacArthur\'s own feats"',img:'bh15.png?v=20261124-new-art'},
  {id:'bh16',name:'Li-Hua (Battle-Ready)',ability:'Storm of Ten Thousand Blades',type:'Improvisor',aff:'eventide',
    fate:5,cost:3,rarity:'square',set:'brave_horizons',
    effect:'At any time, you can activate this effect—for every Eventide card you control, reduce your opponent\'s Zone Fate in this card\'s Zone by 1. (2 uses)',
    flavor:'"A furious dragon, amidst a raging typhoon—such is the impression left by Li-Hua\'s peerless bladework"',img:'bh16.png?v=20260830a'},
  {id:'bh17',name:'Jakob Eltzholtz',ability:'Crushing Momentum',type:'Improvisor',aff:'expanded_worlds',
    fate:6,cost:3,rarity:'triangle',set:'brave_horizons',
    effect:'When you would consolidate a card while you have more total Fate than your opponent, that card gains 4 Fate permanently.',
    flavor:'"The only time I felt genuine sadness in my entire life...was when those zombies tore down my Siggy\'s!"',img:'bh17.png?v=20261122-new-art'},
  {id:'bh18',name:'Jimmy (Post-Cynthia Hug)',ability:'The Genesis of all Inceldom',type:'Initiator',aff:'reality',
    fate:3,cost:3,rarity:'square',set:'brave_horizons',
    effect:'When set, your opponent discards their entire hand, then draws cards equal to the number of cards discarded.',
    flavor:'"In that fleeting moment with Cynthia, at the pinnacle of his entire existence...Jimmy seethed."',img:'horizons24.png?v=20261008-art'},
  {id:'bh19',name:'Abed',ability:'High-T',type:'Initiator',aff:'reality',
    fate:2,cost:2,rarity:'square',set:'brave_horizons',
    effect:'For one turn, all permanent Fate gain effects are doubled in potency. This effect cannot be stacked.',
    flavor:'"Take Zinc and Magnesium"',img:'bh19.png?v=20260910a'},
  {id:'bh20',name:'Makenna (Bird Cult)',ability:'Thousand Year Bird Cult',type:'Initiator',aff:'expanded_worlds',
    fate:4,cost:1,rarity:'triangle',set:'brave_horizons',
    effect:'Extend the game by two turns.',
    flavor:'"While not based on racial superiority like other similarly styled Fascist Regimes, it does take quite an...avian character..."',img:'bh20.png?v=20260825a'},
  {id:'bh21',pfpId:121,cinematicPortrait:'pfp/card-bh21-portrait.png?v=eafe10d4d5b1',name:'Oktai',ability:'The Vast Taklamakan',type:'Initiator',aff:'expanded_worlds',
    fate:3,cost:1,rarity:'square',set:'brave_horizons',
    effect:'For the next four turns, your opponent can no longer see Fate values, Morale values, Hand Count, the Timer, the turn count, and Status Effect banners.',
    flavor:'"With me by your side, you only have a 10% chance of never making it out of here alive!"',img:'bh21.png?v=eafe10d4d5b1'},
  {id:'bh22',name:'Jaime',ability:'A Moonlit Shore',type:'Initiator',aff:'expanded_worlds',
    fate:5,cost:1,rarity:'triangle',set:'brave_horizons',
    effect:'Select a square in your safe row. At every Morale calculation, recover Morale equal to the Fate of the card on that square.',
    flavor:'"Do you see it? Serenity, painted in soaring streaks across the sky."',img:'bh22.png?v=20260830c'},
  {id:'bh23',name:'Panacea Militia',ability:'In Defense of Pacifica',type:'Supporter',aff:'eventide',
    fate:1,cost:0,rarity:'circle',set:'brave_horizons',
    effect:'When set, select a Coordinator in this card\'s zone with a triggered Fate-gain effect. This card permanently gains the total Fate it would have received from that Coordinator\'s previous triggers this game.',
    flavor:'"In defense of the Seas they love, ordinary Civilians will lay down their lives"',img:'bh23.png'},
  {id:'bh24',name:'Leningrad 4th Rifles',ability:'Defense in Depth',type:'Supporter',aff:'third_great_war',
    fate:1,cost:0,rarity:'circle',set:'brave_horizons',
    effect:'When set, pay 15 Morale. The next Supporter you set does not contribute to the ordinary Supporter set limit and gains 4 Fate. The global 5-per-turn Supporter cap still applies.',
    flavor:'"Remember the thing that worked the last World War? Let\'s run it back"',img:'bh24.png?v=20260831b'},
  {id:'bh25',name:'ALPINE Engineer',ability:'An Engineer\'s Ambition',type:'Supporter',aff:'expanded_worlds',
    fate:1,cost:0,rarity:'circle',set:'brave_horizons',
    effect:'This card\'s effect won\'t activate until at least turn 18. When set, this card triggers a proc for any effect that would involve Fate gain from a trigger condition on your field, as long as the target(s) is valid',
    flavor:'"Hey! Don\'t rush me! Infinite Energy takes time to discover, ya know"',img:'bh25.png'},
  // Deck copies use their own IDs, separate from ability-generated instances.
  {"id":"tok1","pfpId":168,"name":"A Crown of Silver and Thorns","ability":"The Winter Queen","img":"tok1.png","flavor":"\"A heartfelt gift from Květka to Felicyta on a chilly winter's morning, though it is a little prickly\"","aff":"reality","fate":0,"cost":0,"type":"Supporter","rarity":"circle","token":true,"deckToken":true,"effect":"Uses a Supporter set. No other effect."},
  {"id":"tok2","pfpId":169,"name":"Howard's Fit","ability":"Tried and True","img":"tok2.png","flavor":"\"You can always trust an aura farmer to aura farm\"","aff":"reality","fate":0,"cost":0,"type":"Supporter","rarity":"circle","token":true,"deckToken":true,"effect":"Uses a Supporter set. No other effect."},
  {"id":"tok3","pfpId":170,"name":"The Heart of the Sea","ability":"The Seas Beckon","img":"tok3.png","flavor":"\"The waves, the wind, that blue expanse-they murmur of tales to be told\"","aff":"reality","fate":0,"cost":0,"type":"Supporter","rarity":"circle","token":true,"deckToken":true,"effect":"Uses a Supporter set. No other effect."},
  {"id":"tok4","pfpId":171,"name":"Soviet Captain's Badge","ability":"Legacy of the Revolution","img":"tok4.png","flavor":"\"Veterans of the Russian Revolution were prime candidates for the rank of Captain\"","aff":"reality","fate":0,"cost":0,"type":"Supporter","rarity":"circle","token":true,"deckToken":true,"effect":"Uses a Supporter set. No other effect."},
  {"id":"tok5","pfpId":172,"name":"Wojciech's Pierogi","ability":"A Fine Delicacy","img":"tok5.png","flavor":"","aff":"expanded_worlds","fate":0,"cost":0,"type":"Supporter","rarity":"circle","token":true,"deckToken":true,"effect":"Uses a Supporter set. No other effect."},
  {"id":"tok6","pfpId":173,"name":"Fish Token","ability":"The Daily Catch","img":"tok6.png","flavor":"","aff":"eventide","fate":0,"cost":0,"type":"Supporter","rarity":"circle","token":true,"deckToken":true,"effect":"Uses a Supporter set. No other effect."},
  {"id":"parakeet1","pfpId":174,"name":"Parakeet Token","ability":"Brave and Gentle","img":"parakeet1.png","flavor":"","aff":"reality","fate":1,"cost":0,"type":"Supporter","rarity":"circle","token":true,"deckToken":true,"effect":"Uses a Supporter set. No other effect."},
  {"id":"parakeet2","pfpId":175,"name":"Parakeet Token","ability":"Brave and Gentle","img":"parakeet2.png","flavor":"","aff":"reality","fate":1,"cost":0,"type":"Supporter","rarity":"circle","token":true,"deckToken":true,"effect":"Uses a Supporter set. No other effect."},
  {"id":"parakeet3","pfpId":176,"name":"Parakeet Token","ability":"Brave and Gentle","img":"parakeet3.png","flavor":"","aff":"reality","fate":1,"cost":0,"type":"Supporter","rarity":"circle","token":true,"deckToken":true,"effect":"Uses a Supporter set. No other effect."},
  {"id":"parakeet4","pfpId":177,"name":"Parakeet Token","ability":"Brave and Gentle","img":"parakeet4.png","flavor":"","aff":"reality","fate":1,"cost":0,"type":"Supporter","rarity":"circle","token":true,"deckToken":true,"effect":"Uses a Supporter set. No other effect."},
  {"id":"parakeet5","pfpId":178,"name":"Parakeet Token","ability":"Brave and Gentle","img":"parakeet5.png","flavor":"","aff":"reality","fate":1,"cost":0,"type":"Supporter","rarity":"circle","token":true,"deckToken":true,"effect":"Uses a Supporter set. No other effect."},
  {"id":"parakeet6","pfpId":179,"name":"Parakeet Token","ability":"Brave and Gentle","img":"parakeet6.png","flavor":"","aff":"reality","fate":1,"cost":0,"type":"Supporter","rarity":"circle","token":true,"deckToken":true,"effect":"Uses a Supporter set. No other effect."},
  {"id":"tok13","pfpId":180,"name":"Gorilla Poop","ability":"Disgusting!","img":"tok13.png","flavor":"","aff":"reality","fate":0,"cost":0,"type":"Supporter","rarity":"circle","token":true,"deckToken":true,"effect":"Uses a Supporter set. No other effect."},
  {"id":"tok14","pfpId":167,"cinematicPortrait":"pfp/pfp-shizuku.png","name":"Shizuku","ability":"Concrete Roads","img":"tok14.png","flavor":"","aff":"expanded_worlds","fate":5,"cost":0,"type":"Coordinator","rarity":"circle","token":true,"deckToken":true,"effect":"This card is used as a Token ability. When Set, select an eligible Coordinator you control. This card copies that card's effect and applies it to your whole field."},
];

// Read-only catalog bridge for the isolated server-authoritative test harness.
// Classic-script top-level `const` bindings are not properties on `window`, so
// ES modules cannot otherwise classify deterministic fixture fillers. Gameplay
// continues to use CARDS directly; the harness only reads this array.
window.FATE_CARD_DEFINITIONS = CARDS;

const ACHILLES_ADAPTIVE_TOKEN_DEFINITIONS = Object.freeze([
  Object.freeze({id:'token2',name:'A Crown of Silver and Thorns',ability:'The Winter Queen',type:'Token',aff:'reality',fate:2,cost:0,rarity:'circle',token:true,achillesToken:true,set:'brave_horizons',effect:'This card counts as a Token. Before placement, declare whether it was set or consolidated, its card type, rarity, and affiliation.',flavor:'"A heartfelt gift from Květka to Felicyta on a chilly winter\'s morning, though it is a little prickly"',img:'tok1.png'}),
  Object.freeze({id:'token3',name:'Howard\'s Fit',ability:'Tried and True',type:'Token',aff:'reality',fate:2,cost:0,rarity:'circle',token:true,achillesToken:true,set:'brave_horizons',effect:'This card counts as a Token. Before placement, declare whether it was set or consolidated, its card type, rarity, and affiliation.',flavor:'"You can always trust an aura farmer to aura farm"',img:'tok2.png'}),
  Object.freeze({id:'token4',name:'The Heart of the Sea',ability:'The Seas Beckon',type:'Token',aff:'reality',fate:2,cost:0,rarity:'circle',token:true,achillesToken:true,set:'brave_horizons',effect:'This card counts as a Token. Before placement, declare whether it was set or consolidated, its card type, rarity, and affiliation.',flavor:'"The waves, the wind, that blue expanse-they murmur of tales to be told"',img:'tok3.png'}),
  Object.freeze({id:'token5',name:'Soviet Captain\'s Badge',ability:'Legacy of the Revolution',type:'Token',aff:'reality',fate:2,cost:0,rarity:'circle',token:true,achillesToken:true,set:'brave_horizons',effect:'This card counts as a Token. Before placement, declare whether it was set or consolidated, its card type, rarity, and affiliation.',flavor:'"Veterans of the Russian Revolution were prime candidates for the rank of Captain"',img:'tok4.png'})
]);

const WOJCIECH_PIEROGI_COUNTER = Object.freeze({
  id:'token1',name:'Wojciech\'s Pierogi',ability:'A Fine Delicacy',type:'Counter',aff:'expanded_worlds',
  fate:0,cost:0,rarity:'circle',
  effect:'This card is a Token.',
  flavor:'',img:'tok5.png',pierogiCounter:true
});

const WHISPER_OF_THE_HEART_TOKEN = Object.freeze({
  id:'whisper17',pfpId:167,cinematicPortrait:'pfp/pfp-shizuku.png',name:'Shizuku',ability:'Concrete Roads',type:'Coordinator',aff:'expanded_worlds',
  fate:5,cost:0,rarity:'star',
  effect:'This card is used as a Token ability. When Set, select an eligible Coordinator you control. This card copies that card’s effect and applies it to your whole field.',
  flavor:'',img:'tok14.png',whisperLandscapeToken:true
});

const TOKEN_GALLERY = Object.freeze(CARDS.filter(card=>card.deckToken));
const TOKEN_DISPLAY_ORDER = Object.freeze([...TOKEN_GALLERY].sort((a,b) => Number(b.id === "tok14") - Number(a.id === "tok14")));
const PARAKEET_ART = Object.freeze(TOKEN_GALLERY.filter(c=>c.id.startsWith('parakeet')).map(c=>c.img));

// Keep the pool gate available for future retirements. Cards 101-103 are active.
const TEMP_DISABLED_CARD_IDS = new Set([]);

function hasAnyChallengerDeck() {
  return Object.values(USER_PROFILE.challengerPresets || {}).some(p=>Array.isArray(p.ids) && p.ids.length===40);
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
//  AFFILIATION COLORS
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
const AFF_COLOR = {
  third_great_war:'#7a1a1a',
  eventide:'#1a4a7a',
  expanded_worlds:'#1a5a1a',
  reality:'#5a4a1a',
  neutral:'#2a2a3a'
};
const AFF_LABEL = {
  third_great_war:'Third Great War',
  eventide:'Eventide',
  expanded_worlds:'Expanded Worlds',
  reality:'Reality'
};
const RARITY_COLOR = {circle:'#4a8ad4',triangle:'#d48a4a',square:'#8a4ad4',star:'#d4c44a'};

const LANDSCAPES = {
  igb1: {
    id:'igb1',
    name:'Pacifica: Peaceful Seas',
    shortName:'Peaceful Seas',
    description:'Fate differences in zones inflict no Morale Damage. Morale Damage from card effects is still inflicted.'
  },
  igb2: {
    id:'igb2',
    name:'ALPINE Headquarters: The Frontier of Innovation',
    shortName:'The Frontier of Innovation',
    description:'Whichever player has consolidated more times by the end of turn 14 gains 24 Fate in any zone they choose.'
  },
  igb3: {
    id:'igb3',
    name:'The Soviet Invasion of Anchorage, 2052',
    shortName:'Anchorage, 2052',
    description:'A random zone is chosen. Any card consolidated in that zone through turn 12 gains 4 Fate permanently.',
    needsTargetZone:true
  },
  igb4: {
    id:'igb4',
    name:'Zion Canyon: Memories of a Fading Twilight',
    shortName:'Memories of a Fading Twilight',
    description:'Every time you consolidate a card, pay 8 Morale.'
  },
  igb5: {
    id:'igb5',
    name:'A Quaint Polish River: Flowing Currents',
    shortName:'Flowing Currents',
    description:'Whichever player has more total Fate, all cards they set gain 2 Fate.'
  },
  igb6: {
    id:'igb6',
    name:'Great Oak Highschool: Home of the Wolfpack',
    shortName:'Home of the Wolfpack',
    description:'Whenever you activate a search card effect, afterward search your deck for an additional Supporter and add it to your hand. You may set that Supporter for free.'
  },
  igb7: {
    id:'igb7',
    name:'Panacea: The Founding of Pacifica',
    shortName:'The Founding of Pacifica',
    description:'All Eventide cards can be moved once a turn.'
  },
  igb8: {
    id:'igb8',
    name:'The Invasion of Qingdao, 2033',
    shortName:'Qingdao, 2033',
    description:'A random zone is chosen. Whichever player controls more Fate in that zone by turn 10 gets an extra row in any zone they choose.',
    needsTargetZone:true
  },
  igb9: {
    id:'igb9',
    name:'Californian Sunsets: West Coast Dreaming',
    shortName:'West Coast Dreaming',
    description:'Once per effect that draws outside the Draw Phase, you may select any card on the field. It gains 3 Fate permanently.'
  },
  igb10: {
    id:'igb10',
    name:'The 5th United Nations Army at Bremen, 2052',
    shortName:'Bremen, 2052',
    description:'All Third Great War Supporters gain 1 extra Reinforcement.'
  },
  igb11: {
    id:'igb11',
    name:'University of California, Berkeley: Sather Gate',
    shortName:'Sather Gate',
    description:'Initiators can be used for consolidation as 1 Reinforcement. The consolidated card permanently gains Fate equal to each used Initiator\'s Fate above its base Fate.'
  },
  igb12: {
    id:'igb12',
    name:'Port Janswick: Vault of the Ledger Keepers',
    shortName:'Vault of the Ledger Keepers',
    description:'Both players\' hands are permanently revealed to each other.'
  },
  igb13: {
    id:'igb13',
    name:'Big Sur: The Great American Plague, 2041',
    shortName:'The Great American Plague, 2041',
    description:'Your draw phase is skipped every other turn.'
  },
  igb14: {
    id:'igb14',
    name:'46352 Lone Pine Drive: Envoy of Chaos',
    shortName:'Envoy of Chaos',
    description:'At the start of each turn, its timer is randomly set between 20 seconds and 2 minutes.'
  },
  igb15: {
    id:'igb15',
    name:'Snow on the Carpathians',
    shortName:'Snow on the Carpathians',
    description:'Both players can only activate Supporter effects once a turn.'
  },
  igb16: {
    id:'igb16',
    name:'Santa Anna: Prosperity of a Treasure Port',
    shortName:'Prosperity of a Treasure Port',
    description:'At any time during your turn, you may discard a card in your hand to increase Fate of any card on your side of the field by 4.'
  },
  igb17: {
    id:'igb17',
    name:'Tama City: Concrete Roads',
    shortName:'Concrete Roads',
    description:'Once per game, discard a Coordinator you control. Add a 5 Fate Shizuku Token to your hand that copies that Coordinator\'s effect and applies it to your whole field. Some Coordinators are not eligible.'
  },
  igb18: {
    id:'igb18',
    name:'Wodny Potok: An Idyllic Polish Village',
    shortName:'An Idyllic Polish Village',
    description:'Cards with multiple effect uses gain 1 extra use. Cards that use counters for their abilities gain 2 counters when first set.'
  },
  igb19: {
    id:'igb19',
    name:'Californique: Lost Civilization of the Old Age',
    shortName:'Lost Civilization of the Old Age',
    description:'Character cards are discarded after remaining in the same player\'s hand for 3 of that player\'s turns.'
  },
  igb20: {
    id:'igb20',
    name:'The Battle of Pella, 2052',
    shortName:'The Battle of Pella, 2052',
    description:'The first player to reach 20, 35, and 50 total Fate can discard any one card on the field of their choice.'
  },
  igb21: {
    id:'igb21',
    name:'Moffitt Library: Whiteboard Drawings',
    shortName:'Whiteboard Drawings',
    description:'Once per game during your turn, open a catalog containing every non-Star card in the game and add up to 4 cards from it to your hand.'
  },
  igb22: {
    id:'igb22',
    name:'The Mexican Civil War, 2029: The Chihuahuan Desert',
    shortName:'The Chihuahuan Desert',
    description:'Two zones are selected at random. All cards consolidated into those zones cost 1 extra Reinforcement.'
  },
  igb23: {
    id:'igb23',
    name:'Pacifica Nights: The Shores of La Helena',
    shortName:'The Shores of La Helena',
    description:'At the start of turns 6, 12, and 18, each player chooses one card from their discard pile and returns it to their hand.'
  },
  igb24: {
    id:'igb24',
    name:'The Moscow Protest, 2025: Dawn of a Revolution',
    shortName:'Dawn of a Revolution',
    description:'When Turn 20 begins, every Supporter that has been on the board for at least 10 turns gains 6 Fate permanently and becomes immune to your opponent\'s effects.'
  }
};
window.LANDSCAPES = LANDSCAPES;

// Affiliation icon image paths (circular icons in afficon/ folder)
const AFF_ICON_IMG = {
  reality:'afficon/reality.png',
  third_great_war:'afficon/third_great_war.png',
  expanded_worlds:'afficon/expanded_worlds.png',
  eventide:'afficon/eventide.png'
};

// Fate icon â€” golden interlocked threads symbol, usable as inline HTML
const FATE_ICON = '<svg viewBox="0 0 28 28" width="22" height="22" style="display:inline-block;vertical-align:-4px;filter:drop-shadow(0 0 3px rgba(201,168,76,.6));"><circle cx="14" cy="14" r="12" fill="none" stroke="url(#fi-g)" stroke-width="2"/><path d="M8 14C8 10 11 7 14 7C17 7 20 10 20 14C20 18 17 21 14 21C11 21 8 18 8 14Z" fill="none" stroke="url(#fi-g)" stroke-width="1.5"/><path d="M14 4V24M4 14H24" stroke="url(#fi-g)" stroke-width="1" opacity=".5"/><circle cx="14" cy="14" r="3" fill="url(#fi-g)"/><defs><linearGradient id="fi-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff8c4"/><stop offset="50%" stop-color="#ffd700"/><stop offset="100%" stop-color="#c9a84c"/></linearGradient></defs></svg>';

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
//  GAME STATE
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
let G = {
  players: [
    {name:'Player 1', deck:[], hand:[], discard:[], color:'var(--p1)'},
    {name:'Player 2', deck:[], hand:[], discard:[], color:'var(--p2)'}
  ],
  // Board: 3 zones with opponent, contested, and player rows. The reversible
  // zone experiment may use uniform four-cell rows.
  // board[zone][row][col] = cardInstance or null
  board: createEmptyBoard(),
  // Extra cells per zone per player (from effects like Starlit Path)
  extraCells: createEmptyExtraCells(),
  blockedCells: [], // [{z,r,c}]
  immuneCards: [], // card instance ids
  shieldWallZones: [], // zone indices
  fateModifiers: {}, // instanceId -> extra fate
  currentPlayer: 0,
  turn: 1,
  maxTurns: (typeof window !== 'undefined' && window.FATE_ZONE_CONTROL_REWORK_ENABLED === false) ? 20 : 24,
  phase: 'draw', // draw | main | end
  selectedHandCard: null,
  selectedBoardCard: null,
  placing: false,
  placingCellFilter: null,
  supportsPlacedThisTurn: 0,
  supportersSetForCapThisTurn: [0, 0],
  maxSupportsPerTurn: 2,
  extraSupportsThisTurn: 0,
  _selvaSupportBoosts: [null, null],
  consolidating: false,
  consolidateCost: 0,
  pendingEffect: null,
  instanceCounter: 0,
  gameLog: [],
  // For improvisor tracking
  damageDoneP: [0, 0], // fate reduction count per player
  _continuousDamageSources: new Set(),
  // Polish army set-from-deck uses
  polishArmyUses: [0, 0],
  _blameGameEffects: [null, null],
  _administrativeBloatEffects: [],
  _wojciechTurnPlacementCounts: [0, 0],
  _wojciechLastTurnPlacementCounts: [0, 0],
  _whisperLandscapeUses: [0, 0],
  _serverRngCounter: 0,
  // opponent suppressed effects
  oppSuppressedNextTurn: false,
  erbsActive: [false, false],
  // deck builder
  p1Deck: [], p2Deck: [],
  dbCurrentPlayer: 0,
};

// Online modules are loaded as ES modules, so they cannot directly access this
// lexical `G`. Expose a narrow bridge to the real game state instead of letting
// online code create a shadow `window.G` object.
window.getFateGameState = function(){ return G; };
// Narrow read bridge for the independently flagged authoritative-v3 local
// session. The v3 adapter compacts these definitions before state creation.
window.getFateCardDefinitions = function(){ return CARDS.slice(); };
Object.defineProperty(window, 'FATE_GAME_STATE', {
  configurable: true,
  get: function(){ return G; }
});

function newInstance(cardDef) {
  return createCardInstance(cardDef, G.currentPlayer);
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
