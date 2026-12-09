// Requires Chrome and FFmpeg. Run from the project root.
const fs=require('node:fs');
const {resolve,join}=require('node:path');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const tmp=resolve('.mvp-tools'), backup=join(tmp,'intro-backup');
const video='course-introduction.mp4', captions='course-introduction.en.vtt';

async function renderWithChrome(onFrame, times){
  const http=require('node:http');
  const source=fs.readFileSync(join(__dirname,'introduction-motion.cjs'),'utf8');
  const html='<!doctype html><canvas id="screen" width="1920" height="1080"></canvas><script>'+
    'const module={exports:{}};'+source+'\n'+
    'const canvas=document.getElementById("screen"), g=canvas.getContext("2d");g.scale(1920/W,1080/H);'+
    '(async()=>{try {const times='+JSON.stringify(times)+';for(let i=0;i<times.length;i++){'+
    'render(g,times[i]);const blob=await new Promise(ok=>canvas.toBlob(ok,"image/jpeg",.91));'+
    'const response=await fetch("/frame/"+i,{method:"POST",body:blob});if(!response.ok)throw Error(await response.text());}'+
    'await fetch("/done",{method:"POST"});}catch(error){await fetch("/error",{method:"POST",body:String(error.stack||error)});}})();</script>';
  let completed,failed;
  const finished=new Promise((ok,no)=>{completed=ok;failed=no});
  const server=http.createServer(async(req,res)=>{
    if(req.url==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html);return}
    const chunks=[];
    for await(const chunk of req)chunks.push(chunk);
    try {
      if(req.url==='/done')completed();
      else if(req.url==='/error')failed(new Error(Buffer.concat(chunks).toString()));
      else if(req.url.startsWith('/frame/'))await onFrame(Buffer.concat(chunks),Number(req.url.split('/').at(-1)));
      res.end('ok');
    } catch(error){res.statusCode=500;res.end(String(error));failed(error)}
  });
  server.listen(0,'127.0.0.1');await once(server,'listening');
  const chrome=spawn(process.env.COURSE_CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',[
    '--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--disable-background-timer-throttling',
    '--user-data-dir='+fs.mkdtempSync(join(tmp,'intro-chrome-')), 'http://127.0.0.1:'+server.address().port,
  ],{stdio:'ignore'});
  chrome.once('error',failed);
  chrome.once('exit',code=>failed(new Error('Chrome closed before rendering: '+code)));
  try{await finished}finally{chrome.kill();server.closeAllConnections();server.close()}
}

const duration=98, fps=30;
const ff=process.env.COURSE_FFMPEG||join(tmp,'node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe');
const audio=join(backup,video);
const rendered=join(tmp,'course-introduction-cinematic.mp4');
const score=join(tmp,'intro-original-score.wav');

// Procedural low-volume score: original synthesized chords, without samples.
function synthesizeScore(){
  const rate=24000,n=duration*rate,b=Buffer.alloc(44+n*2);
  b.write('RIFF');b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);
  b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(rate,24);b.writeUInt32LE(rate*2,28);
  b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(n*2,40);
  const chords=[[45,52,57,60,64],[41,48,55,57,60],[48,55,59,62,64],[43,50,57,59,62]]
    .map(chord=>chord.map(note=>2*Math.PI*440*2**((note-69)/12)));
  const tone=(chord,t)=>chord.reduce((sum,f,j)=>{
    const x=f*t+j*1.23;
    return sum+(.67+.33*Math.sin(t*(.29+j*.079)+j))*(Math.sin(x)+.20*Math.sin(x*2.004))*(j?.12:.27);
  },0);
  for(let i=0;i<n;i++){
    const t=i/rate,k=Math.floor(t/7),f=Math.min(1,(t%7)/2),fade=Math.min(1,t/2,(duration-t)/2.7);
    b.writeInt16LE(Math.round((tone(chords[(k+3)%4],t)*(1-f)+tone(chords[k%4],t)*f)*fade*2800),44+2*i);
  }
  fs.writeFileSync(score,b);
}
function reviseCaptions(){
  const source=fs.readFileSync(join(backup,captions),'utf8').replaceAll('\r','');
  const cues=source.trim().split('\n\n').slice(1);
  const stamp=t=>new Date(Math.round(t*1000)).toISOString().slice(11,23);
  const time=s=>s.split(':').reduce((total,n)=>total*60+Number(n),0);
  const result=[];
  for(const cue of cues){
    const [range,...lines]=cue.split('\n');
    const [a,b]=range.split(' --> ').map(time), words=lines.join(' ').replace('Career Plus','CareerPluse').split(' ');
    const total=words.length;
    let offset=a;
    while(words.length){
      let n=Math.min(10,words.length);
      if(words.length>12){
        const stop=words.slice(4,10).findIndex(w=>/[,.!?;]$/.test(w));
        if(stop>=0)n=stop+5;
      }
      if(words.length-n>0 && words.length-n<4)n-=4-(words.length-n);
      const phrase=words.splice(0,n).join(' ');
      const end=words.length?offset+(b-a)*n/total:b;
      result.push(stamp(offset)+' --> '+stamp(end)+' line:89% position:50% size:76% align:center\n'+phrase.replace(/^(.{20,43}) (?=.{12,}$)/,'$1\n'));
      offset=end;
    }
  }
  return 'WEBVTT\n\nSTYLE\n::cue { color: #f4f8ff; background-color: rgba(4, 8, 24, 0.9); }\n\n'+result.join('\n\n')+'\n';
}
async function main(){
  if(process.argv.includes('--preview')) {
    const frames=[6,27,49,68,84,94];
    await renderWithChrome((frame,i)=>fs.writeFileSync(join(tmp,'intro-preview-'+frames[i]+'.jpg'),frame),frames);
    return;
  }
  if(!fs.existsSync(audio))throw new Error('Back up the original MP4 and VTT in .mvp-tools/intro-backup first.');
  synthesizeScore();
  const encoder=spawn(ff,[
    '-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0',
    '-i',audio,'-i',score,'-filter_complex','[2:a]volume=0.72[bed];[1:a]apad[voice];[voice][bed]amix=inputs=2:duration=shortest:dropout_transition=0,volume=2,loudnorm=I=-15:TP=-1.5:LRA=7[a]',
    '-map','0:v','-map','[a]','-t',String(duration),'-c:v','libx264','-preset','veryfast','-crf','21',
    '-maxrate','4M','-bufsize','8M','-pix_fmt','yuv420p','-g','60','-c:a','aac','-b:a','128k','-ar','48000','-ac','2','-movflags','+faststart',rendered,
  ],{stdio:['pipe','ignore','inherit']});
  let failure;
  encoder.stdin.on('error',error=>{failure=error});
  const done=once(encoder,'close');
  await renderWithChrome(async (jpeg,frame)=>{
    if(failure||encoder.exitCode!==null)throw failure||new Error('Encoder exited early.');
    if(!encoder.stdin.write(jpeg)){
      // Remove the close listener after each successful drain.
      await new Promise((resolve,reject)=>{
        const onClose=()=>{encoder.stdin.off('drain',drain);reject(new Error('Encoder stopped during render.'))};
        const drain=()=>{encoder.off('close',onClose);resolve()};
        encoder.once('close',onClose);encoder.stdin.once('drain',drain);
      });
    }
    if(frame%300===0)console.log('Rendered '+frame/fps+' / '+duration+' seconds.');
  },Array.from({length:duration*fps},(_,i)=>i/fps));
  encoder.stdin.end();
  const [status]=await done;
  if(status!==0)throw new Error('FFmpeg exited with status '+status);
  fs.writeFileSync(join(tmp,captions),reviseCaptions());
  console.log(rendered);
}
main().catch(error=>{console.error(error);process.exitCode=1});
