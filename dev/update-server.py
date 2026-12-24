"""Does the work for update-server.sh. Run that instead."""
import hashlib, html, io, json, os, re, subprocess, sys, tarfile, time, urllib.error, urllib.request

HOST = os.environ.get("VATRA_SERVER_HOST", "192.168.1.74")
NAME = "Vatra Test"
FOLDERS = ("mods", "config", "kubejs", "defaultconfigs", "global_packs", "customnpcs")
SKIP = ("config/fancymenu/", "config/debugbridge.json")
REF = "origin/dev"
DEV = os.path.dirname(os.path.abspath(__file__))
GAME = os.path.dirname(DEV)
args = set(sys.argv[1:])
if args - {"--new-world", "--force"}: sys.exit("Unknown option. See the top of update-server.sh")

def git(*a, **k): return subprocess.run(["git", "-C", GAME, *a], check=True, capture_output=True, **k).stdout

def api(method, path, body=None):
    r = urllib.request.Request(os.environ["CRAFTY_URL"].rstrip("/") + "/api/v2/servers" + path, method=method,
        data=json.dumps(body).encode() if body is not None else (b"" if method == "POST" else None),
        headers={"Authorization": "Bearer " + os.environ["CRAFTY_API_TOKEN"], "Content-Type": "application/json", "User-Agent": "curl/8"})
    return json.loads(urllib.request.urlopen(r, timeout=30).read() or "{}")

def ssh(cmd, data=None):
    p = subprocess.run(["ssh", "-o", "BatchMode=yes", "-o", "ConnectTimeout=10", HOST, cmd], input=data, capture_output=True)
    if p.returncode: sys.exit(f"SSH command failed on {HOST}: {p.stderr.decode()[:400]}")
    return p.stdout

# --- What should be on the server: committed files, without the client-only mods
exclude = [l.strip().lower() for l in git("show", f"{REF}:dev/server-exclude.txt", text=True).splitlines() if l.strip() and l[0] != "#"]
want, blob = {}, {}
for line in git("ls-tree", "-r", "-z", REF, "--", *FOLDERS).decode().split("\0"):
    if not line: continue
    meta, path = line.split("\t", 1)
    if path.startswith(SKIP): continue
    if path.startswith("mods/") and (not path.endswith(".jar") or path[5:].lower().startswith(tuple(exclude))): continue
    want[path] = blob[path] = meta.split()[2]
commit = git("rev-parse", "--short", REF, text=True).strip()

def content(path):
    data = git("cat-file", "blob", blob[path])
    m = re.match(rb"version https://git-lfs.*\noid sha256:([0-9a-f]{64})\n", data)
    if m:
        oid = m[1].decode()
        try:
            with open(os.path.join(GAME, ".git/lfs/objects", oid[:2], oid[2:4], oid), "rb") as f: data = f.read()
        except FileNotFoundError: sys.exit(f"{path} isn't downloaded here yet. Run: git pull && git lfs pull")
        if hashlib.sha256(data).hexdigest() != oid: sys.exit(f"{path}: the local copy is damaged. Run: git lfs fetch")
    return data

# --- Find the server and compare
server = [s for s in api("GET", "")["data"] if s["server_name"] == NAME]
if len(server) != 1: sys.exit(f"Expected one Crafty server called {NAME}, found {len(server)}")
sid = str(server[0]["server_id"])
if not re.fullmatch(r"[0-9a-f-]{36}", sid): sys.exit("Unexpected server id")
root = ssh("docker inspect crafty_container --format '{{range .Mounts}}{{if eq .Destination \"/crafty/servers\"}}{{.Source}}{{end}}{{end}}'").decode().strip()
if not root.startswith("/") or "'" in root: sys.exit("Couldn't find Crafty's server folder")
root += "/" + sid
have = json.loads(ssh(f"cat '{root}/.vatra-deployed.json' 2>/dev/null || echo '{{}}'"))
old = have.get("files", {})
send = sorted(p for p in want if old.get(p) != want[p])
drop = sorted(p for p in old if p not in want)
print(f"{NAME}: {have.get('commit', 'unknown version')} -> {commit}. {len(send)} files to send, {len(drop)} to remove.")
if not send and not drop and not args: sys.exit(0)

stats = lambda: api("GET", f"/{sid}/stats")["data"]
def wait(check, seconds):
    end = time.time() + seconds
    while time.time() < end:
        if check(): return True
        time.sleep(3)
    return False
s = stats()
if s["running"] and s["online"] and "--force" not in args: sys.exit(f"{s['online']} player(s) online, so nothing was changed. Use --force to do it anyway.")

# --- Pack everything first, so a missing file stops us before the server does
buf = io.BytesIO()
with tarfile.open(fileobj=buf, mode="w") as t:
    for p in send + [".vatra-deployed.json"]:
        data = content(p) if p in want else json.dumps({"commit": commit, "files": want}).encode()
        i = tarfile.TarInfo(p); i.size = len(data); i.mode = 0o644; i.mtime = int(time.time())
        t.addfile(i, io.BytesIO(data))

if s["running"]:
    print("Stopping (can take a minute) ...")
    api("POST", f"/{sid}/action/stop_server")
    if not wait(lambda: not stats()["running"], 150): sys.exit("The server didn't stop. Nothing was changed.")
if not old:   # first time: clear what an earlier, untracked upload left behind
    ssh(f"cd '{root}' && rm -rf -- " + " ".join(FOLDERS))
if drop: ssh(f"cd '{root}' && xargs -0 rm -f --", "\0".join(drop).encode())
if "--new-world" in args: ssh(f"cd '{root}' && rm -rf -- world")
print(f"Sending {buf.tell() >> 20} MB ...")
ssh(f"tar -x -C '{root}' --no-same-owner -f -", buf.getvalue())

log = lambda: html.unescape(re.sub("<[^>]*>", "", "\n".join(api("GET", f"/{sid}/logs?file=true").get("data", []))))
mark = ssh(f"stat -c %i '{root}/logs/latest.log' 2>/dev/null || echo none")
print("Starting ...")
api("POST", f"/{sid}/action/start_server")
fresh = lambda: ssh(f"stat -c %i '{root}/logs/latest.log' 2>/dev/null || echo none") != mark
if wait(lambda: fresh() and "Done (" in log(), 420): print(f"Ready. Join at {HOST}, running {commit}.")
else: sys.exit("It didn't finish starting within 7 minutes. Check its log in Crafty.")
