"""Fresh CI emulator only. Version-only initial sync, then local playback of a test tone."""
import json, math, re, sqlite3, struct, subprocess, tempfile, time, wave
from pathlib import Path

pkg = "ir.mehdieslami.navachin.v5field"
activity = pkg + "/ir.mehdieslami.navachin.MainActivity"
apk = "app/build/outputs/apk/debug/app-debug.apk"

def adb(*args):
    return subprocess.check_output(["adb", *args], timeout=50)

def shell(*args):
    return adb("shell", *args).decode().strip()

def wait(check, timeout=30):
    end = time.monotonic() + timeout
    while time.monotonic() < end:
        value = check()
        if value:
            return value
        time.sleep(.65)
    raise AssertionError(check.__name__)

def state():
    path = "databases/search-public-v5.db"
    try:
        data = adb("exec-out", "run-as", pkg, "cat", path)
        if not data.startswith(b"SQLite format 3"):
            return None
        with tempfile.TemporaryDirectory() as tmp:
            db = Path(tmp, "snapshot.db")
            db.write_bytes(data)
            c = sqlite3.connect(db)
            try:
                rows = {k: json.loads(v) for k,v in c.execute("SELECT k,body FROM knowledge")}
            finally:
                c.close()
    except (sqlite3.Error, subprocess.CalledProcessError):
        return None
    assert not rows.get("feedback")
    if "active" not in rows:
        return None
    assert rows["active"] == rows["mirror"]
    assert rows["active"][0]["algorithm"] == "ES256"
    assert len(rows["base"]["hosts"]) == 34
    m = rows["status"]
    assert m["high"] > 0 and m["last"] > 0 and not m["error"]
    return m["high"],m["last"],m["window"]

def home():
    try:
        shell("uiautomator", "dump", "/sdcard/ui-field.xml")
        return re.search("کتابخانه|Library|موسیقی گوشی|Phone music",shell("cat","/sdcard/ui-field.xml"))
    except subprocess.CalledProcessError:
        return False

def start():
    shell("am","force-stop",pkg)
    assert "Status: ok" in shell("am","start","-W","-n",activity)
    time.sleep(4)
    wait(home)

def usage(label):
    text = shell("dumpsys", "meminfo", pkg)
    m = re.search(r"TOTAL PSS:\s+(\d+)",text)
    if m:
        print("PSS KiB",label,m[1])

def playing():
    value = shell("dumpsys","media_session")
    return pkg in value and re.search(r"state=PlaybackState \{state=(?:PLAYING|3)",value)

def paused():
    value = shell("dumpsys","media_session")
    return pkg in value and re.search(r"state=PlaybackState \{state=(?:PAUSED|2)",value)

assert shell("getprop","ro.boot.qemu") == "1"
assert not shell("pm","list","packages",pkg)
shell("input","keyevent","KEYCODE_WAKEUP")
shell("wm","dismiss-keyguard")
shell("settings","put","system","screen_off_timeout","300000")
adb("install","--no-incremental",apk)
shell("pm","grant",pkg,"android.permission.POST_NOTIFICATIONS")
shell("pm","grant",pkg,"android.permission.READ_MEDIA_AUDIO")
start()
initial = wait(state,35)
print("FIELD initial ES256 commit, knowledge version",initial[0],"window",initial[2],"empty report queue")
usage("home")
start()
assert wait(state)==initial
print("FIELD online restart with unchanged sync time")
shell("svc","wifi","disable")
shell("svc","data","disable")
shell("cmd","connectivity","airplane-mode","enable")
time.sleep(4)
assert "Active default network: none" in shell("dumpsys","connectivity")
start()
assert wait(state)==initial
print("FIELD offline restart with signed knowledge retained")
# Local PCM source only. No external files or streaming.
with tempfile.TemporaryDirectory() as tmp:
    f=Path(tmp,"NavaField.wav")
    with wave.open(str(f),"wb") as w:
        w.setparams((1,2,16000,0,"NONE","not compressed"))
        signal=b"".join(struct.pack("<h",int(900*math.sin(2*math.pi*400*i/16000))) for i in range(16000))
        w.writeframes(signal*100)
    path="/sdcard/Music/NavaField.wav"
    adb("push",str(f),path)
    shell("am","broadcast","-a","android.intent.action.MEDIA_SCANNER_SCAN_FILE","-d","file://"+path)

def media_id():
    rows=shell("content","query","--uri","content://media/external/audio/media","--projection","_id:_display_name")
    return next((re.search(r"_id=(\d+)",x)[1] for x in rows.splitlines() if "NavaField.wav" in x),None)

uri="content://media/external/audio/media/"+wait(media_id)
shell("am","start","-W","--grant-read-uri-permission","-a","android.intent.action.VIEW","-d",uri,"-t","audio/wav","-p",pkg)
wait(playing)
print("FIELD local PCM reached PLAYING")
usage("player")
for i in range(9):
    shell("cmd","media_session","dispatch","pause")
    wait(paused,8)
    shell("cmd","media_session","dispatch","play")
    wait(playing,8)
    print("FIELD media session pause/resume",i+1)
    time.sleep(.45)
shell("am","start","-W","-a","android.intent.action.MAIN","-c","android.intent.category.HOME")
time.sleep(3)
assert playing()
assert wait(state)==initial
shell("cmd","media_session","dispatch","pause")
wait(paused)
print("FIELD 10 playback starts including 9 resumes, background playback and pause, unchanged knowledge, no queued feedback")
