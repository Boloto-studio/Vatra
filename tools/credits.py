#!/usr/bin/env python3
"""Keeps the list of everyone whose work is in Vatra.

  python3 tools/credits.py          look up new mods and packs, then write CREDITS.md
  python3 tools/credits.py --check  change nothing, fail when something has no credit yet

What it can't find itself (skins, sounds, fonts, our own things) is written by hand in tools/credits.json.
"""
import glob, hashlib, json, os, re, subprocess, sys, tomllib, urllib.parse, urllib.request, zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
os.chdir(ROOT)
BOOK = ROOT / 'tools/credits.json'
book = json.loads(BOOK.read_text())
known, check = book['files'], '--check' in sys.argv


def api(path, body=None):
    q = urllib.request.Request('https://api.modrinth.com/v2/' + path, json.dumps(body).encode() if body else None,
                               {'User-Agent': 'modpack-credits', 'Content-Type': 'application/json'})
    return json.load(urllib.request.urlopen(q, timeout=40))


def inside(path):
    """What a mod says about itself."""
    with zipfile.ZipFile(path) as z:
        n = z.namelist()
        if 'META-INF/mods.toml' in n:
            d = tomllib.loads(z.read('META-INF/mods.toml').decode('utf8', 'replace')); m = d['mods'][0]
            a = m.get('authors') or d.get('authors') or ''
            return m.get('displayName'), ', '.join(a) if isinstance(a, list) else a, d.get('license') or ''
        if 'fabric.mod.json' in n:
            d = json.loads(z.read('fabric.mod.json'), strict=False)
            return d.get('name'), ', '.join(x if isinstance(x, str) else x['name'] for x in d.get('authors', [])), str(d.get('license') or '')
    return None, '', ''


tracked = subprocess.run(['git', '-c', 'core.quotePath=false', 'ls-files', '-z', '-c', '-o', '--exclude-standard', 'mods', 'resourcepacks', 'shaderpacks', 'saves/Tutorial/datapacks'],
                         capture_output=True, text=True).stdout.split('\0')
files = [f for f in tracked if f.endswith(('.jar', '.zip')) and os.path.exists(f)]


def key(f):
    """A name that survives updates: the file without its version numbers."""
    return re.sub(r'[^a-z]+', '-', re.sub(r'§.', '', os.path.basename(f)).lower().rsplit('.', 1)[0]).strip('-')


new = [f for f in files if key(f) not in known]
if new and not check:
    sha = {hashlib.sha1(open(f, 'rb').read()).hexdigest(): f for f in new}
    found = {sha[h]: v['project_id'] for h, v in api('version_files', {'hashes': list(sha), 'algorithm': 'sha1'}).items()}
    for f in new:
        name, who, licence = inside(f)
        url = ''
        if f in found:
            p = api('project/' + found[f])
            url = f"https://modrinth.com/{p['project_type']}/{p['slug']}"
            name, licence = p['title'], licence or p['license']['id']
            who = who or ', '.join(m['user']['username'] for m in api('team/' + p['team'] + '/members'))
        known[key(f)] = dict(name=name or os.path.basename(f), by=' '.join(who.split()), licence=licence, url=url)
        print('new:', known[key(f)])
    book['files'] = dict(sorted(known.items()))
    BOOK.write_text(json.dumps(book, indent=1, ensure_ascii=False) + '\n')

open_ = tuple(x for u in book.get('open', []) for x in u['covers'])
missing = [f for f in files if not known.get(key(f), {}).get('by') and not f.startswith(open_)]
# Anything else people can see or hear has to be covered by a hand-written entry.
art = subprocess.run(['git', '-c', 'core.quotePath=false', 'ls-files', '-z', '-c', '-o', '--exclude-standard', 'customnpcs', 'config', 'kubejs', 'global_packs', 'resourcepacks'],
                     capture_output=True, text=True).stdout.split('\0')
covers = [c for s in book['by_hand'] for e in s['entries'] for c in e.get('covers', [])] + book['ours'] + [x for u in book.get('open', []) for x in u['covers']]
missing += [f for f in art if f.endswith(('.png', '.jpg', '.ogg', '.mp3', '.wav', '.ttf', '.otf', '.gif')) and os.path.exists(f) and not any(f.startswith(c) for c in covers)]
never = set((ROOT / 'tools/never-ship.txt').read_text().split())
bad = [f for f in art if f.endswith(('.ogg', '.mp3', '.wav')) and os.path.exists(f) and hashlib.sha1(open(f, 'rb').read()).hexdigest() in never]
if bad:
    print('MUST NOT SHIP (from another game):\n  ' + '\n  '.join(bad))
if missing:
    print('NO CREDIT YET:\n  ' + '\n  '.join(missing))

for u in book.get('open', []):
    print('STILL OPEN:', u['what'])

if not check:
    def line(e):
        n = f"[{e['name']}]({e['url']})" if e.get('url') else e['name']
        return f"- **{n}**" + (f" by {e['by']}" if e['by'] else '') + (f" ({e['licence']})" if e.get('licence') else '') + (f": {e['note']}" if e.get('note') else '')
    here, out = {}, [book['intro'], '']
    for f in files:
        e = known.get(key(f))
        if e and e.get('by') and not e.get('ours'):
            here.setdefault({'mods': 'Mods', 'resourcepacks': 'Resource packs', 'shaderpacks': 'Shaders'}.get(f.split('/')[0], 'Data packs'), {})[e['name']] = e
    for title in ('Mods', 'Resource packs', 'Shaders', 'Data packs'):
        if title in here:
            out += [f'## {title}', ''] + [line(here[title][n]) for n in sorted(here[title], key=str.lower)] + ['']
    for s in book['by_hand']:
        out += ['## ' + s['title'], ''] + ([s['text'], ''] if s.get('text') else []) + [line(e) for e in s['entries']] + ['']
    (ROOT / 'CREDITS.md').write_text('\n'.join(out).rstrip() + '\n')
    print(f"CREDITS.md: {sum(map(len, here.values()))} mods and packs, {sum(len(s['entries']) for s in book['by_hand'])} by hand")
sys.exit(bool(bad) or bool(missing) and check)
