// Headmaster AI preserves its reserve for later turns; a second recruitment is
// justified only when low Morale and a nearly empty hand demand recovery.
export function headmasterRecruitmentBudget({morale=400,handCount=0}={}){
  return morale<=100 && handCount<=3 ? 2 : 1;
}
