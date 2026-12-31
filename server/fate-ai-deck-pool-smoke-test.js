#!/usr/bin/env node
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const {getCardCatalog} = require('./fate-card-catalog');

const ROOT = path.resolve(__dirname, '..');
const challengerPath = path.join(ROOT, 'src/scripts/09-challenger-mode.js');
const aiPath = path.join(ROOT, 'src/scripts/07-ai.js');
const gameplayPath = path.join(ROOT, 'src/scripts/05-gameplay-core.js');
const challengerSource = fs.readFileSync(challengerPath, 'utf8');
const aiSource = fs.readFileSync(aiPath, 'utf8');
const gameplaySource = fs.readFileSync(gameplayPath, 'utf8');

function extractArrayLiteral(source, marker){
  const start = source.indexOf(marker);
  assert(start >= 0, `${marker} should exist`);
  const arrayStart = source.indexOf('[', start);
  let depth = 0;
  let quote = '';
  let escaped = false;
  for(let i=arrayStart; i<source.length; i++){
    const ch = source[i];
    if(quote){
      if(escaped) escaped = false;
      else if(ch === '\\') escaped = true;
      else if(ch === quote) quote = '';
      continue;
    }
    if(ch === "'" || ch === '"' || ch === '`'){ quote = ch; continue; }
    if(ch === '[') depth++;
    else if(ch === ']' && --depth === 0) return source.slice(arrayStart, i+1);
  }
  throw new Error(`${marker} array did not close`);
}

const literal = extractArrayLiteral(challengerSource, 'const AI_ONLY_RANDOM_DECKS =');
const decks = vm.runInNewContext(`(${literal})`, Object.create(null), {timeout:1000});
assert(Array.isArray(decks), 'advanced AI deck pool should evaluate to an array');

const expected = {
  ai_oppression_old_elite_revised:{"strategy":"ai_oppression_old_elite","characters":15,"stars":1,"reinforcementCost":27},
  ai_ai_bubble_2026_revised:{"strategy":"ai_ai_bubble_2026","characters":17,"stars":1,"reinforcementCost":25},
  ai_infantry_havano_revised:{"strategy":"ai_infantry_havano","characters":14,"stars":1,"reinforcementCost":22},
  ai_el_viaje_revised:{"strategy":"ai_el_viaje","characters":16,"stars":1,"reinforcementCost":27},
  ai_revolutionary_oaf_revised:{"strategy":"ai_revolutionary_oaf","characters":12,"stars":1,"reinforcementCost":29},
  ai_black_revolution_revised:{"strategy":"ai_black_revolution","characters":15,"stars":1,"reinforcementCost":22},
  ai_sunset_great_lakes_revised:{"strategy":"ai_sunset_great_lakes","characters":15,"stars":1,"reinforcementCost":25},
  ai_sad_tale_revised:{"strategy":"ai_sad_tale","characters":15,"stars":1,"reinforcementCost":26},
  ai_perez_stratagem_revised:{"strategy":"ai_perez_stratagem","characters":15,"stars":1,"reinforcementCost":23},
  ai_pierogi_barrage_revised:{"strategy":"ai_pierogi_barrage","characters":15,"stars":1,"reinforcementCost":27},
  ai_real_estate_revised:{"strategy":"ai_real_estate","characters":14,"stars":1,"reinforcementCost":28},
  ai_no_cards_sleeve_revised:{"strategy":"ai_no_cards_sleeve","characters":14,"stars":1,"reinforcementCost":23},
  ai_snowball_fight_revised:{"strategy":"ai_snowball_fight","characters":13,"stars":1,"reinforcementCost":22},
  ai_adjacency_agency_revised:{"strategy":"ai_adjacency_agency","characters":13,"stars":1,"reinforcementCost":23},
  ai_classic_coordinators_revised:{"strategy":"ai_classic_coordinators","characters":14,"stars":1,"reinforcementCost":26},
  ai_marine_jake_revised:{"strategy":"ai_marine_jake","characters":14,"stars":1,"reinforcementCost":26},
  ai_indie_album_revised:{"strategy":"ai_indie_album","characters":14,"stars":1,"reinforcementCost":24},
  ai_test_of_time_revised:{"strategy":"ai_test_of_time","characters":14,"stars":1,"reinforcementCost":24},
  ai_zsofias_patience_revised:{"strategy":"ai_zsofias_patience","characters":13,"stars":1,"reinforcementCost":23},
  ai_public_wintertide_revised:{"strategy":"ai_public_wintertide","characters":15,"stars":1,"reinforcementCost":26},
  ai_endless_sea_revised:{"strategy":"ai_endless_sea","characters":14,"stars":1,"reinforcementCost":29},
  ai_university_counterbattery_revised:{"strategy":"ai_university_counterbattery","characters":14,"stars":1,"reinforcementCost":23},
  ai_marble_siege:{"strategy":"ai_marble_siege","characters":16,"stars":1,"reinforcementCost":22},
  ai_quiet_occupation:{"strategy":"ai_quiet_occupation","characters":16,"stars":1,"reinforcementCost":22},
  ai_sun_dial:{"strategy":"ai_sun_dial","characters":16,"stars":1,"reinforcementCost":25},
  ai_double_exposure:{"strategy":"ai_double_exposure","characters":16,"stars":1,"reinforcementCost":23},
  ai_ballast:{"strategy":"ai_ballast","characters":16,"stars":1,"reinforcementCost":26},
  ai_silent_majority:{"strategy":"ai_silent_majority","characters":16,"stars":1,"reinforcementCost":22},
  ai_glass_cannonade:{"strategy":"ai_glass_cannonade","characters":14,"stars":1,"reinforcementCost":27},
  ai_high_water_mark:{"strategy":"ai_high_water_mark","characters":16,"stars":1,"reinforcementCost":22},
  ai_long_division:{"strategy":"ai_long_division","characters":16,"stars":1,"reinforcementCost":26},
  ai_three_lanterns:{"strategy":"ai_three_lanterns","characters":16,"stars":1,"reinforcementCost":22},
  ai_night_ferry:{"strategy":"ai_night_ferry","characters":16,"stars":1,"reinforcementCost":25},
  ai_cut_supply:{"strategy":"ai_cut_supply","characters":16,"stars":1,"reinforcementCost":25},
  ai_ember_guard:{"strategy":"ai_ember_guard","characters":16,"stars":1,"reinforcementCost":22},
  ai_overtime:{"strategy":"ai_overtime","characters":16,"stars":1,"reinforcementCost":23},
  ai_second_wind:{"strategy":"ai_second_wind","characters":16,"stars":1,"reinforcementCost":22},
  ai_signal_flags:{"strategy":"ai_signal_flags","characters":16,"stars":1,"reinforcementCost":25},
  ai_open_season:{"strategy":"ai_open_season","characters":16,"stars":1,"reinforcementCost":26},
  ai_sanctuary:{"strategy":"ai_sanctuary","characters":16,"stars":1,"reinforcementCost":19},
  ai_afterimage:{"strategy":"ai_afterimage","characters":16,"stars":1,"reinforcementCost":25},
  ai_first_battalion:{"strategy":"ai_first_battalion","characters":16,"stars":1,"reinforcementCost":25},
  ai_bronze_tide:{"strategy":"ai_bronze_tide","characters":15,"stars":1,"reinforcementCost":25},
  ai_lantern_fleet:{"strategy":"ai_lantern_fleet","characters":16,"stars":1,"reinforcementCost":25},
  ai_ash_library:{"strategy":"ai_ash_library","characters":14,"stars":1,"reinforcementCost":29},
  ai_second_sunrise:{"strategy":"ai_second_sunrise","characters":16,"stars":1,"reinforcementCost":24},
  ai_painted_current:{"strategy":"ai_painted_current","characters":12,"stars":1,"reinforcementCost":24},
  ai_silent_calendar:{"strategy":"ai_silent_calendar","characters":15,"stars":1,"reinforcementCost":25},
  ai_empty_cathedral:{"strategy":"ai_empty_cathedral","characters":12,"stars":1,"reinforcementCost":26},
  ai_last_bell:{"strategy":"ai_last_bell","characters":13,"stars":1,"reinforcementCost":27},
  ai_paper_trail:{"strategy":"ai_paper_trail","characters":12,"stars":1,"reinforcementCost":27},
  ai_storm_dice:{"strategy":"ai_storm_dice","characters":13,"stars":1,"reinforcementCost":25},
  ai_clockwork_orchard:{"strategy":"ai_clockwork_orchard","characters":13,"stars":1,"reinforcementCost":26},
  ai_copper_foundry:{"strategy":"ai_copper_foundry","characters":15,"stars":1,"reinforcementCost":27},
  ai_winter_signal:{"strategy":"ai_winter_signal","characters":15,"stars":1,"reinforcementCost":27},
  ai_harbor_patrol:{"strategy":"ai_harbor_patrol","characters":16,"stars":1,"reinforcementCost":25},
  ai_ink_and_steel:{"strategy":"ai_ink_and_steel","characters":13,"stars":1,"reinforcementCost":23},
  ai_island_relay:{"strategy":"ai_island_relay","characters":16,"stars":1,"reinforcementCost":23},
  ai_hollow_crown:{"strategy":"ai_hollow_crown","characters":13,"stars":1,"reinforcementCost":25},
  ai_glass_rampart:{"strategy":"ai_glass_rampart","characters":15,"stars":1,"reinforcementCost":26},
  ai_border_toll:{"strategy":"ai_border_toll","characters":13,"stars":1,"reinforcementCost":25},
  ai_highland_chorus:{"strategy":"ai_highland_chorus","characters":13,"stars":1,"reinforcementCost":25},
  ai_oppression_old_elite:{"strategy":"ai_oppression_old_elite","characters":12,"stars":1},
  ai_ai_bubble_2026:{"strategy":"ai_ai_bubble_2026","characters":13,"stars":0},
  ai_infantry_havano:{"strategy":"ai_infantry_havano","characters":13,"stars":1},
  ai_el_viaje:{"strategy":"ai_el_viaje","characters":12,"stars":0},
  ai_revolutionary_oaf:{"strategy":"ai_revolutionary_oaf","characters":13,"stars":1},
  ai_black_revolution:{"strategy":"ai_black_revolution","characters":16,"stars":1},
  ai_sunset_great_lakes:{"strategy":"ai_sunset_great_lakes","characters":13,"stars":1},
  ai_sad_tale:{"strategy":"ai_sad_tale","characters":20,"stars":1},
  ai_perez_stratagem:{"strategy":"ai_perez_stratagem","characters":17,"stars":1},
  ai_pierogi_barrage:{"strategy":"ai_pierogi_barrage","characters":17,"stars":1},
  ai_real_estate:{"strategy":"ai_real_estate","characters":19,"stars":1},
  ai_no_cards_sleeve:{"strategy":"ai_no_cards_sleeve","characters":16,"stars":1},
  ai_snowball_fight:{"strategy":"ai_snowball_fight","characters":11,"stars":1},
  ai_adjacency_agency:{"strategy":"ai_adjacency_agency","characters":15,"stars":0},
  ai_classic_coordinators:{"strategy":"ai_classic_coordinators","characters":15,"stars":0},
  ai_marine_jake:{"strategy":"ai_marine_jake","characters":15,"stars":1},
  ai_indie_album:{"strategy":"ai_indie_album","characters":13,"stars":1},
  ai_test_of_time:{"strategy":"ai_test_of_time","characters":17,"stars":1},
  ai_zsofias_patience:{"strategy":"ai_zsofias_patience","characters":8,"stars":1},
  ai_public_wintertide:{"strategy":"ai_public_wintertide","characters":15,"stars":1},
  ai_endless_sea:{"strategy":"ai_endless_sea","characters":16,"stars":1},
  ai_university_counterbattery:{"strategy":"ai_university_counterbattery","characters":12,"stars":1,"reinforcementCost":19},
  ai_iron_orchard:{"strategy":"ai_iron_orchard","characters":15,"stars":1,"reinforcementCost":23},
  ai_grey_tide:{"strategy":"ai_grey_tide","characters":14,"stars":1,"reinforcementCost":20},
  ai_blind_crossing:{"strategy":"ai_blind_crossing","characters":16,"stars":1,"reinforcementCost":25},
  ai_northbound:{"strategy":"ai_northbound","characters":15,"stars":1,"reinforcementCost":20},
  ai_walled_garden:{"strategy":"ai_walled_garden","characters":14,"stars":1,"reinforcementCost":18},
  ai_banked_fire:{"strategy":"ai_banked_fire","characters":16,"stars":1,"reinforcementCost":22},
  ai_night_watch:{"strategy":"ai_night_watch","characters":15,"stars":1,"reinforcementCost":23},
  ai_white_pines:{"strategy":"ai_white_pines","characters":14,"stars":1,"reinforcementCost":17},
  ai_harbour_lights:{"strategy":"ai_harbour_lights","characters":15,"stars":1,"reinforcementCost":25},
  ai_last_tram:{"strategy":"ai_last_tram","characters":15,"stars":1,"reinforcementCost":23},
  ai_low_cloud:{"strategy":"ai_low_cloud","characters":14,"stars":1,"reinforcementCost":22},
  ai_redoubt:{"strategy":"ai_redoubt","characters":16,"stars":1,"reinforcementCost":22},
  ai_salt_wind:{"strategy":"ai_salt_wind","characters":15,"stars":1,"reinforcementCost":26},
  ai_winter_wheat:{"strategy":"ai_winter_wheat","characters":14,"stars":1,"reinforcementCost":21},
  ai_beacon_hill:{"strategy":"ai_beacon_hill","characters":15,"stars":1,"reinforcementCost":26},
  ai_glass_river:{"strategy":"ai_glass_river","characters":15,"stars":1,"reinforcementCost":23},
  ai_day_patrol:{"strategy":"ai_day_patrol","characters":14,"stars":1,"reinforcementCost":21},
  ai_high_meadow:{"strategy":"ai_high_meadow","characters":16,"stars":1,"reinforcementCost":22},
  ai_night_shift:{"strategy":"ai_night_shift","characters":15,"stars":1,"reinforcementCost":23},
  ai_turning_point:{"strategy":"ai_turning_point","characters":14,"stars":1,"reinforcementCost":18},
  ai_breakwater:{"strategy":"ai_breakwater","characters":14,"stars":1,"reinforcementCost":21},
  ai_whiteout:{"strategy":"ai_whiteout","characters":16,"stars":1,"reinforcementCost":23},
  ai_late_harvest:{"strategy":"ai_late_harvest","characters":15,"stars":1,"reinforcementCost":20},
  ai_black_ice:{"strategy":"ai_black_ice","characters":14,"stars":1,"reinforcementCost":21},
  ai_rolling_thunder:{"strategy":"ai_rolling_thunder","characters":15,"stars":1,"reinforcementCost":26},
  ai_lost_signal:{"strategy":"ai_lost_signal","characters":15,"stars":1,"reinforcementCost":21},
  ai_ember_coast:{"strategy":"ai_ember_coast","characters":14,"stars":1,"reinforcementCost":21},
  ai_floodplain:{"strategy":"ai_floodplain","characters":16,"stars":1,"reinforcementCost":25},
  ai_scarlet_letter:{"strategy":"ai_scarlet_letter","characters":15,"stars":1,"reinforcementCost":24},
  ai_alpine_pass:{"strategy":"ai_alpine_pass","characters":14,"stars":1,"reinforcementCost":18},
  ai_knights_errant:{"strategy":"ai_knights_errant","characters":15,"stars":1,"reinforcementCost":26},
  ai_radio_silence:{"strategy":"ai_radio_silence","characters":15,"stars":1,"reinforcementCost":21},
  ai_east_wind:{"strategy":"ai_east_wind","characters":14,"stars":1,"reinforcementCost":19},
  ai_cold_front:{"strategy":"ai_cold_front","characters":15,"stars":1,"reinforcementCost":26},
  ai_golden_mile:{"strategy":"ai_golden_mile","characters":15,"stars":1,"reinforcementCost":20},
  ai_iron_curtain:{"strategy":"ai_iron_curtain","characters":14,"stars":1,"reinforcementCost":21},
  ai_ring_road:{"strategy":"ai_ring_road","characters":16,"stars":1,"reinforcementCost":25},
  ai_hollow_reed:{"strategy":"ai_hollow_reed","characters":15,"stars":1,"reinforcementCost":23},
  ai_quiet_harbour:{"strategy":"ai_quiet_harbour","characters":14,"stars":1,"reinforcementCost":17},
  ai_firebreak:{"strategy":"ai_firebreak","characters":16,"stars":1,"reinforcementCost":26},
  ai_bell_tower:{"strategy":"ai_bell_tower","characters":15,"stars":1,"reinforcementCost":23},
  ai_cinder_lane:{"strategy":"ai_cinder_lane","characters":15,"stars":1,"reinforcementCost":21},
  ai_iron_meridian:{"strategy":"ai_iron_meridian","characters":14,"stars":1,"reinforcementCost":20},
  ai_blue_ribbon:{"strategy":"ai_blue_ribbon","characters":15,"stars":1,"reinforcementCost":21},
  ai_sparrow_line:{"strategy":"ai_sparrow_line","characters":15,"stars":1,"reinforcementCost":24},
  ai_kingfisher:{"strategy":"ai_kingfisher","characters":15,"stars":1,"reinforcementCost":23},
  ai_first_light:{"strategy":"ai_first_light","characters":15,"stars":1,"reinforcementCost":19},
  ai_rose_window:{"strategy":"ai_rose_window","characters":14,"stars":1,"reinforcementCost":18},
  ai_north_star:{"strategy":"ai_north_star","characters":15,"stars":1,"reinforcementCost":24},
  ai_rookery:{"strategy":"ai_rookery","characters":15,"stars":1,"reinforcementCost":26},
  ai_long_winter:{"strategy":"ai_long_winter","characters":15,"stars":1,"reinforcementCost":23},
  ai_broken_arrow:{"strategy":"ai_broken_arrow","characters":15,"stars":1,"reinforcementCost":21},
  ai_afterglow:{"strategy":"ai_afterglow","characters":14,"stars":1,"reinforcementCost":20},
  ai_high_noon:{"strategy":"ai_high_noon","characters":15,"stars":1,"reinforcementCost":19},
  ai_firewatch:{"strategy":"ai_firewatch","characters":15,"stars":1,"reinforcementCost":23},
  ai_crescent_bay:{"strategy":"ai_crescent_bay","characters":15,"stars":1,"reinforcementCost":21},
  ai_mill_race:{"strategy":"ai_mill_race","characters":15,"stars":1,"reinforcementCost":19},
  ai_summer_rain:{"strategy":"ai_summer_rain","characters":14,"stars":1,"reinforcementCost":18},
  ai_dark_horse:{"strategy":"ai_dark_horse","characters":15,"stars":1,"reinforcementCost":27},
  ai_keystone:{"strategy":"ai_keystone","characters":15,"stars":1,"reinforcementCost":24}
};
assert.deepStrictEqual(Array.from(decks.filter(d=>d.enabled!==false),d=>d.id).sort(),Object.keys(expected).sort());
const {byId} = getCardCatalog();
const allIds = new Set();
decks.forEach(deck=>{
  assert(deck && deck.id, 'every advanced AI deck should have an id');
  assert(!allIds.has(deck.id), `advanced AI deck id ${deck.id} should be unique`);
  allIds.add(deck.id);
});

for(const [deckId, design] of Object.entries(expected)){
  const deck = decks.find(entry=>entry.id === deckId);
  assert(deck, `${deckId} should be available in the advanced AI pool`);
  assert.strictEqual(deck.baseStrategy, design.strategy, `${deckId} should use its intentional AI pilot`);
  assert.strictEqual(deck.ids.length, 40, `${deckId} should contain exactly 40 cards`);
  const counts = new Map();
  let stars = 0;
  let characters = 0;
  let reinforcementCost = 0;
  deck.ids.forEach(id=>{
    const card = byId.get(String(id));
    assert(card, `${deckId} references missing card ${id}`);
    assert(!card.retired && !card.temporarilyDisabled, `${deckId} should not use unavailable card ${id}`);
    counts.set(String(id), (counts.get(String(id)) || 0) + 1);
    if(card.rarity === 'star') stars++;
    if(card.type !== 'Supporter') {
      characters++;
      reinforcementCost += Number(card.cost) || 0;
    }
  });
  assert.strictEqual(stars, design.stars == null ? 1 : design.stars, `${deckId} should retain its designed Star count`);
  assert.strictEqual(characters, design.characters, `${deckId} should retain its designed character/supporter split`);
  if(design.reinforcementCost != null) {
    assert.strictEqual(deck.reinforcementCost, design.reinforcementCost, `${deckId} should publish its reinforcement curve`);
    assert.strictEqual(reinforcementCost, design.reinforcementCost, `${deckId} reinforcement curve should match its card list`);
  }
  for(const [id,count] of counts){
    const card = byId.get(id);
    assert(count <= (card.rarity === 'star' ? 1 : 3), `${deckId} exceeds the copy limit for ${id}`);
  }
}

const exactDeckCounts = {
  ai_oppression_old_elite_revised:{"11":3,"27":3,"28":3,"36":1,"60":3,"61":3,"74":3,"79":3,"109":2,"111":1,"113":1,"114":3,"115":3,"117":1,"119":2,"07":1,"06":2,"09":2},
  ai_ai_bubble_2026_revised:{"13":1,"16":3,"27":3,"28":3,"32":2,"61":3,"69":1,"73":3,"74":3,"94":1,"98":3,"120":1,"124":3,"bh13":3,"bh19":2,"06":1,"07":1,"09":3},
  ai_infantry_havano_revised:{"11":3,"13":2,"16":3,"27":2,"28":3,"34":2,"37":1,"60":2,"66":1,"68":2,"73":3,"74":3,"98":3,"114":3,"124":3,"07":1,"09":3},
  ai_el_viaje_revised:{"11":2,"12":1,"16":3,"28":3,"33":3,"60":1,"73":3,"74":3,"84":3,"98":3,"101":2,"119":1,"120":1,"124":3,"bh22":3,"06":1,"07":1,"09":3},
  ai_revolutionary_oaf_revised:{"13":1,"16":3,"21":2,"28":3,"29":1,"38":1,"42":2,"60":3,"61":1,"73":3,"74":3,"80":1,"98":3,"114":3,"124":3,"03":1,"08":2,"bh24":1,"09":3},
  ai_black_revolution_revised:{"16":3,"27":2,"28":3,"30":1,"50":1,"60":3,"61":2,"73":3,"74":3,"97":2,"98":3,"102":2,"104":2,"105":2,"114":1,"124":3,"07":1,"09":3},
  ai_sunset_great_lakes_revised:{"11":3,"16":3,"27":3,"28":3,"30":1,"33":2,"40":1,"45":1,"60":2,"63":1,"73":3,"74":3,"76":2,"98":3,"124":3,"bh22":1,"07":1,"06":1,"09":3},
  ai_sad_tale_revised:{"11":2,"16":3,"18":1,"27":3,"28":3,"43":1,"48":1,"60":3,"66":1,"73":3,"74":3,"98":3,"114":3,"124":2,"bh17":3,"04":1,"07":1,"09":3},
  ai_perez_stratagem_revised:{"11":3,"13":1,"16":3,"22":3,"27":2,"28":3,"44":2,"60":1,"61":2,"73":3,"74":3,"95":1,"98":3,"124":3,"bh24":1,"07":1,"05":2,"09":3},
  ai_pierogi_barrage_revised:{"11":2,"16":3,"18":1,"27":2,"28":3,"60":3,"62":1,"73":3,"74":3,"81":3,"98":3,"114":2,"124":3,"bh07":1,"bh06":1,"bh01":1,"06":2,"09":3},
  ai_real_estate_revised:{"14":2,"16":3,"17":2,"27":2,"28":3,"48":1,"49":2,"60":3,"73":3,"74":3,"98":3,"114":3,"124":3,"04":1,"bh05":1,"06":2,"09":3},
  ai_no_cards_sleeve_revised:{"13":2,"16":3,"18":1,"27":2,"28":3,"60":3,"67":2,"71":1,"72":3,"73":3,"74":3,"88":2,"98":3,"99":2,"124":3,"07":1,"09":3},
  ai_snowball_fight_revised:{"10":3,"13":2,"16":3,"18":3,"28":3,"37":2,"41":2,"72":1,"73":3,"74":3,"84":3,"93":3,"98":3,"124":2,"bh05":1,"09":3},
  ai_adjacency_agency_revised:{"16":3,"24":3,"27":2,"28":3,"44":2,"60":2,"68":2,"73":3,"74":3,"98":3,"124":2,"01":3,"bh11":2,"bh12":2,"bh22":1,"07":1,"09":3},
  ai_classic_coordinators_revised:{"11":3,"15":3,"16":3,"19":3,"23":1,"24":1,"27":2,"28":3,"49":1,"57":1,"59":1,"60":2,"68":3,"73":3,"74":3,"98":3,"07":1,"09":3},
  ai_marine_jake_revised:{"11":2,"13":1,"16":3,"18":3,"27":2,"28":3,"38":2,"58":1,"67":1,"73":3,"74":3,"97":1,"98":3,"114":3,"124":3,"08":2,"03":1,"09":3},
  ai_indie_album_revised:{"16":3,"27":3,"28":3,"32":3,"60":3,"73":3,"74":3,"87":3,"98":3,"114":2,"124":3,"bh19":2,"bh06":2,"07":1,"09":3},
  ai_test_of_time_revised:{"16":3,"27":2,"28":3,"46":3,"60":3,"73":3,"74":3,"95":3,"98":3,"124":3,"bh20":2,"bh25":2,"08":1,"06":2,"07":1,"09":3},
  ai_zsofias_patience_revised:{"16":3,"28":3,"60":2,"64":2,"73":3,"74":3,"79":2,"84":3,"89":3,"98":3,"124":3,"bh19":3,"03":1,"05":3,"09":3},
  ai_public_wintertide_revised:{"16":3,"28":3,"60":3,"73":3,"74":3,"82":1,"84":3,"88":1,"89":2,"92":1,"97":3,"98":3,"100":3,"124":2,"06":2,"bh05":1,"09":3},
  ai_endless_sea_revised:{"11":2,"16":3,"27":2,"28":3,"30":1,"31":2,"52":1,"53":1,"60":3,"61":3,"73":3,"74":3,"98":3,"114":1,"bh16":2,"bh04":1,"02":1,"06":2,"09":3},
  ai_university_counterbattery_revised:{"16":2,"18":3,"27":3,"28":3,"56":1,"60":3,"67":3,"73":3,"74":3,"79":2,"98":3,"124":2,"bh08":2,"06":3,"bh23":1,"09":3},
  ai_marble_siege:{"11":3,"13":3,"16":3,"18":3,"27":3,"28":3,"60":3,"61":3,"68":3,"74":3,"98":3,"06":3,"07":1,"09":3},
  ai_quiet_occupation:{"10":3,"12":3,"16":3,"27":3,"28":3,"31":3,"39":3,"50":3,"60":3,"74":3,"98":3,"06":3,"07":1,"09":3},
  ai_sun_dial:{"27":3,"28":3,"32":3,"40":3,"60":3,"68":3,"73":3,"74":3,"98":3,"124":3,"bh02":3,"06":3,"07":1,"09":3},
  ai_double_exposure:{"22":3,"27":3,"28":3,"35":2,"60":3,"64":3,"67":1,"73":3,"74":3,"98":3,"bh19":3,"06":3,"07":1,"09":3,"05":3},
  ai_ballast:{"11":3,"22":1,"27":3,"28":3,"35":2,"60":3,"68":3,"73":3,"74":3,"98":3,"110":3,"06":3,"07":1,"09":3,"05":3},
  ai_silent_majority:{"12":1,"13":3,"18":3,"27":3,"28":3,"60":3,"67":3,"68":3,"74":3,"79":3,"98":3,"bh08":2,"06":3,"07":1,"09":3},
  ai_glass_cannonade:{"32":2,"27":3,"28":3,"35":2,"47":3,"60":3,"64":3,"73":3,"74":3,"98":3,"121":2,"08":3,"06":3,"07":1,"09":3},
  ai_high_water_mark:{"22":3,"27":3,"28":3,"32":3,"40":3,"60":3,"73":3,"74":3,"98":3,"bh15":3,"06":3,"07":1,"09":3,"05":3},
  ai_long_division:{"13":1,"18":3,"27":3,"28":3,"60":3,"61":3,"68":3,"73":3,"74":3,"98":3,"124":3,"bh07":2,"06":3,"07":1,"09":3},
  ai_three_lanterns:{"15":3,"18":3,"19":3,"27":3,"28":3,"29":3,"44":3,"60":3,"68":3,"74":3,"98":3,"bh12":3,"07":1,"09":3},
  ai_night_ferry:{"13":3,"27":3,"28":3,"50":3,"60":3,"73":3,"74":3,"97":3,"98":3,"110":3,"138":3,"06":3,"07":1,"09":3},
  ai_cut_supply:{"18":3,"27":3,"28":3,"35":3,"60":3,"61":3,"74":3,"97":3,"98":3,"126":3,"06":3,"07":1,"09":3,"05":3},
  ai_ember_guard:{"12":3,"22":3,"27":3,"28":3,"35":3,"60":3,"73":3,"74":3,"98":3,"141":3,"06":3,"07":1,"09":3,"05":3},
  ai_overtime:{"22":3,"27":3,"28":3,"46":2,"60":3,"73":3,"74":3,"98":3,"bh20":1,"08":3,"06":3,"07":1,"09":3,"bh25":3,"05":3},
  ai_second_wind:{"27":3,"28":3,"32":3,"42":3,"60":3,"73":3,"74":3,"98":3,"122":3,"124":3,"126":3,"08":3,"07":1,"09":3},
  ai_signal_flags:{"11":3,"13":3,"18":3,"28":3,"60":3,"68":3,"74":3,"98":3,"120":3,"124":3,"134":3,"06":3,"07":1,"09":3},
  ai_open_season:{"10":3,"13":1,"16":3,"27":3,"28":3,"30":2,"31":3,"39":3,"60":3,"74":3,"97":3,"98":3,"06":3,"07":1,"09":3},
  ai_sanctuary:{"22":3,"27":3,"28":3,"60":3,"73":3,"74":3,"98":3,"124":3,"141":3,"bh22":3,"06":3,"07":1,"09":3,"05":3},
  ai_afterimage:{"10":3,"11":3,"13":3,"15":3,"18":3,"27":3,"28":3,"32":3,"60":3,"68":3,"74":3,"98":3,"07":1,"09":3},
  ai_first_battalion:{"12":3,"18":3,"27":3,"28":3,"60":3,"73":3,"74":3,"98":3,"124":3,"bh17":3,"06":3,"07":1,"09":3,"05":3},
  ai_bronze_tide:{"27":3,"28":3,"29":3,"34":3,"35":3,"60":3,"63":3,"64":3,"73":3,"74":3,"98":1,"05":3,"09":3,"06":2,"03":1},
  ai_lantern_fleet:{"18":3,"27":3,"28":3,"32":3,"48":3,"60":3,"73":3,"74":3,"97":3,"110":3,"138":3,"06":3,"09":3,"07":1},
  ai_ash_library:{"18":2,"27":3,"28":3,"32":1,"35":3,"47":3,"60":3,"64":2,"73":2,"74":3,"98":3,"120":1,"121":2,"06":2,"08":3,"09":3,"07":1},
  ai_second_sunrise:{"28":3,"32":3,"42":3,"60":3,"69":3,"73":3,"74":3,"122":3,"123":1,"124":3,"126":3,"08":3,"09":3,"06":3},
  ai_painted_current:{"15":3,"18":3,"19":3,"24":3,"28":3,"29":3,"60":3,"63":3,"68":3,"74":3,"98":1,"130":2,"09":3,"05":3,"07":1},
  ai_silent_calendar:{"13":2,"18":3,"27":3,"28":3,"32":1,"56":1,"60":3,"69":3,"71":3,"74":3,"97":3,"126":3,"137":3,"08":3,"09":3},
  ai_empty_cathedral:{"12":3,"18":3,"28":3,"32":3,"33":1,"50":3,"60":3,"73":3,"74":3,"98":3,"124":3,"136":2,"08":3,"09":3,"02":1},
  ai_last_bell:{"18":3,"27":3,"28":3,"32":3,"50":3,"60":3,"74":3,"97":3,"123":1,"124":3,"127":3,"141":3,"06":3,"09":3},
  ai_paper_trail:{"18":3,"24":3,"27":3,"28":3,"32":3,"60":3,"73":3,"74":3,"75":3,"98":1,"125":2,"131":3,"08":3,"09":3,"03":1},
  ai_storm_dice:{"18":3,"23":3,"28":3,"32":3,"60":3,"68":3,"74":3,"79":3,"109":3,"120":3,"134":3,"06":3,"09":3,"07":1},
  ai_clockwork_orchard:{"27":3,"28":3,"33":3,"46":3,"56":1,"60":3,"68":3,"74":3,"106":3,"141":3,"06":3,"bh25":3,"09":3,"05":3},
  ai_copper_foundry:{"18":3,"27":3,"28":3,"32":1,"38":2,"60":3,"73":3,"74":3,"97":2,"98":3,"110":2,"124":3,"06":1,"08":3,"05":1,"09":3,"07":1},
  ai_winter_signal:{"15":3,"18":3,"19":3,"24":3,"27":2,"28":3,"29":3,"44":1,"60":3,"68":3,"74":3,"98":2,"01":3,"09":3,"05":1,"07":1},
  ai_harbor_patrol:{"13":3,"16":3,"18":3,"27":3,"28":3,"30":3,"31":3,"39":3,"50":3,"60":3,"74":3,"06":3,"09":3,"07":1},
  ai_ink_and_steel:{"27":3,"28":3,"32":3,"40":3,"46":3,"48":3,"60":3,"73":3,"74":3,"75":3,"98":2,"05":1,"09":3,"bh25":3,"03":1},
  ai_island_relay:{"18":3,"27":3,"28":3,"32":3,"40":3,"48":3,"60":3,"74":3,"86":3,"98":3,"120":3,"06":3,"09":3,"bh01":1},
  ai_hollow_crown:{"15":3,"18":3,"28":3,"29":3,"34":3,"35":3,"47":3,"60":3,"64":3,"68":3,"74":3,"05":3,"09":3,"07":1},
  ai_glass_rampart:{"18":3,"23":3,"27":2,"28":3,"32":3,"60":3,"73":3,"74":3,"98":3,"123":1,"124":3,"128":1,"141":1,"08":3,"06":2,"09":3},
  ai_border_toll:{"16":2,"18":3,"27":3,"28":3,"30":2,"36":1,"50":1,"60":3,"73":3,"74":3,"97":3,"98":3,"109":3,"06":3,"09":3,"07":1},
  ai_highland_chorus:{"15":3,"18":3,"19":3,"24":3,"28":3,"32":3,"57":3,"60":3,"68":3,"74":3,"06":3,"09":3,"05":3,"bh05":1},
  ai_oppression_old_elite:{"27":3,"28":1,"36":3,"60":3,"74":3,"75":3,"79":3,"109":2,"111":3,"113":3,"115":3,"117":1,"119":3,"bh05":1,"09":2,"06":3},
  ai_ai_bubble_2026:{"13":2,"27":3,"28":3,"32":3,"60":3,"69":3,"74":3,"79":3,"80":3,"94":3,"120":3,"bh19":3,"bh13":3,"06":2},
  ai_infantry_havano:{"13":3,"16":3,"27":3,"28":3,"32":3,"34":3,"37":3,"60":3,"66":3,"68":3,"74":3,"79":3,"114":3,"07":1},
  ai_el_viaje:{"12":2,"28":3,"33":3,"58":3,"60":3,"72":3,"79":3,"84":3,"98":2,"101":2,"118":2,"119":3,"120":3,"bh22":2,"bh20":3},
  ai_revolutionary_oaf:{"13":3,"21":2,"28":3,"29":2,"32":3,"38":2,"42":3,"60":3,"74":3,"80":3,"98":3,"03":1,"bh24":3,"08":3,"09":3},
  ai_black_revolution:{"16":3,"27":3,"28":3,"30":3,"50":3,"58":3,"60":3,"76":3,"97":3,"98":3,"102":3,"104":3,"105":3,"bh05":1},
  ai_sunset_great_lakes:{"16":3,"28":3,"30":3,"32":3,"33":3,"40":3,"45":3,"58":3,"60":3,"63":3,"76":3,"bh22":3,"09":3,"bh05":1},
  ai_sad_tale:{"27":3,"28":3,"32":3,"43":3,"48":3,"60":3,"66":3,"74":1,"75":3,"82":1,"91":1,"98":3,"bh17":3,"07":1,"09":3,"04":3},
  ai_perez_stratagem:{"11":3,"13":3,"22":3,"27":3,"28":3,"40":3,"44":3,"60":3,"74":3,"80":1,"82":1,"91":1,"95":3,"05":3,"bh24":3,"07":1},
  ai_pierogi_barrage:{"16":3,"18":3,"28":3,"30":3,"60":3,"62":3,"68":3,"81":3,"90":2,"97":3,"98":2,"06":2,"bh06":3,"bh01":1,"bh07":3},
  ai_real_estate:{"14":3,"17":3,"27":3,"28":3,"32":3,"48":3,"49":3,"60":3,"75":3,"98":3,"04":3,"06":3,"bh05":1,"09":3},
  ai_no_cards_sleeve:{"13":3,"27":3,"28":3,"32":2,"58":3,"60":3,"67":3,"71":3,"72":3,"74":3,"75":3,"82":1,"88":3,"91":1,"99":2,"07":1},
  ai_snowball_fight:{"13":3,"18":3,"28":3,"37":3,"41":3,"58":3,"60":3,"72":3,"74":3,"79":3,"82":1,"84":3,"93":3,"98":2,"bh05":1},
  ai_adjacency_agency:{"24":3,"27":2,"28":3,"29":3,"44":3,"60":3,"68":3,"79":3,"82":1,"91":1,"98":3,"bh11":1,"01":3,"bh12":3,"09":3,"bh22":2},
  ai_classic_coordinators:{"15":3,"19":2,"23":2,"24":3,"27":3,"28":3,"29":3,"32":2,"49":3,"57":2,"60":3,"68":3,"75":3,"98":2,"09":3},
  ai_marine_jake:{"12":2,"13":3,"18":3,"27":3,"28":3,"32":3,"38":3,"58":3,"60":3,"71":2,"74":2,"79":3,"97":3,"08":3,"03":1},
  ai_indie_album:{"27":3,"28":3,"32":3,"42":3,"60":3,"74":3,"75":3,"80":3,"87":3,"98":3,"bh19":3,"bh06":3,"07":1,"bh24":3},
  ai_test_of_time:{"27":3,"28":3,"46":3,"48":1,"60":3,"74":3,"75":2,"94":1,"95":3,"98":3,"08":3,"06":3,"bh20":3,"09":2,"bh05":1,"bh25":3},
  ai_zsofias_patience:{"28":3,"58":3,"60":3,"64":3,"72":3,"73":3,"74":3,"79":3,"84":3,"89":1,"98":2,"09":3,"bh19":3,"03":1,"05":3},
  ai_public_wintertide:{"28":3,"58":3,"60":3,"74":3,"75":2,"82":1,"84":3,"88":3,"89":3,"91":1,"92":2,"97":3,"98":2,"100":2,"09":3,"06":2,"bh05":1},
  ai_endless_sea:{"27":3,"28":3,"30":3,"31":3,"33":3,"52":3,"53":3,"74":3,"75":3,"79":3,"bh16":3,"06":3,"bh04":3,"02":1},
  ai_university_counterbattery:{"18":3,"27":3,"28":3,"32":2,"56":1,"60":3,"67":3,"74":3,"79":3,"98":3,"bh08":2,"06":3,"09":2,"bh25":3,"bh23":3},
  ai_iron_orchard:{"11":2,"16":3,"18":1,"27":3,"28":3,"32":3,"61":3,"68":3,"73":3,"74":3,"98":3,"124":3,"07":1,"06":3,"09":3},
  ai_grey_tide:{"12":3,"16":1,"18":1,"22":1,"27":3,"28":3,"35":3,"47":3,"64":3,"73":3,"74":3,"98":3,"07":1,"06":3,"09":3,"05":3},
  ai_blind_crossing:{"16":3,"27":3,"28":3,"32":3,"47":3,"60":3,"61":3,"74":3,"98":3,"126":3,"137":3,"07":1,"06":3,"09":3},
  ai_northbound:{"11":3,"13":3,"16":3,"18":1,"27":3,"28":3,"32":3,"59":3,"68":3,"74":3,"98":3,"124":2,"07":1,"06":3,"09":3},
  ai_walled_garden:{"11":1,"16":1,"18":1,"27":3,"28":3,"33":3,"60":3,"68":3,"73":3,"74":3,"98":3,"124":3,"07":1,"bh22":3,"06":3,"09":3},
  ai_banked_fire:{"12":3,"22":3,"27":3,"28":3,"33":3,"35":3,"47":3,"60":3,"74":3,"98":3,"07":1,"06":3,"09":3,"05":3},
  ai_night_watch:{"10":3,"16":3,"18":1,"27":3,"28":3,"31":3,"32":3,"39":2,"50":3,"61":3,"74":3,"98":3,"07":1,"06":3,"09":3},
  ai_white_pines:{"16":3,"18":1,"27":3,"28":3,"32":3,"47":1,"60":3,"73":3,"74":3,"98":3,"122":1,"124":3,"126":3,"07":1,"06":3,"09":3},
  ai_harbour_lights:{"11":3,"18":1,"27":3,"28":3,"32":3,"35":2,"47":3,"68":3,"73":3,"74":3,"98":3,"110":3,"07":1,"06":3,"09":3},
  ai_last_tram:{"16":1,"18":1,"27":3,"28":3,"32":3,"40":2,"60":2,"68":3,"73":3,"74":3,"98":3,"124":3,"07":1,"bh02":3,"06":3,"09":3},
  ai_low_cloud:{"16":3,"18":1,"28":3,"32":3,"33":1,"47":3,"60":3,"61":3,"74":3,"98":3,"124":3,"126":3,"137":1,"07":1,"06":3,"09":3},
  ai_redoubt:{"10":3,"11":3,"13":3,"16":3,"18":3,"27":3,"28":3,"59":3,"68":3,"74":3,"98":3,"07":1,"06":3,"09":3},
  ai_salt_wind:{"16":3,"18":1,"27":3,"28":3,"32":3,"68":3,"73":3,"74":3,"98":3,"110":2,"124":3,"138":3,"07":1,"06":3,"09":3},
  ai_winter_wheat:{"16":1,"18":1,"27":3,"28":3,"32":3,"68":3,"74":3,"86":1,"89":3,"91":3,"94":3,"98":3,"124":3,"07":1,"06":3,"09":3},
  ai_beacon_hill:{"16":1,"18":3,"27":3,"28":3,"32":3,"61":3,"68":3,"73":3,"74":3,"98":3,"124":2,"07":1,"bh07":3,"06":3,"09":3},
  ai_glass_river:{"11":2,"16":3,"18":1,"27":3,"28":3,"47":3,"60":3,"61":3,"68":3,"74":3,"98":3,"124":3,"07":1,"06":3,"09":3},
  ai_day_patrol:{"16":1,"18":1,"22":3,"27":3,"28":3,"32":3,"35":3,"47":3,"73":3,"74":3,"98":3,"124":1,"07":1,"06":3,"09":3,"05":3},
  ai_high_meadow:{"11":3,"27":3,"28":3,"32":3,"33":3,"59":3,"68":3,"74":3,"98":3,"124":3,"07":1,"bh22":3,"06":3,"09":3},
  ai_night_shift:{"16":3,"18":1,"27":3,"28":3,"32":3,"47":3,"61":2,"68":3,"74":3,"98":3,"126":3,"137":3,"07":1,"06":3,"09":3},
  ai_turning_point:{"11":3,"13":3,"16":1,"18":1,"27":3,"28":3,"59":3,"60":3,"68":3,"73":3,"74":3,"98":3,"124":1,"07":1,"06":3,"09":3},
  ai_breakwater:{"10":1,"16":3,"18":3,"27":3,"28":3,"32":1,"47":1,"60":3,"61":3,"73":3,"74":3,"98":3,"124":3,"07":1,"06":3,"09":3},
  ai_whiteout:{"16":3,"28":3,"32":3,"60":3,"61":3,"67":3,"74":3,"98":3,"114":3,"124":3,"126":3,"bh01":1,"06":3,"09":3},
  ai_late_harvest:{"11":3,"13":3,"16":1,"18":3,"27":3,"28":3,"59":3,"60":3,"68":3,"74":3,"98":3,"124":2,"07":1,"06":3,"09":3},
  ai_black_ice:{"10":3,"11":1,"16":3,"18":1,"27":3,"28":3,"31":3,"32":1,"50":3,"68":3,"74":3,"98":3,"124":3,"07":1,"06":3,"09":3},
  ai_rolling_thunder:{"18":1,"22":3,"28":3,"35":3,"47":3,"61":2,"64":3,"73":3,"74":3,"98":3,"124":3,"07":1,"06":3,"09":3,"05":3},
  ai_lost_signal:{"16":3,"18":1,"27":3,"28":3,"32":3,"60":3,"61":3,"74":3,"98":3,"114":3,"122":3,"124":2,"126":3,"bh01":1,"09":3},
  ai_ember_coast:{"12":3,"16":1,"18":1,"22":3,"28":3,"35":3,"60":3,"64":3,"73":3,"74":3,"98":3,"124":1,"07":1,"06":3,"09":3,"05":3},
  ai_floodplain:{"11":3,"16":3,"27":3,"28":3,"32":3,"68":3,"74":3,"80":3,"98":3,"124":3,"07":1,"bh02":3,"06":3,"09":3},
  ai_scarlet_letter:{"10":2,"13":3,"16":3,"18":3,"28":3,"32":3,"56":1,"60":1,"61":3,"74":3,"98":3,"114":3,"124":3,"06":3,"09":3},
  ai_alpine_pass:{"16":1,"18":1,"22":3,"27":3,"28":3,"31":3,"32":3,"60":3,"61":1,"73":3,"74":3,"98":3,"124":3,"07":1,"06":3,"09":3},
  ai_knights_errant:{"10":3,"16":3,"18":3,"27":3,"28":3,"32":1,"68":3,"73":3,"74":3,"98":3,"124":2,"07":1,"bh07":3,"06":3,"09":3},
  ai_radio_silence:{"16":1,"18":3,"27":3,"28":3,"32":3,"60":3,"61":3,"67":3,"74":3,"98":3,"114":3,"124":2,"bh01":1,"06":3,"09":3},
  ai_east_wind:{"10":1,"11":3,"13":3,"16":3,"18":3,"28":3,"32":1,"56":1,"59":3,"60":1,"67":3,"68":3,"74":3,"98":3,"06":3,"09":3},
  ai_cold_front:{"16":1,"18":3,"28":3,"32":3,"60":3,"61":3,"74":3,"98":3,"114":3,"124":2,"126":3,"137":3,"07":1,"06":3,"09":3},
  ai_golden_mile:{"16":3,"18":1,"27":3,"28":3,"33":3,"61":2,"68":3,"73":3,"74":3,"98":3,"124":3,"07":1,"bh22":3,"06":3,"09":3},
  ai_iron_curtain:{"10":3,"16":1,"18":3,"27":3,"28":3,"31":3,"32":1,"39":1,"50":3,"60":3,"74":3,"98":3,"124":3,"07":1,"06":3,"09":3},
  ai_ring_road:{"11":3,"16":3,"18":1,"27":3,"28":3,"32":3,"40":3,"59":3,"68":3,"74":2,"98":3,"07":1,"bh02":3,"06":3,"09":3},
  ai_hollow_reed:{"11":3,"13":3,"16":3,"18":3,"28":3,"32":1,"61":3,"68":3,"74":3,"98":3,"114":3,"124":2,"07":1,"06":3,"09":3},
  ai_quiet_harbour:{"16":3,"18":1,"22":3,"27":3,"28":3,"32":3,"47":1,"60":3,"73":3,"74":3,"98":3,"122":1,"124":3,"126":3,"07":1,"09":3},
  ai_firebreak:{"16":3,"22":3,"28":3,"35":3,"47":3,"64":3,"67":3,"73":3,"74":3,"98":3,"124":3,"bh01":1,"06":3,"09":3},
  ai_bell_tower:{"10":2,"11":3,"13":3,"16":3,"28":3,"32":1,"60":1,"61":3,"68":3,"73":3,"74":2,"98":3,"114":3,"07":1,"06":3,"09":3},
  ai_cinder_lane:{"11":3,"16":1,"18":1,"27":3,"28":3,"32":3,"60":3,"67":3,"73":3,"74":2,"98":3,"114":3,"124":2,"bh01":1,"06":3,"09":3},
  ai_iron_meridian:{"16":1,"18":3,"27":3,"28":3,"32":1,"47":1,"60":3,"61":3,"73":3,"74":2,"98":3,"114":3,"124":3,"126":1,"07":1,"06":3,"09":3},
  ai_blue_ribbon:{"16":3,"18":1,"27":3,"28":3,"50":3,"60":3,"61":3,"67":3,"73":1,"74":2,"98":3,"114":3,"124":2,"126":3,"bh01":1,"09":3},
  ai_sparrow_line:{"16":1,"18":1,"22":3,"28":3,"35":3,"47":3,"60":3,"64":3,"67":2,"73":3,"74":2,"98":3,"124":3,"07":1,"06":3,"09":3},
  ai_kingfisher:{"11":3,"16":1,"18":3,"22":3,"28":2,"32":1,"61":3,"68":3,"73":3,"74":3,"98":3,"114":3,"124":2,"07":1,"06":3,"09":3},
  ai_first_light:{"16":1,"18":3,"22":2,"27":3,"28":2,"31":3,"32":3,"60":3,"61":3,"67":3,"73":1,"74":3,"98":3,"bh01":1,"06":3,"09":3},
  ai_rose_window:{"10":1,"13":3,"16":3,"27":3,"28":2,"32":1,"47":1,"50":3,"60":3,"73":3,"74":3,"98":3,"114":1,"124":3,"07":1,"06":3,"09":3},
  ai_north_star:{"16":3,"18":1,"27":3,"28":2,"32":3,"47":3,"73":1,"74":3,"98":3,"114":3,"122":3,"124":2,"126":3,"137":3,"bh01":1,"09":3},
  ai_rookery:{"16":1,"18":1,"28":2,"35":3,"47":3,"59":3,"61":2,"64":3,"74":3,"98":3,"122":3,"124":3,"07":1,"06":3,"09":3,"05":3},
  ai_long_winter:{"10":3,"13":3,"16":3,"18":3,"28":3,"32":1,"60":1,"61":3,"73":3,"74":3,"98":2,"114":3,"124":2,"07":1,"06":3,"09":3},
  ai_broken_arrow:{"11":3,"16":1,"18":3,"27":3,"28":3,"50":3,"60":3,"67":3,"73":1,"74":3,"98":2,"114":3,"124":2,"bh01":1,"06":3,"09":3},
  ai_afterglow:{"16":3,"18":3,"27":3,"28":3,"32":1,"47":1,"60":3,"61":3,"73":1,"74":3,"98":2,"114":3,"124":3,"126":1,"07":1,"06":3,"09":3},
  ai_high_noon:{"16":1,"18":1,"27":3,"28":3,"32":3,"60":3,"61":3,"67":2,"73":3,"74":3,"98":2,"114":3,"122":3,"126":3,"bh01":1,"09":3},
  ai_firewatch:{"16":3,"18":1,"22":3,"28":3,"35":3,"61":2,"64":3,"67":3,"73":3,"74":3,"98":2,"114":1,"07":1,"06":3,"09":3,"05":3},
  ai_crescent_bay:{"11":3,"13":3,"16":3,"18":3,"22":2,"28":3,"32":1,"50":3,"61":3,"68":3,"73":1,"74":2,"98":3,"07":1,"06":3,"09":3},
  ai_mill_race:{"16":1,"18":3,"22":2,"27":3,"28":3,"31":3,"32":3,"61":3,"67":3,"73":1,"74":2,"98":3,"114":3,"bh01":1,"06":3,"09":3},
  ai_summer_rain:{"10":1,"13":3,"16":3,"18":3,"27":3,"28":3,"32":1,"47":1,"68":3,"73":3,"74":2,"98":3,"114":1,"124":3,"07":1,"06":3,"09":3},
  ai_dark_horse:{"16":3,"18":1,"27":3,"28":3,"32":3,"47":3,"60":3,"61":3,"73":1,"74":2,"98":3,"124":2,"126":3,"137":3,"bh01":1,"09":3},
  ai_keystone:{"16":1,"18":1,"22":3,"28":3,"35":3,"47":3,"50":3,"73":3,"74":2,"98":3,"122":2,"124":3,"07":1,"06":3,"09":3,"05":3}
};
for(const [deckId, blueprint] of Object.entries(exactDeckCounts)){
  const deck = decks.find(entry=>entry.id === deckId);
  const actual = {};
  deck.ids.forEach(id=>{ actual[id] = (actual[id] || 0) + 1; });
  assert.deepStrictEqual(actual, blueprint, `${deckId} should retain its approved exact card list`);
}

for(const strategy of [
  'ai_snowball_fight_club',
  'ai_crown_of_five',
  'ai_wintertide_family_reunion',
  'ai_last_mohicans_ledger',
  'ai_hellenic_heartbreaker',
  'ai_hungarian_war_dance',
  'ai_great_oak_salvo',
  'ai_adjacency_doctrine',
  'ai_safe_row_sanctuary',
  'ai_reinforcement_exchange',
  'ai_alpine_furnace',
  'ai_alpine_iron_line',
  'ai_eventide_blockade',
  'ai_hand_quarantine',
  'ai_high_t_draw_mill',
  'ai_university_counterbattery',
  'ai_selva_tidal_strike'
]){
  assert(aiSource.includes(`${strategy}: {`), `${strategy} should define search priorities`);
  assert(aiSource.includes(`deckId === '${strategy}'`), `${strategy} should define move-scoring priorities`);
}
assert(aiSource.includes("strat === 'ai_alis_handcuffs' || strat === 'ai_hand_quarantine'"), 'Hand Quarantine should deliberately discard Wine Country Guerilla');
assert(aiSource.includes("strat === 'ai_snowball_fight_club'"), 'Snowball pilot should make Taylor copy Wodny Potok Youth');
assert(aiSource.includes("strat === 'ai_wintertide_family_reunion'"), 'Wintertide pilot should make Snow and family-specific effect choices');
assert(aiSource.includes('remainingSnowballs'), 'Snowball pilot should focus enough shots to remove a reachable target');
assert(aiSource.includes("ai_crown_of_five:['09','24','49']"), 'Crown pilot should diversify Maja searches across its reinforcement engine');
assert(aiSource.includes("id === '99' && conversionActive"), 'Wintertide pilot should preserve the active Blame Game source');
const advancedHeuristicMarkers = {
  ai_last_mohicans_ledger:'westCaribArmed',
  ai_hellenic_heartbreaker:'supporterFateHere',
  ai_hungarian_war_dance:'bestFormation',
  ai_great_oak_salvo:'oakTributes',
  ai_adjacency_doctrine:'adjacencySourcesHere',
  ai_safe_row_sanctuary:'sanctuaryPieces',
  ai_reinforcement_exchange:'economyHere',
  ai_alpine_furnace:'furnaceLoad',
  ai_alpine_iron_line:'weakestMargin',
  ai_eventide_blockade:'enemySupportersHere',
  ai_hand_quarantine:'westGermanAvailable',
  ai_high_t_draw_mill:'highTActive',
  ai_university_counterbattery:'reactiveHavanoInHand',
  ai_selva_tidal_strike:'largestTypeCluster'
};
for(const [strategy, marker] of Object.entries(advancedHeuristicMarkers)){
  assert(aiSource.includes(marker), `${strategy} should include its stateful advanced-pilot decisions`);
}
for(const effectId of ['bh10','bh12','bh13','bh19']){
  assert(aiSource.includes(`case '${effectId}'`), `AI should explicitly resolve ${effectId}'s automatic engine effect`);
}
assert(aiSource.includes("cardActsAsPassive(card, '93')"), 'AI should activate copied Snowball Fight sources each turn');
assert(/function canFrenchFusiliersCopyPassive[\s\S]{0,500}id === '93'/.test(gameplaySource), 'French Fusiliers should be able to copy Snowball Fight');
assert(aiSource.includes("strat === 'ai_last_mohicans_ledger'"), 'Last Mohican pilot should make Howard prioritize Chingachlook');
assert(aiSource.includes("strat === 'ai_hellenic_heartbreaker'"), 'Hellenic pilot should make Howard prioritize Alexander');
assert(aiSource.includes("strat === 'ai_hungarian_war_dance'"), 'Hungarian pilot should force its Third Great War declaration');
assert(aiSource.includes("strat === 'ai_hungarian_war_dance' || strat === 'ai_crown_of_five'"), 'Crown pilot should force its Third Great War declaration');
assert(aiSource.includes("strat === 'ai_selva_tidal_strike'"), 'Selva pilot should force its Eventide declaration');
assert(aiSource.includes('aiChangedCardTimingBonus(move)'), 'shared move scoring should account for changed-card timing');
assert(aiSource.includes('aiShouldActivateSouthWind(cp)'), 'AI should conserve and deliberately activate South Wind Spearman');
assert(aiSource.includes('expeditionaries * 520'), 'ALPINE pilot should reward Expeditionary as consolidation material');
assert(aiSource.includes('balladActive && move.card.type === \'Supporter\''), 'ALPINE pilot should stop setting Supporters during the Ukulele ballad');
assert(aiSource.includes("if(id === '76') bonus += move.z === weakestZone"), 'Iron Line should deploy immutable ALPINE Infantry to the weakest front');
assert(aiSource.includes('eventideCount < 3 || (swing === 0 && eventideCount < 5)'), 'Li-Hua should conserve charges until they create a useful zone swing');
assert(aiSource.includes("if(!resolvedOpp._deckStrategy && Array.isArray(resolvedOpp.deck)"), 'monthly and persisted AI decks should recover their built-in pilot by deck signature');
const activePool = vm.runInNewContext(challengerSource.slice(challengerSource.indexOf('function isAIDeckEnabled('),
  challengerSource.indexOf('let _challengerAssetWarmupStarted')) + '\ngetAIDeckPoolForOpponent()', {AI_ONLY_RANDOM_DECKS:decks});
assert.equal(activePool.length, 60);
assert.equal(activePool.filter(d=>d.ids.includes('35')).length,1);
assert(activePool.every(d=>d.matchmaking===true && d.enabled!==false));
assert.deepStrictEqual(Array.from(activePool,d=>d.id),Array.from(require('./fate-deck-catalog').getDeckCatalog().opponentDecks,d=>d.id));

console.log('AI custom deck pool smoke test passed.');
