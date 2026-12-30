#!/usr/bin/env python3
"""Prepares a version of Vatra for players: python3 tools/install/publish.py OUT --base ADDRESS [--curseforge minecraftinstance.json]

Takes the last commit (never unsaved files) and writes to OUT: vatra.txt, the list the updater reads, and the files we host ourselves. Mods and packs of other
people are not in OUT: players' computers fetch them from Modrinth, CurseForge or their makers' own sites. Addresses found once are kept in sources.json.
OUT may hold an earlier version: files that didn't change are left alone.
"""
import argparse, fnmatch, glob, hashlib, io, json, os, re, subprocess, sys, urllib.parse, urllib.request, zipfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
JAVA = Path('/usr/lib/jvm/java-17-openjdk-amd64/bin')
BIG = 1_000_000
LEAVE = ('dev/', 'tools/', 'prism/', 'saves/', '.', 'CLAUDE.md', 'CONTRIBUTING.md', 'README.md')

a = argparse.ArgumentParser(); a.add_argument('out'); a.add_argument('--base', required=True); a.add_argument('--curseforge')
a = a.parse_args(); out = Path(a.out).resolve(); out.mkdir(parents=True, exist_ok=True); base = a.base.rstrip('/') + '/'
os.chdir(ROOT)
git = lambda *c: subprocess.run(['git', *c], capture_output=True, check=True).stdout
book = json.loads((HERE / 'sources.json').read_text()); urls = book['urls']
match = lambda f, kind: any(fnmatch.fnmatch(f, p) for p in book[kind])
if subprocess.run([sys.executable, 'tools/credits.py', '--check'], capture_output=True).returncode: sys.exit('Someone has no credit yet, or a sound that may never ship is back: python3 tools/credits.py --check')

files = {}          # path: content, as committed
names = [f for f in git('-c', 'core.quotePath=false', 'ls-tree', '-r', '--name-only', '-z', 'HEAD').decode().split('\0') if f and not f.startswith(LEAVE) and not match(f, 'skip')]
batch = subprocess.Popen(['git', 'cat-file', '--batch'], stdin=subprocess.PIPE, stdout=subprocess.PIPE)
for f in names:
    batch.stdin.write(f'HEAD:{f}\n'.encode()); batch.stdin.flush()
    size = int(batch.stdout.readline().split()[-1]); d = batch.stdout.read(size); batch.stdout.read(1)
    if d.startswith(b'version https://git-lfs'):
        oid = re.search(rb'sha256:(\w+)', d)[1].decode(); d = Path(git('rev-parse', '--git-common-dir').decode().strip(), 'lfs/objects', oid[:2], oid[2:4], oid).read_bytes()
        assert hashlib.sha256(d).hexdigest() == oid, f
    files[f] = d
batch.stdin.close()
sha = {f: hashlib.sha1(d).hexdigest() for f, d in files.items()}

# ---- other people's work: find the official address of every file, by its exact content
theirs = [f for f in files if f.startswith(('mods/', 'resourcepacks/', 'shaderpacks/')) and f.endswith(('.jar', '.zip')) and not match(f, 'ours')]
new = [f for f in theirs if sha[f] not in urls]
if new:
    q = urllib.request.Request('https://api.modrinth.com/v2/version_files', json.dumps({'hashes': [sha[f] for f in new], 'algorithm': 'sha1'}).encode(), {'Content-Type': 'application/json', 'User-Agent': 'modpack-publish'})
    for h, v in json.load(urllib.request.urlopen(q, timeout=60)).items():
        urls[h] = next(x['url'] for x in v['files'] if x['hashes']['sha1'] == h)
    if a.curseforge:
        for add in json.load(open(a.curseforge)).get('installedAddons', []):
            f = add.get('installedFile') or {}
            for h in f.get('hashes', []):
                if h['value'].lower() in sha.values() and f.get('downloadUrl'): urls.setdefault(h['value'].lower(), urllib.parse.quote(f['downloadUrl'], safe=':/%'))
    for f in new:
        m = re.match(r'mods/(ftb-\w+-forge)-(.+)\.jar$', f)
        if m and sha[f] not in urls:
            u = f'https://maven.ftb.dev/releases/dev/ftb/mods/{m[1]}/{m[2]}/{m[1]}-{m[2]}.jar'
            if urllib.request.urlopen(urllib.request.Request(u + '.sha1', headers={'User-Agent': 'modpack-publish'}), timeout=30).read().decode()[:40] == sha[f]: urls[sha[f]] = u
    book['urls'] = {h: u for h, u in sorted(urls.items(), key=lambda x: x[1]) if h in sha.values()}
    (HERE / 'sources.json').write_text(json.dumps(book, indent=1) + '\n')
lost = [f for f in theirs if sha[f] not in urls]
if lost: sys.exit('No official download known for:\n  ' + '\n  '.join(lost) + '\nAdd its address to "urls" in tools/install/sources.json, by the SHA-1 of the file.')

# ---- what we host
keep = {'vatra.txt'}
def host(name, d):
    keep.add(name); p = out / name
    if not p.exists() or p.read_bytes() != d: p.write_bytes(d)
    return hashlib.sha1(d).hexdigest()
lines = ['V\t' + (ROOT / 'config/vatra-version.txt').read_text().strip() + ' ' + git('rev-parse', '--short', 'HEAD').decode().strip()]
work = out / '.cls'; work.mkdir(exist_ok=True)
subprocess.run([JAVA / 'javac', '--release', '17', '-encoding', 'UTF-8', '-d', work, HERE / 'src/VatraUpdater.java'], check=True)
jar = io.BytesIO()
with zipfile.ZipFile(jar, 'w', zipfile.ZIP_DEFLATED) as z:      # the same content always gives the same file
    def add(n, d): z.writestr(zipfile.ZipInfo(n, (2026, 1, 1, 0, 0, 0)), d, zipfile.ZIP_DEFLATED)
    add('META-INF/MANIFEST.MF', 'Manifest-Version: 1.0\nMain-Class: VatraUpdater\n\n')
    for c in sorted(work.glob('*.class')): add(c.name, c.read_bytes())
    add('logo.png', (HERE / 'logo.png').read_bytes())
h = host('vatra-updater.jar', jar.getvalue()); lines.append(f'U\t{h}\t{len(jar.getvalue())}\t{base}vatra-updater.jar\tupdater')
for c in work.glob('*'): c.unlink()
work.rmdir()

groups = {}
for f, d in sorted(files.items()):
    if sha[f] in urls: lines.append(f'F\t{sha[f]}\t{len(d)}\t{urls[sha[f]]}\t{f}')
    elif len(d) >= BIG:
        n = sha[f][:16] + os.path.splitext(f)[1]; host(n, d); lines.append(f'F\t{sha[f]}\t{len(d)}\t{base}{n}\t{f}')
    else: groups.setdefault(f.split('/')[0] if '/' in f else 'top', []).append(f)
for g, fs in groups.items():
    b = io.BytesIO()
    with zipfile.ZipFile(b, 'w') as z:
        for f in fs: z.writestr(zipfile.ZipInfo(f, (2026, 1, 1, 0, 0, 0)), files[f], zipfile.ZIP_DEFLATED)
    d = b.getvalue(); n = f'{g}-{hashlib.sha1(d).hexdigest()[:12]}.zip'; h = host(n, d)
    lines.append(f'Z\t{h}\t{len(d)}\t{base}{n}\t{g}'); lines += [f'f\t{sha[f]}\t{f}' for f in fs]
(out / 'vatra.txt').write_text('\n'.join(lines) + '\n')
(out / 'files.json').write_text(json.dumps(sorted(keep))); mb = lambda x: f'{x / 1e6:.0f} MB'
print(lines[0].split('\t')[1], '|', len(files), 'files,', mb(sum(map(len, files.values()))), '| from their makers:', len(theirs), mb(sum(len(files[f]) for f in theirs)), '| hosted by us:', len(keep), mb(sum((out / n).stat().st_size for n in keep)))
