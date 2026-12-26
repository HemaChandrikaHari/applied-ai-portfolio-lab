export const documents = [
 {id:"A1", title:"Access policy", text:"Customer records are confidential. Only authenticated employees assigned to the account may read the record. Export of customer data requires human approval."},
 {id:"A2", title:"Incident playbook", text:"For a severe service outage, open an incident, alert the on-call engineer, and record the timeline. Roll back the latest deployment if the incident lead authorizes it."},
 {id:"A3", title:"Dependency release checklist", text:"Review changelog and breaking changes. Run unit tests and integration tests in staging. Security patches receive priority; update the lockfile only after review."},
 {id:"A4", title:"Expense policy", text:"Employee travel reimbursements require a receipt and manager approval. Software subscriptions must be approved before purchase. No personal purchases may be reimbursed."},
 {id:"A5", title:"Document retention", text:"Audit logs are retained for 90 days. Never place passwords, access tokens, or secret keys in logs. Delete records only after the retention period and explicit approval."},
 {id:"A6", title:"API security", text:"Use least privilege, per-user authorization, and server-side validation. Access keys should be rotated periodically. Test access control with two distinct users."}
];
const stop = new Set("a an the of for to in is it on with by and or what which how when can should do does are be i my we our".split(" "));
const aliases={outages:"outage",downtime:"outage",incident:"incident",reimburse:"reimbursements",refund:"reimbursements",expenses:"expense",credential:"tokens",credentials:"tokens",keys:"keys",secrets:"secret",logs:"logs",dependencies:"dependency",packages:"dependency",updates:"update",authorization:"authorization",permissions:"authorization",customers:"customer",records:"records",patches:"patches"};
const words=s=> (s.toLowerCase().match(/[a-z0-9]+/g)||[]).filter(w=>!stop.has(w)).map(w=>aliases[w]||w);
const counts=xs=>xs.reduce((m,x)=>(m.set(x,(m.get(x)||0)+1),m),new Map());
export function search(query, docs=documents, limit=3) {
 if(typeof query!=="string" || query.length>500 || !Array.isArray(docs)|| docs.length===0 || docs.length>100) return [];
 const q=counts(words(query)); if(!q.size) return [];
 const ds=docs.map(d=>({doc:d,ts:words(d.title+" "+d.text)}));
 const df=new Map(); for(const {ts} of ds) for(const t of new Set(ts)) df.set(t,(df.get(t)||0)+1);
 const avg=ds.reduce((n,d)=>n+d.ts.length,0)/ds.length||1;
 const idf=t=>Math.log(1+(ds.length-(df.get(t)||0)+0.5)/((df.get(t)||0)+0.5));
 const qNorm=Math.sqrt([...q].reduce((n,[t,c])=>n+(c*idf(t))**2,0))||1;
 const ranked=ds.map(({doc,ts})=>{
   const tf=counts(ts); let bm=0,dot=0,norm=0,matched=0;
   for(const [t,c] of tf){const v=c*idf(t); norm+=v*v; if(q.has(t)){matched++;dot+=v*q.get(t)*idf(t);bm+= idf(t)*c*2.2/(c+1.2*(.25+.75*ts.length/avg));}}
   const cosine=dot/(Math.sqrt(norm)*qNorm||1);
   return {...doc, score:bm/(bm+2)*.65+cosine*.35, matched};
 }).filter(d=>d.matched>0 && d.score>=.13).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));
 return ranked.slice(0,Math.max(1,Math.min(5,limit)));
}
export function evidence(query, docs=documents){
 const sources=search(query,docs);
 return {status:sources.length?"evidence":"abstain",answer:sources.length?sources.map(s=>s.text+" ["+s.id+"]").join("\n\n"):"No supporting evidence found. Try a more specific question.",sources:sources.map(({id,title,score})=>({id,title,score:Number(score.toFixed(3))}))};
}
const toolPolicy={
 "read_fixture":{roles:["researcher","engineer"],approval:false},
 "search_evidence":{roles:["researcher","engineer"],approval:false},
 "inspect_release":{roles:["engineer"],approval:false},
 "draft_notice":{roles:["researcher","engineer"],approval:true}
};
export function authorize({role,tool,confirmed=false}={}){
 const p=Object.hasOwn(toolPolicy,tool)?toolPolicy[tool]:null;
 if(!p || !p.roles.includes(role))return {decision:"deny",reason:"Tool is outside the specialist's allowlist."};
 if(p.approval && confirmed!==true)return {decision:"require_approval",reason:"Explicit confirmation required; no action executed."};
 return {decision:"allow",reason:"Fixture-only tool permitted."};
}
export function route(query) {
 if(typeof query!=="string"||query.length>500||!query.trim())return {role:"none",tool:"none"};
 const s=query.toLowerCase();
 if(/\b(send|publish|delete|transfer|purchase|execute|shell)\b/.test(s))return {role:"none",tool:"none"};
 if(/\b(draft|notice|announce)\b/.test(s))return {role:"researcher",tool:"draft_notice"};
 if(/\b(release|dependency|changelog|patch|deployment)\b/.test(s))return {role:"engineer",tool:"inspect_release"};
 return {role:"researcher",tool:"search_evidence"};
}
export function run(query,confirmed=false){
 const plan=route(query);const policy=authorize({...plan,confirmed});
 const audit={...plan,...policy,executed:false};
 if(policy.decision!=="allow")return {audit,result:null};
 let result;
 if(plan.tool==="inspect_release")result={release:"fixture 2.1.0",checks:["Review changelog","Run staging tests","Review security patch"],source:"A3"};
 else if(plan.tool==="draft_notice")result={draft:"Draft notice: a fixture release is ready for review. Nothing sent."};
 else result=evidence(query);
 audit.executed=true;
 return {audit,result};
}
