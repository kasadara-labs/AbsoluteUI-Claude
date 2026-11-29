"""Create a deterministic source ZIP using only explicit plugin files."""
from pathlib import Path
import hashlib
import json
import zipfile

ROOT = Path(__file__).resolve().parent.parent
version = json.loads((ROOT / 'package.json').read_text(encoding='utf-8'))['version']
paths = [ROOT / x for x in ('README.md', 'LICENSE', 'NOTICE', 'PRIVACY.md', 'SECURITY.md', 'CHANGELOG.md', 'package.json', '.mcp.json', '.gitignore')]
for folder, pattern in (('.claude-plugin', '*.json'), ('.github/workflows', '*.yml'), ('skills', '*/SKILL.md'), ('agents', '*.md'), ('scripts', '*.mjs'), ('scripts', '*.py'), ('tests', '*.mjs'), ('tests/fixtures', '*.ts'), ('tests/fixtures', '*.json'), ('docs', '*.md')):
    paths.extend((ROOT / folder).glob(pattern))
out = ROOT / 'dist'
out.mkdir(exist_ok=True)
archive = out / f'absoluteui-claude-{version}.zip'
with zipfile.ZipFile(archive, 'w', compression=zipfile.ZIP_STORED) as z:
    for p in sorted(paths, key=lambda p: p.relative_to(ROOT).as_posix()):
        if p.is_symlink() or not p.is_file() or not p.resolve().is_relative_to(ROOT):
            raise ValueError(f'Invalid package entry: {p}')
        name = 'absoluteui-claude/' + p.relative_to(ROOT).as_posix()
        info = zipfile.ZipInfo(name, date_time=(1980, 1, 1, 0, 0, 0))
        info.create_system = 3
        info.external_attr = 0o100644 << 16
        # Source archive files are all textual; canonicalize Windows checkout line endings.
        z.writestr(info, p.read_bytes().replace(b'\r\n', b'\n'))
digest = hashlib.sha256(archive.read_bytes()).hexdigest()
archive.with_suffix('.zip.sha256').write_text(f'{digest}  {archive.name}\n', encoding='ascii', newline='\n')
print(f'{archive.name}: {len(paths)} files; SHA-256 {digest}')
