import {search} from "./engine.mjs";
export const releases=[
 {package:"sample-web",current:"1.4.2",latest:"2.0.0",notes:"Breaking API migration and deprecated v1 routing",security:false,yanked:false},
 {package:"sample-auth",current:"3.2.1",latest:"3.2.2",notes:"Security fix for token validation (simulated advisory)",security:true,yanked:false},
 {package:"sample-json",current:"4.0.0",latest:"4.0.1",notes:"Documentation and formatting updates",security:false,yanked:false},
 {package:"sample-queue",current:"2.1.0",latest:"2.1.0",notes:"Current release withdrawn after regression",security:false,yanked:true},
 {package:"sample-ui",current:"0.9.0",latest:"0.10.0",notes:"Deprecates legacy theme API",security:false,yanked:false}
];
function version(v){if(typeof v!=="string"||!/^\d{1,6}\.\d{1,6}\.\d{1,6}$/.test(v))throw Error("Use stable x.y.z versions.");return v.split(".").map(Number)}
function compare(a,b){for(let i=0;i<3;i++)if(a[i]!==b[i])return a[i]>b[i]?1:-1;return 0}
export function releaseRisk(entry){
 const cur=version(entry.current),latest=version(entry.latest);
 const cmp=compare(latest,cur); const delta=cmp===1?latest[0]!==cur[0]?"major":latest[1]!==cur[1]?"minor":"patch":cmp===0?"same":"older";
 const reasons=[];let score=0;
 if(entry.security===true){score+=5;reasons.push("Security flag")}
 if(entry.yanked===true){score+=4;reasons.push("Current release withdrawn")}
 if(cmp>0&&delta==="major"){score+=3;reasons.push("Major-version update")}
 if(cmp>0&&/\bbreaking\b/i.test(entry.notes)){score+=3;reasons.push("Breaking changes")}
 if(cmp>0&&/\bdeprecat(?:ed|es|ion|ing)\b/i.test(entry.notes)){score+=2;reasons.push("Deprecation")}
 return {...entry,delta,score,impact:score>=5?"high":score>=2?"medium":"routine",reasons};
}
export function releaseBrief(items=releases,includeRoutine=false){
 if(!Array.isArray(items)||items.length>100)throw Error("Maximum 100 releases.");
 return items.map(releaseRisk).filter(x=>includeRoutine||x.score>0).sort((a,b)=>b.score-a.score||a.package.localeCompare(b.package));
}
export function parseCSV(raw){
 if(typeof raw!=="string"||raw.length>100000)throw Error("CSV must be at most 100,000 characters.");
 raw=raw.replace(/^\uFEFF/,"");let rows=[],row=[],field="",quoted=false,closed=false;
 function emitField(){row.push(field);field="";closed=false;if(row.length>40)throw Error("Maximum 40 columns.");}
 function emitRow(){emitField();if(row.some(v=>v.trim()))rows.push(row);row=[];if(rows.length>1001)throw Error("Maximum 1,000 data rows.")}
 for(let i=0;i<raw.length;i++){const c=raw[i];
  if(quoted){if(c==='"'){if(raw[i+1]==='"'){field+='"';i++}else{quoted=false;closed=true}}else field+=c;continue}
  if(c==='"'){if(field!==""||closed)throw Error("Unexpected quote.");quoted=true}
  else if(c===","){emitField()}
  else if(c==="\r"||c==="\n"){if(c==="\r"&&raw[i+1]==="\n")i++;emitRow()}
  else{if(closed)throw Error("Unexpected text after closing quote.");field+=c}
 }
 if(quoted)throw Error("Unclosed quoted value.");
 if(field||row.length||closed)emitRow();
 if(rows.length<2)throw Error("Provide a header and at least one data row.");
 const headers=rows.shift().map(s=>s.trim());
 if(headers.some(h=>!h)||new Set(headers).size!==headers.length||rows.some(r=>r.length!==headers.length))throw Error("Headers must be unique and row widths must match.");
 return {headers,rows};
}
const numeric=(x)=> typeof x==="string"&&/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(x.trim())&&Number.isFinite(Number(x))&&Math.abs(Number(x))<=1e12;
export function columns(table){return table.headers.filter((_,i)=>table.rows.some(r=>r[i].trim()!=="")&&table.rows.every(r=>r[i].trim()===""||numeric(r[i])))}
export function summarize(table,column,group=""){
 const index=table.headers.indexOf(column),gi=table.headers.indexOf(group);
 if(index<0||!columns(table).includes(column))throw Error("Choose a numeric column.");
 if(group&&gi<0)throw Error("Group column not found.");
 const values=table.rows.filter(r=>r[index].trim()!=="").map(r=>Number(r[index])).sort((a,b)=>a-b);
 const n=values.length,total=values.reduce((a,b)=>a+b,0),median=n%2?values[(n-1)/2]:(values[n/2-1]+values[n/2])/2;
 const buckets=new Map();table.rows.forEach((row,i)=>{if(!row[index].trim())return;const label=gi>=0?row[gi]||"(blank)":"Row "+(i+1);buckets.set(label,(buckets.get(label)||0)+Number(row[index]))});
 const chart=[...buckets].map(([label,value])=>({label,value})).sort((a,b)=>gi>=0?b.value-a.value:0);
 return {column,rows:table.rows.length,count:n,missing:table.rows.length-n,total,mean:total/n,median,min:values[0],max:values[n-1],chart:chart.slice(0,10),truncated:chart.length>10};
}
export const sampleCSV="channel,orders,revenue\nWeb,12,1200\nStore,8,960\nWeb,14,1500\nPartner,5,650\nStore,10,1100";
export const mediaFixtures=[
 {id:"M1",title:"Incident debrief",modality:"text",text:"The simulated checkout outage lasted 18 minutes; the service recovered after rollback and verification."},
 {id:"M2",title:"Checkout duration chart",modality:"image",text:"Human caption: a sample bar chart comparing 18-minute checkout outage with 7-minute login outage. Both are fictional.",preview:"assets/incident-chart.svg"},
 {id:"M3",title:"Synthetic alert recording",modality:"audio",text:"Human caption: a single synthetic notification tone, no speech or music. The tone represents an incident alert.",preview:"assets/incident-alert.wav"}
];
export function mediaSearch(query,modality="all",items=mediaFixtures){
 if(!["all","text","image","audio"].includes(modality))throw Error("Unknown modality");
 const scoped=items.filter(d=>modality==="all"||d.modality===modality);
 return search(query,scoped,5).map(({id,title,modality,text,score,preview})=>({id,title,modality,text,score:Number(score.toFixed(3)),preview}));
}
