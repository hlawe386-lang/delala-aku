import { createWorker } from 'tesseract.js';
import fs from 'fs';
import path from 'path';
const dir='C:/Users/IT4th/AppData/Local/Temp/pdfimgs2';
const files=fs.readdirSync(dir).filter(f=>f.startsWith('mask-')).sort();
const worker = await createWorker('eng');
const out=[];
for(const f of files){
  const r=await worker.recognize(path.join(dir,f));
  out.push('===== '+f+' =====\n'+r.data.text);
  console.log('ocr',f, r.data.text.length,'chars');
}
fs.writeFileSync('C:/Users/IT4th/AppData/Local/Temp/pdf-ocr.txt',out.join('\n\n'));
await worker.terminate();
console.log('ALL DONE');
