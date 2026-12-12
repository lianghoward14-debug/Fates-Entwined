// Headmaster AI preserves its reserve for later turns; a second recruitment is
// justified only when low Morale and a nearly empty hand demand recovery.
export function headmasterRecruitmentBudget({morale=400,handCount=0}={}){
  return morale<=100 && handCount<=3 ? 2 : 1;
}

// Allied Morale is shared. Spending half of it requires an actual resource
// emergency, never an opening recruit followed immediately by a paid recruit.
export function allowAlliedDesperateReinforcement({turn=1,handCount=0,hasPlayableAction=false,morale=200,maxMorale=200,losingZones=0}={}){
  return turn>2 && handCount<=2 && !hasPlayableAction && morale>0
    && (morale<=maxMorale*.4 || losingZones>=2);
}
