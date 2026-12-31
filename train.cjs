// Makes the two brains used by the page. node train.cjs   (writes brains.js)
const B=require('./brain.js'),fs=require('fs');let t=Date.now();
const m=B.school(B.newBrain(1),{count:5000});console.log('first brain',Date.now()-t,'ms');t=Date.now();
const m2=B.school({a:m.a.slice(),ab:m.ab.slice(),b:m.b.slice(),bb:m.bb.slice()},{seed:8,count:7000,dotted:.7});console.log('after school',Date.now()-t,'ms');
const pack=v=>{let k=0;for(const x of v)k=Math.max(k,Math.abs(x));return [k/127,Buffer.from(Int8Array.from(v,x=>Math.round(x/k*127)).buffer).toString('base64')]};
fs.writeFileSync('brains.js','// Two trained brains, made by train.cjs. Numbers are rounded to keep the file small.\nconst BRAINS='+JSON.stringify([m,m2].map(q=>({a:pack(q.a),ab:pack(q.ab),b:pack(q.b),bb:pack(q.bb)})))+";\nconst unpack=([k,s])=>{const b=atob(s),o=new Float32Array(b.length);for(let i=0;i<o.length;i++)o[i]=(b.charCodeAt(i)<<24>>24)*k;return o};\nconst loadBrain=i=>Object.fromEntries(Object.entries(BRAINS[i]).map(([n,v])=>[n,unpack(v)]));\nif(typeof module!=='undefined')module.exports={loadBrain};\n");
