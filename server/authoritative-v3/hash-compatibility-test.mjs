import assert from 'node:assert/strict';
import {canonicalHash,stableStringify} from '../../shared/engine/serialization.mjs';
function reference(input){
 let h=0xcbf29ce484222325n;
 for(let i=0;i<input.length;i++){
  for(const b of [input.charCodeAt(i)&255,input.charCodeAt(i)>>>8]){
   h=BigInt.asUintN(64,(h^BigInt(b))*0x100000001b3n);
  }
 }
 return 'fe3_'+h.toString(16).padStart(16,'0');
}
for(const input of ['', 'abc','🎴', {z:10,a:[true,null,'日本語']}, Array.from({length:65536},(_,i)=>String.fromCharCode(i)).join('')]){
 assert.equal(canonicalHash(input),reference(typeof input==='string'?input:stableStringify(input)));
}
for(let i=0;i<65536;i++)assert.equal(canonicalHash(String.fromCharCode(i)),reference(String.fromCharCode(i)));
console.log('PASS FNV compatibility across all UTF-16 code units');
