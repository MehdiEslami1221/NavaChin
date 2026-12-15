"""Use the installed release through Android accessibility. Compare the saved PCM file byte for byte."""
import os
import pathlib
import re
import subprocess
import time
import xml.etree.ElementTree as ET

package = 'ir.mehdieslami.navachin'
url = 'https://raw.githubusercontent.com/' + os.environ['GITHUB_REPOSITORY'] + '/' + os.environ['GITHUB_SHA'] + '/scripts/NavaCheck.wav'


def adb(*args):
    return subprocess.check_output(['adb', *args], timeout=35)


def shell(*args):
    return adb('shell', *args).decode().strip()


def tap(label, tries=6):
    for attempt in range(tries):
        time.sleep(1.5)
        shell('rm', '-f', '/sdcard/audio.xml')
        shell('uiautomator', 'dump', '/sdcard/audio.xml')
        xml = shell('cat /sdcard/audio.xml 2>/dev/null || true')
        if not xml:
            continue
        nodes = list(ET.fromstring(xml).iter('node'))
        for node in nodes:
            if label in (node.get('text'),node.get('content-desc')):
                x,y,r,b = map(int,re.findall(r'\d+',node.get('bounds')))
                if r<=x or b<=y:
                    continue
                print('Tap',label,node.get('bounds'),flush=True)
                shell('input','tap',str((x+r)//2),str((y+b)//2))
                return
        print('Screen:',[n.get('text') or n.get('content-desc') for n in nodes if n.get('text') or n.get('content-desc')][:35],flush=True)
        if label == 'دانلود' and attempt in (1,3):
            shell('input','swipe','250','750','250','320','350')
    raise AssertionError('Control missing: ' + label)


def confirm_playback():
    for _ in range(30):
        time.sleep(.45)
        dump=shell('dumpsys','media_session')
        if package in dump and re.search(r'state=PlaybackState \{state=(?:PLAYING|3)',dump):
            print('Playback active:',[line.strip()[:145] for line in dump.splitlines() if 'state=PlaybackState' in line][:3])
            return
    print(dump[:2800])
    raise AssertionError('No playing media session')


try:
    shell('pm','grant',package,'android.permission.POST_NOTIFICATIONS')
    shell('am','start','-W','-a','android.intent.action.SEND','-t','text/plain','--es','android.intent.extra.TEXT',url,'-n',package+'/.MainActivity')
    tap('بررسی سایت')
    tap('دانلود',10)
    for _ in range(45):
        path=shell('find /sdcard/Music/NavaChin -name "NavaCheck*.wav" 2>/dev/null || true')
        if path:
            break
        time.sleep(1)
    tap('دانلودها')
    if not path:
        print(shell('uiautomator dump /sdcard/error.xml && cat /sdcard/error.xml')[-5500:])
        raise AssertionError('File missing')
    adb('pull',path.splitlines()[0],'/tmp/NavaCheck.wav')
    assert pathlib.Path('/tmp/NavaCheck.wav').read_bytes()==pathlib.Path('scripts/NavaCheck.wav').read_bytes()
    print('Saved file matches original byte for byte',flush=True)
    tap('پخش')
    confirm_playback()
    print('Audio test passed',flush=True)
finally:
    pathlib.Path('audio-device.png').write_bytes(adb('exec-out','screencap','-p'))
