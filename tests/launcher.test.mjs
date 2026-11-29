import {test} from 'node:test'; import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync,symlinkSync} from 'node:fs'; import {tmpdir} from 'node:os'; import {join} from 'node:path';
import {resolveMcp,supportedNode,childEnvironment} from '../scripts/resolve-mcp.mjs';
function fixture(t){const root=mkdtempSync(join(tmpdir(),'aui test '));t.after(()=>rmSync(root,{recursive:true,force:true}));return root;}
function pkg(root,name,version,bin='dist/bin.js'){const dir=join(root,'node_modules','@absoluteui',name);mkdirSync(join(dir,'dist'),{recursive:true});writeFileSync(join(dir,'package.json'),JSON.stringify({name:`@absoluteui/${name}`,version,bin:{'absoluteui-mcp':bin}}));writeFileSync(join(dir,'dist','bin.js'),'');writeFileSync(join(dir,'dist','content.json'),'{}');return dir;}
test('supported upstream Node versions',()=>{for(const v of ['22.22.3','22.23.0','24.15.0','25.0.0'])assert.ok(supportedNode(v));for(const v of ['22.22.2','22.16.0','23.9.0','24.14.9','24.15.0-rc.1'])assert.ok(!supportedNode(v));});
test('matching packages',t=>{const root=fixture(t);pkg(root,'mcp','0.13.0');pkg(root,'angular','0.13.0');assert.equal(resolveMcp(root).version,'0.13.0');});
test('hoisted workspace',t=>{const root=fixture(t);pkg(root,'mcp','0.13.0');const child=join(root,'apps','portal');mkdirSync(child,{recursive:true});pkg(child,'components','0.13.0');assert.equal(resolveMcp(child).packages['@absoluteui/components'],'0.13.0');});
test('missing MCP fails closed',t=>assert.throws(()=>resolveMcp(fixture(t)),/Install the matching/));
test('mismatched versions fail closed',t=>{const root=fixture(t);pkg(root,'mcp','0.13.0');pkg(root,'core','0.12.0');assert.throws(()=>resolveMcp(root),/does not match/);});
test('unexpected bin rejected',t=>{const root=fixture(t);pkg(root,'mcp','0.13.0','../../bad.js');assert.throws(()=>resolveMcp(root),/Unexpected/);});
test('nested project installation wins',t=>{const root=fixture(t);pkg(root,'mcp','0.12.0');const child=join(root,'app');mkdirSync(child);pkg(child,'mcp','0.13.0');assert.equal(resolveMcp(child).version,'0.13.0');});
test('docs-only project accepts installed MCP',t=>{const root=fixture(t);pkg(root,'mcp','0.13.0');assert.deepEqual(resolveMcp(root).packages,{});});

test('missing binary is rejected with remediation',t=>{const root=fixture(t);const dir=pkg(root,'mcp','0.13.0');rmSync(join(dir,'dist','bin.js'));assert.throws(()=>resolveMcp(root),/executable is missing/);});
test('missing content bundle is rejected',t=>{const root=fixture(t);const dir=pkg(root,'mcp','0.13.0');rmSync(join(dir,'dist','content.json'));assert.throws(()=>resolveMcp(root),/documentation bundle is missing/);});
test('malformed package version is rejected',t=>{const root=fixture(t);pkg(root,'mcp','latest');assert.throws(()=>resolveMcp(root),/Invalid installed manifest/);});
test('unexpected manifest identity is rejected',t=>{const root=fixture(t);const dir=pkg(root,'mcp','0.13.0');writeFileSync(join(dir,'package.json'),JSON.stringify({name:'unrelated',version:'0.13.0'}));assert.throws(()=>resolveMcp(root),/Invalid installed manifest/);});
test('binary symlink outside package is rejected',t=>{const root=fixture(t);const dir=pkg(root,'mcp','0.13.0');const target=join(root,'outside.js');writeFileSync(target,'');rmSync(join(dir,'dist','bin.js'));try{symlinkSync(target,join(dir,'dist','bin.js'),'file');}catch(e){if(e.code==='EPERM'||e.code==='EACCES'){t.skip('Symlinks unavailable');return;}throw e;}assert.throws(()=>resolveMcp(root),/escapes installed package/);});
test('documentation symlink outside package is rejected',t=>{const root=fixture(t);const dir=pkg(root,'mcp','0.13.0');const target=join(root,'outside.json');writeFileSync(target,'{}');rmSync(join(dir,'dist','content.json'));try{symlinkSync(target,join(dir,'dist','content.json'),'file');}catch(e){if(e.code==='EPERM'||e.code==='EACCES'){t.skip('Symlinks unavailable');return;}throw e;}assert.throws(()=>resolveMcp(root),/regular file inside/);});

test('child environment strips Node injection variables regardless of case',()=>{const source={PATH:'/test',NODE_OPTIONS:'--require unsafe.cjs',node_path:'/unsafe',Node_Options:'--import unsafe.mjs',SYSTEMROOT:'C:/Windows'};assert.deepEqual(childEnvironment(source),{PATH:'/test',SYSTEMROOT:'C:/Windows'});assert.equal(source.node_path,'/unsafe');});
