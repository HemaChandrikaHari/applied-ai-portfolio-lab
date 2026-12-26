import test from "node:test";import assert from "node:assert/strict";import {spawn} from "node:child_process";import readline from "node:readline";
test("stdio MCP handshake, discovery and safe tool calls",async t=>{
 const p=spawn(process.execPath,["mcp-server.mjs"]);t.after(()=>p.kill());
 const readers=new Map();
 readline.createInterface({input:p.stdout}).on("line",line=>{const v=JSON.parse(line);readers.get(v.id)?.(v);readers.delete(v.id)});
 let id=0;const rpc=(method,params)=>new Promise((resolve,reject)=>{const k=++id;const timeout=setTimeout(()=>reject(Error("timeout")),3000);readers.set(k,r=>{clearTimeout(timeout);resolve(r)});p.stdin.write(JSON.stringify({jsonrpc:"2.0",id:k,method,params})+"\n")});
 assert.equal((await rpc("initialize",{protocolVersion:"2025-06-18",capabilities:{},clientInfo:{name:"test",version:"1"}})).result.serverInfo.name,"applied-ai-lab");
 p.stdin.write(JSON.stringify({jsonrpc:"2.0",method:"notifications/initialized"})+"\n");
 assert.equal((await rpc("tools/list",{})).result.tools.length,2);
 const res=await rpc("tools/call",{name:"evidence_search",arguments:{query:"audit logs retained"}});
 assert.equal(JSON.parse(res.result.content[0].text).sources[0].id,"A5");
 const blocked=await rpc("tools/call",{name:"route_fixture",arguments:{query:"delete records",confirmed:true}});
 assert.equal(JSON.parse(blocked.result.content[0].text).audit.decision,"deny");
 assert.equal((await rpc("tools/call",{name:"route_fixture",arguments:{query:"draft notice",confirmed:"yes"}})).error.code,-32602);
 assert.equal((await rpc("tools/call",{name:"unknown",arguments:{query:"x"}})).error.code,-32602);
});
