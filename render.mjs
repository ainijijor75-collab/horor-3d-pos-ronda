import {open} from './shot.mjs';import {spawn} from 'child_process';import fs from 'fs';
const FPS=30,JD=JSON.parse(fs.readFileSync('jadwal.json'));let segs=JD.segmen;
if(process.env.SHARD!==undefined){const n=+(process.env.NSHARD||4),k=+process.env.SHARD,total=Math.round(JD.T*FPS);
 segs=Array.from({length:n},(_,i)=>[Math.floor(total*i/n),Math.floor(total*(i+1)/n)]);process.env.SEG=String(k)}const {p,close}=await open(+(process.env.LEBAR||1080),+(process.env.TINGGI||1920));
await p.evaluate(()=>{window.frame(0);window.frame(0)});
for(let k=0;k<segs.length;k++){const out=`out/seg${k}.mp4`;if(fs.existsSync(out)||(process.env.SEG&&+process.env.SEG!==k))continue;const f=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','15','-pix_fmt','yuv420p',`out/tmp${k}.mp4`],{stdio:['pipe','inherit','inherit']});
 for(let i=segs[k][0];i<segs[k][1];i++){const d=await p.evaluate(t=>window.grab(t),i/FPS);if(!f.stdin.write(Buffer.from(d.split(',')[1],'base64')))await new Promise(r=>f.stdin.once('drain',r));if(i%30==0)fs.writeFileSync('out/progress.txt',i+' '+new Date().toISOString())}
 f.stdin.end();const c=await new Promise(r=>f.on('close',r));if(c==0)fs.renameSync(`out/tmp${k}.mp4`,out)}
await close();console.log('DONE');
