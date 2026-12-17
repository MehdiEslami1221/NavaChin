package ir.mehdieslami.navachin;

import android.app.*;
import android.content.*;
import android.media.*;
import android.media.session.*;
import android.net.Uri;
import android.os.*;
import java.net.HttpURLConnection;
import java.util.concurrent.*;
import org.json.*;

public final class Player extends Service {
    static volatile String snapshot="{}",request="",queueView="[]";
    private static final String CHANNEL="playback";
    private final Handler ui=new Handler(Looper.getMainLooper());
    private final ExecutorService io=Executors.newFixedThreadPool(2);
    private final AudioAttributes attributes=new AudioAttributes.Builder()
        .setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build();
    private MediaSession session;
    private AudioFocusRequest focus;
    private AudioManager audio;
    static volatile Artwork cover;
    private final ExecutorService pictures=Executors.newSingleThreadExecutor();
    private Future<?> artworkTask;
    private JSONObject tags=new JSONObject();
    private void loadCover(String source,boolean local){
        final int track=revision;
        artworkTask=pictures.submit(()->{
            JSONObject info=new JSONObject();
            Artwork art=Artwork.read(this,source,local,info);
            if(art!=null||info.length()>0)ui.post(()->{
                if(!closed&&track==revision){
                    tags=info;cover=art;
                    update(true);
                }
            });
        });
    }
    static volatile int audioId;
    static volatile Uri external;
    private Uri opened;
    private MediaPlayer mp;
    private JSONArray songs=new JSONArray();
    private int index,revision,pendingList;
    private boolean building;
    private boolean single,counted,wasPlaying;
    private long heard,lastSample,due;
    private boolean stopAtEnd,expired;
    private android.media.audiofx.Equalizer eq;
    private float gain=1f,rate=1f,level=1f,pan=0;
    private boolean eqOk=false,speedOk=true,bassOk=false;
    private android.media.audiofx.BassBoost bass;
    private float pitchRatio=1f;
    private JSONArray hz=new JSONArray();
    private JSONObject sound=new JSONObject();
    private void detachSound(){
        if(eq!=null)try{eq.release();}catch(Exception ignored){}
        if(bass!=null)try{bass.release();}catch(Exception ignored){}
        bass=null;bassOk=false;
        eq=null;eqOk=false;hz=new JSONArray();
    }
    private void mix(){
        if(ready&&mp!=null)mp.setVolume(gain*level*Math.min(1,1-pan),gain*level*Math.min(1,1+pan));
    }
    private void volume(float value){
        gain=value;mix();
    }
    private void applySound(boolean fresh){
        if(!ready||mp==null)return;
        level=Math.max(0,Math.min(100,sound.optInt("vol",100)))/100f;
        pan=Math.max(-100,Math.min(100,sound.optInt("pan",0)))/100f;
        mix();
        float speed=Math.max(75,Math.min(150,sound.optInt("speed",100)))/100f;
        float pitch=(float)Math.pow(2,Math.max(-6,Math.min(6,sound.optInt("pitch",0)))/12.0);
        if(fresh){rate=1;pitchRatio=1;speedOk=true;}
        if(rate==speed&&pitchRatio==pitch)speedOk=true;
        if(mp.isPlaying()&&(rate!=speed||pitchRatio!=pitch)){
            try{
                mp.setPlaybackParams(new PlaybackParams().allowDefaults().setPitch(pitch).setSpeed(speed));
                rate=speed;pitchRatio=pitch;speedOk=true;
            }catch(RuntimeException e){speedOk=false;}
        }
        try{
            int amount=Math.max(0,Math.min(100,sound.optInt("bass",0)));
            if(fresh)bass=new android.media.audiofx.BassBoost(0,mp.getAudioSessionId());
            bassOk=bass!=null&&bass.hasControl()&&bass.getStrengthSupported();
            if(bassOk){
                if(amount>0)bass.setStrength((short)(amount*10));
                bassOk=bass.setEnabled(amount>0)==0;
            }
        }catch(Exception e){
            bassOk=false;
            try{if(bass!=null)bass.setEnabled(false);}catch(Exception ignored){}
        }
        try{
            if(eq==null){
                eq=new android.media.audiofx.Equalizer(0,mp.getAudioSessionId());
                hz=new JSONArray();
                for(short i=0;i<eq.getNumberOfBands();i++)hz.put(eq.getCenterFreq(i)/1000);
            }
            short[] limits=eq.getBandLevelRange();
            JSONArray bands=sound.optJSONArray("bands");
            boolean enabled=sound.optBoolean("on",false);
            if(enabled)for(short i=0;i<hz.length();i++){
                int db=bands==null?0:bands.optInt(i,0);
                eq.setBandLevel(i,(short)Math.max(limits[0],Math.min(limits[1],100*Math.max(-10,Math.min(10,db)))));
            }
            eqOk=eq.hasControl()&&hz.length()>0&&eq.setEnabled(enabled)==0;
        }catch(Exception e){eqOk=false;try{if(eq!=null)eq.setEnabled(false);}catch(Exception ignored){}}
    }
    private void checkTimer(){
        if(due==0)return;
        long remaining=due-SystemClock.elapsedRealtime();
        if(remaining<=0){
            due=0;expired=true;resumeAfterFocus=false;
            pause(false);volume(1f);
        }else if(remaining<8000&&ready&&mp.isPlaying()){
            volume(remaining/8000f);
        }
    }
    private int lastPosition;
    private void listenTime(boolean playing,int position,int duration){
        long time=SystemClock.elapsedRealtime();
        if(wasPlaying&&!counted&&ready){
            long delta=position-lastPosition;
            if(delta>0&&delta<=time-lastSample+250)heard+=Math.min(delta,time-lastSample+80);
            if(heard>=(duration>0?Math.min(30000,Math.max(1000,duration/2)):30000)){
                SharedPreferences prefs=getSharedPreferences("plays",MODE_PRIVATE);
                String key=song().optString("key");
                prefs.edit().putInt(key,prefs.getInt(key,0)+1).apply();
                counted=true;
            }
        }
        wasPlaying=playing;lastPosition=position;lastSample=time;
    }
    private boolean ready,shuffle,repeat,en,resumeAfterFocus,failed,closed;
    private final BroadcastReceiver unplug=new BroadcastReceiver(){
        public void onReceive(Context c,Intent i){pause(false);}
    };
    public IBinder onBind(Intent intent){return null;}
    public void onCreate(){
        super.onCreate();
        try{sound=new JSONObject(getSharedPreferences("audio",0).getString("mix","{}"));}catch(Exception ignored){}
        audio=getSystemService(AudioManager.class);
        focus=new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN).setAudioAttributes(attributes)
            .setOnAudioFocusChangeListener(change->{
                if(change==AudioManager.AUDIOFOCUS_GAIN){if(resumeAfterFocus)play();}
                else pause(change!=AudioManager.AUDIOFOCUS_LOSS);
            }).build();
        IntentFilter filter=new IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY);
        if(Build.VERSION.SDK_INT>=33)registerReceiver(unplug,filter,RECEIVER_NOT_EXPORTED);
        else registerReceiver(unplug,filter);
        getSystemService(NotificationManager.class).createNotificationChannel(
            new NotificationChannel(CHANNEL,"NavaChin • Player",NotificationManager.IMPORTANCE_LOW));
        session=new MediaSession(this,"NavaChin");
        session.setCallback(new MediaSession.Callback(){
            public void onPlay(){play();}
            public void onPause(){pause(false);}
            public void onFastForward(){skipSeconds(10000);}
            public void onRewind(){skipSeconds(-10000);}
            public void onSeekTo(long ms){seek(ms);}
            public void onSkipToPrevious(){step(-1);}
            public void onSkipToNext(){step(1);}
            public void onStop(){stopSelf();}
            public void onCustomAction(String action,Bundle extra){
                if("quit".equals(action))Exit.close(Player.this);
            }
        });
        session.setActive(true);
        ui.post(pulse);
    }
    private JSONObject song(){return songs.optJSONObject(index);}
    private String tr(String fa,String english){return en?english:fa;}
    private String title(){return song()==null?"NavaChin":Exit.digits(song().optString("title"),en);}
    private int pointA=-1,pointB=-1;
    private boolean loopingBack;
    private final Runnable pulse=new Runnable(){
        public void run(){if(!closed){checkTimer();
            if(pointB>=0&&ready&&mp!=null&&!loopingBack)try{
                if(mp.isPlaying()&&mp.getCurrentPosition()>=pointB){
                    loopingBack=true;seek(pointA);
                }
            }catch(RuntimeException ignored){loopingBack=false;}
            update(false);ui.postDelayed(this,pointB>=0&&ready&&wasPlaying?100:450);}}
    };
    private Notification.Action button(int icon,String text,String op){
        return new Notification.Action.Builder(android.graphics.drawable.Icon.createWithResource(this,icon),text,
            PendingIntent.getService(this,6,new Intent(this,Player.class).setAction(op),PendingIntent.FLAG_IMMUTABLE)).build();
    }
    private Notification notification(boolean playing){
        PendingIntent open=PendingIntent.getActivity(this,7,new Intent(this,MainActivity.class).setAction("player"),PendingIntent.FLAG_IMMUTABLE);
        String by=tags.optString("artist",song()==null?"":song().optString("artist"));
        if(by.isEmpty())by="NavaChin  •  mage.code";
        return new Notification.Builder(this,CHANNEL).setSmallIcon(R.drawable.wave)
            .setContentIntent(open).setContentTitle(title()).setContentText(Exit.digits(by,en))
            .setCustomContentView(Exit.compact(this,title(),by,-2,en))
            .setLargeIcon(cover!=null?cover.bitmap:android.graphics.BitmapFactory.decodeResource(getResources(),R.drawable.logo))
            .setVisibility(Notification.VISIBILITY_PRIVATE).setOnlyAlertOnce(true).setOngoing(playing)
            .addAction(button(android.R.drawable.ic_media_previous,tr("قبلی","Previous"),"prev"))
            .addAction(button(playing?android.R.drawable.ic_media_pause:android.R.drawable.ic_media_play,playing?tr("مکث","Pause"):tr("پخش","Play"),"toggle"))
            .addAction(button(android.R.drawable.ic_media_next,tr("بعدی","Next"),"next"))
            .addAction(new Notification.Action.Builder(android.graphics.drawable.Icon.createWithResource(this,android.R.drawable.ic_menu_close_clear_cancel),tr("خروج","Exit"),Exit.button(this)).build())
            .setStyle(new Notification.DecoratedMediaCustomViewStyle().setMediaSession(session.getSessionToken()).setShowActionsInCompactView(0,1,2)).build();
    }
    private long widgetTime;
    private void update(boolean announce){
        if(closed||building||song()==null)return;
        try{
            boolean playing=ready&&mp.isPlaying();
            inspectOutput(playing);
            playing=ready&&mp.isPlaying();
            int ms=ready?mp.getCurrentPosition():0,duration=ready?Math.max(0,mp.getDuration()):0;
            listenTime(playing,ms,duration);
            snapshot=new JSONObject().put("pointA",pointA).put("pointB",pointB).put("hz",hz).put("bassOk",bassOk).put("eqOk",eqOk).put("speedOk",speedOk).put("sound",sound).put("tags",tags).put("artist",tags.optString("artist",song().optString("artist"))).put("album",tags.optString("album",song().optString("album"))).put("route",route).put("cover",cover==null?"":cover.token).put("single",single).put("index",index).put("count",songs.length())
                .put("stopAtEnd",stopAtEnd).put("sleep",Math.max(0,due-SystemClock.elapsedRealtime())).put("title",title()).put("key",song().optString("key"))
                .put("playing",playing).put("ready",ready).put("ms",ms).put("duration",duration)
                .put("shuffle",shuffle).put("repeat",repeat).put("local",!song().optString("id").isEmpty()).toString();
            if(!announce){
                if(playing&&SystemClock.elapsedRealtime()-widgetTime>=2500){
                    widgetTime=SystemClock.elapsedRealtime();
                    Widgets.progress(this,ms,duration);
                }
                return;
            }
            MediaMetadata.Builder metadata=new MediaMetadata.Builder().putString(MediaMetadata.METADATA_KEY_TITLE,title())
                .putString(MediaMetadata.METADATA_KEY_ARTIST,"NavaChin").putLong(MediaMetadata.METADATA_KEY_DURATION,duration);
            metadata.putLong(MediaMetadata.METADATA_KEY_TRACK_NUMBER,index+1)
                .putLong(MediaMetadata.METADATA_KEY_NUM_TRACKS,songs.length());
            String artist=tags.optString("artist",song().optString("artist")),album=tags.optString("album",song().optString("album"));
            if(!artist.isEmpty())metadata.putString(MediaMetadata.METADATA_KEY_ARTIST,Exit.digits(artist,en));
            if(!album.isEmpty())metadata.putString(MediaMetadata.METADATA_KEY_ALBUM,Exit.digits(album,en));
            if(cover!=null)metadata.putBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART,cover.bitmap);
            session.setMetadata(metadata.build());
            session.setPlaybackState(new PlaybackState.Builder().setState(!ready?PlaybackState.STATE_BUFFERING:
                playing?PlaybackState.STATE_PLAYING:PlaybackState.STATE_PAUSED,ms,playing?rate:0)
                .addCustomAction("quit",tr("خروج","Exit"),R.drawable.leave)
                .setActions(PlaybackState.ACTION_FAST_FORWARD|PlaybackState.ACTION_REWIND|PlaybackState.ACTION_SEEK_TO|PlaybackState.ACTION_PLAY|PlaybackState.ACTION_PAUSE|
                    PlaybackState.ACTION_PLAY_PAUSE|PlaybackState.ACTION_SKIP_TO_NEXT|PlaybackState.ACTION_SKIP_TO_PREVIOUS|PlaybackState.ACTION_STOP).build());
            startForeground(217,notification(playing));
            Widgets.refresh(this,Widgets.Deck.class);
        }catch(Exception e){failure();}
    }
    public int onStartCommand(Intent intent,int flags,int id){
        if(intent==null){stopSelf();return START_NOT_STICKY;}
        String op=intent.getAction();
        try{
            if("start".equals(op)){
                startForeground(217,notification(false));
                final String payload=request;
                if(payload.isEmpty())return START_NOT_STICKY;
                request="";
                snapshot="{\"building\":true}";
                final Uri source=external;
                final int generation=++pendingList;
                building=true;
                revision++;
                detachSound();if(mp!=null){mp.release();mp=null;ready=false;audioId=0;}
                cover=null;queueView="[]";

                // Metadata parsing and building the queue index must never run on the main looper.
                io.execute(()->{
                    try{
                        JSONObject data=new JSONObject(payload);
                        JSONArray next=data.getJSONArray("songs"),titles=new JSONArray();
                        for(int k=0;k<next.length();k++)titles.put(next.getJSONObject(k).optString("title"));
                        final String names=titles.toString();
                        ui.post(()->{
                            if(closed||pendingList!=generation)return;
                            building=false;opened=source;songs=next;index=data.optInt("index");
                            en=data.optBoolean("en");single=data.optBoolean("single");
                            repeat=false;shuffle=false;queueView=names;failed=false;load();
                        });
                    }catch(Exception e){ui.post(()->{if(!closed&&generation==pendingList)failure();});}
                });
            }else if(building){return START_NOT_STICKY;
            }else if(song()==null)stopSelf();
            else switch(op){
                case "minus":skipSeconds(-10000);break;
                case "plus":skipSeconds(10000);break;
                case "play":play();break;
                case "pause":pause(false);break;
                case "rewind":pause(false);seek(0);break;
                case "loopMark":{
                    if(!ready||mp==null)break;
                    String mark=intent.getStringExtra("value");
                    int at=mp.getCurrentPosition();
                    if("a".equals(mark)){pointA=at;pointB=-1;}
                    else if("b".equals(mark)&&pointA>=0&&at>=pointA+1000){pointB=at;seek(pointA);}
                    else if("clear".equals(mark)){pointA=pointB=-1;}
                    update(true);break;
                }
                case "sound":{
                    String settings=intent.getStringExtra("value");
                    if(settings==null||settings.length()>4096)break;
                    sound=new JSONObject(settings);
                    getSharedPreferences("audio",0).edit().putString("mix",settings).apply();
                    applySound(false);update(true);break;
                }
                case "dropQueue":{
                    String raw=intent.getStringExtra("value");
                    if(raw!=null&&raw.startsWith("[")){
                        JSONArray positions=new JSONArray(raw), names=new JSONArray(queueView);
                        java.util.BitSet excluded=new java.util.BitSet();
                        for(int n=0;n<positions.length();n++){
                            int k=positions.optInt(n,-1);
                            if(k>=0&&k<songs.length()&&k!=index)excluded.set(k);
                        }
                        JSONArray kept=new JSONArray(),titles=new JSONArray();
                        int at=index;
                        for(int n=0;n<songs.length();n++){
                            if(excluded.get(n)){if(n<index)at--;continue;}
                            kept.put(songs.get(n));titles.put(names.get(n));
                        }
                        index=at;songs=kept;queueView=titles.toString();update(false);break;
                    }
                    int pos=Integer.parseInt(intent.getStringExtra("value"));
                    if(pos==index||pos>=songs.length()||pos< -1)break;
                    JSONArray names=new JSONArray(queueView);
                    if(pos==-1){
                        JSONObject current=song();
                        songs=new JSONArray().put(current);
                        names=new JSONArray().put(current.optString("title"));
                        index=0;
                    }else{
                        songs.remove(pos);names.remove(pos);
                        if(pos<index)index--;
                    }
                    queueView=names.toString();update(false);break;
                }
                case "jump":
                    int idx=Integer.parseInt(intent.getStringExtra("value"));
                    if(idx>=0&&idx<songs.length()){index=idx;load();}break;
                case "sleep":
                    long mins=Long.parseLong(intent.getStringExtra("value"));
                    stopAtEnd=mins==-1;
                    due=mins>0?SystemClock.elapsedRealtime()+Math.min(720,mins)*60000:0;
                    volume(1f);
                    update(false);break;
                case "single":single=!single;repeat=false;shuffle=false;update(false);break;
                case "toggle":if(ready&&mp.isPlaying())pause(false);else play();break;
                case "next":step(1);break;
                case "prev":step(-1);break;
                case "shuffle":shuffle=!shuffle;single=false;repeat=false;update(true);break;
                case "repeat":repeat=!repeat;single=false;shuffle=false;update(true);break;
                case "seek":seek(Long.parseLong(intent.getStringExtra("value")));break;
            }
        }catch(Exception e){failure();}
        return START_NOT_STICKY;
    }
    private void skipSeconds(int delta){
        if(!closed&&ready&&mp.getDuration()>0)seek((long)mp.getCurrentPosition()+delta);
    }
    private String route="";
    private void inspectOutput(boolean playing){
        if(!playing){route="";return;}
        try{
            AudioDeviceInfo device=mp.getRoutedDevice();
            if(device==null)return;
            String before=route;
            switch(device.getType()){
                case AudioDeviceInfo.TYPE_BLUETOOTH_A2DP:
                case AudioDeviceInfo.TYPE_BLUETOOTH_SCO:
                case AudioDeviceInfo.TYPE_BLE_HEADSET:
                case AudioDeviceInfo.TYPE_BLE_SPEAKER:
                case AudioDeviceInfo.TYPE_BLE_BROADCAST:
                case AudioDeviceInfo.TYPE_HEARING_AID:route="bt";break;
                case AudioDeviceInfo.TYPE_BUILTIN_SPEAKER:
                case AudioDeviceInfo.TYPE_BUILTIN_EARPIECE:
                case AudioDeviceInfo.TYPE_BUILTIN_SPEAKER_SAFE:route="phone";break;
                case AudioDeviceInfo.TYPE_WIRED_HEADSET:
                case AudioDeviceInfo.TYPE_WIRED_HEADPHONES:
                case AudioDeviceInfo.TYPE_AUX_LINE:route="wire";break;
                case AudioDeviceInfo.TYPE_USB_HEADSET:
                case AudioDeviceInfo.TYPE_USB_DEVICE:route="usb";break;
                default:route="other";
            }
            if("bt".equals(before)&&"phone".equals(route))pause(false);
        }catch(RuntimeException ignored){route="";}
    }
    private void seek(long ms){
        if(ready){wasPlaying=false;mp.seekTo(Math.max(0,Math.min(ms,mp.getDuration())),MediaPlayer.SEEK_CLOSEST);update(true);}
    }
    private void play(){
        if(!ready||closed)return;
        resumeAfterFocus=false;
        expired=false;
        if(audio.requestAudioFocus(focus)==AudioManager.AUDIOFOCUS_REQUEST_GRANTED){
            if(due>0&&due<=SystemClock.elapsedRealtime()){checkTimer();return;}
            mp.start();applySound(false);checkTimer();
        }
        update(true);
    }
    private void pause(boolean transientLoss){
        if(!ready||closed)return;
        resumeAfterFocus=transientLoss&&mp.isPlaying();
        if(mp.isPlaying())mp.pause();
        if(!transientLoss)audio.abandonAudioFocusRequest(focus);
        update(true);
    }
    private void step(int dir){
        if(songs.length()==0||closed)return;
        int n=songs.length();
        index=(index+(shuffle&&n>1?ThreadLocalRandom.current().nextInt(1,n):dir)+n)%n;
        load();
    }
    private void failure(){
        if(closed)return;
        failed=true;ready=false;snapshot="{\"error\":true}";stopSelf();
    }
    private void load(){
        pointA=pointB=-1;loopingBack=false;tags=new JSONObject();cover=null;
        if(artworkTask!=null)artworkTask.cancel(true);
        final int token=++revision;expired=false;gain=1f;
        ready=false;resumeAfterFocus=false;heard=0;counted=false;wasPlaying=false;
        audioId=0;detachSound();if(mp!=null){mp.release();mp=null;}
        if(song()==null){failure();return;}
        update(true);
        String id=song().optString("id"),url=song().optString("url");
        if(id.startsWith("view:")){
            if(opened==null)failure();else prepare(opened.toString(),true);
            return;
        }
        if(id.startsWith("file:")){
            try{prepare(new JSONObject(getSharedPreferences("pickedAudio",MODE_PRIVATE).getString(id,"{}")).getString("uri"),true);}
            catch(Exception e){failure();}
            return;
        }
        if(!id.isEmpty()){prepare(Transfers.uri(this,id),true);return;}
        io.execute(()->{
            HttpURLConnection c=null;
            try{
                c=MainActivity.connect(url,-2);
                try(java.io.InputStream in=c.getInputStream()){Transfers.format(in);}
                String link=c.getURL().toString();
                ui.post(()->{if(!closed&&token==revision)prepare(link,false);});
            }catch(Exception e){ui.post(()->{if(!closed&&token==revision)failure();});}
            finally{if(c!=null)c.disconnect();}
        });
    }
    private void prepare(String uri,boolean local){
        try{
            mp=new MediaPlayer();
            mp.setAudioAttributes(attributes);
            mp.setWakeMode(this,PowerManager.PARTIAL_WAKE_LOCK);
            mp.setOnPreparedListener(p->{if(p==mp){
                if(!local&&Uri.parse(uri).getPath().toLowerCase(java.util.Locale.ROOT).endsWith(".mp4")){
                    boolean audioFound=false;
                    for(MediaPlayer.TrackInfo track:p.getTrackInfo())
                        if(track.getTrackType()==MediaPlayer.TrackInfo.MEDIA_TRACK_TYPE_AUDIO)audioFound=true;
                    if(!audioFound){failure();return;}
                }
                ready=true;applySound(true);checkTimer();if(!expired)play();else update(true);}});
            mp.setOnErrorListener((p,a,b)->{if(p==mp)failure();return true;});
            mp.setOnSeekCompleteListener(p->{if(p==mp){loopingBack=false;update(true);}});
            mp.setOnCompletionListener(p->{
                if(mp!=p)return;
                listenTime(false,mp.getDuration(),mp.getDuration());
                heard=0;counted=false;
                checkTimer();
                if((single&&pointB<0)||stopAtEnd||expired){stopAtEnd=false;mp.seekTo(0);pause(false);}

                else if(pointB>=0){seek(pointA);play();}else if(repeat){mp.seekTo(0);play();}
                else if(shuffle||index+1<songs.length())step(1);
                else{mp.seekTo(0);pause(false);}
            });
            if(local){
                try(android.content.res.AssetFileDescriptor fd=getContentResolver().openAssetFileDescriptor(Uri.parse(uri),"r")){
                    if(fd==null)throw new java.io.IOException();
                    mp.setDataSource(fd);
                }
            }else mp.setDataSource(uri);
            audioId=mp.getAudioSessionId();
            mp.prepareAsync();
            loadCover(uri,local);
        }catch(Exception e){failure();}
    }
    public void onDestroy(){
        closed=true;cover=null;pictures.shutdownNow();ui.removeCallbacksAndMessages(null);io.shutdownNow();
        audioId=0;detachSound();if(mp!=null)mp.release();
        audio.abandonAudioFocusRequest(focus);unregisterReceiver(unplug);session.release();
        stopForeground(STOP_FOREGROUND_REMOVE);
        snapshot=failed?"{\"error\":true}":"{}";request="";queueView="[]";
        Widgets.refresh(this,Widgets.Deck.class);
        super.onDestroy();
    }
}
