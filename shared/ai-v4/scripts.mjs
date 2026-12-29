// Each row is a primary line, an independent recovery line, then priority
// acquisitions. + same zone as first, ~ adjacent to prior, / second zone,
// ! safe row, ^ opponent concentration, > unrestricted. See director.mjs.
const lines=`
iron_orchard 73>124/11 68>11+18 124 11 68 73
grey_tide 73>35+05+22+12 35>64>47 35 73 22 64
blind_crossing 61>126>137 ^16>47>32 61 126 137 60
northbound 13>11+59 124/11+18 11 13 59 09
walled_garden !124+bh22+33 11+18+16 124 bh22 73 11
banked_fire 35+05+22+12 35>47>33 35 22 12 05
night_watch ^10+39+50 61>18>16 10 39 61 50
white_pines 126>122>47 73>124/18 126 122 124 73
harbour_lights 110>35>47 11+18+68 110 35 73 11
last_tram bh02+40+27 73>124/18 bh02 40 27 32
low_cloud 61>126>137 124>33>47 126 137 61 124
redoubt 13>11+59 ^10+16+18 11 59 13 10
salt_wind 110>138+27 73>124>18 110 138 09 27
winter_wheat 86+89+91 124>18>16 89 86 09 124
beacon_hill 124~bh07+18 61>16>32 124 bh07 68 73
glass_river 61>124/11 11+18+47 124 11 61 68
day_patrol 35+05+22 73>124/18 35 22 05 124
high_meadow !124+bh22+33 11+59+68 bh22 124 11 59
night_shift 126>137>18 61>16>32 126 137 61 09
turning_point 11+59+13 73>124/18 11 13 59 124
breakwater ^10+16+18 73>124>47 10 124 61 73
whiteout 61>126>114 67>124>bh01 61 126 114 67
late_harvest 13>11+59 124/11+18 11 13 59 18
black_ice ^10+31+50 11+18/124 10 11 124 50
rolling_thunder 73>35+05+22 35>64>47 35 73 64 22
lost_signal 61>126>122 114>124>18 126 122 61 114
ember_coast 35+12+05+22 35>64/124 35 12 64 73
floodplain bh02+27+32+11 124/11+16 bh02 27 11 32
scarlet_letter 61>56>114 ^10+16+18 61 56 10 114
alpine_pass 73>124+22 ^31>61>18 124 73 22 61
knights_errant 124~bh07+18 ^10+16+32 124 bh07 73 10
radio_silence 67>114>18 61>124>bh01 67 114 61 124
east_wind 13>11+59 ^10+16+56 11 59 10 56
cold_front 126>137>114 61>124>18 126 137 114 61
golden_mile !124+bh22+33 61>18>16 124 bh22 73 61
iron_curtain ^10+39+31+50 124/10+18 10 39 50 124
ring_road bh02+40+27+32 11+59+18 bh02 40 27 11
hollow_reed 11+13+18 61>114>124 11 13 114 124
quiet_harbour 126>122>22 73>124+22 126 122 124 22
firebreak 73>35+22>64 67>124>47 35 73 64 22
bell_tower ^10+16+114 13>11+32 10 11 13 61
cinder_lane 67>114>124 11+18+16 67 124 114 11
iron_meridian 61>126>114 73>124>47 126 61 124 73
blue_ribbon 67>126>50 73>124>114 67 126 124 50
sparrow_line 67>35>64 35+22>47 35 67 22 64
kingfisher 73>124+22 11+114+18 124 22 11 73
first_light 67>bh01+22 61>31>18 67 bh01 22 61
rose_window ^10+16+50 73>124>47 10 124 13 50
north_star 126>122>137 73>124>114 126 122 137 124
rookery 35+05>64 122>124>47 35 64 05 122
long_winter 61>114>18 ^10+16/124 61 124 10 114
broken_arrow 11+114+18 67>124>50 11 67 124 114
afterglow 126>114>18 73>124>47 126 124 73 61
high_noon 67>126>122 61>114>18 126 122 67 61
firewatch 35+05+22>64 67>114>18 35 22 64 73
crescent_bay 11+13+22 ^61>50>16 11 13 22 73
mill_race 61>67>bh01 67+22>31 61 67 bh01 22
summer_rain 73>124/10 ^10+16+114 124 10 73 13
dark_horse 126>137>47 73>124>18 126 137 124 61
keystone 35+05+22>50 73>124>122 35 22 05 122
oppression_old_elite ^109+36+114 61>117>115 109 36 114 61
ai_bubble_2026 bh19>bh13>27 73>124>69 bh19 bh13 27 124
infantry_havano 114>37>11 34+66+68 114 37 34 66
el_viaje !124+bh22+101+33 84>11+12 124 bh22 101 33
revolutionary_oaf 42>21+03 38+03>29 21 03 42 38
black_revolution 102>104>105 ^30+50>124 102 104 105 97
sunset_great_lakes !45+63+76 11+63+33 45 63 76 11
sad_tale 73>124>bh17 43+11+66 124 bh17 73 43
perez_stratagem 124+05+22 11~44+13 124 22 05 11
pierogi_barrage 124~bh07+81 bh01>bh06>62 124 bh07 81 bh06
real_estate ^17+14+04 48>124>49 17 14 04 48
no_cards_sleeve 88+99>72 13>71>67 88 99 72 13
snowball_fight 93>37>41 ^10+18>124 93 37 41 10
adjacency_agency bh11+01~44 bh12~01+bh22 01 bh11 44 bh12
classic_coordinators 15+19+57+11 19+23+59 15 19 57 11
marine_jake 18>38+03 67>124/11 38 03 18 67
indie_album bh19>87>124 73>124>bh06 87 bh19 124 73
test_of_time 46>95>bh20>bh25 73>124>27 46 bh20 95 bh25
public_wintertide 82>100>89 89>88>92 100 82 89 88
endless_sea 02+53+52 ^bh04+bh16+30 02 bh04 bh16 53
university_counterbattery bh08+bh23+67+18 56>79>124 bh08 67 bh23 18
`;
export const scripts=new Map(lines.trim().split('\n').map(line=>{
 const [name,main,backup,...seek]=line.split(' ');
 const parse=str=>[...str.matchAll(/([!^+~/>]?)([a-z0-9]+)/g)].map(([,link,id])=>({link,id}));
 return ['ai_'+name,{name,main:parse(main),backup:parse(backup),seek}];
}));
