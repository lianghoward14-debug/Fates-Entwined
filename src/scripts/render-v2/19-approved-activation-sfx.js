(function(){
  'use strict';
  // Cue times follow the reviewed two-second visual beats. Each character gets
  // a distinct attack, material texture and finishing accent.
  const cues={
    '123':[['lunar-chime',.10,.85,523.25],['lunar-chime',.55,.8,783.99],['lunar-chime',.95,.9,1046.5],['lunar-chime',1.42,.7,659.25]],
    'military-blockade':[['chain-link',0,.16,930],['chain-link',.065,.18,710],['chain-link',.14,.17,1080],['chain-link',.23,.22,620],['chain-link',.34,.28,410]],
    'military-blockade-release':[['chain-link',0,.20,1150],['chain-link',.09,.19,820],['chain-link',.19,.22,570],['chain-link',.32,.25,350],['chain-link',.48,.26,230]],
    // Knight's Gambit: trace .16–.74s; eased leap .62–1.40s; landing at 1.40s.
    '107':[['anne-plan',.16,.58,1600],['anne-leap',.62,.78,360],['anne-land',1.40,.18,420],['anne-resolve',1.42,.48,880]],
    'jose-clock':[['metal',.12,.10,520],['metal',.36,.09,680],['metal',.60,.10,520],['metal',.84,.09,680],['ping',1.12,.70,880],['ping',1.24,.60,1320]],
    // Sea Breeze: trunks .10–.94s, fronds .50–1.32s, sunrise .40–1.36s.
    '104':[['surf',.04,1.82,460],['frond',.30,.85,1700],['pan',.50,.50,523.25],['pan',.78,.50,659.25],['pan',1.08,.60,783.99]],
    // Single Resolve: lift .14–1.00s, impact starts .86s, rays finish 1.36s.
    '105':[['rally-rise',.14,.76,140],['rally-drum',.86,.43,105],['rally-drum',1.02,.32,155],['rally-brass',1.04,.78,293.66]],
    // Sands of Patience: sand .16–1.50s, final settling burst begins 1.36s.
    '106':[['glass-tick',.12,.16,1300],['sand-flow',.16,1.34,3200],['glass-tick',.60,.13,1100],['glass-tick',1.08,.13,1300],['sand-settle',1.36,.25,1500],['hourglass-bell',1.50,.40,880]],
    '124':[['shell-tap',.12,.12,810],['eggshell',.51,.38,1850],['shell-lift',.83,.58,720],['shell-tap',1.45,.13,580]],
    '125':[['glass-tick',.10,.18,1120],['paper',.66,.34,1050],['paper-pin',1.06,.11,930],['paper-pin',1.24,.11,750],['paper-pin',1.42,.11,1050]],
    '126':[['fuse',.22,.54,2300],['firebolt',.82,.34,1450],['firebolt',1.13,.17,1050],['rumble',1.25,.46,82]],
    '127':[['clock-tick',.10,.10,1120],['clock-tick',.30,.10,920],['clock-tick',.50,.10,720],['clock-rewind',.58,.74,460],['clock-tick',1.47,.16,660]],
    // Eight ember orbit, rising flame, and the final warm pulse.
    '121':[['fuse',.08,.54,2350],['crack',.38,.18,1680],['rise',.58,.58,340],['firebolt',1.07,.36,1020]],
    // One ritual seal forms before the spirit rises through it.
    '122':[['veil',.12,1.66,400],['spirit-rise',.42,1.16,250],['seal',1.17,.77,522]],
    // Six markers converge before Hsei-Ling's central tactical lock.
    'bh15':[['marker',.09,.21,420],['marker',.20,.21,485],['marker',.31,.21,550],['marker',.42,.21,620],['marker',.53,.21,690],['converge',.70,.84,260],['seal',1.30,.46,550]],
    // Sunward Seal: dry flame crackle on the warm half, then a low water swell as the halves meet.
    '130':[['fuse',.08,.58,2600],['surf',.27,1.04,470],['water',.82,.62,620],['ping',1.33,.37,760]],
    // Seconds match normalized visual beats multiplied by the two-second duration.
    '101':[['water',.08,.65,620],['chord',.7,.65,330],['ping',1.04,.5,660]],
    '102':[['fuse',.24,.94,2600],['blast',1.2,.65,65],['debris',1.29,.5,1450]],
    '103':[['blade',.06,.42,1700],['drop',1.1,.13,560],['drop',1.42,.13,510],['drop',1.74,.13,470]],
    'support-call':[['wind',.03,.55,950],['chord',.16,.5,294],['chord',.48,.5,392],['chord',.8,.68,494],['metal',1.2,.48,587],['chord',1.38,.55,587]],
    'support-desperate':[['rumble',.02,.62,72],['crack',.4,.23,1400],['hit',.49,.3,82],['metal',.85,.38,230],['metal',1.12,.4,294],['chord',1.42,.5,196]],
 // Canyon contours reveal .08–1.30s; the river continues flowing underneath.
 '77':[['wind',.08,1.78,180],['water',.48,.65,310],['water',1.04,.83,220]],
 '100':[['wind',.04,.88,1150],['wind',.55,.84,1450],['ping',.74,.6,790],['wind',1.17,.72,950]],
 'bh18':[['rumble',.04,.85,72],['rise',.22,.7,130],['hit',.76,.33,65],['crack',1.02,.35,640],['rumble',1.3,.59,86]],
 'bh17':[['rumble',.05,.94,78],['metal',.24,.3,185],['metal',.58,.32,220],['hit',1.12,.46, 60],['crack',1.19,.46,760],['rumble',1.43,.48,90]],
 '15':[['ping',.12,.5,392],['ping',.32,.5,494],['ping',.52,.5,587],['ping',.78,.5,659],['chord',1.14,.7,392]],
 '34':[['metal',.08,.38,294],['metal',.35,.38,370],['metal',.62,.38,440],['metal',.9,.38,587],['chord',1.23,.61,440]],
 '55':[['rise',.04,.9,160],['ping',.3,.54,330],['ping',.57,.58,494],['ping',.83,.6,660],['chord',1.2,.67,220]],
 '85':[['wind',.04,.77,350],['rise',.31,.66,420],['rise',.58,.7,510],['wind',1.12,.73,640]],
 '36':[['metal',.08,.44,230],['metal',.35,.42,290],['hit',.79,.3,135],['metal',1.13,.6,390]],
 'bh02':[['glitch',.07,.38,370],['rise',.29,.52,520],['ping',.82,.42,880],['ping',1.03,.39,1040],['ping',1.28,.47,1200]],
 'bh08':[['rise',.09,.43,230],['hit',.65,.18,240],['hit',.87,.18,280],['hit',1.09,.19,260],['hit',1.31,.2,310],['wind',1.5,.34,500]],
 '57':[['metal',.06,.39,280],['metal',.34,.36,330],['metal',.61,.34,370],['metal',.89,.33,310],['metal',1.17,.36,420],['wind',1.46,.39,820]],
 '12':[['wind',.05,.46,610],['wind',.35,.5,740],['hit',.79,.24,190],['metal',1.08,.42,300],['wind',1.36,.5,850]],
 '23':[['rise',.06,.65,330],['ping',.27,.46,440],['ping',.5,.46,550],['ping',.73,.47,660],['metal',1.16,.61,790]],
 '41':[['rise',.05,.59,180],['crack',.44,.33,680],['crack',.76,.37,970],['hit',1.14,.4,210],['metal',1.4,.5,540]],
 '89':[['wind',.04,.65,920],['ping',.32,.5,660],['metal',.68,.46,880],['ping',1.05,.44,990],['wind',1.36,.52,1120]],
 '35':[['wind',.05,.46,310],['metal',.36,.44,270],['hit',.78,.3,140],['metal',1.04,.49,430],['wind',1.38,.48,700]],
 '88':[['paper',.04,.43,940],['wind',.27,.83,1250],['metal',.7,.48,790],['ping',1.09,.4,1040],['wind',1.35,.56,1200]],
 '11':[['paper',.04,.47,820],['paper',.28,.45,1080],['paper',.53,.42,1320],['hit',.97,.27,260],['paper',1.25,.51,930]],
 // Phil: ascending royal fifths as the pillars rise, then a crown bell.
 '46':[['royal',.08,.5,196],['royal',.36,.5,246.94],['royal',.64,.55,293.66],['crown',1.08,.84,587.33]],
 '10':[['rise',.07,1.02,105],['crack',.43,.45,230],['crack',.72,.42,290],['hit',1.29,.35,62],['wind',1.41,.5,420]],
 '19':[['water',.04,.75,440],['water',.51,.82,570],['water',1.03,.78,670],['ping',.93,.35,870],['ping',1.36,.4,1060]],
 'bh12':[['wind',.08,.5,720],['rise',.28,.77,540],['rise',.57,.69,670],['ping',1.12,.45,980],['wind',1.35,.53,1120]],
 // Coronation Fanfare: ascending heraldic brass, crown bell, royal resolve.
 '01':[['coronation-brass',.10,.31,294],['coronation-brass',.39,.34,392],['coronation-brass',.69,.38,494],['coronation-bell',1.01,.73,784],['coronation-chord',1.17,.75,196],['coronation-bell',1.45,.38,1175]],
 'bh07':[['glitch',.06,.4,210],['rise',.32,.65,330],['metal',.78,.36,660],['ping',1.05,.45,880],['chord',1.3,.55,440]],
 'bh11':[['paper',.04,.55,1400],['scratch',.32,.5,1900],['hit',.98,.3,180],['metal',1.18,.45,330]],
 '45':[['wind',.03,.8,650],['rumble',.16,.64,95],['rise',.35,.68,170],['ping',.82,.5,392],['chord',1.12,.72,220]],
 '02':[['rise',.04,.7,190],['ping',.24,.4,392],['ping',.36,.4,494],['ping',.48,.4,587],['ping',.6,.4,659],['ping',.72,.4,784],['ping',.84,.4,880],['chord',1.3,.55,392]],
 '86':[['wind',.07,.38,1100],['wind',.31,.38,1500],['wind',.55,.38,1800],['hit',.47,.3,72],['crack',.49,.48,2100],['hit',.71,.3,85],['crack',.73,.5,2500],['hit',.95,.3,65],['crack',.97,.55,2900],['metal',1.27,.55,780]],
 // One uninterrupted whirlpool follows the complete spiral and radial release.
 'bh04':[['vortex',.02,1.92,260]],
 '03':[['rise',.08,.65,210],['ping',.64,.5,660],['chord',1.08,.73,440]],
 '06':[['water',.08,.65,720],['metal',.58,.48,390],['ping',1.18,.55,784]],
 '22':[['rise',.04,.72,180],['ping',.34,.4,540],['ping',.58,.4,680],['ping',.82,.4,810],['hit',.94,.28,95],['wind',1.02,.42,1700],['chord',1.22,.62,540]],
 '27':[['paper',.08,.34,1800],['paper',.39,.34,2200],['ping',.73,.5,523],['chord',1.17,.63,392]],
 '40':[['rumble',.05,.5,85],['hit',.57,.36,72],['metal',.61,.63,430],['chord',1.25,.55,294]],
 '48':[['rise',.06,.72,160],['ping',.61,.5,660],['ping',.87,.48,880],['chord',1.2,.62,440]],
 '04':[['rumble',.02,.8,72],['metal',.18,.4,260],['hit',.37,.25,95],['metal',.53,.4,330],['hit',.71,.25,85],['metal',.83,.35,440],['hit',1.02,.42,65],['metal',1.21,.5,660]],
 '17':[['rumble',.02,.75,95],['rise',.06,.8,170],['ping',.48,.45,520],['ping',.8,.46,660],['hit',1.11,.42,65],['metal',1.14,.46,310],['chord',1.34,.56,392]],
 'bh20':[['wind',.06,.45,950],['wind',.42,.45,1200],['rise',.53,.55,260],['wind',.89,.43,1500],['chord',1.22,.61,440]],
 'bh19':[['rise',.04,.55,170],['metal',.39,.3,330],['metal',.63,.3,440],['hit',.98,.3,90],['chord',1.17,.62,440]],
 'bh01':[['water',.05,.62,850],['wind',.24,.68,1000],['water',.83,.51,1100],['ping',1.27,.38,1175],['ping',1.4,.36,1320]],
 '14':[['rise',.03,.43,150],['hit',.54,.4,65],['metal',.56,.5,390],['wind',.69,.55,1200],['metal',1.1,.5,620]],
 'bh09':[['wind',.08,.6,1100],['metal',.37,.3,440],['wind',.59,.6,1900],['metal',.9,.4,560],['hit',1.18,.4,85]],
 '66':[['paper',.05,.33,1800],['hit',.49,.22,130],['metal',.56,.3,390],['hit',.81,.22,160],['chord',1.18,.6,392]],
    '87':[['ping',.35,.45,392],['ping',.48,.45,494],['ping',.61,.45,587],['ping',.74,.45,659],['ping',.87,.45,784],['ping',1,.45,880],['chord',1.16,.65,392]],
    '67':[['paper',.04,.28,1800],['scratch',.6,.5,1700],['wind',.94,.46,1300],['hit',1.42,.3,105],['metal',1.44,.4,330]],
    'bh21':[['wind',.03,.6,700],['rumble',.25,.75,90],['wind',.64,.65,1200],['chord',1.12,.65,220]],
    '38':[['wind',.04,.4,850],['hit',.3,.24,135],['hit',.56,.25,110],['hit',.81,.3,85],['chord',1.17,.6,330]],
    'bh22':[['water',.04,.55,1000],['rise',.25,.55,230],['ping',.7,.55,660],['chord',1.03,.74,440]],
    '56':[['rise',.04,.43,170],['wind',.34,.35,2000],['crack',.52,.25,1900],['metal',.62,.52,310],['hit',1.05,.45,68]],
    'bh05':[['paper',.04,.38,1700],['paper',.37,.46,2100],['rise',.4,.56,230],['metal',1.02,.36,470],['chord',1.2,.57,392]],
    'bh13':[['paper',.06,.3,1700],['metal',.37,.28,330],['paper',.43,.3,1900],['metal',.67,.28,440],['paper',.75,.3,2100],['hit',1.05,.27,120],['chord',1.25,.55,523]],
    '07':[['rumble',0,.9,95],['hit',.24,.22,75],['hit',.5,.25,85],['hit',.77,.3,65],['metal',1.12,.55,310]],
    '08':[['glitch',.05,.24,180],['glitch',.37,.25,350],['rise',.64,.58,230],['chord',1.22,.65,330]],
    '13':[['paper',.05,.35,2400],['scratch',.22,.5,1600],['hit',.78,.18,180],['paper',.88,.33,1800],['chord',1.12,.63,392]],
    '21':[['rumble',.02,.55,80],['metal',.45,.26,190],['crack',.72,.28,1700],['hit',.74,.5,62],['metal',1.08,.6,530]],
    '29':[['wind',.04,.56,650],['wind',.48,.57,1100],['rise',.36,.7,220],['chord',1.1,.7,440]],
    '30':[['wind',.03,.56,600],['rise',.22,.5,170],['crack',.76,.25,2200],['hit',.78,.48,70],['water',1.05,.65,1000]],
    '39':[['water',.04,.65,850],['rise',.1,.58,150],['metal',.6,.25,390],['metal',.81,.25,490],['metal',1.02,.26,590],['wind',1.15,.6,700]],
    '43':[['paper',.05,.38,1700],['paper',.3,.38,2100],['hit',.72,.45,60],['hit',1.04,.4,78],['chord',1.27,.52,260]],
    '51':[['wind',.05,.55,750],['rise',.3,.6,185],['metal',.9,.34,370],['chord',1.13,.65,294]],
    '61':[['crack',.08,.2,2300],['hit',.43,.32,80],['metal',.47,.4,470],['ping',1.22,.4,660],['ping',1.29,.4,830],['ping',1.36,.44,990]],
    '81':[['paper',.04,.4,1250],['hit',.48,.19,180],['hit',.64,.19,230],['hit',.8,.2,280],['wind',1.05,.46,1600],['chord',1.28,.5,350]],
    '82':[['ping',.05,.6,660],['ping',.22,.64,880],['wind',.36,.85,1800],['ping',.62,.6,990],['chord',1.02,.78,440]],
    '83':[['hit',.12,.25,120],['hit',.35,.25,150],['hit',.58,.25,180],['hit',.81,.25,210],['rise',.48,.65,195],['chord',1.18,.65,392]],
    '84':[['wind',.04,.5,1600],['ping',.29,.46,523],['ping',.48,.46,659],['ping',.67,.48,784],['chord',1.03,.78,523]],
    '90':[['wind',.02,.5,750],['water',.4,.55,1200],['metal',.73,.33,310],['water',.93,.65,850],['chord',1.22,.58,330]],
    '99':[['metal',.13,.47,260],['metal',.5,.42,330],['hit',.84,.28,100],['metal',1,.54,520],['chord',1.22,.55,294]],
    'bh06':[['metal',.14,.38,330],['rise',.4,.42,250],['metal',.69,.38,440],['rise',.88,.4,330],['chord',1.25,.55,523]],
    'bh10':[['rise',.04,.72,92],['chord',.48,.48,294],['ping',.92,.36,587],['chord',1.24,.54,392]],
    'bh14':[['paper',.08,.36,1700],['hit',.56,.34,85],['metal',.57,.37,390],['ping',.9,.42,523],['ping',1.05,.42,659],['chord',1.23,.55,392]],
    'bh16':[['wind',.14,.58,1250],['metal',.37,.32,480],['wind',.52,.61,1650],['metal',.76,.32,620],['wind',.9,.65,2050],['metal',1.16,.4,790],['crack',1.41,.35,1150]]
  };
  // Motion beds are individually scored against normalized visual time, not a
  // generic opening sting. [material, pitch, peak time, pulse count, pan travel].
  const motion={
 '77':['surf',410,.58,3,.4], '100':['sand',990,.57,4,.3], 'bh18':['engine',85,.56,5,0],
 'bh17':['engine',85,.58,7,.65],
 '15':['glass',392,.57,6,.5], '34':['paper',460,.58,6,.6],
 '55':['glass',190,.59,4,.7], '85':['sand',560,.62,3,.6], 'bh15':['tactical',290,.62,6,0], '36':['steel',190,.49,3,0], 'bh02':['electric',520,.46,3,.3],
 'bh08':['silk',300,.6,5,.15], '57':['steel',310,.5,12,.3], '12':['wing',630,.47,3,.4], '23':['glass',440,.57,5,.5],
 '41':['glass',170,.61,6,.5], '89':['sand',880,.56,5,.3],
 '35':['steel',270,.46,3,.35], '88':['sand',1000,.52,4,.5], '11':['paper',940,.45,3,.3], '46':['stone',85,.5,3,0],
 '10':['electric',75,.66,6,-.5], '19':['surf',390,.6,3,.6], 'bh12':['silk',750,.58,7,.3],
 '01':['wing',650,.52,3,.35], 'bh07':['electric',220,.57,7,.5], 'bh11':['paper',1100,.5,5,.2],
 '45':['sand',370,.54,3,.3],
 '02':['glass',440,.65,6,.5], '86':['electric',170,.58,3,.8],
 'bh04':['surf',320,.65,4,.9],
    '03':['glass',260,.57,3,.2], '04':['steel',170,.63,4,0],
    '06':['surf',360,.58,2,.55], '07':['engine',83,.45,12,.55],
    '08':['electric',220,.53,9,-.6], '13':['paper',1150,.36,5,.55],
    '14':['steel',330,.53,1,0], '17':['glass',370,.65,7,-.6],
    '21':['steel',105,.49,4,0], '22':['electric',340,.58,3,.65],
    '27':['paper',950,.46,3,.45], '29':['wing',640,.43,4,0],
    '30':['surf',480,.57,2,.8], '38':['paper',680,.44,5,0],
    '39':['surf',470,.61,3,-.7], '40':['steel',110,.34,2,0],
    '43':['paper',1000,.41,5,.25], '48':['glass',260,.56,4,.6],
    '51':['silk',730,.6,3,-.7], '56':['steel',510,.47,1,.85],
    '61':['electric',380,.3,1,0], '66':['paper',930,.59,3,.65],
    '67':['paper',1700,.54,6,.8], '81':['paper',1100,.39,8,.5],
    '82':['glass',660,.56,6,.3], '83':['stone',105,.46,4,0],
    '84':['wing',1100,.52,8,.8], '87':['glass',392,.64,7,.65],
    '90':['surf',400,.57,7,-.4], '99':['steel',260,.58,2,-.45],
    'bh01':['surf',440,.5,3,.5], 'bh05':['paper',1150,.47,2,.6],
    'bh06':['electric',280,.52,3,.6], 'bh09':['steel',500,.51,2,.85],
    'bh10':['chauffeur',92,.5,2,.45], 'bh13':['paper',1100,.48,3,0],
    'bh14':['paper',970,.36,4,.5], 'bh16':['steel',680,.52,3,-.8],
    'bh19':['electric',175,.6,5,0], 'bh20':['wing',590,.57,6,.65],
    'bh21':['sand',620,.54,4,.55], 'bh22':['glass',440,.56,3,0]
  };
  // Card 1's coronation score has no feather or bird texture underneath it.
  delete motion['01'];
  // These water scenes have their own motion envelopes, not the generic surf bed.
  delete motion['77'];
  delete motion['bh04'];
  const sampleBuffers = new Map();
  const approvedMediaFiles={
    '29':'dylan_open_sky.wav',
    '29-short':'dylan_open_sky_short.wav',
    '122':'ellie_ghost_breath_rise.wav',
    '07':'maja_armored_advance.wav',
    '43':'mark_kemper_projector_and_paper.wav',
    '46':'phil_pillars_and_crown.wav',
    '77':'duncan_heyward_river_and_echo.wav',
    '86':'boleslaw_three_firework_blooms.wav',
    '90':'wojciech_net_cast_and_haul.wav',
    'bh04':'selva_continuous_whirlpool.wav',
    'bh13':'hugh_roberts_coins_and_case.wav',
    'bh20':'makenna_three_birds_in_flight.wav',
    'bh22':'jaime_moonlit_healing_shore.wav'
  };
  // Same short-window level target as the signature WAVs. Keep the
  // fallback synthesizer and unrelated UI sounds on their own mix.
  const mediaTrim={'29':.245,'122':.81,'07':.45,'43':.61,'46':.48,'77':.73,
    '86':.46,'90':.60,bh04:.64,bh13:.62,bh20:.59,bh22:.45};
  const approvedMedia={};
  if(typeof Audio==='function')for(const [id,file] of Object.entries(approvedMediaFiles)){
    const audio=new Audio('soundeffects/codex-redesign/'+file+'?v=20261018-theme-diversity');
    audio.preload='auto';approvedMedia[id]=audio;
  }
  // Forged in Revolution: converge, hammer impact at .96s, sparks, star chime.
  cues['21']=[['forge-sweep',.16,.78,650],['forge-strike',.96,.55,210],['forge-sparks',1.02,.48,2400],['forge-star',1.40,.48,784]];
  delete motion['21'];
  let sampleBufferBytes = 0;
  const MAX_SAMPLE_BYTES = 16 * 1024 * 1024;
  function cachedSamples(ac, key, duration, fill){
    key = ac.sampleRate + ':' + key;
    let buffer = sampleBuffers.get(key);
    if(buffer){ sampleBuffers.delete(key); sampleBuffers.set(key,buffer); return buffer; }
    buffer = ac.createBuffer(1,Math.ceil(ac.sampleRate*duration),ac.sampleRate);
    fill(buffer.getChannelData(0));
    const bytes = buffer.length * 4;
    if(bytes <= MAX_SAMPLE_BYTES){
      while(sampleBufferBytes + bytes > MAX_SAMPLE_BYTES && sampleBuffers.size){
        const oldest = sampleBuffers.keys().next().value;
        sampleBufferBytes -= sampleBuffers.get(oldest).length * 4;
        sampleBuffers.delete(oldest);
      }
      sampleBuffers.set(key,buffer); sampleBufferBytes += bytes;
    }
    return buffer;
  }
function scheduleJakobShield(ctx,destination){const at=ctx.currentTime,activeSounds=[];function tone(time,freq,dur,amp,end=freq){let o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(freq,at+time*5/6);o.frequency.exponentialRampToValueAtTime(end,at+time*5/6+dur*5/6);g.gain.setValueAtTime(.0001,at+time*5/6);g.gain.exponentialRampToValueAtTime(amp,at+time*5/6+.008);g.gain.exponentialRampToValueAtTime(.0001,at+time*5/6+dur*5/6);o.connect(g).connect(destination);o.start(at+time*5/6);o.stop(at+time*5/6+dur*5/6);activeSounds.push(o)}
function noise(time,dur,hz,amp){let b=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*dur*5/6),ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;let s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=hz;f.Q.value=.65;g.gain.setValueAtTime(.0001,at+time*5/6);g.gain.exponentialRampToValueAtTime(amp,at+time*5/6+.025);g.gain.exponentialRampToValueAtTime(.0001,at+time*5/6+dur*5/6);s.connect(f).connect(g).connect(destination);s.start(at+time*5/6);activeSounds.push(s)}
noise(.65,.55,900,.09);noise(1.272,.12,2300,.28);noise(1.29,.43,380,.24);tone(1.272,138,.45,.25,47);[317,479,827,1349].forEach((f,i)=>tone(1.278,f,.95-i*.14,.075/(i+1),f*.97));[1.48,1.66,1.85].forEach((t,i)=>{noise(t,.08,1800+i*700,.06/(i+1));tone(t,660+i*230,.2,.035/(i+1))})
return {stop(){activeSounds.forEach(s=>{try{s.stop()}catch(e){}})}};}
function scheduleDylanRadiance(ac,destination,volume){const now=ac.currentTime,torchNodes=[],out=ac.createGain();out.gain.value=1.3*Math.min(1,Math.max(0,volume));out.connect(destination);function tone(at,hz,dur,amp,type='sine',end=hz){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(hz,now+at*5/6);o.frequency.exponentialRampToValueAtTime(end,now+at*5/6+dur*5/6);g.gain.setValueAtTime(.0001,now+at*5/6);g.gain.exponentialRampToValueAtTime(amp,now+at*5/6+.03);g.gain.exponentialRampToValueAtTime(.0001,now+at*5/6+dur*5/6);o.connect(g).connect(out);o.start(now+at*5/6);o.stop(now+at*5/6+dur*5/6);torchNodes.push(o)}
function noise(at,dur,hz,amp,attack=.06,type='bandpass'){let b=ac.createBuffer(1,Math.ceil(ac.sampleRate*dur*5/6),ac.sampleRate),d=b.getChannelData(0),low=0;for(let i=0;i<d.length;i++){let n=Math.random()*2-1;low=low*.96+n*.04;d[i]=n*.6+low*2}const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;f.type=type;f.frequency.setValueAtTime(hz,now+at*5/6);f.frequency.exponentialRampToValueAtTime(hz*.5,now+at*5/6+dur*5/6);f.Q.value=.6;g.gain.setValueAtTime(.0001,now+at*5/6);g.gain.exponentialRampToValueAtTime(amp,now+at*5/6+attack*5/6);g.gain.exponentialRampToValueAtTime(.0001,now+at*5/6+dur*5/6);s.connect(f).connect(g).connect(out);s.start(now+at*5/6);torchNodes.push(s)}
noise(.48,.14,2100,.18,.03);noise(.57,1.4,900,.25,.24,'lowpass');for(let j=0;j<5;j++){let f=[174.61,261.63,349.23,523.25,698.46][j];tone(.63+j*.055,f,1.5,.065/(1+j*.45));tone(.635+j*.055,f*1.003,1.4,.018)}for(let j=0;j<7;j++)tone(1.22+j*.055,1046.5*(1+j*.125),.42,.018/(1+j*.2));
return {stop(){torchNodes.forEach(n=>{try{n.stop()}catch(e){}});out.disconnect();}};}
  function scheduleGazeAndAtoms(ac,destination,id,volume){
    const start=ac.currentTime+.015, nodes=[],sources=[];
    const out=ac.createGain();out.gain.value=volume*.55;out.connect(destination);nodes.push(out);
    function tone(at,duration,from,to,level,type='sine'){
      const osc=ac.createOscillator(),gain=ac.createGain(),when=start+at;
      osc.type=type;osc.frequency.setValueAtTime(from,when);
      osc.frequency.exponentialRampToValueAtTime(to,when+duration);
      gain.gain.setValueAtTime(.0001,when);
      gain.gain.exponentialRampToValueAtTime(level,when+.025);
      gain.gain.exponentialRampToValueAtTime(.0001,when+duration);
      osc.connect(gain);gain.connect(out);osc.start(when);osc.stop(when+duration+.02);
      sources.push(osc);nodes.push(osc,gain);
    }
    if(String(id)==='04'){
      // Eye opens, gaze focuses, then the square and brackets lock in place.
      tone(.10,.65,170,420,.20,'triangle');
      tone(.48,.55,740,880,.12);
      tone(.74,.25,260,105,.30,'triangle');
      tone(1.18,.18,660,330,.22,'triangle');
      tone(1.27,.72,880,870,.10);
    }else{
      // A solid square dissolves into orbiting particles, then seals shut.
      tone(.08,.55,150,280,.18,'triangle');
      for(let i=0;i<9;i++)tone(.36+i*.09,.24,440+i*85,700+i*100,.055);
      tone(1.26,.40,860,90,.28,'triangle');
      tone(1.55,.55,392,392,.13);
      tone(1.58,.52,587,587,.08);
    }
    let stopped=false;
    return {duration:2.14,stop(){if(stopped)return;stopped=true;for(const source of sources)try{source.stop();}catch(e){}for(const node of nodes)node.disconnect();}};
  }
  function kitchenBoil(ac,destination,volume){
 const bus=ac.createGain(),zero=ac.currentTime;bus.gain.value=Math.max(0,Math.min(1,volume))*.82;bus.connect(destination)
 function tone(t,f,to,d,v,x=0){
 const o=ac.createOscillator(),g=ac.createGain(),p=ac.createStereoPanner(),s=zero+t
 o.frequency.setValueAtTime(f,s);o.frequency.exponentialRampToValueAtTime(to,s+d)
 g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+.004);g.gain.exponentialRampToValueAtTime(.0001,s+d)
 p.pan.value=x;o.connect(g).connect(p).connect(bus);o.start(s);o.stop(s+d)}
 const buf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),data=buf.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 function steam(t,f,d,v){
 const o=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain(),s=zero+t
 o.buffer=buf;b.type='bandpass';b.frequency.value=f;b.Q.value=.65;g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+d*.19);g.gain.exponentialRampToValueAtTime(.0001,s+d)
 o.connect(b).connect(g).connect(bus);o.start(s);o.stop(s+d)}
 steam(0,650,1.52,.28);steam(.29,3800,1.12,.15)
 for(let i=0;i<32;i++){let f=218+210*Math.sin(i*13)**2;tone(i*.034,f,1.72*f,.054,.03+.024*Math.cos(i*17),.24*Math.sin(i))}
 for(let f of [584,981,1558])tone(.302,f,f*.991,.32,.054)
 ;[-.81,.6,-.53,.82,-.11].forEach((x,i)=>{let t=.29+.14*i;tone(t,193+i*26,490+i*33,.104,.112,x*.4);steam(t,1220,.11,.16);tone(t+.86,184-11*i,56,.145,.26,x);steam(t+.86,870,.095,.22)})
 return {stop(){bus.disconnect()},finish(){}}
}

function schedule(ac,destination,id,volume=1,longBlade=false){
if(String(id)==='81')return kitchenBoil(ac,destination,volume);
function singularitySound(ac,destination,volume){
const out=ac.createGain(),now=ac.currentTime;out.gain.value=Math.max(0,Math.min(1,volume))*.74;out.connect(destination)
function tone(t,f,end,d,v,pan=0,attack=.012,type='sine'){
const o=ac.createOscillator(),g=ac.createGain(),p=ac.createStereoPanner(),b=now+t;o.type=type;o.frequency.setValueAtTime(f,b);o.frequency.exponentialRampToValueAtTime(end,b+d);g.gain.setValueAtTime(0,b);g.gain.linearRampToValueAtTime(v,b+attack);g.gain.exponentialRampToValueAtTime(.0001,b+d);p.pan.setValueAtTime(pan,b);p.pan.linearRampToValueAtTime(0,b+d);o.connect(g).connect(p).connect(out);o.start(b);o.stop(b+d)}
for(let side of [-1,1]){tone(.02,104+side*6,370,.92,.083,side,.77,'triangle');tone(.11,1060+side*15,174,.78,.056,side,.58)}
const noise=ac.createBufferSource(),buf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),data=buf.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
let filter=ac.createBiquadFilter(),env=ac.createGain();filter.type='bandpass';filter.frequency.setValueAtTime(210,now);filter.frequency.exponentialRampToValueAtTime(3500,now+.85);filter.frequency.exponentialRampToValueAtTime(100,now+1.83);env.gain.setValueAtTime(0,now);env.gain.linearRampToValueAtTime(.18,now+.81);env.gain.linearRampToValueAtTime(0,now+.88);env.gain.linearRampToValueAtTime(.32,now+.94);env.gain.exponentialRampToValueAtTime(.0001,now+1.92);noise.buffer=buf;noise.connect(filter).connect(env).connect(out);noise.start(now)
tone(.93,164,34,.94,.54);tone(.935,240,68,.4,.16,0,.004,'triangle');[146.83,220,293.66,587.32,881].forEach((f,i)=>tone(.945+i*.022,f*1.02,f,.94-i*.035,.104/(1+i*.32),i%2?.55:-.55,.046))
return {stop(){out.disconnect()},finish(){}}}
if(String(id)==='10')return singularitySound(ac,destination,volume);
if(['04','17'].includes(String(id)))return scheduleGazeAndAtoms(ac,destination,id,volume);
if(String(id)==='29')return scheduleDylanRadiance(ac,destination,volume);
if(String(id)==='bh17'){const gain=ac.createGain();gain.gain.value=Math.min(1,volume);gain.connect(destination);const sound=scheduleJakobShield(ac,gain);return {stop(){sound.stop();gain.disconnect();}};}
    const score=longBlade?[...cues.bh16.slice(0,6),['wind',1.31,.65,2320],['metal',1.58,.36,790],['wind',1.71,.62,1930],['metal',1.98,.37,620],['wind',2.11,.66,1520],['metal',2.38,.47,480],['crack',2.63,.34,1150]]:cues[String(id)];if(!score||volume<=0)return null;
    const now=ac.currentTime,out=ac.createGain(),nodes=[out],sources=[];
    // Stronger attacks than the old quiet signature tones; the game's existing
    // SFX bus supplies compression and room ambience. User volume is applied once.
    out.gain.setValueAtTime(Math.min(1,volume)*.72,now);out.connect(destination);
    let cueLevel=1, endTime=0;
    function voice(node,at,dur,level,attack=.008){
      endTime=Math.max(endTime,at+dur+.01);
      const gain=ac.createGain();nodes.push(node,gain);sources.push(node);
      gain.gain.setValueAtTime(0,now+at);gain.gain.linearRampToValueAtTime(level*cueLevel,now+at+attack);gain.gain.exponentialRampToValueAtTime(.0001,now+at+dur);gain.gain.setValueAtTime(0,now+at+dur+.005);
      node.connect(gain);gain.connect(out);node.start(now+at);node.stop(now+at+dur+.01);return gain;
    }
    function tone(type,f0,f1,at,dur,level){const o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,now+at);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),now+at+dur);voice(o,at,dur,level);}
    function noise(at,dur,freq,level,type='bandpass'){
      const source=ac.createBufferSource(),filter=ac.createBiquadFilter();nodes.push(filter);
      const buffer=cachedSamples(ac,['noise',at,dur,freq].join(':'),dur,function(data){
      let seed=7919+Math.round(at*1000+freq);for(let i=0;i<data.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;data[i]=(seed/2147483648-1);}
      });
      source.buffer=buffer;filter.type=type;filter.frequency.setValueAtTime(freq,now+at);filter.frequency.exponentialRampToValueAtTime(Math.max(100,freq*.45),now+at+dur);filter.Q.value=.75;
      const gain=voice(source,at,dur,level,.012);source.disconnect();source.connect(filter);filter.connect(gain);
    }
    // Physical textures follow each score's existing motion beats. These replace
    // shared synth chords; Jorge retains his established sea score unchanged.
    const themes={
 '77':'canyon','100':'ice','bh18':'stone',
 'bh17':'stone',
      '15':'harp','34':'dance',
      '55':'space','85':'specter','122':'spirit-breath','bh15':'tactical','36':'chain','bh02':'mechanism','bh08':'chuckle','57':'mechanism','12':'wing','23':'harp',
      '41':'glass','89':'ice',
      '35':'blade','88':'ice','11':'parchment',
      '10':'implosion','19':'river','bh12':'garden',
      'bh07':'circuit','bh11':'parchment','03':'wood','04':'chain','07':'engine','08':'glitch',
      '13':'writing','14':'blade','17':'glass','21':'chain','22':'circuit','27':'parchment','29':'wing','30':'blade',
      '38':'sizzle','39':'rope','40':'forge','43':'origami','45':'wind','48':'space','51':'cloth','56':'blade','61':'rifle',
      '66':'stamp','67':'eraser','81':'dough','82':'ice','83':'stone','84':'flutter','86':'fireworks','87':'ukulele',
      '90':'net','99':'balance','bh01':'sailing','bh04':'selva-vortex','bh05':'origami','bh06':'mechanism','bh09':'blade',
      'bh10':'chauffeur','bh13':'coin','bh14':'stamp','bh16':'blade','bh19':'charge','bh20':'wing','bh21':'sand','bh22':'harp'
    };
    const preserveOriginal=['06','27','84','86','45','29'].includes(String(id));
    // Only these non-Carpathian cards receive the new material voices. The
    // existing scores, generators and mix for IDs 80–100 stay untouched.
    const diverseThemes={'03':'woodblock','08':'radio','13':'pencil','15':'plucked','21':'ratchet','34':'mallet','40':'anvil','48':'sonar','bh06':'relay','bh13':'coins','43':'projector','38':'griddle','67':'chalkwipe','66':'sketch','bh14':'diplomatic','07':'diesel'};
    const theme=preserveOriginal || String(id)==='21'?null:(diverseThemes[String(id)] || themes[String(id)]);
    const materialGain={projector:1.4,griddle:1.7,chalkwipe:1.7,sketch:1.6,diplomatic:1.5,diesel:1.3,heartbeat:1.4,woodblock:1.5,radio:1.8,pencil:2.5,plucked:1.4,ratchet:2,mallet:1.4,anvil:1.2,sonar:1.3,coins:2,relay:2,dance:2.5,specter:2.5,chuckle:3,garden:3,writing:4,eraser:4,cloth:3.8,circuit:5,charge:5,origami:2.2,parchment:2.5,wind:2.2,flutter:3.3,rope:2.3,net:2.3,dough:2.1,sailing:2.5,maelstrom:2.2,wing:1.7,engine:1.5,chauffeur:2.2,chain:1.8,blade:1.4,sizzle:2,sand:1.8,glitch:2,rifle:1.3,wood:1.4};
    if(theme)out.gain.setValueAtTime(Math.min(1,volume)*.72*(materialGain[theme]||1)*(String(id)==='77'?1.8:1),now);
    function materialVoice(material,at,dur,f,level,role){
      dur=Math.min(dur,(longBlade?3:1.94)-at);if(dur<=0)return;
      const source=ac.createBufferSource(),buffer=cachedSamples(ac,['material',material,at,dur,f,role].join(':'),dur,function(data){
      let seed=1337+Math.round(at*999+f),low=0,previous=0,phase=0,waterBand=0;
      const tonal=['glass','ice','ukulele','harp','coin','balance','mechanism','forge','space'].includes(material);
      for(let i=0;i<data.length;i++){
        const sec=i/ac.sampleRate,u=sec/dur;seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        const n=seed/2147483648-1;low=low*.985+n*.015;const high=n-previous;previous=n;
        phase+=Math.PI*2*f/ac.sampleRate;
        const strike=Math.exp(-sec*38),swell=Math.sin(Math.PI*u),flutter=.2+.8*Math.sin(sec*Math.PI*(material==='flutter'?28:7))**2;
        let sample=0;
        if(material==='projector'){
          const shutter=Math.exp(-((sec*24)%1)*18);
          sample=(high*.26+Math.sin(sec*2*Math.PI*110)*.16)*shutter*swell+low*.45*swell;
        }else if(material==='griddle'){
          const spit=Math.max(0,n-.72)*Math.sin(sec*117)**8;
          sample=(high*.18+n*.12+spit*.8)*swell+low*.8*swell;
        }else if(material==='chalkwipe'){
          const wipe=role==='scratch'||role==='wind';
          sample=wipe?(high*.22+low*1.4)*swell*(.35+.65*Math.sin(sec*29)**2)
            :(Math.sin(sec*2*Math.PI*740)*.22+high*.22)*Math.exp(-sec*42);
        }else if(material==='sketch'){
          sample=(high*.23+n*.12)*swell*(.12+.88*Math.sin(sec*51)**12);
          if(role==='hit'||role==='chord')sample+=Math.sin(sec*2*Math.PI*185)*.32*Math.exp(-sec*28);
        }else if(material==='diplomatic'){
          sample=role==='paper'?(high*.21+low*.6)*swell:
            (Math.sin(sec*2*Math.PI*95)*.42+low*2+high*.12)*Math.exp(-sec*24);
        }else if(material==='diesel'){
          const piston=.3+.7*Math.sin(sec*2*Math.PI*19)**6;
          sample=(Math.sin(sec*2*Math.PI*53)*.3+Math.sin(sec*2*Math.PI*107)*.1+low*1.1)*piston*swell;
          if(role==='hit')sample+=n*.12*strike;
        }else if(material==='heartbeat'){
          const beat=Math.exp(-sec*25)+.55*Math.exp(-Math.abs(sec-.13)*48);
          sample=Math.sin(sec*2*Math.PI*(58-15*u))*.5*beat+low*.5*beat;
        }else if(material==='woodblock'){
          sample=(Math.sin(phase*.65)*.65+Math.sin(phase*1.47)*.23)*Math.exp(-sec*28)+low*2*strike;
        }else if(material==='radio'){
          const gate=Math.floor(sec*23)%3!==0?1:.08;
          sample=(Math.sin(phase*(1+.16*Math.floor(sec*18)))*.27+high*.14)*gate*Math.exp(-sec*6);
        }else if(material==='pencil'){
          sample=high*.42*(.1+.9*Math.sin(sec*37)**12)*swell+Math.sin(phase*2.1)*.08*strike;
        }else if(material==='plucked'){
          sample=(Math.sin(phase)*.45+Math.sin(phase*2)*.2+Math.sin(phase*3)*.08)*Math.exp(-sec*10)+high*.12*strike;
        }else if(material==='ratchet'||material==='relay'){
          const pulse=Math.exp(-((sec*(material==='ratchet'?19:8))%1)*24);
          sample=(high*.3+Math.sin(phase*1.73)*.25)*pulse*Math.exp(-sec*5)+Math.sin(phase*.25)*.22*strike;
        }else if(material==='mallet'){
          sample=(Math.sin(phase)*.5+Math.sin(phase*2.76)*.22+Math.sin(phase*5.4)*.08)*Math.exp(-sec*9);
        }else if(material==='anvil'){
          sample=(Math.sin(phase)*.35+Math.sin(phase*2.41)*.25+Math.sin(phase*5.17)*.13)*Math.exp(-sec*7)+n*strike*.3;
        }else if(material==='sonar'){
          sample=Math.sin(phase*(1+.07*u))*.55*Math.exp(-sec*5)*Math.min(1,sec*90);
        }else if(material==='coins'){
          sample=(Math.sin(phase*2.3)*.28+Math.sin(phase*3.91)*.2)*Math.exp(-sec*18)+high*.18*strike;
        }else if(material==='dance'){
          sample=(Math.sin(phase)+Math.sin(phase*2)*.28+Math.sin(phase*3)*.13)*.28*swell*(.7+.3*Math.sin(sec*18));
          sample+=low*2*Math.exp(-sec*22);
        }else if(material==='spirit-breath'){
          const drift=Math.sin(phase*(1+.08*u))*.15;
          sample=role==='veil'?low*1.5*swell
            :role==='spirit-rise'?drift*swell
            :(Math.sin(phase)*.085+low*.18)*swell;
        }else if(material==='specter'){
          // A breathy, detuned voice rises through the ritual circle; the seal
          // resolves as a soft bell without a percussive hit.
          const drift=Math.sin(phase*(.70+.035*Math.sin(sec*8)))*.21
            +Math.sin(phase*.707+Math.sin(sec*6)*1.3)*.13;
          sample=(drift+low*3.6+high*.045)*swell*(role==='spirit-rise'?1.2:.75);
          if(role==='seal')sample+=Math.sin(phase*1.94)*.32*Math.exp(-sec*5.5);
        }else if(material==='tactical'){
          const pulse=Math.exp(-sec*(role==='marker'?24:5));
          const body=Math.sin(phase*.56)*.22+Math.sin(phase*1.49)*.13;
          sample=(body+high*.085)*pulse;
          if(role==='converge')sample+=(Math.sin(phase*(.43+.22*u))*.25+low*3.1)*swell;
          if(role==='seal')sample+=Math.sin(phase*.52)*.32*Math.exp(-sec*6);
        }else if(material==='chuckle'){
          const pulse=Math.sin(sec*Math.PI*8)**4;
          sample=(Math.sin(phase*(1-.25*u))*.32+Math.sin(phase*2.07)*.12+n*.09)*pulse*swell;
        }else if(material==='implosion'){
          const suction=Math.sin(sec*Math.PI*2*(f+130*u));
          sample=role==='hit'?(Math.sin(sec*Math.PI*2*62)*.55+low*3)*Math.exp(-sec*13):(suction*.22+low*3+n*.08)*swell;
          if(role==='crack')sample+=high*.28*Math.exp(-sec*24);
        }else if(material==='river'){
          sample=(low*3.5+n*.11)*swell*(.55+.45*Math.sin(sec*11)**2);
          if(role==='ping')sample+=Math.sin(phase*(1-.32*u))*.29*Math.exp(-sec*17);
        }else if(material==='garden'){
          sample=(high*.12+n*.15)*swell*(.25+.75*Math.sin(sec*36)**6);
          sample+=Math.sin(phase*(1+.12*u))*.14*swell;
          if(role==='ping')sample+=Math.sin(phase*2)*.2*Math.exp(-sec*13);
        }else if(['origami','parchment','writing','eraser','cloth','rope','net','dough'].includes(material)){
          const rough=material==='origami'?21:material==='writing'?47:material==='eraser'?34:material==='cloth'?8:material==='dough'?12:18;
          sample=(high*.23+n*.18)*(.15+.85*Math.sin(sec*Math.PI*rough)**8)*swell;
          if(['dough','parchment','origami'].includes(material))sample+=Math.sin(sec*(Math.PI*2)*(material==='dough'?105:260))*strike*.2;
          if(material==='net'||material==='rope')sample+=low*2.5*swell+Math.sin(phase*.3)*Math.exp(-sec*12)*.1;
        }else if(['wing','flutter','wind','sand','sailing','maelstrom'].includes(material)){
          sample=(low*4.2+n*.17)*swell*(material==='wing'||material==='flutter'?flutter:1);
          if(material==='wing')sample+=Math.sin(sec*(Math.PI*2)*75)*Math.exp(-sec*15)*.23;
          if(material==='sand')sample+=high*.17*Math.sin(sec*53)**10;
          if(material==='sailing'||material==='maelstrom')sample+=Math.sin(phase*(1-u*.6))*.08*swell;
        }else if(material==='chauffeur'){
          // Smooth luxury-car glide with no sharp transient that could read as gunfire.
          sample=(Math.sin(phase*.55)*.18+Math.sin(phase*1.1)*.08+low*1.7)*swell;
          if(role==='ping'||role==='chord')sample+=Math.sin(phase*4)*.16*Math.exp(-sec*5);
        }else if(['blade','chain','rifle','fireworks','stone','stamp','engine','sizzle'].includes(material)){
          if(material==='blade')sample=n*.25*swell+(.28*Math.sin(phase)+.12*Math.sin(phase*2.71))*Math.exp(-sec*8);
          if(material==='chain')sample=(Math.sin(phase)+.5*Math.sin(phase*2.76)+.3*Math.sin(phase*4.1))*.23*Math.exp(-sec*11)+high*.12*strike;
          if(material==='rifle')sample=high*.43*strike+Math.sin(sec*(Math.PI*2)*83)*Math.exp(-sec*18)*.42+low*3*Math.exp(-sec*9);
          if(material==='fireworks')sample=(n*.4+low*3)*Math.exp(-sec*7)+high*.32*Math.sin(sec*107)**24*(1-u);
          if(material==='stone'||material==='stamp')sample=low*4*Math.exp(-sec*9)+Math.sin(sec*(Math.PI*2)*(material==='stone'?74:155))*Math.exp(-sec*20)*.4;
          if(material==='engine')sample=low*3+(.21*Math.sin(sec*(Math.PI*2)*(55+30*u))+.1*n)*(.3+.7*Math.sin(sec*(Math.PI*2)*13)**6);
          if(material==='sizzle')sample=high*.25*swell+n*.3*Math.sin(sec*137)**20;
        }else if(material==='selva-vortex'){
          waterBand+= (n-waterBand)*(.035+.20*u);
          if(role==='vortex'){
            // Accelerating foam around the four spiral arms, opening into the burst.
            const orbit=.42+.58*Math.sin(2*Math.PI*(2*sec+2.2*sec*sec))**2;
            sample=(waterBand*.85+low*2.3)*orbit*swell;
          }else{
            const impact=Math.exp(-sec*8);
            sample=(low*3+waterBand*.65)*Math.exp(-sec*3.5)
              +Math.sin(2*Math.PI*(74*sec-20*sec*sec))*.32*impact;
          }
        }else if(material==='canyon'){
          // Soft continuous water, bright eddies and diffuse reflections; no chime.
          waterBand+=(n-waterBand)*.12;
          const flow=(low*2.6+waterBand*.32)*swell;
          const eddy=(waterBand*.75+low*1.4)*Math.exp(-sec*5);
          const reflection=sec>.19?waterBand*.20*Math.exp(-(sec-.19)*6):0;
          sample=role==='water'?eddy+reflection:flow*(.78+.22*Math.sin(sec*9));
        }else if(tonal){
          const harmonics=material==='ukulele'?[1,2,3,4,5]:material==='harp'?[1,2,3,6]:material==='space'?[1,1.004,1.501]:[1,2.76,4.08];
          harmonics.forEach((h,j)=>{sample+=Math.sin(phase*h)*Math.exp(-sec*(material==='ukulele'?6+j*3:2+j*3))*.38/(j+1);});
          sample+=n*strike*(material==='ukulele'?.16:.05);
          if(material==='ice')sample+=high*.15*Math.exp(-sec*35);
        }else if(material==='wood')sample=Math.sin(phase)*Math.exp(-sec*19)*.4+low*3*strike;
        else { // Digital clocks, relay closures and charging arcs.
          const step=Math.floor(sec*24)%4,base=material==='charge'?1+u*2:1+step*.25;
          sample=Math.sin(phase*base)*.2+Math.sin(phase*base*2.01)*.07+n*.08;
          sample*=material==='glitch'?(Math.floor(sec*45)%3===0?0:1):swell;
        }
        data[i]=Math.tanh(sample*1.6)*Math.min(1,u*70)*Math.min(1,(1-u)*50);
      }
      });
      source.buffer=buffer;
      if(material==='canyon'||material==='selva-vortex'){
        // The samples contain their full motion envelope. Avoid exponential decay
        // here, which would silence the spiral before its visible burst.
        const gain=ac.createGain(),pan=ac.createStereoPanner();nodes.push(source,gain,pan);sources.push(source);
        gain.gain.setValueAtTime(level*.65,now+at);
        gain.gain.setValueAtTime(0,now+at+dur);
        pan.pan.setValueAtTime(role==='water'?-.45:0,now+at);
        pan.pan.linearRampToValueAtTime(role==='water'?.45:0,now+at+dur);
        source.connect(gain);gain.connect(pan);pan.connect(out);
        source.start(now+at);source.stop(now+at+dur+.01);
      }else voice(source,at,dur,level,.004);
    }

    // A continuous moving texture swells into the visual's main action and
    // breathes with repeating motion. Its filter opens, then settles at release.
    const profile=String(id)==='46'?null:motion[String(id)];
    if(profile){
      const [material,pitch,peak,pulses,pan]=profile;
      const source=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain(),stereo=ac.createStereoPanner();
      nodes.push(source,filter,gain,stereo);sources.push(source);
      const buffer=cachedSamples(ac,['motion',material,pitch].join(':'),1.98,function(data){
      let seed=3203,low=0;
      for(let i=0;i<data.length;i++){
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;const white=seed/2147483648-1,sec=i/ac.sampleRate;low=low*.96+white*.04;
        const harmonic=Math.sin(sec*pitch*Math.PI*2)+.27*Math.sin(sec*pitch*2.013*Math.PI*2);
        data[i]=material==='glass'?harmonic*.34+white*.035:material==='electric'?harmonic*.27+white*.2:material==='chauffeur'?low*1.65+harmonic*.1:material==='engine'||material==='stone'?low*2.4+harmonic*.16:material==='steel'?white*.48+harmonic*.14:material==='surf'?low*2.7+white*.16:white*.65;
      }
      });
      source.buffer=buffer;filter.type=['glass','engine','chauffeur','stone','surf'].includes(material)?'lowpass':'bandpass';filter.Q.value=material==='steel'?1.8:.7;
      const curve=new Float32Array(121),frequencies=new Float32Array(121),pans=new Float32Array(121);
      for(let i=0;i<curve.length;i++){
        const t=i/(curve.length-1),rise=Math.sin(Math.min(1,t/peak)*Math.PI/2),release=t<peak?1:Math.pow(Math.max(0,1-(t-peak)/(1-peak)),.9);
        const pulse=.36+.64*Math.pow(.5-.5*Math.cos(t*Math.PI*2*pulses),material==='wing'?2:1);
        curve[i]=(theme?.12:.34)*rise*release*pulse;frequencies[i]=Math.max(100,pitch*(material==='glass'?5:3)*(1+2.8*rise*release));pans[i]=pan*Math.sin((t-.5)*Math.PI);
      }
      curve[0]=curve[curve.length-1]=0;gain.gain.setValueCurveAtTime(curve,now,1.98);filter.frequency.setValueCurveAtTime(frequencies,now,1.98);stereo.pan.setValueCurveAtTime(pans,now,1.98);
      source.connect(filter);filter.connect(gain);gain.connect(stereo);stereo.connect(out);source.start(now);source.stop(now+1.985);
    }
    for(const [kind,at,dur,f] of score){
      if(kind==='chain-link'){
        [1,2.41,4.17].forEach((ratio,j)=>tone('sine',f*ratio,f*ratio*.94,at,dur,.19/(j+1)));
        noise(at,Math.min(.075,dur),2800,.15,'highpass');
        continue;
      }
      if(kind==='anne-plan'){
        noise(at,dur,f,.13,'bandpass');
        tone('sine',520,640,at,.12,.10);
        tone('sine',640,780,at+.12,.13,.10);
        continue;
      }
      if(kind==='anne-leap'){
        // Cubic easing puts the top of the visual arc about .16s into the leap.
        tone('sine',f,f*2.2,at,.16,.15);
        tone('sine',f*2.2,f*.72,at+.16,dur-.16,.13);
        noise(at,dur,1350,.16,'bandpass');
        continue;
      }
      if(kind==='anne-land'){
        // A short wooden chess-piece tap, with a quiet low body.
        tone('sine',f,f*.55,at,dur,.38);
        tone('triangle',f*2.1,f*1.4,at,.065,.13);
        noise(at,.045,1900,.19,'bandpass');
        continue;
      }
      if(kind==='anne-resolve'){
        tone('sine',f,f,at,dur,.17);
        tone('sine',f*1.5,f*1.5,at+.055,dur-.055,.09);
        continue;
      }
      if(kind==='coronation-brass'){
        tone('triangle',f,f*1.015,at,dur,.22);
        tone('sine',f*2,f*2.03,at,dur*.8,.075);continue;
      }
      if(kind==='coronation-bell'){
        [1,2.03,2.89].forEach((n,j)=>tone('sine',f*n,f*n,at,dur*[1,.57,.36][j],[.30,.072,.042][j]));continue;
      }
      if(kind==='coronation-chord'){
        [1,1.5,2,3].forEach((n,j)=>tone('triangle',f*n,f*n*1.002,at+j*.018,dur-j*.018,.09));continue;
      }
      if(kind==='forge-sweep'){noise(at,dur,f,.22);tone('triangle',95,220,at,dur,.13);continue;}
      if(kind==='forge-strike'){tone('sine',130,48,at,.30,.58);[1,2.41,4.17].forEach((n,j)=>tone('sine',f*n,f*n*.985,at,dur/(1+j*.25),.27/(j+1)));noise(at,.08,1800,.20);continue;}
      if(kind==='forge-sparks'){for(let j=0;j<6;j++)noise(at+j*.063,.07,f+j*190,.11,'highpass');continue;}
      if(kind==='forge-star'){tone('sine',f,f,at,dur,.21);tone('sine',f*2,f*2,at,dur*.6,.07);continue;}
      if(kind==='surf'){noise(at,dur,f,.23,'lowpass');noise(at+.16,dur-.18,900,.10,'bandpass');continue;}
      if(kind==='frond'){noise(at,dur,f,.11,'highpass');continue;}
      if(kind==='pan'){[1,2,2.98].forEach((n,j)=>tone('sine',f*n*1.012,f*n,at,dur/(1+j*.4),.24/(1+j*2)));continue;}
      if(kind==='rally-rise'){tone('triangle',f,f*2.1,at,dur,.16);noise(at,dur,800,.18);continue;}
      if(kind==='rally-drum'){tone('sine',f*1.7,f*.60,at,dur,.62);noise(at,.10,650,.20,'lowpass');continue;}
      if(kind==='rally-brass'){[1,1.5,2].forEach((n,j)=>tone('triangle',f*n*.96,f*n,at+j*.018,dur-j*.018,.16/(1+j*.5)));continue;}
      if(kind==='glass-tick'){tone('sine',f,f*.99,at,dur,.18);tone('sine',f*2.7,f*2.68,at,dur*.5,.06);continue;}
      if(kind==='shell-tap'){tone('sine',f,f*.72,at,dur,.13);noise(at,Math.min(.07,dur),2100,.08,'highpass');continue;}
      if(kind==='eggshell'){for(let j=0;j<7;j++)noise(at+j*.042,.044,f+j*120,.13,'highpass');tone('triangle',460,240,at,dur,.09);continue;}
      if(kind==='shell-lift'){noise(at,dur,f,.12,'bandpass');tone('sine',310,390,at,dur,.055);continue;}
      if(kind==='paper-pin'){noise(at,.055,f,.12,'highpass');tone('triangle',f*.58,f*.32,at,dur,.075);continue;}
      if(kind==='firebolt'){noise(at,.21,f,.28,'highpass');tone('sawtooth',f,f*.18,at,dur,.14);tone('sine',220,82,at+.04,dur-.04,.11);continue;}
      if(kind==='clock-tick'){tone('triangle',f,f*.65,at,dur,.15);noise(at,.045,1500,.075,'highpass');continue;}
      if(kind==='clock-rewind'){tone('triangle',f*2,f*.5,at,dur,.18);noise(at,dur,720,.17,'bandpass');continue;}
      if(kind==='sand-flow'){noise(at,dur,f,.16,'highpass');for(let j=0;j<13;j++)noise(at+j*.095,.075,2400+j*67,.07,'highpass');continue;}
      if(kind==='sand-settle'){noise(at,dur,f,.16);continue;}
      if(kind==='hourglass-bell'){tone('sine',f,f,at,dur,.25);tone('sine',f*2.76,f*2.76,at,dur*.6,.07);continue;}
      if(kind==='fuse'){noise(at,dur,f,.24,'highpass');for(let j=0;j<11;j++)noise(at+j*.08,.035,3300+j*53,.1,'highpass');continue;}
      if(kind==='blast'){tone('sine',110,34,at,dur,.72);noise(at,.2,2100,.45);noise(at+.02,dur-.03,340,.5,'lowpass');continue;}
      if(kind==='debris'){for(let j=0;j<5;j++){noise(at+j*.075,.07,f+j*210,.16,'highpass');tone('sine',420+j*97,200+j*37,at+j*.075,.12,.07);}continue;}
      if(kind==='blade'){noise(at,dur,f,.18,'highpass');tone('sine',1280,1130,at+.05,.28,.07);continue;}
      if(kind==='drop'){tone('sine',f*1.7,f*.35,at,dur,.34);noise(at,.045,650,.14,'lowpass');continue;}
      if(kind==='royal'){
        tone('triangle',f*.99,f,at,dur,.24);
        tone('sine',f*1.5,f*1.5,at+.015,dur-.015,.16);
        tone('sine',f*.5,f*.5,at,dur,.22);continue;
      }
      if(kind==='crown'){
        [1,2,3.01].forEach((n,j)=>tone('sine',f*n,f*n,at+j*.009,dur-j*.009,.27/(j+1)));
        tone('triangle',196,196,at,.66,.15);continue;
      }
      if(theme){materialVoice(theme,at,dur,f,.8,kind);continue;}
      if(kind==='lunar-chime'){tone('sine',f,f,at,dur,.3);tone('sine',f*2.002,f*2,at+.015,dur*.7,.075);tone('sine',f*.5,f*.5,at,dur,.045);}
      else if(kind==='hit'){tone('sine',f*2.4,f*.6,at,dur,.8);noise(at,Math.min(.14,dur),900,.3,'lowpass');}
      else if(kind==='crack'){noise(at,dur,f,.9);tone('triangle',210,65,at,dur,.36);}
      else if(kind==='metal'){[1,2.76,4.08].forEach((n,j)=>tone('sine',f*n,f*n*.985,at,dur,.43/(j+1)));noise(at,.06,3100,.2);}
      else if(kind==='chord'){[1,1.25,1.5,2].forEach((n,j)=>tone(j?'sine':'triangle',f*n,f*n,at+j*.022,dur-j*.022,.27/(1+j*.3)));}
      else if(kind==='ping'){tone('sine',f,f,at,dur,.5);tone('sine',f*2.01,f*2,at,dur*.6,.15);}
      else if(kind==='rise'){tone('triangle',f,f*3,at,dur,.3);noise(at,dur,1100,.22);}
      else if(kind==='rumble'){tone('sawtooth',f,f*.6,at,dur,.15);tone('sine',f*.7,40,at,dur,.38);noise(at,dur,280,.38,'lowpass');}
      else if(kind==='glitch'){for(let j=0;j<5;j++)tone('square',f*(1+j%3),f*(j%2?2:.6),at+j*.04,.065,.16);}
      else if(kind==='water'){noise(at,dur,f,.65,'lowpass');for(let j=0;j<4;j++)tone('sine',370+j*120,160+j*70,at+j*.085,.18,.19);}
      else if(kind==='scratch'){for(let j=0;j<5;j++)noise(at+j*.075,.12,f+j*170,.33);}
      else if(kind==='paper'){noise(at,dur,f,.65);noise(at+.035,dur*.7,f*1.8,.28,'highpass');}
      else if(kind==='wind')noise(at,dur,f,.66);
    }
    // Small, deliberately placed secondary contacts follow multipart artwork.
    // Times are seconds (the visual t is normalized over two seconds).
    const contacts={
      '07':[.32,.54,.76,1.02,1.26], '13':[.22,.37,.52,.67,1.02,1.3],
      '14':[.97,1.07,1.17,1.27], '17':[.28,.44,.6,.76,.92,1.08,1.24],
      '21':[.89,1.02,1.19,1.4], '38':[.48,.65,.83,1.02],
      '43':[.24,.42,.62,.84,1.22], '56':[1.05,1.18,1.31],
      '61':[.86,.95,1.04,1.22,1.29,1.36], '66':[.59,.79,.99],
      '67':[.66,.76,.86,.96,1.06,1.16,1.48], '81':[.31,.43,.55,.67,.79,.91,1.25],
      '83':[.35,.51,.67,.83,1.3], '87':[1.00,1.063,1.125,1.188,1.251,1.314,1.377,1.47,1.54,1.61],
      '90':[.34,.46,.58,.7,.82,.94,1.24], 'bh06':[.39,.83,1.25],
      'bh13':[.57,.79,1.01,1.48], 'bh14':[.7,1.03,1.18,1.33],
      'bh16':longBlade?[.42,.82,1.22,1.62,2.02,2.42]:[.42,.82,1.22], 'bh19':[.46,.6,.74,.88,1.02],
      'bh20':[.31,.64,.97,1.3,1.63], 'bh22':[.58,.86,1.18,1.47]
    }[String(id)]||(preserveOriginal?[.47,.89,1.37]:[]);
    cueLevel=.28;
    (String(id)==='21'?[]:contacts).forEach((at,i)=>{
      const material=profile?.[0],f=(profile?.[1]||330)*(1+(i%4)*.19);
      if(theme){materialVoice(theme,at,.17,f,.5,'contact');return;}
      if(id==='87'){tone('triangle',[392,494,587,659,784,880,988][i%7],f,at,.22,.52);}
      else if(material==='paper'||material==='sand')noise(at,.085,f*1.8,.55,'highpass');
      else if(material==='wing')noise(at,.22,750+i%3*250,.75,'lowpass');
      else if(material==='surf'){noise(at,.19,1300,.48);tone('sine',f*2,f,at,.2,.24);}
      else{tone('sine',f*2.02,f*2,at,.22,.46);noise(at,.055,2100,.3);}
    });
    let stopped=false;
    return {duration:endTime,stop(){if(stopped)return;stopped=true;for(const s of sources)try{s.stop();}catch(e){}for(const n of nodes)try{n.disconnect();}catch(e){}}};
  }
  function play(id){
    try{
      const master=typeof _masterVol==='number'?_masterVol:1,sfx=typeof _sfxVol==='number'?_sfxVol:.8;
      if(master<=0||sfx<=0||document.hidden||typeof getAudioCtx!=='function'||typeof getSfxBus!=='function')return null;
      const dylan=String(id)==='29';
      const media=approvedMedia[dylan && window.FateCutTiming?.ms===2000 ? '29-short' : String(id)];
      if(media && (dylan || media.readyState>=2)){
        const audio=media.cloneNode();
        audio.volume=Math.min(1,master*sfx*(mediaTrim[id]??.92));
        audio.currentTime=0;
        let stopped=false;
        let watchdog;
        const stop=()=>{if(stopped)return;stopped=true;clearTimeout(watchdog);audio.pause();audio.currentTime=0;document.removeEventListener('visibilitychange',hidden);window.removeEventListener('pagehide',stop);};
        const hidden=()=>{if(document.hidden)stop();};
        document.addEventListener('visibilitychange',hidden);
        window.addEventListener('pagehide',stop,{once:true});
        audio.addEventListener('ended',stop,{once:true});
        audio.addEventListener('error',stop,{once:true});
        watchdog=setTimeout(stop,Math.max(5000,(Number.isFinite(media.duration)?media.duration:10)*1000+2000));
        audio.play().catch(stop);
        // Visual completion releases ownership; it must not truncate the WAV tail.
        return {stop,finish(){}};
      }
      const ac=getAudioCtx(),sound=schedule(ac,getSfxBus(ac).input,id,master*sfx);if(!sound)return null;
      let timer;const stop=()=>{clearTimeout(timer);document.removeEventListener('visibilitychange',hidden);window.removeEventListener('pagehide',stop);sound.stop();};
      const hidden=()=>{if(document.hidden)stop();};document.addEventListener('visibilitychange',hidden);window.addEventListener('pagehide',stop,{once:true});
      // Oscillators stop on their authored envelopes; disconnect after the tail.
      const end=Number.isFinite(sound.duration)?sound.duration:Math.max(2,...(cues[String(id)] || []).map(c=>Number(c[1])+Number(c[2])));
      timer=setTimeout(stop,(end+1)*1000);return {stop,finish(){}};
    }catch(e){return null;}
  }
  window.FateApprovedActivationSfx={play,schedule,handles:id=>Object.hasOwn(cues,String(id)),ids:Object.keys(cues)};
})();
