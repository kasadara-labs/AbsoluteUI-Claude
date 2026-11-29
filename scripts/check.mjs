import {readFileSync,readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const root=new URL('../',import.meta.url); const read=p=>readFileSync(new URL(p,root),'utf8');
const p=JSON.parse(read('.claude-plugin/plugin.json')), m=JSON.parse(read('.claude-plugin/marketplace.json')), pkg=JSON.parse(read('package.json')), c=JSON.parse(read('.mcp.json'));
assert.equal(p.name,'absoluteui'); assert.equal(p.version,pkg.version); assert.equal(m.plugins[0].version,p.version); assert.equal(m.plugins[0].source,'./');
assert.deepEqual(c.mcpServers.absoluteui,{type:'stdio',command:'node',args:['${CLAUDE_PLUGIN_ROOT}/scripts/resolve-mcp.mjs']});
for(const dir of ['skills','agents']) {
 const items=readdirSync(new URL(dir+'/',root)); assert.equal(items.length,dir==='skills'?12:5);
 for(const item of items){const name=dir==='skills'?item:item.replace(/\.md$/,'');const body=read(dir+'/'+item+(dir==='skills'?'/SKILL.md':'')).replace(/\r\n/g,'\n'); assert.ok(body.startsWith('---\nname: '+name+'\n')); assert.match(body,/\ndescription: .+\n/);assert.match(body,/\n---\n/);}
}
console.log('Manifest, skill and agent structural checks passed.');
