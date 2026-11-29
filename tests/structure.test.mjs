import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';

const source = fileURLToPath(new URL('../', import.meta.url));

function fixture(t, eol) {
  const root = mkdtempSync(join(tmpdir(), 'aui structure '));
  t.after(() => rmSync(root, {recursive: true, force: true}));
  for (const name of ['.claude-plugin', '.mcp.json', 'package.json', 'skills', 'agents']) {
    cpSync(join(source, name), join(root, name), {recursive: true});
  }
  mkdirSync(join(root, 'scripts'));
  cpSync(join(source, 'scripts/check.mjs'), join(root, 'scripts/check.mjs'));
  const files = [
    ...readdirSync(join(root, 'skills')).map(name => join(root, 'skills', name, 'SKILL.md')),
    ...readdirSync(join(root, 'agents')).map(name => join(root, 'agents', name)),
  ];
  for (const file of files) {
    const body = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
    writeFileSync(file, body.replace(/\n/g, eol));
  }
  return root;
}

function run(root) {
  const result = spawnSync(process.execPath, [join(root, 'scripts/check.mjs')], {
    cwd: root, encoding: 'utf8', timeout: 10000, windowsHide: true,
  });
  assert.ifError(result.error);
  return result;
}

for (const [label, eol] of [['LF', '\n'], ['CRLF', '\r\n']]) {
  test(`structural checker accepts ${label} skills and agents`, t => {
    const result = run(fixture(t, eol));
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /structural checks passed/);
  });
}

for (const [kind, path] of [['skill', ['skills','build-form','SKILL.md']], ['agent', ['agents','aui-reviewer.md']]]) {
  test(`structural checker rejects invalid ${kind} name with CRLF`, t => {
    const root = fixture(t, '\r\n');
    const file = join(root, ...path);
    const text = readFileSync(file, 'utf8');
    const modified = text.replace(/\r\nname: [^\r\n]+/, '\r\nname: wrong-name');
    assert.notEqual(modified, text);
    writeFileSync(file, modified);
    const result = run(root);
    assert.equal(result.status, 1, result.stdout + result.stderr);
    assert.match(result.stderr, /AssertionError/);
  });
}
