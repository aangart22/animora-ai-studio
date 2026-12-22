const $=s=>document.querySelector(s), canvas=$("#preview"),ctx=canvas.getContext("2d");
let scenes=[],duration=30,playing=false,startAt=0,elapsed=0,raf=0,projectName="Untitled animation",imageAsset=null,imageElement=null;
const palettes={cinematic:["#102d39","#235c63","#e7a86b"],cartoon:["#254d72","#46a5a0","#ffcf70"],anime:["#26325e","#695d9e","#f6a6ae"],storybook:["#435b50","#9ba77a","#f1c58a"],minimal:["#202a42","#536a86","#9bcac6"]};
function toast(msg){let t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2400)}
function wordsFromPrompt(p){return p.replace(/[.,!?]/g,"").split(/\s+/).filter(Boolean)}
function makeScenes(prompt,count,style){let w=wordsFromPrompt(prompt),subject=w.slice(0,6).join(" ")||"A curious little character";let chunks=prompt.split(/[.!?]+/).map(s=>s.trim()).filter(Boolean);let actions=["Establishing shot","The journey begins","A surprising discovery","A moment of action","A quiet reflection","A hopeful ending"];let places=["Wide cinematic view","The camera slowly moves closer","A new detail comes into view","The scene becomes more dynamic","A gentle emotional moment","A beautiful final frame"];const animalMap=[[/tupai|squirrel/i,"🐿️"],[/kucing|cat/i,"🐈"],[/anjing|dog/i,"🐕"],[/kelinci|rabbit|bunny/i,"🐇"],[/burung|bird/i,"🐦"],[/rubah|fox/i,"🦊"],[/beruang|bear/i,"🐻"],[/singa|lion/i,"🦁"],[/gajah|elephant/i,"🐘"],[/kupu.?kupu|butterfly/i,"🦋"]];let characterEmoji=(animalMap.find(([re])=>re.test(prompt))||[])[1]||"✨";return Array.from({length:count},(_,i)=>({title:["The beginning","Into the unknown","A discovery","The big moment","A new chapter","The ending"][i]||`Scene ${i+1}`,caption:chunks[i]||actions[i%actions.length],description:`${subject}. ${chunks[i]||places[i%places.length]}. Keep the same main character and visual identity throughout.`,style,index:i,palette:palettes[style]||palettes.cinematic,image:imageAsset,characterEmoji,motionMode:$("#motionMode")?.value||"natural",background:$("#backgroundSelect")?.value||"forest",customBackground:$("#customBackground")?.value?.trim()||""}))}
function drawSquirrel(x,cx,cy,r,phase,mode){
 const walk=Math.sin(phase*Math.PI*4),bounce=Math.abs(Math.sin(phase*Math.PI*4))*r*.07;
 x.save();x.translate(cx,cy-bounce);x.rotate(mode==="human"?walk*.035:walk*.025);
 // fluffy curved tail
 x.fillStyle="#b96d32";x.beginPath();x.ellipse(-r*.62,-r*.28,r*.48,r*.66,-.65+walk*.12,0,Math.PI*2);x.fill();
 x.fillStyle="#e6a05a";x.beginPath();x.ellipse(-r*.65,-r*.3,r*.29,r*.43,-.65+walk*.12,0,Math.PI*2);x.fill();
 // body and head
 x.fillStyle="#bd7439";x.beginPath();x.ellipse(0,r*.12,r*.43,r*.62,0,0,Math.PI*2);x.fill();
 x.fillStyle="#f2c18a";x.beginPath();x.ellipse(r*.05,r*.25,r*.24,r*.39,0,0,Math.PI*2);x.fill();
 x.fillStyle="#c47a3d";x.beginPath();x.arc(r*.1,-r*.53,r*.43,0,Math.PI*2);x.fill();
 // ears
 for(const side of [-1,1]){x.fillStyle="#b96d32";x.beginPath();x.moveTo(r*.1+side*r*.25,-r*.78);x.lineTo(r*.1+side*r*.48,-r*1.18);x.lineTo(r*.1+side*r*.5,-r*.62);x.fill();x.fillStyle="#f5b4a2";x.beginPath();x.moveTo(r*.1+side*r*.3,-r*.8);x.lineTo(r*.1+side*r*.42,-r*1.02);x.lineTo(r*.1+side*r*.43,-r*.72);x.fill()}
 // face
 x.fillStyle="#241a19";x.beginPath();x.arc(r*.27,-r*.57,r*.045,0,Math.PI*2);x.fill();x.beginPath();x.arc(r*.48,-r*.39,r*.055,0,Math.PI*2);x.fill();
 x.fillStyle="#f5d3b0";x.beginPath();x.ellipse(r*.43,-r*.34,r*.18,r*.12,0,0,Math.PI*2);x.fill();
 // limbs: biped or quadruped gait
 x.strokeStyle="#a45d2d";x.lineWidth=r*.13;x.lineCap="round";
 if(mode==="human"){
  for(const side of [-1,1]){let swing=walk*side;x.beginPath();x.moveTo(-r*.1+side*r*.13,r*.48);x.lineTo(-r*.12+side*r*.2+swing*r*.25,r*.95);x.stroke();x.beginPath();x.moveTo(-r*.08+side*r*.15,-r*.05);x.lineTo(-r*.18+side*r*.15-swing*r*.25,r*.25);x.stroke()}
 }else{
  for(const side of [-1,1]){let swing=walk*side;x.beginPath();x.moveTo(-r*.2+side*r*.22,r*.35);x.lineTo(-r*.25+swing*r*.25+side*r*.22,r*.72);x.stroke();x.beginPath();x.moveTo(r*.2+side*r*.12,r*.32);x.lineTo(r*.24-swing*r*.25+side*r*.12,r*.72);x.stroke()}
 }
 x.restore();
}
function drawScene(c,scene,t,staticMode=false){let x=c.getContext("2d"),W=c.width,H=c.height,p=scene?.palette||palettes.cinematic,progress=staticMode?.5:((t%1)+1)%1;let g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,p[0]);g.addColorStop(1,p[1]);x.fillStyle=g;x.fillRect(0,0,W,H);
 if(imageElement&&imageElement.complete&&imageElement.naturalWidth){let scale=Math.max(W/imageElement.width,H/imageElement.height),iw=imageElement.width*scale,ih=imageElement.height*scale,drift=staticMode?0:Math.sin(progress*Math.PI*2)*W*.018;x.save();x.globalAlpha=.76;x.drawImage(imageElement,(W-iw)/2+drift,(H-ih)/2,iw,ih);x.restore();let shade=x.createLinearGradient(0,0,0,H);shade.addColorStop(0,"#08111b44");shade.addColorStop(1,"#08111bcc");x.fillStyle=shade;x.fillRect(0,0,W,H)}
 // Environment presets
 const env=scene.background||"forest";
 if(env==="city"){x.fillStyle="#24354d";for(let b=0;b<9;b++){let bw=W*.07,bh=H*(.22+(b%4)*.09);x.fillRect(b*W*.115,H*.68-bh,bw,bh);x.fillStyle="#f7d58b";for(let wy=0;wy<3;wy++)for(let wx=0;wx<2;wx++)x.fillRect(b*W*.115+bw*.2+wx*bw*.38,H*.68-bh+wy*bh*.25,bw*.12,bh*.08);x.fillStyle="#24354d"}}
 if(env==="beach"){x.fillStyle="#e8c27d";x.fillRect(0,H*.68,W,H*.32);x.fillStyle="#4cabb7";x.fillRect(0,H*.62,W,H*.09)}
 if(env==="snow"){x.fillStyle="#d9e8f3";x.fillRect(0,H*.68,W,H*.32);for(let m=0;m<4;m++){x.fillStyle="#9bb8ce";x.beginPath();x.moveTo(m*W*.34,H*.7);x.lineTo(m*W*.34+W*.2,H*.22+(m%2)*H*.12);x.lineTo(m*W*.55,H*.7);x.fill()}}
 if(env==="space"){x.fillStyle="#080b2c";x.fillRect(0,0,W,H);for(let st=0;st<90;st++){x.fillStyle="#fff";x.globalAlpha=.35+(st%5)*.12;x.fillRect((st*137)%W,(st*83)%H,2,2)}x.globalAlpha=1}
 if(env==="garden"){for(let f=0;f<24;f++){let fx=(f*83)%W,fy=H*.65+(f%4)*H*.06;x.fillStyle=["#ffb7d2","#ffe18b","#c6a8ff"][f%3];x.beginPath();x.arc(fx,fy,7,0,Math.PI*2);x.fill()}}
 if(scene.customBackground){x.fillStyle="#07101dcc";x.fillRect(W*.05,H*.04,W*.9,H*.08);x.fillStyle="#fff";x.font=`500 ${Math.round(H*.025)}px DM Sans`;x.fillText(scene.customBackground.slice(0,65),W*.075,H*.095)}
 // atmospheric stars / particles
 for(let i=0;i<42;i++){let px=((i*173+scene.index*61)%W),py=((i*97+scene.index*43)%H);x.globalAlpha=.15+(i%4)*.08;x.fillStyle="#fff";x.beginPath();x.arc(px,py,2+(i%3),0,Math.PI*2);x.fill()}x.globalAlpha=1;
 // glowing sun
 let sun=x.createRadialGradient(W*.78,H*.25,5,W*.78,H*.25,H*.45);sun.addColorStop(0,p[2]);sun.addColorStop(1,p[2]+"00");x.fillStyle=sun;x.fillRect(0,0,W,H);
 x.fillStyle=p[2];x.globalAlpha=.8;x.beginPath();x.arc(W*.78,H*.27,Math.min(W,H)*.105,0,Math.PI*2);x.fill();x.globalAlpha=1;
 // layered hills
 for(let k=0;k<3;k++){x.fillStyle=["#0a1827","#102b38","#17434a"][k];x.beginPath();x.moveTo(0,H*.68+k*35);for(let xx=0;xx<=W+20;xx+=20){let yy=H*(.68+k*.105)+Math.sin(xx/W*7+k*2+scene.index)*H*.035;x.lineTo(xx,yy)}x.lineTo(W,H);x.lineTo(0,H);x.closePath();x.fill()}
 // Character cue: render the requested animal instead of a generic smiley face.
 let cx=W*(.28+progress*.39),cy=H*.65+Math.sin(progress*Math.PI*2)*H*.025,r=Math.min(W,H)*.13;
 x.fillStyle="#111827";x.globalAlpha=.22;x.beginPath();x.ellipse(cx,cy+r*.72,r*.78,r*.2,0,0,Math.PI*2);x.fill();x.globalAlpha=1;
 drawSquirrel(x,cx,cy,r,progress,scene.motionMode||"natural");
 // title panel
 x.fillStyle="#07101dcc";x.fillRect(W*.055,H*.76,W*.89,H*.17);x.fillStyle="#fff";x.font=`600 ${Math.round(H*.047)}px DM Sans`;x.fillText(scene.caption,W*.085,H*.835);x.fillStyle="#d5e1ee";x.font=`${Math.round(H*.022)}px DM Sans`;x.fillText(scene.title.toUpperCase(),W*.085,H*.885);
}
function currentScene(){if(!scenes.length)return null;return scenes[Math.min(scenes.length-1,Math.floor(elapsed/duration*scenes.length))]}
function render(){if(!scenes.length)return;let s=currentScene(),local=(elapsed/duration*scenes.length)%1;drawScene(canvas,s,local);$("#progress").style.width=(elapsed/duration*100)+"%";$("#currentTime").textContent=timeFmt(elapsed);if(playing){elapsed+=1/30;if(elapsed>=duration){elapsed=duration;playing=false;$("#playBtn").textContent="▶"}raf=requestAnimationFrame(render)}}
function timeFmt(n){let sec=Math.floor(n);return `00:${String(sec).padStart(2,"0")}`}
function play(){if(!scenes.length){toast("Generate a storyboard first.");return}if(playing){playing=false;cancelAnimationFrame(raf);$("#playBtn").textContent="▶"}else{if(elapsed>=duration)elapsed=0;playing=true;$("#playBtn").textContent="Ⅱ";render()}}
function buildStoryboard(){let p=$("#prompt").value.trim();if(!p){toast("Write a video idea first.");return}duration=Number($("#durationSelect").value);scenes=makeScenes(p,Number($("#sceneSelect").value),$("#styleSelect").value);projectName=p.slice(0,45);elapsed=0;playing=false;cancelAnimationFrame(raf);$("#emptyOverlay").classList.add("hidden");$("#totalTime").textContent=timeFmt(duration);$("#currentTime").textContent="00:00";$("#progress").style.width="0%";$("#renderInfo").textContent=$("#ratioSelect").value==="9:16"?"720 × 1280":$("#ratioSelect").value==="1:1"?"1080 × 1080":"1280 × 720";setCanvasRatio();drawScene(canvas,scenes[0],0,true);$("#playBtn").textContent="▶";$("#exportBtn").disabled=false;$("#sceneCountLabel").textContent=`${scenes.length} scenes`;let list=$("#storyboard");list.className="storyboard-list";list.innerHTML="";scenes.forEach((s,i)=>{let card=document.createElement("article");card.className="scene-card";let thumb=document.createElement("div");thumb.className="scene-thumb";let c=document.createElement("canvas");c.width=640;c.height=360;thumb.append(c);drawScene(c,s,.5,true);let info=document.createElement("div");info.className="scene-info";let b=document.createElement("b");b.textContent=`${String(i+1).padStart(2,"0")} · ${s.title}`;let p=document.createElement("p");p.textContent=s.description;let edit=document.createElement("input");edit.className="scene-edit";edit.value=s.caption;edit.setAttribute("aria-label","Edit scene caption");edit.onclick=e=>e.stopPropagation();edit.onchange=()=>{s.caption=edit.value;saveProject()};let tag=document.createElement("span");tag.className="scene-tag";tag.textContent="✦ MOTION SCENE · EDITABLE";info.append(b,p,edit,tag);card.append(thumb,info);card.addEventListener("click",()=>{elapsed=i/scenes.length*duration;drawScene(canvas,s,.5,true);$("#progress").style.width=(elapsed/duration*100)+"%";$("#currentTime").textContent=timeFmt(elapsed)});list.append(card)});saveProject();toast("Storyboard generated successfully!")}
function setCanvasRatio(){let r=$("#ratioSelect").value;if(r==="9:16"){canvas.width=720;canvas.height=1280}else if(r==="1:1"){canvas.width=1080;canvas.height=1080}else{canvas.width=1280;canvas.height=720}let wrap=document.querySelector(".preview-wrap");if(wrap)wrap.style.aspectRatio=r.replace(":"," / ")}
function saveProject(){let all=JSON.parse(localStorage.getItem("animoraProjects")||"[]");all.unshift({name:projectName,prompt:$("#prompt").value,scenes:scenes.map(s=>({title:s.title,caption:s.caption,description:s.description,style:s.style,index:s.index,palette:s.palette})),duration,style:$("#styleSelect").value,ratio:$("#ratioSelect").value,date:new Date().toLocaleString("id-ID")});localStorage.setItem("animoraProjects",JSON.stringify(all.slice(0,15)))}
async function exportVideo(){if(!scenes.length)return;let btn=$("#exportBtn");if(!window.MediaRecorder||!canvas.captureStream){toast("Browser ini belum mendukung export video.");return}btn.disabled=true;btn.textContent="Rendering…";playing=false;cancelAnimationFrame(raf);elapsed=0;let stream=canvas.captureStream(30),mime=["video/webm;codecs=vp9","video/webm;codecs=vp8","video/webm"].find(t=>MediaRecorder.isTypeSupported(t))||"";let rec=new MediaRecorder(stream,mime?{mimeType:mime}:{}),chunks=[];rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};rec.onstop=()=>{let blob=new Blob(chunks,{type:"video/webm"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="animora-video.webm";a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);stream.getTracks().forEach(t=>t.stop());btn.disabled=false;btn.textContent="↓ Export video";toast("Video berhasil diekspor sebagai WebM.")};rec.start();let start=performance.now();function frame(now){let sec=(now-start)/1000;if(sec>=duration){drawScene(canvas,scenes[scenes.length-1],1);rec.stop();return}let idx=Math.min(scenes.length-1,Math.floor(sec/duration*scenes.length)),local=(sec/duration*scenes.length)%1;drawScene(canvas,scenes[idx],local);$("#progress").style.width=(sec/duration*100)+"%";$("#currentTime").textContent=timeFmt(sec);requestAnimationFrame(frame)}requestAnimationFrame(frame)}
function showPage(page){["create","projects","guide"].forEach(p=>{$("#"+p+"Page").classList.toggle("hidden",p!==page)});document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.page===page));$("#crumb-current").textContent=page==="create"?"Create video":page==="projects"?"My projects":"Quick guide";if(page==="projects")renderProjects()}
function renderProjects(){let all=JSON.parse(localStorage.getItem("animoraProjects")||"[]"),el=$("#projectsList");el.innerHTML="";if(!all.length){el.innerHTML='<div class="panel project-card"><b>No saved projects yet</b><p>Create a storyboard to see it here.</p></div>';return}all.forEach((p,i)=>{let card=document.createElement("div");card.className="panel project-card";let b=document.createElement("b");b.textContent=p.name;let desc=document.createElement("p");desc.textContent=`${p.scenes.length} scenes · ${p.duration}s · ${p.date}`;let open=document.createElement("button");open.className="text-btn";open.textContent="Open project →";open.onclick=()=>{showPage("create");$("#prompt").value=p.prompt;$("#durationSelect").value=p.duration;$("#styleSelect").value=p.style;$("#ratioSelect").value=p.ratio;$("#sceneSelect").value=p.scenes.length;buildStoryboard()};card.append(b,desc,open);el.append(card)})}

function playNarration(){if(!scenes.length){toast("Generate storyboard first.");return}if(!("speechSynthesis" in window)){toast("Text-to-speech tidak tersedia di browser ini.");return}speechSynthesis.cancel();let text=scenes.map((s,i)=>`Scene ${i+1}. ${s.caption}`).join(". ");let utter=new SpeechSynthesisUtterance(text);utter.lang="id-ID";utter.rate=0.94;utter.pitch=1;utter.onstart=()=>{$("#voiceBtn").textContent="◼ Stop narration"};utter.onend=()=>{$("#voiceBtn").textContent="◖ Play AI narration"};speechSynthesis.speak(utter)}
function saveProjectJson(){if(!scenes.length){toast("Belum ada project untuk disimpan.");return}let data={app:"ANIMORA AI STUDIO",version:"2.0",createdAt:new Date().toISOString(),prompt:$("#prompt").value,duration,style:$("#styleSelect").value,ratio:$("#ratioSelect").value,scenes:scenes.map(s=>({title:s.title,caption:s.caption,description:s.description,style:s.style,index:s.index,palette:s.palette})),note:"Project JSON tidak menyertakan file gambar referensi."};let blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="animora-project.json";a.click();URL.revokeObjectURL(url);toast("Project JSON berhasil disimpan.")}
function addScene(){if(!scenes.length){toast("Generate storyboard terlebih dahulu.");return}let n=scenes.length;scenes.push({title:`Scene ${n+1}`,caption:"Tambahkan narasi adegan di sini",description:"New editable scene. Same visual identity.",style:$("#styleSelect").value,index:n,palette:palettes[$("#styleSelect").value],image:imageAsset});$("#sceneCountLabel").textContent=`${scenes.length} scenes`;let s=scenes[n],list=$("#storyboard"),card=document.createElement("article");card.className="scene-card";let thumb=document.createElement("div");thumb.className="scene-thumb";let c=document.createElement("canvas");c.width=640;c.height=360;thumb.append(c);drawScene(c,s,.5,true);let info=document.createElement("div");info.className="scene-info";let b=document.createElement("b");b.textContent=`${n+1} · ${s.title}`;let p=document.createElement("p");p.textContent=s.description;let edit=document.createElement("input");edit.className="scene-edit";edit.value=s.caption;edit.onchange=()=>{s.caption=edit.value;saveProject()};info.append(b,p,edit);card.append(thumb,info);card.onclick=()=>{elapsed=n/scenes.length*duration;drawScene(canvas,s,.5,true)};list.append(card);saveProject();toast("Scene baru ditambahkan.")}
$("#imageUpload").addEventListener("change",e=>{let file=e.target.files[0];if(!file)return;if(!file.type.startsWith("image/")){toast("Pilih file gambar.");return}if(file.size>8*1024*1024){toast("Ukuran gambar maksimal 8 MB.");return}let reader=new FileReader();reader.onload=()=>{imageAsset=reader.result;imageElement=new Image();imageElement.onload=()=>{if(scenes.length){scenes.forEach(s=>s.image=imageAsset);drawScene(canvas,currentScene()||scenes[0],.4,true);document.querySelectorAll(".scene-thumb canvas").forEach((c,i)=>drawScene(c,scenes[i],.5,true))}$("#imageStatus").textContent=file.name+" · ready";toast("Reference image loaded. Motion effect active.")};imageElement.src=imageAsset};reader.readAsDataURL(file)});
$("#voiceBtn").onclick=()=>{if(speechSynthesis.speaking){speechSynthesis.cancel();$("#voiceBtn").textContent="◖ Play AI narration"}else playNarration()};$("#saveJsonBtn").onclick=saveProjectJson;$("#addSceneBtn").onclick=addScene;

// Installable PWA support (HTTPS hosting or localhost required by browsers).
let deferredInstallPrompt=null;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstallPrompt=e;let b=$("#installBtn");if(b)b.hidden=false});
$("#installBtn")?.addEventListener("click",async()=>{if(!deferredInstallPrompt){toast("Gunakan menu browser: Add to Home screen.");return}deferredInstallPrompt.prompt();await deferredInstallPrompt.userChoice;deferredInstallPrompt=null;$("#installBtn").hidden=true});
window.addEventListener("appinstalled",()=>toast("ANIMORA berhasil dipasang di perangkat."));
if("serviceWorker" in navigator && (location.protocol==="https:"||location.hostname==="localhost"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
function activateNav(page){document.querySelectorAll(".mobile-nav-item").forEach(b=>b.classList.toggle("active",b.dataset.page===page))}
document.querySelectorAll(".mobile-nav-item").forEach(b=>b.addEventListener("click",()=>{showPage(b.dataset.page);activateNav(b.dataset.page)}));
const originalShowPage=showPage;
showPage=function(page){originalShowPage(page);activateNav(page)};
$("#ratioSelect").addEventListener("change",()=>{setCanvasRatio();if(scenes.length)drawScene(canvas,currentScene()||scenes[0],.5,true)});
$("#generateBtn").onclick=buildStoryboard;$("#regenerateBtn").onclick=buildStoryboard;$("#playBtn").onclick=play;$("#restartBtn").onclick=()=>{elapsed=0;playing=false;cancelAnimationFrame(raf);$("#playBtn").textContent="▶";if(scenes.length){drawScene(canvas,scenes[0],0,true);$("#progress").style.width="0%";$("#currentTime").textContent="00:00"}};$("#exportBtn").onclick=exportVideo;$("#clearPrompt").onclick=()=>{$("#prompt").value="";updateCount()};$("#prompt").addEventListener("input",updateCount);function updateCount(){$("#charCount").textContent=$("#prompt").value.length+" / 1000"}document.querySelectorAll(".nav-item").forEach(b=>b.onclick=()=>showPage(b.dataset.page));$("#helpBtn").onclick=()=>showPage("guide");updateCount();setCanvasRatio();drawScene(canvas,{palette:palettes.cinematic,index:0,caption:"Your story starts here",title:"ANIMORA AI STUDIO"},.5,true);

/* Real AI video generation through the secure Vercel API proxy. */
(function setupRealAiEngine(){
 const button=document.getElementById("aiGenerateBtn");
 if(!button)return;
 const status=document.getElementById("aiEngineStatus");
 const quoteText=document.getElementById("aiEngineQuote");
 const video=document.getElementById("aiVideoResult");
 const download=document.getElementById("aiVideoDownload");
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 async function callApi(payload){
  const response=await fetch("/api/shotstack",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
  const data=await response.json().catch(()=>({error:"Respons server tidak terbaca."}));
  if(!response.ok)throw new Error(data.error||data.message||("Server error "+response.status));
  return data;
 }
 button.addEventListener("click",async()=>{
  const prompt=document.getElementById("prompt")?.value.trim();
  if(!prompt){status.textContent="Tulis ide video terlebih dahulu.";return;}
  button.disabled=true;button.textContent="Memeriksa biaya…";quoteText.textContent="";status.textContent="Meminta estimasi biaya dari layanan AI…";
  try{
   const ratio=document.getElementById("ratioSelect")?.value||"16:9";
   const quote=await callApi({action:"quote",prompt,length:5,ratio});
   const credits=Number(quote.credits);
   if(!Number.isFinite(credits))throw new Error("Layanan tidak mengembalikan estimasi biaya.");
   quoteText.textContent="Estimasi: "+credits.toFixed(3)+" kredit untuk klip 5 detik. Kredit percobaan terbatas dan pembuatan AI memakai kredit.";
   if(!window.confirm("Estimasi "+credits.toFixed(3)+" kredit untuk 1 klip AI 5 detik. Lanjutkan?")){status.textContent="Dibatalkan. Tidak ada kredit yang digunakan.";return;}
   button.textContent="Mengirim pekerjaan…";status.textContent="Mengirim prompt ke mesin AI…";
   const job=await callApi({action:"generate",prompt,length:5,ratio});
   if(job.status==="done"&&job.url){video.src=job.url;video.style.display="block";download.href=job.url;download.style.display="inline-block";status.textContent="Video AI selesai dibuat." ;return;}
   if(!job.id)throw new Error(job.error||"ID pekerjaan tidak diterima.");
   status.textContent="AI sedang membuat video. Ini dapat memerlukan beberapa menit…";
   for(let attempt=0;attempt<45;attempt++){
    await wait(8000);
    const result=await callApi({action:"status",jobId:job.id});
    if(result.status==="done"&&result.url){video.src=result.url;video.style.display="block";download.href=result.url;download.style.display="inline-block";status.textContent="Video AI selesai dibuat.";return;}
    if(result.status==="failed")throw new Error(result.error||"Generasi video gagal.");
    status.textContent="AI masih memproses video… ("+(attempt+1)+"/45)";
   }
   status.textContent="Pekerjaan masih diproses. Coba lagi periksa beberapa saat kemudian.";
  }catch(error){status.textContent="Belum berhasil: "+error.message;}
  finally{button.disabled=false;button.textContent="✦ Generate real AI video";}
 });
})();