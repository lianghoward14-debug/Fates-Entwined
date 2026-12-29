// Ordered contingencies. A condition before ':' must hold now, not merely
// have happened earlier in the match. Each line uses only its own deck.
const rules=`
iron_orchard 11:11+18+16 wide:68>11+18 short:124/11
grey_tide danger:35+12>64 35:35+22+05>64 short:35>64>47
blind_crossing thin:126>137>47 crowded:16>61>126 dry:32>47
northbound wide:11+59+18 124:124/11+59 dry:27>13>11
walled_garden 124:124+bh22/11 danger:33>124+bh22 wide:11+18+16
banked_fire danger:33>35+12 35:35+22+05+12 short:47>35
night_watch 10:10+39+50 crowded:^10+31+16 dry:32>27
white_pines grave:122>47>18 thin:126>122>47 short:124>47
harbour_lights 35:35>47>18 wide:11+18+68 rich:35>110
last_tram 40:40>27>32 bh02:bh02+32+27 dry:27>124
low_cloud danger:33>124>47 thin:126>137 short:124>47
redoubt crowded:^10+16+18 wide:11+59+18 dry:13>11
salt_wind 138:138+27+110 rich:138+110+27 short:124>18
winter_wheat fading:124>18>16 early:89>86 short:124>16
beacon_hill 124:124~bh07+16 crowded:61>16>18 dry:32>27
glass_river wide:11+18+16 124:124/11+47 short:124>47
day_patrol 35:35+22+05 short:124>47 behind:124/35
high_meadow 124:124+bh22/11 wide:11+59+68 danger:33>124+bh22
night_shift thin:126>137>18 crowded:16>18>61 dry:32>27
turning_point 124:124/11+59 wide:11+59+18 dry:13>11
breakwater crowded:^10+16+18 short:124>47 dry:32>27
whiteout thin:126>114>67 dry:32>124 short:bh01>124
late_harvest wide:11+59+18 11:11+13+59 thin:124/11
black_ice crowded:^10+31+50 wide:11+18/124 short:124>50
rolling_thunder 35:35+22+05>64 short:35>64>47 behind:124/35
lost_signal grave:122>18>114 thin:126>122 short:124>18
ember_coast 35:35+22+12>64 behind:124/35 short:35>64
floodplain bh02:bh02+32+27+11 wide:11+32+16 dry:27>32
scarlet_letter crowded:^10+16+18 rich:56>61>114 short:124>16
alpine_pass 124:124+22>31 crowded:31>16>18 dry:32>27
knights_errant 124:124~bh07+16 crowded:^10+16+18 short:124/10
radio_silence rich:61>67>114 thin:114>18>124 short:bh01>124
east_wind wide:11+59+18 crowded:^10+16+56 dry:13>32
cold_front thin:126>137>114 rich:61>126>137 short:124>16
golden_mile 124:124+bh22+33 danger:33>124+bh22 short:124>16
iron_curtain 10:10+39+31+50 crowded:^10+16+18 short:124>50
ring_road bh02:bh02+32+27+11 40:40>27>32 wide:11+59+18
hollow_reed 11:11+13+114 rich:61>114>124 short:124>16
quiet_harbour grave:122+22>47 124:124+22>47 thin:126>122
firebreak 35:35+22>64 short:35>64>47 behind:124/35
bell_tower wide:11+13+32 crowded:^10+16+114 rich:61>10
cinder_lane wide:11+114+18 124:124/11 short:124>16
iron_meridian thin:126>114>47 rich:61>126>18 short:124>47
blue_ribbon thin:126>50>114 rich:61>67>126 short:124>50
sparrow_line 35:35+22>64 danger:67>35>64 short:35>64>47
kingfisher 124:124+22/11 wide:11+114+18 rich:61>124
first_light 67:67+22>31 rich:61>67>18 short:bh01+22
rose_window crowded:^10+16+50 dry:13>32 short:124>47
north_star grave:122>137>47 thin:126>137 short:124>47
rookery 35:35+05>64 grave:122>47 short:35>64>47
long_winter crowded:^10+16+114 rich:61>18>124 short:124/10
broken_arrow wide:11+114+18 124:124/11+50 short:124>50
afterglow thin:126>114>47 rich:61>126 short:124>47
high_noon thin:126>122>114 rich:61>67>126 dry:27>32
firewatch 35:35+22+05>64 rich:61>67>35 short:35>64
crescent_bay wide:11+13+22 11:11+22+18 short:22>50
mill_race 67:67+22>31 rich:61>67>114 short:bh01+22
summer_rain crowded:^10+16+114 dry:13>32 short:124>47
dark_horse thin:126>137>47 rich:61>126>137 short:124>47
keystone 35:35+22+05>50 grave:122+22>47 short:124>47
oppression_old_elite crowded:^36+109+114 rich:61>117>114 wide:11+114+117
ai_bubble_2026 bh13:27>06>13 dry:27>32 short:73>124
infantry_havano 114:114>37>11 wide:34+66+11 short:124/11
el_viaje 101:101+33+bh22 124:124+bh22+101 danger:33>124+bh22
revolutionary_oaf loaded:21+03 38:38+03>29 dry:13>42
black_revolution crowded:^30+50 early:102>105>104 short:124>50
sunset_great_lakes 45:45+63+76 danger:33>bh22 wide:11+63+33
sad_tale ahead:bh17>124>11 behind:73>124 wide:11+66+18
perez_stratagem 124:124+22+05 wide:11~44+05 dry:13>27
pierogi_barrage 124:124~bh07+81 wide:11+62+18 short:124>bh06
real_estate crowded:^14+04+17 early:17>48 short:124>16
no_cards_sleeve wide:88+99>72 thin:72>71>18 short:124>16
snowball_fight 93:93>37>41 crowded:^10+93+41 short:41>124
adjacency_agency bh11:bh11+01~44 01:01~44+bh11 behind:124/01~44
classic_coordinators 15:15+19+11+57 19:19+23+57 wide:11+59+19
marine_jake 38:38+03>18 thin:18>67>124 wide:11+18+58
indie_album 87:87>124 dry:27>32 short:73>124
test_of_time 46:46>95>bh20>bh25 short:124>bh25 dry:27>46
public_wintertide snow:100>89>88 fading:88>124 early:84>82>100
endless_sea 02:02+53+52 crowded:^bh04+30+31 wide:11+53+31
university_counterbattery bh08:bh08+67+18+bh23 rich:56>79>bh08 short:124>18
`;
export const branches=new Map(rules.trim().split('\n').map(row=>{
 const [name,...paths]=row.split(' ');
 return [name,paths.map(path=>{
   const [when,line]=path.split(':');
   return {when,line:[...line.matchAll(/([!^+~/>]?)([a-z0-9]+)/g)].map(([,link,id])=>({link,id}))};
 })];
}));
