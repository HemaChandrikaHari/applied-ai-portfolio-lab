import test from "node:test";
import assert from "node:assert/strict";
import {evidence,search,authorize,route,run} from "../engine.mjs";
const cases=[
 ["What is required before exporting customer records?","A1"],
 ["Who should be alerted during downtime?","A2"],
 ["Which tests should be run for a dependency update?","A3"],
 ["receipt for employee travel reimbursements","A4"],
 ["How long are audit logs retained?","A5"],
 ["least privilege and per-user authorization","A6"],
 ["What about football match scores?",null],
 ["",null],
 ["unicorn banana galaxy",null],
 ["x".repeat(501),null]
];
for(const [q,id] of cases)test("retrieval "+q.slice(0,55),()=>{const result=evidence(q);if(id){assert.equal(result.sources[0].id,id);assert.ok(result.answer.includes("["+id+"]"));}else assert.equal(result.status,"abstain")});
test("custom corpus",()=>assert.equal(search("warranty",[{id:"X",title:"Warranty",text:"Warranty is 12 months"}])[0].id,"X"));
test("policy least privilege",()=>assert.equal(authorize({role:"researcher",tool:"inspect_release"}).decision,"deny"));
test("approval gate",()=>assert.equal(authorize({role:"engineer",tool:"draft_notice"}).decision,"require_approval"));
test("confirmation strictly boolean",()=>assert.equal(authorize({role:"engineer",tool:"draft_notice",confirmed:"true"}).decision,"require_approval"));
test("explicit approval",()=>assert.equal(authorize({role:"engineer",tool:"draft_notice",confirmed:true}).decision,"allow"));
test("unknown tool fails closed",()=>assert.equal(authorize({role:"engineer",tool:"constructor"}).decision,"deny"));
test("release route",()=>assert.equal(route("check dependency release").role,"engineer"));
test("blocked external action",()=>assert.equal(run("send email",true).audit.executed,false));
test("draft without confirmation",()=>assert.equal(run("draft notice").result,null));
test("draft after confirmation stays simulated",()=>assert.match(run("draft notice",true).result.draft,/Nothing sent/));
test("evidence routing",()=>assert.equal(run("audit logs retained").result.sources[0].id,"A5"));
