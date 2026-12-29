// payoff | required sequence | preferred tutor | follow-through | fallback | last setup turn
// + shares the anchor's zone, / opens a second zone, ~ is orthogonal,
// ! requires the safe row, ^ contests enemy concentration, * activates.
const rows=`
iron_orchard split 124/11 68 18,16 73,124 12
grey_tide blade 35+22>64 06 05,12,47 35,47 14
blind_crossing freeze 126>137 06 61,16,47 61,32 14
northbound anthem 11+59+18 13 16,124 124,09 12
walled_garden shore !124>bh22 06 33,11,18 11,16 14
banked_fire protect 35+12 06 05,22,47 35,33 12
night_watch relocate ^10+39 06 50,31,16 61,18 15
white_pines revive 126>122 06 47,18 73,124 14
harbour_lights fish 110>35 06 47,11,18 11,68 12
last_tram draw bh02+40*40>27 68 32,124 40,32 12
low_cloud freeze 126>137 06 47,124,18 124,33 13
redoubt anthem 11+59 13 18,16 10,16 12
salt_wind bird 138+110 06 27,18,124 124,16 12
winter_wheat youth 89/124 06 18,16 124,86 10
beacon_hill radius 124~bh07 68 18,16,61 73,124 14
glass_river split 124/11 68 18,47,16 61,124 13
day_patrol boost 35+05+22 06 47,18 73,124 14
high_meadow shore !124>bh22 06 33,11,59 11,59 14
night_shift freeze 126>137 06 18,16,47 61,32 14
turning_point anthem 11+59+60 13 18,16,124 73,124 13
breakwater sweep ^10+16 60 18,47 73,124 13
whiteout deny 126>114 60 67,16,61 124,bh01 12
late_harvest anthem 11+59+18 13 16,124 124,60 12
black_ice weaken ^10+31 06 50,16,18 11,124 14
rolling_thunder blade 35+05>64 06 22,47,18 73,124 15
lost_signal revive 126>122 60 114,18,61 124,16 13
ember_coast blade 35+12>64 06 22,05 124,18 14
floodplain draw bh02+32>27 68 11,16,124 124,32 12
scarlet_letter sweep ^10+16 13 56,114,18 124,61 12
alpine_pass boost 124+22 06 31,16,18 61,124 12
knights_errant radius 124~bh07 68 18,16 10,32 14
radio_silence lock 67>114>18 60 61,16 124,bh01 11
east_wind anthem 11+59 13 16,18,67 10,56 11
cold_front freeze 126>137 06 114,18 61,124 13
golden_mile shore !124>bh22 06 33,61,18 73,124 14
iron_curtain relocate ^10+39 06 31,50,16 124,18 15
ring_road draw bh02+40*40>32 68 27,11,59 11,18 12
hollow_reed anthem 11+114+18 13 16,124 61,124 11
quiet_harbour revive 126>122 60 22,47,18 124,22 13
firebreak blade 35+22>64 06 47,67 124,16 14
bell_tower sweep ^10+16 13 114,61 11,32 12
cinder_lane anthem 11+114+18 06 67,16 73,124 11
iron_meridian deny 126>114 60 47,18,61 73,124 12
blue_ribbon deny 67>126>114 60 50,18 73,124 12
sparrow_line blade 35+22>64 60 67,47,18 73,124 14
kingfisher boost 124+22 06 11,114,18 61,11 13
first_light boost bh01+22 27 31,67,18 61,16 12
rose_window seal ^10+50 13 16,114,47 73,124 15
north_star revive 126>122 27 137,47,114 73,124 14
rookery blade 35+05>64 06 47,122 124,18 14
long_winter sweep ^10+16 13 114,18 73,124 13
broken_arrow anthem 11+114+18 60 50,67 124,16 12
afterglow deny 126>114 60 18,47 73,124 12
high_noon deny 67>126>114 60 122,18 61,16 13
firewatch blade 35+05>64 06 22,67,18 61,114 14
crescent_bay boost 11+22 13 18,50,16 61,32 12
mill_race boost bh01+22 06 31,114,67 61,18 12
summer_rain sweep ^10+16 13 114,47 73,124 14
dark_horse freeze 126>137 60 47,18,16 73,124 14
keystone boost 35+05+22 06 47,50 124,122 14
oppression_old_elite tax ^109+36 06 117,61,79 11,114 12
ai_bubble_2026 recycle bh19>bh13>27 06 13,61 73,124 12
infantry_havano copy 114>37 13 11,34,66 124,16 11
el_viaje convert 101+33 84 12,bh22 124,bh22 14
revolutionary_oaf double 21+03 29 42,13 38,03 16
black_revolution steal ^30+50 60 104,105 73,124 15
sunset_great_lakes colony !45+63+76 60 bh22,33 11,63 13
sad_tale momentum 124>bh17>43 48 11,66 124,18 14
perez_stratagem boost 124+05+22 13 11,44 61,16 14
pierogi_barrage radius 124~bh07 06 81,bh06 11,18 14
real_estate zoning ^14+17 48 04,49 73,124 15
no_cards_sleeve census 88+99 13 72,71,18 73,124 15
snowball_fight copy 93>37 84 41,10 73,124 12
adjacency_agency formation bh11+01~44 68 bh12,bh22 73,124 14
classic_coordinators chorus 15+19+11 68 57,23,59 11,59 14
marine_jake double 38*38+03 27 18,67 124,11 14
indie_album cascade bh19>87>124 60 bh06,32 73,124 13
test_of_time extend 46>bh20 06 95,bh25 73,124 17
public_wintertide snow 82>100 84 89,88 73,124 14
endless_sea expansion 02+53+52 27 30,bh16,bh04 11,31 12
university_counterbattery battery bh08+67+18 06 bh23,56 73,124 13
`;
export const objectives=new Map(rows.trim().split('\n').map(row=>{
 const [name,kind,code,tutor,follow,exit,until]=row.split(' ');
 const steps=[...code.matchAll(/([+!^~/*>]?)([a-z0-9]+)/g)].map(([,link,id])=>({link,id}));
 return ['ai_'+name,{name,kind,steps,tutor,follow:follow.split(','),exit:exit.split(','),until:+until}];
}));
