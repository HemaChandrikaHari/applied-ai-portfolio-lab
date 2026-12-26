import {evidence,authorize,run} from "./engine.mjs";
const $=id=>document.getElementById(id);
const modes={
 search:{title:"Find supporting evidence",info:"Hybrid lexical retrieval combines BM25 and TF-IDF cosine similarity. Answers are direct excerpts with citation IDs; unknown questions abstain.",examples:["What is required before exporting customer records?","How long are audit logs retained?","Who won the cricket match?"]},
 policy:{title:"Inspect a tool decision",info:"Choose a pre-defined role and tool. Unknown tools fail closed; drafting requires confirmation. No files, commands or emails are executed.",examples:["researcher:search_evidence","researcher:inspect_release","engineer:draft_notice","engineer:send_email"]},
 router:{title:"Route a request to a specialist",info:"Intent rules select an engineer or researcher. Only synthetic tools are called, using the same approval policy and an observable decision trace.",examples:["Check dependency release security patch","Find the policy about expense reimbursements","Draft a release notice","Send a real email"]}};
let mode="search";
const node=(tag,text,cls)=>{let n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n};
function render(){
 const output=$("output");output.replaceChildren();
 const q=$("query").value.trim(),confirmed=$("confirm").checked;
 if(!q){output.append(node("p","Enter a question or task."));return;}
 if(mode==="search"){const r=evidence(q);$("result-heading").textContent="Grounded result";output.append(node("span",r.status==="abstain"?"ABSTAINED":"EVIDENCE FOUND","pill"));output.append(node("p",r.answer,"out-text"));r.sources.forEach(s=>output.append(node("div",s.id+" · "+s.title+" · Score "+s.score.toFixed(3),"source-row")));}
 else if(mode==="policy"){const [role,tool]=q.split(":").map(x=>x.trim());const r=authorize({role,tool,confirmed});$("result-heading").textContent="Policy decision";output.append(node("span",r.decision.toUpperCase(),"pill"),node("p",r.reason),node("pre",JSON.stringify({role,tool,confirmed,...r,executed:false},null,2)));}
 else{const r=run(q,confirmed);$("result-heading").textContent="Routing trace";output.append(node("span",r.audit.decision.toUpperCase(),"pill"),node("pre",JSON.stringify(r,null,2)));}
}
function select(next){mode=next;document.querySelectorAll("nav button").forEach(b=>{b.classList.toggle("active",b.dataset.mode===mode);b.setAttribute("aria-pressed",String(b.dataset.mode===mode))});const m=modes[mode];$("mode-title").textContent=m.title;$("mode-info").textContent=m.info;$("query").value=m.examples[0];$("confirm").checked=false;$("approval").classList.toggle("hidden",mode==="search");$("examples").replaceChildren(...m.examples.map(s=>{let b=node("button",s);b.onclick=()=>{$("query").value=s;render()};return b}));render()}
document.querySelectorAll("nav button").forEach(b=>b.onclick=()=>select(b.dataset.mode));$("execute").onclick=render;const requested=new URLSearchParams(location.search).get("mode");select(Object.hasOwn(modes,requested)?requested:"search");if(Object.hasOwn(modes,requested))document.querySelector(".lab").scrollIntoView();
