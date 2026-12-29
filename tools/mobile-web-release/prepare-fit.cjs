const fs=require('fs'),path=require('path');

function patchLayout(source,local){
  // Keep unrelated production layout code while replacing the complete fit calculation.
  const start=local.indexOf('    const peripheral = buildPeripheralLayout');
  const end=local.indexOf('    const fluidZoneW =',start);
  const from=source.search(/^    (?:let|const) innerH = Math.max\(1, vp.h/m);
  const to=source.indexOf('    const fluidZoneW =',from);
  if(start<0||end<0||from<0||to<0)throw Error('Unknown mobile layout structure');
  const fit=local.slice(start,end);
  const clearance=local.match(/^      clearanceY:.*$/m)[0];
  const visible=local.match(/^      const visibleRowCount =.*$/m)[0];
  return (source.slice(0,from)+source.slice(to))
    .replace(/^    const peripheral = buildPeripheralLayout.*\n/m,'')
    .replace(/^      clearanceY:.*\n/m,'')
    .replace('      rect:handRect,','      rect:handRect,\n'+clearance)
    .replace(/^      const visibleRowCount =.*$/m,visible)
    .replace('    const fluidZoneW =',fit+'    const fluidZoneW =');
}

async function prepare(){
  for(const name of ['02-match-layout-engine.js','04-match-renderer-adapter.js']){
    const file='src/scripts/render-v2/'+name;
    const response=await fetch('https://fates-entwined-main.fly.dev/'+file);
    if(!response.ok)throw Error(response.status);
    let s=await response.text();
    if(!s.includes('window.FateMobileInput?.gameHeight()')){
      s=s.replaceAll('window.innerHeight','(window.FateMobileInput?.gameHeight() || window.innerHeight)');
    }
    if(name.startsWith('02'))s=patchLayout(s,fs.readFileSync(file,'utf8'));
    new Function(s);
    fs.writeFileSync(path.join(__dirname,'release',file),s);
    console.log('Prepared '+name);
  }
}
if(require.main===module)prepare().catch(e=>{console.error(e);process.exit(1)});
module.exports={patchLayout};
