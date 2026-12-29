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
    private static volatile String[] currentText=new String[]{"",""};
    static String timedText(String token){
        String[] data=currentText;
        return data[0].equals(token)?data[1]:"";
    }
    private final ExecutorService pictures=Executors.newSingleThreadExecutor();
    private Future<?> artworkTask;
    private JSONObject tags=new JSONObject();
    private void loadCover(String source,boolean local){
        final int track=revision;
        artworkTask=pictures.submit(()->{
            JSONObject info=new JSONObject();
            Artwork art=Artwork.read(this,source,local,info);
            if(local&&!Thread.currentThread().isInterrupted()){
                try(java.io.InputStream in=getContentResolver().openInputStream(Uri.parse(source))){
                    info.put("timedText",TimedText.read(in));
                }catch(Exception ignored){}
            }
            final String text=info.optString("timedText");
            info.remove("timedText");
            ui.post(()->{
                if(!closed&&track==revision){
                    String token=java.util.UUID.randomUUID().toString();
                    currentText=new String[]{token,text};
                    try{info.put("timedId",token).put("hasLyrics",!text.isEmpty());}catch(Exception ignored){}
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
    static volatile String queueInfo="[]";
    private JSONArray songs=new JSONArray();
    private void queueInfo(){
        order.resetRound();
        JSONArray a=new JSONArray();
        for(int i=0;i<songs.length();i++)try{
            JSONObject t=songs.getJSONObject(i);
            a.put(new JSONObject().put("key",t.optString("key")).put("id",t.optString("id")));
        }catch(Exception ignored){}
        queueInfo=a.toString();
    }
    private int index,revision,pendingList;
    private boolean building;
    private final PlayOrder order=new PlayOrder();
    private boolean counted,wasPlaying;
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
    // Only one local successor. It follows the active session and the same focus owner.
    private MediaPlayer staged;
    private String stagedSource;
    private int stagedIndex=-1;
    private boolean stagedReady, linked;
    private float blend;
    private void unstage(){
        MediaPlayer old=staged;
        staged=null;stagedReady=false;stagedIndex=-1;blend=0;
        if(linked&&mp!=null)try{mp.setNextMediaPlayer(null);}catch(Exception ignored){}
        linked=false;
        if(old!=null)try{old.release();}catch(Exception ignored){}
        if(ready&&mp!=null)try{mix();}catch(Exception ignored){}
    }
    private void transition(int left){
        int fade=getSharedPreferences("limits6",0).getInt("cross",-1);
        if(fade<0||left>fade+5500||left<0||order.mode==PlayOrder.STOP||order.shuffle||order.mode==PlayOrder.ONE||pointB>=0||stopAtEnd||
           expired||due>0||index+1>=songs.length()||rate!=1||pitchRatio!=1){
            if(staged!=null)unstage();
            return;
        }
        try{
            if(staged==null){
                String id=songs.getJSONObject(index+1).optString("id");
                if(id.isEmpty()||id.startsWith("view:"))return;
                stagedSource=id.startsWith("file:")?new JSONObject(getSharedPreferences("pickedAudio",0)
                    .getString(id,"{}")).getString("uri"):Transfers.uri(this,id);
                if(!"content".equals(Uri.parse(stagedSource).getScheme()))return;
                stagedIndex=index+1;
                MediaPlayer n=new MediaPlayer();staged=n;
                n.setAudioSessionId(mp.getAudioSessionId());n.setAudioAttributes(attributes);
                n.setWakeMode(this,PowerManager.PARTIAL_WAKE_LOCK);
                n.setOnErrorListener((p,a,b)->{if(p==staged)unstage();return true;});
                n.setOnPreparedListener(p->{if(staged==p)stagedReady=true;});
                try(android.content.res.AssetFileDescriptor fd=getContentResolver().openAssetFileDescriptor(Uri.parse(stagedSource),"r")){
                    if(fd==null)throw new java.io.IOException();
                    n.setDataSource(fd);
                }
                n.prepareAsync();return;
            }
            if(!stagedReady)return;
            if(fade==0){
                if(!linked){channels(staged,1);mp.setNextMediaPlayer(staged);linked=true;}
            }else if(left<=fade&&staged.getDuration()>fade+500){
                blend=1f-left/(float)fade;
                mix();if(!staged.isPlaying())staged.start();
            }
        }catch(Exception e){unstage();}
    }
    private void channels(MediaPlayer player,float fraction){
        SharedPreferences prefs=getSharedPreferences("limits6",0);
        float scale=gain*level*fraction;
        if(prefs.getBoolean("normalize",false)){
            JSONObject row=player==staged?songs.optJSONObject(stagedIndex):song();
            int db=row==null?-18:row.optInt("db",-18);
            if(db>-18)scale*=Math.pow(10,(-18-db)/20d);
        }
        player.setVolume(scale*Math.min(1,1-pan),scale*Math.min(1,1+pan));
    }
    private boolean advancePrepared(){
        if(staged==null||!stagedReady||stagedIndex!=index+1||(!linked&&blend==0))return false;
        discardSample();
        MediaPlayer prev=mp;mp=staged;staged=null;
        index=stagedIndex;blend=0;linked=false;stagedReady=false;stagedIndex=-1;
        revision++;cover=null;tags=new JSONObject();pointA=pointB=-1;wasPlaying=false;heard=0;counted=false;
        prev.release();setPointKey();attachPlayback();mix();loadCover(stagedSource,true);
        if(!mp.isPlaying())play();else update(true);
        return true;
    }

    private boolean buffering;
    // Not used for local files, staged transitions or play-history counters.
    private PlaybackSample liveSample;
    private void discardSample(){
        if(liveSample!=null)liveSample.cancel();
        liveSample=null;
    }
    private void attachPlayback(){
            buffering=false;
            mp.setOnInfoListener((p,what,extra)->{
                if(p==mp&&(what==MediaPlayer.MEDIA_INFO_BUFFERING_START||what==MediaPlayer.MEDIA_INFO_BUFFERING_END)){
                    buffering=what==MediaPlayer.MEDIA_INFO_BUFFERING_START;
                    if(ready){update(false);MainActivity.playerChanged();}
                }
                return false;
            });
            mp.setOnErrorListener((p,a,b)->{
                if(p==mp){
                    if(liveSample!=null&&(b==MediaPlayer.MEDIA_ERROR_IO||b==MediaPlayer.MEDIA_ERROR_UNSUPPORTED||
                       b==MediaPlayer.MEDIA_ERROR_MALFORMED||b==MediaPlayer.MEDIA_ERROR_TIMED_OUT))liveSample.failed();
                    failure();
                }
                return true;
            });
            mp.setOnSeekCompleteListener(p->{if(p==mp){if(liveSample!=null)liveSample.resumed();loopingBack=false;update(true);}});
            mp.setOnCompletionListener(p->{
                if(mp!=p)return;
                discardSample();
                savePoint(0,mp.getDuration());pointKey="";listenTime(false,mp.getDuration(),mp.getDuration());
                heard=0;counted=false;
                checkTimer();
                if(stopAtEnd||expired){stopAtEnd=false;mp.seekTo(0);pause(false);return;}
                if(pointB>=0){seek(pointA);play();return;}
                int target=order.next(index,songs.length(),1,true);
                if(target<0){
                    if(order.mode==PlayOrder.STOP)order.mode=PlayOrder.OFF;
                    mp.seekTo(0);pause(false);
                }else if(target==index){setPointKey();mp.seekTo(0);play();}
                else if(target!=index+1||!advancePrepared()){index=target;load();}
            });
    }
    private void mix(){
        if(ready&&mp!=null)channels(mp,1-blend);
        if(stagedReady&&staged!=null)channels(staged,linked?1:blend);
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
                if(!getSharedPreferences("limits6",0).getBoolean("private",false)){
                    prefs.edit().putInt(key,prefs.getInt(key,0)+1).apply();
                    if(key.startsWith("file:"))getSharedPreferences("deviceRecent",0).edit().putLong(key,System.currentTimeMillis()).apply();
                }
                counted=true;
            }
        }
        wasPlaying=playing;lastPosition=position;lastSample=time;
    }
    private boolean ready,en,resumeAfterFocus,failed,closed;
    private final BroadcastReceiver unplug=new BroadcastReceiver(){
        public void onReceive(Context c,Intent i){pause(false);}
    };
    public IBinder onBind(Intent intent){return null;}
    private SharedPreferences palette;
    private final Runnable repaintNotice=()->{
        if(!closed&&!building&&song()!=null&&session!=null)
            getSystemService(NotificationManager.class).notify(217,notification(ready&&mp!=null&&mp.isPlaying()));
    };
    private final SharedPreferences.OnSharedPreferenceChangeListener paletteChanged=(store,key)->{
        ui.removeCallbacks(repaintNotice);
        ui.postDelayed(repaintNotice,100);
    };
    public void onCreate(){
        super.onCreate();
        palette=getSharedPreferences("playerPalette",MODE_PRIVATE);
        palette.registerOnSharedPreferenceChangeListener(paletteChanged);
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
        session=CarLibrary.acquire(this);
        session.setCallback(new MediaSession.Callback(){
            public void onPlay(){play();}
            public void onPlayFromMediaId(String id,Bundle e){CarLibrary.selectCar(id,null);}
            public void onPlayFromSearch(String query,Bundle e){CarLibrary.selectCar(null,query);}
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
            update(false);
            schedulePulse();
        }}
    };
    private void schedulePulse(){
        if(closed)return;
        long delay=(staged!=null||pointB>=0)&&ready&&wasPlaying?100:450;
        if(nextWidgetTick>0)delay=Math.min(delay,Math.max(32,nextWidgetTick-SystemClock.elapsedRealtime()));
        ui.removeCallbacks(pulse);
        ui.postDelayed(pulse,delay);
    }
    private Notification.Action button(int icon,String text,String op){
        return new Notification.Action.Builder(android.graphics.drawable.Icon.createWithResource(this,icon),text,
            PendingIntent.getService(this,6,new Intent(this,Player.class).setAction(op),PendingIntent.FLAG_IMMUTABLE)).build();
    }
    private android.graphics.Bitmap fallbackArt;
    private android.graphics.Bitmap mediaArt(){
        if(cover!=null && cover.bitmap!=null)return cover.bitmap;
        if(fallbackArt==null){
            fallbackArt=android.graphics.Bitmap.createBitmap(512,512,android.graphics.Bitmap.Config.ARGB_8888);
            android.graphics.Paint wash=new android.graphics.Paint(android.graphics.Paint.DITHER_FLAG);
            wash.setShader(new android.graphics.LinearGradient(0,40,512,472,
                new int[]{0xff663bb1,0xff334894,0xff157e9a},null,android.graphics.Shader.TileMode.CLAMP));
            new android.graphics.Canvas(fallbackArt).drawPaint(wash);
        }
        return fallbackArt;
    }
    private Notification notification(boolean playing){
        PendingIntent open=PendingIntent.getActivity(this,7,new Intent(this,MainActivity.class).setAction("player"),PendingIntent.FLAG_IMMUTABLE);
        String by=tags.optString("artist",song()==null?"":song().optString("artist"));
        if(by.isEmpty())by="NavaChin  •  mage.code";
        int accent=palette.getInt("accent",0xffb4a1ff);
        int surface=palette.getInt("surface",0xff171b2e);
        int ink=palette.getInt("ink",0xfffafaff);
        return new Notification.Builder(this,CHANNEL).setSmallIcon(R.drawable.wave)
            .setColor(accent).setColorized(true)
            .setContentIntent(open).setContentTitle(title()).setContentText(Exit.digits(by,en))
            .setCustomContentView(Exit.playerPanel(this,title(),by,en,surface,ink,accent))
            .setLargeIcon(mediaArt())
            .setVisibility(Notification.VISIBILITY_PRIVATE).setOnlyAlertOnce(true).setOngoing(playing)
            .addAction(button(android.R.drawable.ic_media_previous,tr("قبلی","Previous"),"prev"))
            .addAction(button(playing?android.R.drawable.ic_media_pause:android.R.drawable.ic_media_play,playing?tr("مکث","Pause"):tr("پخش","Play"),"toggle"))
            .addAction(button(android.R.drawable.ic_media_next,tr("بعدی","Next"),"next"))
            .addAction(new Notification.Action.Builder(android.graphics.drawable.Icon.createWithResource(this,android.R.drawable.ic_menu_close_clear_cancel),tr("خروج","Exit"),Exit.button(this)).build())
            .setStyle(new Notification.DecoratedMediaCustomViewStyle().setMediaSession(session.getSessionToken()).setShowActionsInCompactView(0,1,2)).build();
    }
    private int widgetSecond=-1;
    private long nextWidgetTick;
    private long checkpointAt;
    private String pointKey="";
    private void savePoint(int at,int duration){
        SharedPreferences limits=getSharedPreferences("limits6",0);
        if(pointKey.isEmpty()||limits.getBoolean("private",false)||!limits.getBoolean("keepLong2",true)||
                duration<60000*limits.getInt("minLong2",10))return;
        SharedPreferences.Editor edit=getSharedPreferences("long2",0).edit();
        if(at<=3000||duration-at<=10000)edit.remove(pointKey);
        else edit.putString(pointKey,"["+at+","+duration+"]");
        edit.apply();
    }
    private void finishPoint(){
        if(ready&&mp!=null)try{savePoint(mp.getCurrentPosition(),mp.getDuration());}catch(IllegalStateException ignored){}
        pointKey="";
    }
    private void setPointKey(){
        String id=song().optString("id");
        pointKey=id.isEmpty()||id.startsWith("view:")?"":song().optString("key");
    }
    private void rememberPlayback(boolean playing,int ms,int duration,boolean force){
        long time=SystemClock.elapsedRealtime();
        if(!force&&time<checkpointAt)return;
        checkpointAt=time+3000;savePoint(ms,duration);
        SharedPreferences store=getSharedPreferences("continue600",MODE_PRIVATE);
        String key=song().optString("key");
        if(!playing||key.isEmpty()||key.startsWith("view:")||duration<=0||duration-ms<1500||
                getSharedPreferences("limits6",MODE_PRIVATE).getBoolean("private",false)){
            if(store.contains("key"))store.edit().clear().apply();
            return;
        }
        store.edit().putString("key",key).putInt("ms",ms).apply();
    }
    private void update(boolean announce){
        nextWidgetTick=0;
        if(closed||building||song()==null)return;
        try{
            boolean playing=ready&&mp.isPlaying();
            inspectOutput(playing);
            playing=ready&&mp.isPlaying();
            int ms=ready?mp.getCurrentPosition():0,duration=ready?Math.max(0,mp.getDuration()):0;
            long sampledAt=System.currentTimeMillis(),tick=SystemClock.elapsedRealtime();
            if(ready)rememberPlayback(playing,ms,duration,announce);
            if(liveSample!=null)liveSample.sample(tick,ms,ready&&playing,buffering,rate);
            listenTime(playing,ms,duration);
            if(playing&&duration>0)transition(duration-ms);
            snapshot=new JSONObject().put("pointA",pointA).put("pointB",pointB).put("hz",hz).put("bassOk",bassOk).put("eqOk",eqOk).put("speedOk",speedOk).put("sound",sound).put("tags",tags).put("artist",tags.optString("artist",song().optString("artist"))).put("album",tags.optString("album",song().optString("album"))).put("route",route).put("device",deviceName).put("cover",cover==null?"":cover.token).put("single",order.mode==PlayOrder.STOP).put("repeatMode",order.mode).put("index",index).put("count",songs.length())
                .put("stopAtEnd",stopAtEnd).put("sleep",Math.max(0,due-SystemClock.elapsedRealtime())).put("title",title()).put("key",song().optString("key"))
                .put("playing",playing).put("ready",ready).put("ms",ms).put("duration",duration)
                .put("sampledAt",playing?sampledAt:0).put("clockRate",playing&&!buffering?rate:0)
                .put("shuffle",order.shuffle).put("repeat",order.mode==PlayOrder.ONE).put("local",!song().optString("id").isEmpty()).toString();
            // Keep the existing service pulse. Align its next wakeup to media time only
            // while a visible deck needs updates, without redrawing the entire widget.
            if(playing&&!buffering&&duration>0&&Widgets.wantsTime(this)){
                nextWidgetTick=tick+(long)Math.ceil((1000-ms%1000)/rate);
                if(!announce&&widgetSecond!=ms/1000){
                    widgetSecond=ms/1000;
                    Widgets.progress(this,ms,duration);
                }
            }
            if(!announce)return;
            widgetSecond=ms/1000;
            MainActivity.playerChanged();
            MediaMetadata.Builder metadata=new MediaMetadata.Builder().putString(MediaMetadata.METADATA_KEY_TITLE,title())
                .putString(MediaMetadata.METADATA_KEY_ARTIST,"NavaChin").putLong(MediaMetadata.METADATA_KEY_DURATION,duration);
            metadata.putLong(MediaMetadata.METADATA_KEY_TRACK_NUMBER,index+1)
                .putLong(MediaMetadata.METADATA_KEY_NUM_TRACKS,songs.length());
            String artist=tags.optString("artist",song().optString("artist")),album=tags.optString("album",song().optString("album"));
            if(!artist.isEmpty())metadata.putString(MediaMetadata.METADATA_KEY_ARTIST,Exit.digits(artist,en));
            if(!album.isEmpty())metadata.putString(MediaMetadata.METADATA_KEY_ALBUM,Exit.digits(album,en));
            metadata.putBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART,mediaArt());
            session.setMetadata(metadata.build());
            session.setPlaybackState(new PlaybackState.Builder().setState(!ready?PlaybackState.STATE_BUFFERING:
                playing?PlaybackState.STATE_PLAYING:PlaybackState.STATE_PAUSED,ms,playing?rate:0)
                .addCustomAction("quit",tr("خروج","Exit"),R.drawable.leave)
                .setActions(CarLibrary.AUTO|PlaybackState.ACTION_FAST_FORWARD|PlaybackState.ACTION_REWIND|PlaybackState.ACTION_SEEK_TO|PlaybackState.ACTION_PLAY|PlaybackState.ACTION_PAUSE|
                    PlaybackState.ACTION_PLAY_PAUSE|PlaybackState.ACTION_SKIP_TO_NEXT|PlaybackState.ACTION_SKIP_TO_PREVIOUS|PlaybackState.ACTION_STOP).build());
            startForeground(217,notification(playing));
            Widgets.refresh(this,Widgets.Deck.class);
            // Re-anchor the same pulse after a seek or a speed change.
            if(nextWidgetTick>0&&nextWidgetTick-SystemClock.elapsedRealtime()<450)schedulePulse();
        }catch(Exception e){failure();}
    }
    public int onStartCommand(Intent intent,int flags,int id){
        if(intent==null){stopSelf();return START_NOT_STICKY;}
        String op=intent.getAction();
        try{
            // A notification or natural advance can race a choice in the UI.
            // Recheck identity on the playback thread before touching the player.
            if("resumeCurrent".equals(op)||"restartCurrent".equals(op)){
                if(building||closed)return START_NOT_STICKY;
                if(song()==null){stopSelf(id);return START_NOT_STICKY;}
                JSONObject target=new JSONObject(intent.getStringExtra("value"));
                if(index!=target.optInt("index",-1)||!song().optString("key").equals(target.optString("key")))
                    return START_NOT_STICKY;
                if("restartCurrent".equals(op)){
                    if(ready)seek(0);
                    else song().put("resumeMs",-1);
                }
                if(ready&&!mp.isPlaying())play();
                return START_NOT_STICKY;
            }
            if(!"play".equals(op))unstage();
            if("start".equals(op)){
                startForeground(217,notification(false));
                final String payload=request;
                if(payload.isEmpty())return START_NOT_STICKY;
                request="";
                snapshot="{\"building\":true}";
                final Uri source=external;
                final int generation=++pendingList;
                discardSample();
                building=true;
                revision++;
                finishPoint();detachSound();if(mp!=null){mp.release();mp=null;ready=false;audioId=0;}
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
                            en=data.optBoolean("en");order.start(data.optBoolean("single"));
                            queueView=names;queueInfo();failed=false;load();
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
                case "append":{
                    String payload6=intent.getStringExtra("value");
                    if(payload6==null||payload6.length()>12000)break;
                    JSONObject extra=new JSONObject(payload6);
                    if(!extra.has("id")&&!extra.optString("url").startsWith("https://"))break;
                    JSONArray names6=new JSONArray(queueView);
                    boolean next=extra.optBoolean("insertNext");extra.remove("insertNext");
                    if(next){
                        unstage();
                        for(int n=songs.length();n>index+1;n--){
                            songs.put(n,songs.get(n-1));names6.put(n,names6.get(n-1));
                        }
                        songs.put(index+1,extra);names6.put(index+1,extra.optString("title"));
                        order.shuffle=false;order.resetRound();order.mode=PlayOrder.OFF;
                    }else{songs.put(extra);names6.put(extra.optString("title"));}
                    queueView=names6.toString();queueInfo();
                    update(false);break;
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
                        index=at;songs=kept;queueView=titles.toString();queueInfo();update(false);break;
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
                    queueView=names.toString();queueInfo();update(false);break;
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
                case "single":
                    order.mode=order.mode==PlayOrder.STOP?PlayOrder.OFF:PlayOrder.STOP;
                    if(order.mode==PlayOrder.STOP)pointA=pointB=-1;
                    update(true);break;
                case "toggle":if(ready&&mp.isPlaying())pause(false);else play();break;
                case "next":step(1);break;
                case "prev":step(-1);break;
                case "shuffle":order.shuffle=!order.shuffle;order.resetRound();update(true);break;
                case "repeat":
                    order.select(intent.getStringExtra("value"));
                    pointA=pointB=-1;
                    update(true);break;
                case "seek":seek(Long.parseLong(intent.getStringExtra("value")));break;
            }
        }catch(Exception e){failure();}
        return START_NOT_STICKY;
    }
    private void skipSeconds(int delta){
        if(!closed&&ready&&mp.getDuration()>0)seek((long)mp.getCurrentPosition()+delta);
    }
    private String route="",deviceName="";
    private void inspectOutput(boolean playing){
        if(!playing){route="";return;}
        try{
            AudioDeviceInfo device=mp.getRoutedDevice();
            if(device==null)return;
            String before=route;
            deviceName=String.valueOf(device.getProductName());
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
        unstage();
        if(ready){if(liveSample!=null)liveSample.seek();wasPlaying=false;mp.seekTo(Math.max(0,Math.min(ms,mp.getDuration())),MediaPlayer.SEEK_CLOSEST);update(true);}
    }
    private void play(){
        if(!ready||closed)return;
        setPointKey();resumeAfterFocus=false;
        expired=false;
        if(audio.requestAudioFocus(focus)==AudioManager.AUDIOFOCUS_REQUEST_GRANTED){
            if(due>0&&due<=SystemClock.elapsedRealtime()){checkTimer();return;}
            mp.start();applySound(false);checkTimer();
        }
        update(true);
    }
    private void pause(boolean transientLoss){
        unstage();
        if(!ready||closed)return;
        resumeAfterFocus=transientLoss&&mp.isPlaying();
        if(mp.isPlaying())mp.pause();
        if(!transientLoss)audio.abandonAudioFocusRequest(focus);
        update(true);
    }
    private void step(int dir){
        if(songs.length()==0||closed)return;
        int n=songs.length();
        index=order.next(index,n,dir,false);
        load();
    }
    private void failure(){
        discardSample();
        unstage();
        if(closed)return;
        failed=true;ready=false;snapshot="{\"error\":true}";stopSelf();
    }
    private void load(){
        discardSample();
        finishPoint();
        unstage();
        currentText=new String[]{"",""};pointA=pointB=-1;loopingBack=false;tags=new JSONObject();cover=null;
        if(artworkTask!=null)artworkTask.cancel(true);
        final int token=++revision;expired=false;gain=1f;
        ready=false;resumeAfterFocus=false;heard=0;counted=false;wasPlaying=false;
        audioId=0;finishPoint();detachSound();if(mp!=null){mp.release();mp=null;}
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
        String provider=song().optString("sourceHost5","");
        if(!provider.isEmpty()&&url.startsWith("https://"))
            liveSample=KnowledgeSync.get(this).playback(provider);
        io.execute(()->{
            HttpURLConnection c=null;
            try{
                c=MainActivity.connect(url,-2);
                try(java.io.InputStream in=c.getInputStream()){Transfers.format(in);}
                String link=c.getURL().toString();
                boolean fresh=SourceResponse.fresh(c);
                ui.post(()->{if(!closed&&token==revision){
                    // The player's existing range read decoded actual bytes for this attempt.
                    if(fresh&&liveSample!=null)liveSample.networkData();
                    prepare(link,false);
                }});
            }catch(Exception e){
                // A definite invalid format follows the existing 16-byte read.
                boolean refused=e instanceof SourceResponse.Refusal&&((SourceResponse.Refusal)e).live;
                boolean invalid=c!=null&&"format".equals(e.getMessage())&&SourceResponse.fresh(c);
                ui.post(()->{if(!closed&&token==revision){
                    if(liveSample!=null&&(refused||invalid)){liveSample.networkData();liveSample.failed();}
                    failure();
                }});
            }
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
                    if(!audioFound){if(liveSample!=null)liveSample.failed();failure();return;}
                }
                ready=true;applySound(true);
                setPointKey();
                int startMs=song().optInt("resumeMs",0);
                SharedPreferences prefs=getSharedPreferences("limits6",0);
                if(startMs==0&&!pointKey.isEmpty()&&prefs.getBoolean("keepLong2",true)&&prefs.getBoolean("autoLong2",false)&&
                   !prefs.getBoolean("private",false)&&p.getDuration()>=60000*prefs.getInt("minLong2",10)){
                    try{
                        JSONArray pos=new JSONArray(getSharedPreferences("long2",0).getString(pointKey,"[]"));
                        if(Math.abs(pos.getInt(1)-p.getDuration())<2000)startMs=pos.getInt(0);
                    }catch(Exception ignored){}
                }
                song().remove("resumeMs");
                if(startMs>0&&startMs<p.getDuration()-1000){if(liveSample!=null)liveSample.seek();p.seekTo(startMs,MediaPlayer.SEEK_CLOSEST);}
                checkTimer();if(!expired)play();else update(true);}});
            attachPlayback();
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
        discardSample();
        palette.unregisterOnSharedPreferenceChangeListener(paletteChanged);
        if(ready&&mp!=null&&song()!=null)try{
            rememberPlayback(mp.isPlaying(),mp.getCurrentPosition(),mp.getDuration(),true);
        }catch(IllegalStateException ignored){}
        unstage();
        closed=true;currentText=new String[]{"",""};cover=null;pictures.shutdownNow();ui.removeCallbacksAndMessages(null);io.shutdownNow();
        audioId=0;detachSound();if(mp!=null)mp.release();
        audio.abandonAudioFocusRequest(focus);unregisterReceiver(unplug);CarLibrary.detach(this);
        stopForeground(STOP_FOREGROUND_REMOVE);
        snapshot=failed?"{\"error\":true}":"{}";request="";queueView="[]";
        Widgets.refresh(this,Widgets.Deck.class);
        MainActivity.playerChanged();
        super.onDestroy();
    }
}
