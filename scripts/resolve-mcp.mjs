// SPDX-License-Identifier: Apache-2.0
import { existsSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { dirname, join, resolve, relative, isAbsolute } from 'node:path';
import { spawn } from 'node:child_process';
import { pathToFileURL } from 'node:url';

export const packages = ['core','components','angular','theme','icons','utilities','helpers','services'].map(x=>`@absoluteui/${x}`);
export function supportedNode(v) {
  const m=/^(\d+)\.(\d+)\.(\d+)$/.exec(v);
  if (!m) return false;
  const [major,minor,patch]=m.slice(1).map(Number);
  return major===22 && (minor>22 || minor===22 && patch>=3) || major===24 && minor>=15 || major>24;
}
function readJson(file) { return JSON.parse(readFileSync(file,'utf8')); }
function locate(root,name) {
  // Node's standard node_modules search paths support nested projects and hoisted workspaces.
  // Deliberately exclude NODE_PATH/global fallback and never launch a downloaded package.
  let dir=root;
  for (;;) {
    const file=join(dir,'node_modules',...name.split('/'),'package.json');
    if (existsSync(file)) {
      const manifest=readJson(file);
      if(manifest.name!==name || typeof manifest.version!=='string' || !/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/.test(manifest.version)) throw Error(`Invalid installed manifest: ${name}`);
      return {manifest,file};
    }
    const parent=dirname(dir); if(parent===dir) return null; dir=parent;
  }
}
export function resolveMcp(project) {
  const root=realpathSync(resolve(project));
  if(!statSync(root).isDirectory()) throw Error('Project root must be a directory.');
  const mcp=locate(root,'@absoluteui/mcp');
  if(!mcp) throw Error('Install the matching @absoluteui/mcp as a project devDependency using your approved registry, then reconnect. No packages were downloaded.');
  const versions=packages.map(name=>[name,locate(root,name)?.manifest.version]).filter(([,v])=>v);
  const mismatch=versions.filter(([,v])=>v!==mcp.manifest.version);
  if(mismatch.length) throw Error(`MCP ${mcp.manifest.version} does not match installed packages: ${mismatch.map(([n,v])=>`${n}@${v}`).join(', ')}. Align exact versions before reconnecting.`);
  const pkgDir=dirname(realpathSync(mcp.file));
  const bin=mcp.manifest.bin?.['absoluteui-mcp'];
  if(bin!=='dist/bin.js') throw Error('Unexpected MCP executable layout. Update the plugin after verifying the upstream package.');
  const binPath=join(pkgDir,bin);
  if(!existsSync(binPath)) throw Error('Installed MCP executable is missing. Reinstall the approved matching package.');
  const entry=realpathSync(binPath);
  const rel=relative(pkgDir,entry);
  if(rel==='..' || rel.startsWith('..'+(process.platform==='win32'?'\\':'/')) || isAbsolute(rel) || !statSync(entry).isFile()) throw Error('MCP executable escapes installed package or is not a file.');
  const contentPath=join(dirname(entry),'content.json');
  if(!existsSync(contentPath)) throw Error('Installed MCP documentation bundle is missing. Reinstall the approved matching package.');
  const content=realpathSync(contentPath);
  if(relative(dirname(entry),content)!=='content.json' || !statSync(content).isFile()) throw Error('MCP documentation bundle must be a regular file inside the installed package.');
  return {root,entry,version:mcp.manifest.version,packages:Object.fromEntries(versions)};
}
// Windows environment variable names are case-insensitive; strip all spellings.
export function childEnvironment(source=process.env) {
  return Object.fromEntries(Object.entries(source).filter(([key])=>!['NODE_OPTIONS','NODE_PATH'].includes(key.toUpperCase())));
}
export function main(argv=process.argv.slice(2)) {
  try {
    if(!supportedNode(process.versions.node)) throw Error('Requires Node.js ^22.22.3 or >=24.15.0 (stable release).');
    if(argv.some(x=>x!=='--check')) throw Error('Unsupported launcher arguments.');
    const info=resolveMcp(process.env.CLAUDE_PROJECT_DIR || process.cwd());
    if(argv.includes('--check')) { console.log(JSON.stringify(info,null,2)); return; }
    // Inherit stdio directly to preserve MCP framing. Strip Node injection variables;
    // no shell, no npm execution, no network fetch, no automatic dependency installation.
    const env=childEnvironment();
    const child=spawn(process.execPath,[info.entry],{cwd:info.root,stdio:'inherit',env,shell:false,windowsHide:true});
    const onSignal=s=>{try{child.kill(s)}catch{}};
    const term=()=>onSignal('SIGTERM'), intr=()=>onSignal('SIGINT');
    process.once('SIGTERM',term); process.once('SIGINT',intr);
    child.once('error',e=>{console.error(`[absoluteui] ${e.message}`);process.exitCode=1;});
    child.once('exit',(code,signal)=>{process.removeListener('SIGTERM',term);process.removeListener('SIGINT',intr);process.exitCode=code??(signal==='SIGINT'?130:143);});
  } catch(e) { console.error(`[absoluteui] ${e.message}`); process.exitCode=1; }
}
if(process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href) main();
