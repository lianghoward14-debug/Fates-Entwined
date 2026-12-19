// Both the route offset and stage index are zero-based.
export function campaignFatePercent(offset=0,stage=0){
  return 100+10*Math.floor((offset+stage)/4)+(stage===7?25:0);
}
