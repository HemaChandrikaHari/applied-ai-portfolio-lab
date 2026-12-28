// Local, stdio-only MCP server. No network, subprocesses, or external side effects.
import readline from "node:readline";
import {evidence,run} from "./engine.mjs";
const line=readline.createInterface({input:process.stdin,crlfDelay:Infinity});
const tools=[
{name:"evidence_search",description:"Return cited excerpts from the synthetic fixture corpus",inputSchema:{type:"object",properties:{query:{type:"string",maxLength:500}},required:["query"],additionalProperties:false}},
{name:"route_fixture",description:"Dry-run specialist routing with an explicit approval gate; only synthetic tools",inputSchema:{type:"object",properties:{query:{type:"string",maxLength:500},confirmed:{type:"boolean"}},required:["query"],additionalProperties:false}}
];
function send(message){process.stdout.write(JSON.stringify(message)+"\n");}
for await(const input of line){
 let data;
 try{data=JSON.parse(input)}catch{send({jsonrpc:"2.0",id:null,error:{code:-32700,message:"Parse error"}});continue;}
 if(!data||typeof data!=="object"||Array.isArray(data)||data.jsonrpc!=="2.0"||typeof data.method!=="string"){send({jsonrpc:"2.0",id:data?.id??null,error:{code:-32600,message:"Invalid request"}});continue;}
 if(!Object.hasOwn(data,"id"))continue;
 try{
  let result;
  if(data.method==="initialize")result={protocolVersion:["2024-11-05","2025-03-26","2025-06-18","2025-11-25"].includes(data.params?.protocolVersion)?data.params.protocolVersion:"2025-06-18",capabilities:{tools:{}},serverInfo:{name:"applied-ai-lab",version:"1.0.0"}};
  else if(data.method==="ping")result={};
  else if(data.method==="tools/list")result={tools};
  else if(data.method==="tools/call"){
   const {name,arguments:a={}}=data.params??{};
   if(typeof a.query!=="string"||!a.query.trim()||a.query.length>500||Object.keys(a).some(k=>k!=="query"&&(name!=="route_fixture"||k!=="confirmed"))||(a.confirmed!==undefined&&typeof a.confirmed!=="boolean"))throw Object.assign(Error("Invalid tool arguments"),{code:-32602});
   if(!tools.some(t=>t.name===name))throw Object.assign(Error("Unknown tool"),{code:-32602});
   const value=name==="evidence_search"?evidence(a.query):run(a.query,a.confirmed);
   result={content:[{type:"text",text:JSON.stringify(value)}]};
  } else throw Object.assign(Error("Method not found"),{code:-32601});
  send({jsonrpc:"2.0",id:data.id,result});
 }catch(e){send({jsonrpc:"2.0",id:data.id,error:{code:e.code??-32603,message:e.message}})}
}
