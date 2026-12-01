// Published MCP regression contract for upstream 0.13.3; no model credentials or browser required.
import assert from 'node:assert/strict';

export async function regression133(call, expectError) {
  const widget=(type,options,id='w1')=>({id,type,title:'Probe',layout:{x:0,y:0,w:4,h:2},...(options===undefined?{}:{options})});
  const check=(widgets,customWidgetTypes)=>call('validate_dashboard',{definition:JSON.stringify({schemaVersion:1,id:'probe',title:'Probe',widgets}),...(customWidgetTypes?{customWidgetTypes}:{})});
  const issue=(r,path,code)=>{assert.equal(r.valid,false);assert.ok(r.issues.some(i=>i.path===path&&(!code||i.code===code)),JSON.stringify(r));};
  const catalog=(await call('get_schema',{name:'dashboard'})).builtInWidgets;
  for(const type of ['kpi','line-chart','bar-chart','pie-chart','gauge','sparkline','bullet-chart','table','list','progress','text'])assert.ok(catalog[type],type);
  assert.ok(catalog['bar-chart'].options.some(o=>o.name==='series'&&o.required&&o.expected.includes('field')));
  issue(await check([widget('definitely-not-a-widget')]),'/widgets/0/type','unknown-widget-type');
  issue(await check([widget('text',{text:'Hello',notARealOption:123})]),'/widgets/0/options/notARealOption','widget-option');
  issue(await check([widget('bar-chart',{category:'region',series:['amount']})]),'/widgets/0/options/series/0');
  issue(await check([widget('text')]),'/widgets/0/options/text');
  for(const deltaMode of [1,'zz'])issue(await check([widget('kpi',{deltaMode})]),'/widgets/0/options/deltaMode');
  const valid=await check([widget('bar-chart',{category:'region',series:[{field:'amount',label:'Revenue',color:2}]}),widget('kpi',{deltaFormat:'absolute'},'w2')]);
  assert.equal(valid.valid,true,JSON.stringify(valid));assert.deepEqual(valid.uncheckedWidgets,[]);
  const custom=await check([widget('acme:map',{anything:1})],['acme:map']);
  assert.equal(custom.valid,true);assert.deepEqual(custom.uncheckedWidgets,[{path:'/widgets/0/type',type:'acme:map'}]);
  const both=await check([widget('nope'),widget('text',{text:'x'})]);
  assert.ok(both.issues.some(i=>i.code==='duplicate-id'));assert.ok(both.issues.some(i=>i.code==='unknown-widget-type'));
  console.log('PASS dashboard built-in catalog, widget options, unknown types, custom scope and structural checks');

  function merge(a,b){
    if(a===undefined)return b;
    if(Array.isArray(a)&&Array.isArray(b))return [...a,...b];
    if(typeof a==='string'&&typeof b==='string')return a+b;
    if(a&&b&&typeof a==='object'&&typeof b==='object'&&!Array.isArray(a)&&!Array.isArray(b)){
      const out={...a};for(const [k,v] of Object.entries(b))out[k]=merge(out[k],v);return out;
    }
    throw Error('Unexpected pagination shape');
  }
  async function pages(name,args,container,key){
    const first=await call(name,args);const total=first.pagination.pages;
    assert.ok(Number.isInteger(total)&&total>1&&total<=100);
    let whole;
    for(let page=1;page<=total;page++){
      const r=await call(name,{...args,page});
      assert.equal(r.pagination.part,key);assert.equal(r.pagination.page,page);assert.equal(r.pagination.pages,total);
      assert.equal(r.pagination.nextPage,page<total?page+1:undefined);
      assert.ok(JSON.stringify(r).length<25000,'Oversized page');
      assert.ok(r[container][key]!==undefined);
      whole=merge(whole,r[container][key]);
    }
    await expectError(name,{...args,page:total+1},/out of range/i);
    return whole;
  }
  const native=await pages('get_component',{name:'data-grid',sections:['options']},'sections','options');
  assert.ok(Array.isArray(native.options)&&native.options.length>20);
  const angular=await pages('get_angular',{name:'data-grid',declaration:'AuiDataGrid'},'parts','AuiDataGrid');
  const members=['inputs','models','outputs'].flatMap(k=>angular[k]??[]);
  assert.ok(members.length>=98,'Expected the documented 98+ signal members');
  for(const key of ['inputs','models','outputs']){const list=angular[key]??[];assert.equal(new Set(list.map(m=>m.name)).size,list.length,'Duplicate member within '+key);}
  await expectError('get_angular',{name:'data-grid',page:2},/declaration/i);
  await expectError('get_component',{name:'data-grid',sections:['options','events'],page:1},/exactly one section/i);
  console.log('PASS complete paginated Data Grid options and Angular declarations');

  const run=(code,framework)=>call('validate_usage',{code,framework});
  const template="import { Component } from '@angular/core';\n@Component({ template: `<form auiForm><aui-text-input label=\"Full name\" [description]=\"'Your legal name > nickname'\" name=full></aui-text-input><aui-select label=\"Team\"></aui-select><button auiButton>Save</button></form>` })\nexport class A {}";
  const usage=await run(template,'angular');
  assert.equal(usage.summary.errors,0,JSON.stringify(usage.diagnostics));
  assert.ok(!usage.diagnostics.some(d=>d.rule==='unknown-input'),JSON.stringify(usage.diagnostics));
  for(const bad of [template.replace('label="Full name"','lable="Full name"'),template.replace('label="Full name"','[lable]="\'Full name\'"')]){
    assert.notEqual(bad,template);
    const negative=await run(bad,'angular');
    const unknown=negative.diagnostics.filter(d=>d.rule==='unknown-input');
    assert.ok(unknown.length>0&&unknown.every(d=>d.message.includes("'lable'")),JSON.stringify(negative.diagnostics));
  }
  for(const name of ['form','text-input','select','button'])assert.ok(usage.componentsUsed.includes(name),name);
  const wrong=await run("import { Button } from '@absoluteui/components/button';\nconst b = Button.create(host, { text: 'Save', variant: 'primary' });",'ts');
  assert.ok(wrong.diagnostics.some(d=>d.rule==='argument-order'));assert.ok(!wrong.diagnostics.some(d=>d.rule==='unknown-option'));
  const right=await run("import { Button } from '@absoluteui/components/button';\nconst b = Button.create({ text: 'Save', variant: 'primary' });",'ts');
  assert.ok(!right.diagnostics.some(d=>['argument-order','unknown-option'].includes(d.rule)));
  const root=await call('get_api',{package:'core',module:'index'});assert.equal(root.module,null);
  await expectError('get_api',{package:'core',module:'indexx'},/Omit "module"/);
  const form=await call('get_angular',{name:'form',declaration:'AuiForm'});
  const submit=form.parts.AuiForm.outputs.find(o=>o.name==='submitted');assert.match(submit.description,/no abort signal/i);
  const alert=await call('get_angular',{name:'alert',declaration:'AuiAlert'});
  const message=alert.parts.AuiAlert.inputs.find(o=>o.name==='message');assert.equal(message.required,false);assert.match(message.description,/projected content/i);
  console.log('PASS Angular quoted attributes, component discovery, argument position, API root and form/alert metadata');
}
