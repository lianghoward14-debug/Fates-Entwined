const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const source=fs.readFileSync('src/scripts/18-online-rooms.js','utf8');
const fn=source.slice(source.indexOf('  function phase7NextFrame(){'),source.indexOf('  function phase7FastPresentationMode(){'));
(async()=>{let frameCallback,cancelled=0;
const ctx={gameState:()=>({_fourPlayerOnline:{}}),setTimeout,clearTimeout,requestAnimationFrame:f=>{frameCallback=f;return 1},cancelAnimationFrame:()=>cancelled++};vm.createContext(ctx);vm.runInContext(fn,ctx);
let resolved=0;const start=Date.now();await vm.runInContext('phase7NextFrame()',ctx).then(()=>resolved++);assert(Date.now()-start<1000);frameCallback();await new Promise(r=>setTimeout(r,10));assert.equal(resolved,1);assert.equal(cancelled,1);
console.log('PASS: Headmaster presentation advances when animation frames stop; late frames cannot double-resolve.');})();
