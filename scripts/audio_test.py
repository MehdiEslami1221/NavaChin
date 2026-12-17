"""Use the installed release through Android accessibility. Compare the saved MP3 file byte for byte."""
import os
import pathlib
import re
import subprocess
import time
import xml.etree.ElementTree as ET

package = 'ir.mehdieslami.navachin'
url = 'https://raw.githubusercontent.com/' + os.environ['GITHUB_REPOSITORY'] + '/' + os.environ['GITHUB_SHA'] + '/scripts/CoverCheck.mp3'


def adb(*args):
    return subprocess.check_output(['adb', *args], timeout=35)


def shell(*args):
    return adb('shell', *args).decode().strip()


def tap(label, tries=6):
    for attempt in range(tries):
        time.sleep(1.5)
        shell('rm', '-f', '/sdcard/audio.xml')
        try:
            shell('uiautomator', 'dump', '/sdcard/audio.xml')
        except (subprocess.CalledProcessError, subprocess.TimeoutExpired) as exc:
            print('Retrying failed Android accessibility snapshot', exc, flush=True)
            continue
        xml = shell('cat /sdcard/audio.xml 2>/dev/null || true')
        if not xml:
            continue
        nodes = list(ET.fromstring(xml).iter('node'))
        navtop = min([int(re.findall(r'\d+',n.get('bounds'))[1]) for n in nodes
                      if n.get('text') == 'خانه' and len(re.findall(r'\d+',n.get('bounds')))==4] or [9999])
        if label == 'موج هماهنگ با موسیقی':
            nodes.sort(key=lambda n: n.get('checkable')!='true')
        for node in nodes:
            if label in (node.get('text'),node.get('content-desc')):
                x,y,r,b = map(int,re.findall(r'\d+',node.get('bounds')))
                if r<=x or b<=y:
                    continue
                if label == 'موج هماهنگ با موسیقی' and b > 1020:
                    shell('input','swipe','220','820','220','520','420')
                    break
                if label in ('دانلود','پخش') and b > navtop-48:
                    print('Scroll above bottom navigation:', label, node.get('bounds'), navtop, flush=True)
                    shell('input','swipe','160',str(navtop-90),'160','150','420')
                    break
                print('Tap',label,node.get('bounds'),flush=True)
                shell('input','tap',str((x+r)//2),str((y+b)//2))
                return
        print('Screen:',[n.get('text') or n.get('content-desc') for n in nodes if n.get('text') or n.get('content-desc')][:35],flush=True)
        if label == 'تنظیمات':
            shell('input','swipe','160','190','160','600','400')
        if label in ('دانلود','بررسی لینک','موج هماهنگ با موسیقی') and attempt in (1,3):
            shell('input','swipe','160','480','160','250','380')
    print(shell('dumpsys activity exit-info ' + package)[:2100], flush=True)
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
    # Keep the switch above the sticky save bar on the CI emulator.
    if shell('getprop','ro.kernel.qemu').strip()=='1' or shell('getprop','ro.boot.qemu').strip()=='1':
        shell('wm','size','540x1200')
        shell('wm','density','200')
        time.sleep(2)
    shell('pm','grant',package,'android.permission.POST_NOTIFICATIONS')
    shell('am','force-stop',package)
    shell('am','start','-W','-n',package+'/.MainActivity')
    time.sleep(4)
    tap('تنظیمات')
    time.sleep(1)
    pathlib.Path('settings-device.png').write_bytes(adb('exec-out','screencap','-p'))
    tap('موج هماهنگ با موسیقی')
    time.sleep(1)
    pathlib.Path('rationale-device.png').write_bytes(adb('exec-out','screencap','-p'))
    tap('فعلاً نه')
    tap('موج هماهنگ با موسیقی')
    tap('ادامه و درخواست مجوز')
    time.sleep(2)
    focus=shell('dumpsys window | grep mCurrentFocus')
    assert 'permissioncontroller' in focus.lower(), focus
    shell('input','keyevent','4')
    tap('ذخیره تنظیمات')
    print('Settings and microphone permission dialog passed',flush=True)
    shell('am','start','-W','-a','android.intent.action.SEND','-t','text/plain','--es','android.intent.extra.TEXT',url,'-n',package+'/.MainActivity')
    tap('بررسی لینک')
    tap('دانلود',10)
    for _ in range(45):
        path=shell('find /sdcard/Music/NavaChin -name "CoverCheck*.mp3" 2>/dev/null || true')
        if path:
            break
        time.sleep(1)
    tap('دانلودها')
    if not path:
        print(shell("logcat -d | grep -E 'NavaChin|JavaBinder|MediaProvider|SecurityException' | tail -65"))
        print(shell('uiautomator dump /sdcard/error.xml && cat /sdcard/error.xml')[-5500:])
        raise AssertionError('File missing')
    adb('pull',path.splitlines()[0],'/tmp/CoverCheck.mp3')
    assert pathlib.Path('/tmp/CoverCheck.mp3').read_bytes()==pathlib.Path('scripts/CoverCheck.mp3').read_bytes()
    print('Saved file matches original byte for byte',flush=True)
    tap('پخش')
    confirm_playback()
    print('Audio test passed',flush=True)
    time.sleep(4)
    pathlib.Path('player-device.png').write_bytes(adb('exec-out','screencap','-p'))
    tap('ماشین')
    time.sleep(1)
    pathlib.Path('car-device.png').write_bytes(adb('exec-out','screencap','-p'))
    tap('حالت عادی')
    print('Both player layouts available',flush=True)
    tap('تکرار آهنگ')
    tap('تایمر خواب')
    tap('۱ دقیقه')
    started=time.monotonic()
    shell('input','keyevent','126')
    confirm_playback()
    shell('input','keyevent','3')
    time.sleep(20)
    confirm_playback()
    time.sleep(max(0, 64-(time.monotonic()-started)))
    dump=shell('dumpsys','media_session')
    assert package in dump and re.search(r'state=PlaybackState \{state=(?:PAUSED|2)',dump), dump[:2300]
    print('Sleep timer paused background playback',flush=True)
    shell('am','force-stop',package)
    shell('am','start','-W','-n',package+'/.MainActivity')
    time.sleep(3)
    tap('پخش‌کننده')
    tap('پراستماع')
    time.sleep(2)
    shell('uiautomator dump /sdcard/top.xml')
    xml=shell('cat /sdcard/top.xml')
    assert 'CoverCheck' in xml, xml[-3000:]
    print('Play count survived a process restart',flush=True)
    rows=shell('content','query','--uri','content://media/external/audio/media','--projection','_id:_display_name')
    media=next(line for line in rows.splitlines() if 'CoverCheck' in line)
    uri='content://media/external/audio/media/'+re.search(r'_id=(\d+)',media).group(1)
    args=['-a','android.intent.action.VIEW','-d',uri,'-t','audio/mpeg','-p',package]
    assert package in shell('cmd','package','resolve-activity','--brief',*args)
    shell('am','force-stop',package)
    print(shell('am','start','-W','--grant-read-uri-permission',*args))
    confirm_playback()
    print('Android VIEW playback passed',flush=True)
    time.sleep(3)
    pathlib.Path('cover-device.png').write_bytes(adb('exec-out','screencap','-p'))
    shell('cmd','statusbar','expand-notifications')
    time.sleep(2)
    pathlib.Path('media-device.png').write_bytes(adb('exec-out','screencap','-p'))
    shell('cmd','statusbar','collapse')
    time.sleep(2)
    shell('input','keyevent','126')
    confirm_playback()
    shell('input','keyevent','127')
    time.sleep(1)
    assert 'PAUSED' in shell('dumpsys','media_session')
    print('Media play and pause keys passed',flush=True)
    shell('am','force-stop',package)
    video=url.replace('CoverCheck.mp3','VideoCheck.mp4')
    shell('am','start','-W','-a','android.intent.action.SEND','-t','text/plain','--es','android.intent.extra.TEXT',video,'-n',package+'/.MainActivity')
    tap('بررسی لینک')
    tap('دانلود',10)
    for _ in range(35):
        path=shell('find /sdcard/Music/NavaChin -name "*VideoCheck*.m4a" 2>/dev/null || true')
        if path:
            break
        time.sleep(1)
    assert path, shell('uiautomator dump /sdcard/error.xml && cat /sdcard/error.xml')[-2000:]
    adb('pull',path.splitlines()[0],'/tmp/VideoCheck.m4a')
    exported=pathlib.Path('/tmp/VideoCheck.m4a').read_bytes()
    assert b'soun' in exported and b'vide' not in exported and b'mp4a' in exported
    print('MP4 to audio-only M4A verified',flush=True)
finally:
    pathlib.Path('audio-device.png').write_bytes(adb('exec-out','screencap','-p'))
