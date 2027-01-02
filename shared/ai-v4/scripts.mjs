// Each row is a primary line, an independent recovery line, then priority
// acquisitions. + same zone as first, ~ adjacent to prior, / second zone,
// ! safe row, ^ opponent concentration, > unrestricted. See director.mjs.
const lines=`
sun_dial bh02+40>27 75>32>58 bh02 40 27 68 32
silent_majority 67>114>18 13>79>50 67 114 18 13 79
high_water_mark bh15+22+05 40>32>27 bh15 22 05 40
three_lanterns bh12~44+25 29>66+55 bh12 44 25 55
night_ferry 138+110+13 13>97>50 138 110 97 06
open_season 39+30+10 ^10+31+16 39 30 10 16
first_battalion 124>bh17>05 73>124+05+12 124 bh17 73 12
lantern_fleet 110+90>48 118>32>18 110 90 48 118 32
second_sunrise 126>122 73>124>42 126 122 124 69
painted_current 130+29+44 66+55+25 130 29 68 55 66
silent_calendar 126>137>97 13>71>18 126 137 71 69
empty_cathedral !136+12 02/33>54 136 12 08 33 50
last_bell 97>127>123 128+141>18 127 06 123 50 18
paper_trail 08+03 131>75>32 08 125 03 131
storm_dice 134+23+109 68>23+06 134 120 23 109
clockwork_orchard 46+106+141 46+05>33 46 106 141 33
copper_foundry 110+38+05 73>38+18 38 110 13 05 97
harbor_patrol ^30+50>28 36+60+16 30 50 13 36 16
ink_and_steel 40>75>27 131>75>32 40 27 48 03 131
island_relay 86+48+83 48>32>83 86 48 83 120 32
border_toll ^109+97>50 36+50>16 109 97 06 36 50
highland_chorus 19+57+bh05 23+19+05 57 19 68 23 bh05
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
winter_wheat 89/83+90 90+83>91 89 83 84 90 91
beacon_hill 61~bh07~55 73>61+16 bh07 61 68 55 16
glass_river 61>124/11 11+18+47 124 11 61 68
day_patrol 35+05+22 73>124/18 35 22 05 124
high_meadow !85>bh22+33 !bh01>bh22>33 bh22 85 48 33 12
night_shift 121>47+65 34+66+28 121 47 29 34 65
turning_point 11+59+13 73>124/18 11 13 59 124
breakwater ^10+16+18 73>124>47 10 124 61 73
whiteout 61>126>114 67>124>bh01 61 126 114 67
late_harvest 11+59+18 13>37+59 11 59 18 13 16
black_ice ^10+31>41 93>31>41 41 10 31 13 93
rolling_thunder 73>35+05+22 35>64>47 35 73 64 22
lost_signal 61>126>122 114>124>18 126 122 61 114
ember_coast 35+12+05+22 35>64/124 35 12 64 73
floodplain bh02+27+32+11 124/11+16 bh02 27 11 32
scarlet_letter 26>61>114 67>114>18 61 26 27 107 79
alpine_pass 73>124+22 ^31>61>18 124 73 22 61
knights_errant 124~bh07+18 ^10+16+32 124 bh07 73 10
radio_silence 67>114>18 61>124>bh01 67 114 61 124
east_wind 13>11+59 ^10+16+56 11 59 10 56
cold_front 126>137>114 61>124>18 126 137 114 61
golden_mile !124+bh22+33 61>18>16 124 bh22 73 61
iron_curtain ^10+39+31+50 124/10+18 10 39 50 124
ring_road 51>77+66 90>25+44 77 66 68 51 25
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
rose_window ^04+17>50 43+49>95 04 17 48 50 95
north_star 103+52>58 13>16>120 103 52 13 16 120
rookery 35+05>64 122>124>47 35 64 05 122
long_winter 61>114>18 ^10+16/124 61 124 10 114
broken_arrow 105>107>32 67>114>50 105 107 60 67 50
afterglow 23/bh09+03 73>23+12 bh09 23 68 03 12
high_noon bh18>72>28 42>70>28 bh18 72 06 28 70
firewatch 35+05+22>64 67>114>18 35 22 64 73
crescent_bay 131>bh13>75 73>131+05 131 75 48 32 94
mill_race 126>42>21 08>69>126 21 126 29 42 69
summer_rain 73>124/10 ^10+16+114 124 10 73 13
dark_horse 126>137>47 73>124>18 126 137 124 61
keystone 35+05+22>50 73>124>122 35 22 05 122
oppression_old_elite ^109+36>117 115>111>119 109 36 06 117 115
ai_bubble_2026 bh19>bh13>27 120>94>32 bh13 bh19 27 06 13
infantry_havano 114>37>79 34+66+16 114 37 13 34 66
el_viaje !101+33+bh22 84>12>58 101 33 84 12 bh22
revolutionary_oaf 42>21+03 38+03>29 21 03 42 38
black_revolution 102>105>104 ^30+50>97 102 30 50 60 104
sunset_great_lakes !45+63+76 40>32>30 45 63 76 60 bh22
sad_tale bh17>43+66 04>48>27 bh17 66 43 48 04
perez_stratagem 95+44+22 40>27>05 22 95 05 13 44
pierogi_barrage 81>62>bh06 90>30+16 81 62 06 90 bh06
real_estate ^14+17+04 49+48>27 17 14 48 04 49
no_cards_sleeve 88+99>72 13>71>67 72 88 99 13 71
snowball_fight 93>37>41 13>58>93 93 37 84 41 58
adjacency_agency bh11+01~44 bh12~01+bh22 01 bh11 44 68 bh12
classic_coordinators 15+19+57+23 19+23+24 15 19 23 68 57
marine_jake 18>38+03 13>58>18 38 03 27 18 12
indie_album bh19>87>55 07>60>32 87 bh19 60 55 66
test_of_time 46>95>bh20>bh25 48>27>95 46 bh20 06 95 bh25
public_wintertide 82>100>92 89>88>92 100 82 84 89 88
endless_sea 02+53+52 ^bh04+bh16+30 bh16 02 53 52 27
university_counterbattery bh08+bh23+67+18 56>79>27 bh08 67 18 06 bh23
`;
export const scripts=new Map(lines.trim().split('\n').map(line=>{
 const [name,main,backup,...seek]=line.split(' ');
 const parse=str=>[...str.matchAll(/([!^+~/>]?)([a-z0-9]+)/g)].map(([,link,id])=>({link,id}));
 return ['ai_'+name,{name,main:parse(main),backup:parse(backup),seek}];
}));
