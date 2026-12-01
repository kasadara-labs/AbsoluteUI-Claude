// Published-package smoke: run from a consuming project on a supported Node version.
import {resolveMcp} from './resolve-mcp.mjs';
import {spawn} from 'node:child_process';
import {createInterface} from 'node:readline';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {regression133} from './regression-0133.mjs';

const expectedVersion=resolveMcp(process.env.CLAUDE_PROJECT_DIR || process.cwd()).version;
const child=spawn(process.execPath,[fileURLToPath(new URL('./resolve-mcp.mjs',import.meta.url))],{stdio:['pipe','pipe','inherit'],env:process.env});
const pending=new Map();
let id=0, fatal, closing=false;
const closed=new Promise(resolve=>child.once('close',(code,signal)=>resolve({code,signal})));
function fail(error) {
  fatal=error;
  for(const p of pending.values()){clearTimeout(p.timer);p.reject(error);}
  pending.clear();
}
child.on('error',fail);
child.on('exit',(code)=>{if(!closing)fail(Error(`MCP exited: ${code}`));});
child.stdin.on('error',fail);
const lines=createInterface({input:child.stdout});
lines.on('line',line=>{
  try {
    const msg=JSON.parse(line);
    assert.equal(msg.jsonrpc,'2.0');
    const p=pending.get(msg.id);
    if(!p)throw Error('Unexpected MCP response ID');
    clearTimeout(p.timer);
    pending.delete(msg.id);
    msg.error?p.reject(Error(JSON.stringify(msg.error))):p.resolve(msg.result);
  } catch(e){fail(e);}
});
function send(method,params={}) {
  if(fatal)return Promise.reject(fatal);
  const n=++id;
  return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>{pending.delete(n);reject(Error(`Timeout: ${method}`));},15000);
    pending.set(n,{resolve,reject,timer});
    child.stdin.write(JSON.stringify({jsonrpc:'2.0',id:n,method,params})+'\n');
  });
}
async function call(name,args) {
  const result=await send('tools/call',{name,arguments:args});
  assert.ok(!result.isError,`${name}: ${JSON.stringify(result.content)}`);
  assert.equal(typeof result.structuredContent,'object');
  assert.ok(result.content.some(c=>c.type==='text'));
  return result.structuredContent;
}
try {
  const init=await send('initialize',{protocolVersion:'2025-11-25',capabilities:{},clientInfo:{name:'absoluteui-plugin-smoke',version:'0.3.0'}});
  assert.equal(init.protocolVersion,'2025-11-25');
  assert.equal(init.serverInfo.version,expectedVersion);
  child.stdin.write(JSON.stringify({jsonrpc:'2.0',method:'notifications/initialized'})+'\n');

  const {tools}=await send('tools/list');
  const expected=['search_docs','list_components','get_component','get_examples','get_api','get_angular','get_guide','get_tokens','search_icons','get_setup','validate_usage','get_schema','validate_dashboard'];
  for(const name of expected){
    const tool=tools.find(t=>t.name===name);
    assert.ok(tool,`Missing ${name}`);
    assert.equal(tool.annotations.readOnlyHint,true);
    assert.equal(tool.annotations.destructiveHint,false);
    assert.equal(tool.inputSchema.type,'object');
  }
  const catalog=await call('list_components',{});
  assert.equal(catalog.version,expectedVersion);
  assert.ok(catalog.groups.some(g=>g.components.some(c=>c.name==='button')));
  const search=await call('search_docs',{query:'button',limit:3});
  assert.ok(search.hits.length>0 && search.hits.length<=3);
  const button=await call('get_component',{name:'button',sections:['overview']});
  assert.equal(button.name,'button');
  assert.equal(button.version,expectedVersion);

  const valid=await call('validate_usage',{code:'const n: number = 1;',framework:'ts'});
  assert.equal(valid.summary.errors,0);
  const invalid=await call('validate_usage',{code:'import { missing } from "@absoluteui/components/nonexistent-component";',framework:'ts'});
  assert.ok(invalid.diagnostics.some(d=>d.severity==='error'),'Expected an invalid AbsoluteUI entry point diagnostic');
  const invalidDashboard=await call('validate_dashboard',{definition:'{}'});
  assert.equal(invalidDashboard.valid,false);
  assert.ok(invalidDashboard.issues.length>0);
  const malformed=await send('tools/call',{name:'search_docs',arguments:{}});
  assert.equal(malformed.isError,true,'Required input must be validated');

  if(expectedVersion==='0.13.3')await regression133(call,async(name,args,pattern)=>{
    const r=await send('tools/call',{name,arguments:args});
    assert.equal(r.isError,true,JSON.stringify(r));
    assert.match(r.content.filter(c=>c.type==='text').map(c=>c.text).join('\n'),pattern);
  });
  else console.log('0.13.3-specific regressions not executed for '+expectedVersion+'; baseline only');
  const {prompts}=await send('prompts/list');
  for(const name of ['build_form','add_data_grid','build_dashboard','choose_component','review_accessibility','theme_app'])assert.ok(prompts.some(p=>p.name===name),`Missing prompt ${name}`);
  const {resources}=await send('resources/list');
  assert.ok(resources.some(r=>r.uri==='absoluteui://components'));
  const resource=await send('resources/read',{uri:'absoluteui://component/button/metadata/component'});
  assert.equal(JSON.parse(resource.contents[0].text).name,'button');
  await assert.rejects(send('resources/read',{uri:'file:///etc/passwd'}),/Resource not found/i);
  assert.deepEqual(await send('ping'),{});
  console.log(`MCP contract smoke passed: ${init.serverInfo.version}; ${tools.length} discovered tools`);
} finally {
  closing=true;
  child.stdin.end();
  let timeout;
  const result=await Promise.race([closed,new Promise(resolve=>{timeout=setTimeout(()=>resolve(null),5000);})]);
  clearTimeout(timeout);
  lines.close();
  if(!result){
    child.kill();
    throw Error('MCP launcher did not exit on stdin EOF within five seconds');
  }
  assert.equal(result.code,0,'MCP launcher should exit cleanly on EOF');
}
