import {releases,releaseBrief,parseCSV,columns,summarize,sampleCSV,mediaFixtures,mediaSearch} from "./advanced.mjs";
const $=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
const out=$("extra-output"),form=$("extra-form"),title=$("extra-title"),info=$("extra-info");
let mode="radar",table=null,media=[...mediaFixtures],next=4,epoch=0,mediaBusy=false;
function field(label,id,tag="input"){let l=el("label",label);l.htmlFor=id;let x=el(tag);x.id=id;form.append(l,x);return x}
function btn(label,onClick){let b=el("button",label,"primary");b.type="button";b.onclick=onClick;form.append(b);return b}
function option(select,label,value){let x=el("option",label);x.value=value;select.append(x)}
function renderRadar(){
 out.replaceChildren();const items=releaseBrief(releases,$("include-routine").checked);
 out.append(el("span",items.length+" / "+releases.length+" releases displayed","pill"));
 for(const v of items){let box=el("div",undefined,"source-row");box.append(el("strong",v.package+" · "+v.current+" → "+v.latest),el("p",v.impact.toUpperCase()+" · Score "+v.score+" · "+v.delta),el("p",v.notes),el("p",v.reasons.join(" · ")||"Routine update; no impact flags"));out.append(box)}
}
function renderData(){
 out.replaceChildren();
 try{
 const csv=parseCSV($("csv-source").value);
 if(!table||JSON.stringify(csv.headers)!==JSON.stringify(table.headers)||$("metric").options.length===0){const cs=$("metric"),gs=$("group");cs.replaceChildren();gs.replaceChildren();columns(csv).forEach(c=>option(cs,c,c));option(gs,"No grouping (per row)","");csv.headers.forEach(c=>option(gs,c,c));if(csv.headers.includes("channel"))gs.value="channel";if(columns(csv).includes("revenue"))cs.value="revenue"}
 table=csv;const v=summarize(table,$("metric").value,$("group").value);
 let summary=el("div",undefined,"stat-grid");
 for(const k of ["count","missing","total","mean","median","min","max"]){const a=el("div");a.append(el("strong",Number(v[k]).toLocaleString(undefined,{maximumFractionDigits:2})),el("span",k));summary.append(a)}
 out.append(el("span",v.rows+" records · "+v.column,"pill"),summary,el("h3",$("group").value?"Grouped totals":"Values by row"));
 const max=Math.max(...v.chart.map(x=>Math.abs(x.value)),1);for(const r of v.chart){let row=el("div",undefined,"bar-row");let label=el("span",r.label),track=el("div",undefined,"bar-track"),bar=el("div",undefined,"bar-fill");bar.style.width=(Math.abs(r.value)/max*100)+"%";if(r.value<0)bar.classList.add("negative");track.append(bar);row.append(label,track,el("strong",r.value.toLocaleString()));out.append(row)}
 if(v.truncated)out.append(el("p","Chart displays the first 10 rows or highest 10 group totals."));
 out.append(el("p","Bars use absolute magnitude; negative values are blue and retain a minus sign."));
 }catch(e){out.append(el("p",e.message))}
}
function mediaResult(){
 out.replaceChildren();const items=mediaSearch($("media-query").value,$("media-mode").value,media);
 out.append(el("span",items.length?items.length+" CITED SOURCES":"ABSTAINED","pill"));
 if(!items.length){out.append(el("p","No matching metadata or text. Supply a more specific query or source caption."));return}
 items.forEach(m=>{let box=el("div",undefined,"source-row");box.append(el("strong",m.id+" · "+m.title+" · "+m.modality+" · "+m.score),el("p",m.text));if(m.preview&&m.modality==="image"){const im=el("img");im.src=m.preview;im.alt=m.title;im.className="media-preview";box.append(im)}if(m.preview&&m.modality==="audio"){const a=el("audio");a.controls=true;a.preload="metadata";a.src=m.preview;box.append(a)}out.append(box)})
}
function resetMedia(){epoch++;media.filter(m=>m.preview?.startsWith("blob:")).forEach(m=>URL.revokeObjectURL(m.preview));media=[...mediaFixtures];next=4}
window.addEventListener("pagehide",resetMedia);
async function addMedia(){
 if(mediaBusy){$("file-status").textContent="A local source is already being read.";return;}
 const startEpoch=epoch;const file=$("local-file").files[0];let caption=$("media-caption").value.trim();if(!file){$("file-status").textContent="Choose one file.";return}
 if(file.size>5*1024*1024){$("file-status").textContent="File exceeds 5 MB.";return}
 if(media.length>=15){$("file-status").textContent="Maximum 15 sources; reset to clear uploads.";return}
 const type=file.type.toLowerCase();let kind,body,preview;
 mediaBusy=true;
 try{
  if(type==="text/plain"||type==="text/csv"){kind="text";if(file.size>20000)throw Error("Text file exceeds 20 KB.");body=(await file.text()).slice(0,20000);}
  else if(["image/jpeg","image/png","image/webp","image/gif"].includes(type)){kind="image";if(!caption)throw Error("A caption is required for local image search.");preview=URL.createObjectURL(file);
   const img=new Image();try{await new Promise((ok,bad)=>{img.onload=ok;img.onerror=bad;img.src=preview})}catch{throw Error("Image could not be decoded.")}body="Dimensions: "+img.naturalWidth+" × "+img.naturalHeight+" pixels. "+caption;}
  else if(["audio/wav","audio/x-wav","audio/mpeg","audio/ogg","audio/mp4","audio/webm"].includes(type)){kind="audio";if(!caption)throw Error("A caption is required for local audio search.");preview=URL.createObjectURL(file);
   const audio=new Audio();audio.preload="metadata";let t;try{await Promise.race([new Promise((ok,bad)=>{audio.onloadedmetadata=ok;audio.onerror=bad;audio.src=preview}),new Promise((_,bad)=>{t=setTimeout(()=>bad(new Error("Audio metadata timeout")),5000)})])}catch{throw Error("Audio metadata could not be decoded.")}finally{clearTimeout(t)}body="Duration: "+audio.duration.toFixed(2)+" seconds. "+caption;}
  else throw Error("Supported formats: plain text, CSV, PNG/JPEG/WebP/GIF, WAV/MP3/OGG/MP4/WebM audio.");
  if(startEpoch!==epoch){if(preview)URL.revokeObjectURL(preview);return;}
  media.push({id:"M"+next++,title:file.name.slice(0,150),modality:kind,text:body,preview});$("file-status").textContent=media.length+" sources · file added locally. Search its caption or text.";$("local-file").value="";$("media-caption").value="";mediaResult();
 }catch(e){if(preview)URL.revokeObjectURL(preview);if(startEpoch===epoch)$("file-status").textContent=e.message}finally{mediaBusy=false;}
}
function choose(nextMode){
 epoch++;mode=nextMode;form.replaceChildren();out.replaceChildren();document.querySelectorAll("[data-extra]").forEach(b=>{b.classList.toggle("active",b.dataset.extra===mode);b.setAttribute("aria-pressed",String(b.dataset.extra===mode))});
 if(mode==="radar"){title.textContent="Triage dependency releases";info.textContent="Compare current and latest stable versions in five fictional release fixtures. Rank security, withdrawn, breaking, major and deprecation flags; optionally show routine updates. No live registry or scheduler.";let box=field("Include routine releases","include-routine");box.type="checkbox";btn("Rank releases →",renderRadar);renderRadar();}
 else if(mode==="data"){title.textContent="Explore a CSV dataset";info.textContent="Paste up to 1,000 rows of CSV with headers. The browser detects numeric columns and calculates statistics and grouped charts. No code execution, generated SQL or external model.";field("CSV input","csv-source","textarea").value=sampleCSV;$("csv-source").rows=6;field("Numeric column","metric","select");field("Group by","group","select");btn("Analyze CSV →",renderData);$("csv-source").oninput=()=>{table=null};$("metric").onchange=renderData;$("group").onchange=renderData;table=null;renderData();}
 else{title.textContent="Search text and media evidence";info.textContent="Search synthetic text, an actual SVG chart and a synthetic WAV alert. Add local text or CSV, images or audio with a human caption. Text, captions and decoded metadata are indexed locally; no image understanding, speech recognition or embeddings.";field("Question","media-query","textarea").value="outage duration";let sel=field("Modality filter","media-mode","select");["all","text","image","audio"].forEach(m=>option(sel,m,m));btn("Find cited sources →",mediaResult);
 let file=field("Optional local source (max 5 MB; text max 20 KB)","local-file");file.type="file";file.accept=".txt,.csv,image/jpeg,image/png,image/webp,image/gif,audio/*";let cap=field("Human caption (required for image/audio)","media-caption");cap.maxLength=600;btn("Add source locally",addMedia);form.append(el("p",media.length+" sources in memory","source-row"));form.lastChild.id="file-status";btn("Reset local sources",()=>{resetMedia();$("file-status").textContent="Reset to three synthetic sources.";mediaResult()});mediaResult();}
}
document.querySelectorAll("[data-extra]").forEach(b=>b.onclick=()=>choose(b.dataset.extra));const requested=new URLSearchParams(location.search).get("mode");const direct={release:"radar",data:"data",multimodal:"media"};choose(Object.hasOwn(direct,requested)?direct[requested]:"radar");if(Object.hasOwn(direct,requested))document.querySelector(".extended").scrollIntoView();
