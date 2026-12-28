import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import readline from 'node:readline';

test('local MCP null request returns Invalid Request without ending session',async t=>{
 const p=spawn(process.execPath,['mcp-server.mjs'],{stdio:['pipe','pipe','pipe']});
 t.after(()=>p.kill());
 const lines=readline.createInterface({input:p.stdout});const output=[];
 lines.on('line',l=>output.push(JSON.parse(l)));
 p.stdin.end('null\n'+JSON.stringify({jsonrpc:'2.0',id:1,method:'ping'})+'\n');
 const [code]=await once(p,'close');
 assert.equal(code,0);assert.equal(output[0].error.code,-32600);assert.deepEqual(output[1],{jsonrpc:'2.0',id:1,result:{}});
});
class E{
 constructor(tag='div'){this.tag=tag;this.children=[];this.dataset={};this.value='';this.checked=false;this.classList={toggle(){},add(){}};this.style={};this.files=[]}
 append(...items){if(this.tag==='select'&&!this.children.length&&items.length)this.value=items[0].value;this.children.push(...items)}
 replaceChildren(...items){this.children=items}
 setAttribute(){}
 scrollIntoView(){}
 get lastChild(){return this.children.at(-1)}
}
function find(e,id){if(e.id===id)return e;for(const ch of e.children){const found=find(ch,id);if(found)return found;}return null}
function harness(){
 const root=new E();
 for(const id of ['extra-output','extra-form','extra-title','extra-info']){const e=new E();e.id=id;root.append(e);}
 const $=id=>find(root,id),form=$('extra-form');
 globalThis.document={getElementById:$,createElement:t=>new E(t),querySelectorAll:()=>[],querySelector:()=>root};
 globalThis.window={addEventListener(){}};
 globalThis.location={search:'?mode=multimodal'};
 return {$,button:label=>form.children.find(e=>e.tag==='button'&&e.textContent===label)};
}
test('reset discards a file that finishes reading later',async()=>{
 const {$,button}=harness();await import('../extended.mjs?reset');
 let complete;const file={name:'late.txt',size:20,type:'text/plain',text:()=>new Promise(r=>complete=r)};
 $('local-file').files=[file];
 const pending=button('Add source locally').onclick();
 button('Reset local sources').onclick();
 complete('private sample text');await pending;
 assert.equal($('file-status').textContent,'Reset to three synthetic sources.');
});
test('repeated clicks do not start another decode while the first upload is pending',async()=>{
 const {$,button}=harness();await import('../extended.mjs?busy');
 let calls=0,finish=[];const file={name:'one.txt',size:20,type:'text/plain',text:()=>{calls++;return new Promise(r=>finish.push(r));}};
 $('local-file').files=[file];
 const p=button('Add source locally').onclick(),q=button('Add source locally').onclick();
 finish.forEach(r=>r('local sample'));await Promise.all([p,q]);
 assert.equal(calls,1);assert.match($('file-status').textContent,/^4 sources/);
});
