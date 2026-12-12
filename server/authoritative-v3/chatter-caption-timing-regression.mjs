import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const source = fs.readFileSync(path.join(root, 'src/scripts/47-idle-chatter.js'), 'utf8');
const start = source.indexOf('function captionBoundaries(');
const end = source.indexOf('let boleslawLoudness', start);
if(start < 0 || end < 0) throw new Error('Caption timing helper is missing');
const captionBoundaries = vm.runInNewContext(source.slice(start, end) + '\ncaptionBoundaries;');

const levels = Array.from({length: 200}, (_, index) => index >= 87 && index <= 94 ? .002 : .12);
const boundaries = captionBoundaries(['First sentence.', 'Second sentence.'], 10, levels, .05);
if(boundaries.length !== 1 || boundaries[0] < 4.35 || boundaries[0] > 4.7)
  throw new Error(`Caption missed the spoken pause: ${boundaries}`);

const many = captionBoundaries(['one', 'two', 'three', 'four'], 8, Array(160).fill(.1), .05);
if(many.length !== 3 || many.some((time, index) => time <= (many[index-1] || 0) || time >= 8))
  throw new Error(`Caption boundaries are invalid: ${many}`);

console.log('Chatter caption pause alignment and ordered transitions passed');
