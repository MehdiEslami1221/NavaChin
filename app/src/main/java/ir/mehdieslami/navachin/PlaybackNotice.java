package ir.mehdieslami.navachin;

import android.app.*;
import android.content.*;
import android.content.res.Configuration;
import android.content.res.Resources;
import android.text.TextPaint;
import android.text.TextUtils;
import android.media.MediaMetadata;
import android.media.session.*;
import android.os.*;
import android.view.View;
import android.widget.RemoteViews;
import java.util.concurrent.*;
import org.json.JSONObject;

/** One session, one foreground notification. State/seek events never redraw artwork. */
final class PlaybackNotice {
    static final int ID=217;
    private final Player player;
    private final MediaSession session;
    private final PendingIntent open;
    private final Handler ui;
    private final ExecutorService worker;
    private final SharedPreferences palette;
    private int revision=-1,index=-1,count=-1,duration=-1;
    private boolean en,playing,closed,foreground,systemRtl;
    private String panelTitle,panelArtist;
    private NoticeLabels labels;
    private Artwork source;
    private JSONObject track,tags;
    private NoticeArt image,brand;
    private Future<?> drawing;
    private int job;

    PlaybackNotice(Player player,MediaSession session,Handler ui,ExecutorService worker,SharedPreferences palette){
        this.player=player;this.session=session;this.ui=ui;this.worker=worker;this.palette=palette;
        open=PendingIntent.getActivity(player,7,new Intent(player,MainActivity.class).setAction("player"),
            PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
        session.setSessionActivity(open);
    }
    void close(){
        closed=true;job++;
        if(drawing!=null)drawing.cancel(true);
        source=null;image=brand=null;track=tags=null;
    }
    private String tr(String fa,String english){return en?english:fa;}
    void loading(int rev,boolean english){
        // Do not publish the previous track while the replacement queue is parsed.
        state(false,false,false,0,0,0,SystemClock.elapsedRealtime(),english);
        bind(rev,null,null,null,-1,0,0,english,false,true);
    }
    void state(boolean ready,boolean playing,boolean buffering,int ms,int total,float rate,long tick,boolean english){
        int state=!ready||(buffering&&playing)?PlaybackState.STATE_BUFFERING:
            playing?PlaybackState.STATE_PLAYING:PlaybackState.STATE_PAUSED;
        long actions=CarLibrary.AUTO|PlaybackState.ACTION_PLAY|PlaybackState.ACTION_PAUSE|
            PlaybackState.ACTION_PLAY_PAUSE|PlaybackState.ACTION_SKIP_TO_NEXT|
            PlaybackState.ACTION_SKIP_TO_PREVIOUS|PlaybackState.ACTION_STOP|
            PlaybackState.ACTION_FAST_FORWARD|PlaybackState.ACTION_REWIND;
        if(ready&&total>0)actions|=PlaybackState.ACTION_SEEK_TO;
        long at=ready&&total>0?Math.max(0,Math.min(ms,total)):PlaybackState.PLAYBACK_POSITION_UNKNOWN;
        session.setPlaybackState(new PlaybackState.Builder()
            .setState(state,at,state==PlaybackState.STATE_PLAYING?rate:0f,tick)
            .setActions(actions).addCustomAction("quit",english?"Exit":"خروج",R.drawable.leave).build());
    }
    boolean changed(int at,int size,int total){
        return index!=at||count!=size||duration!=total;
    }
    void configurationChanged(){
        if(closed||track==null)return;
        formatLabels();
        bind(revision,track,tags,source,index,count,duration,en,playing,true);
    }
    private String panelLine(String text,boolean title){
        if(!NoticeArt.ONE_UI)return text;
        // Reserve room for the tile on a wide system card, even with large system fonts.
        Configuration config=player.getResources().getConfiguration();
        TextPaint paint=new TextPaint(android.graphics.Paint.ANTI_ALIAS_FLAG);
        paint.setTextSize((title?16f:13f)*config.fontScale);
        paint.setFakeBoldText(title);
        float width=Math.min(260f,.61f*Math.max(260,config.screenWidthDp));
        return TextUtils.ellipsize(text,paint,width,TextUtils.TruncateAt.END).toString();
    }
    private void formatLabels(){
        panelTitle=panelLine(Exit.digits(labels.title,en),true);
        panelArtist=panelLine(Exit.digits(labels.artist,en),false);
    }
    void bind(int rev,JSONObject row,JSONObject info,Artwork cover,int at,int size,int total,
              boolean english,boolean active,boolean force){
        if(closed)return;
        boolean different=rev!=revision||track!=row||tags!=info||en!=english;
        boolean rtl=Resources.getSystem().getConfiguration().getLayoutDirection()==View.LAYOUT_DIRECTION_RTL;
        boolean render=labels==null||cover!=source||systemRtl!=rtl;
        boolean metadata=force||different||render||changed(at,size,total);
        boolean post=force||different||render||active!=playing||duration!=total;
        if(!metadata&&!post)return;
        systemRtl=rtl;en=english;playing=active;index=at;count=size;duration=total;
        revision=rev;track=row;tags=info;source=cover;
        if(different){
            labels=row==null?new NoticeLabels("NavaChin","","","","","",en):
                new NoticeLabels(info.optString("trackTitle"),info.optString("artist"),info.optString("album"),
                    row.optString("title"),row.optString("artist"),row.optString("album"),en);
            formatLabels();
        }
        if(render){
            job++;
            if(drawing!=null)drawing.cancel(true);
            if(brand!=null&&brand.rtl!=rtl)brand=null;
            image=brand;
            if(cover!=null||brand==null)prepare(cover,rtl,job,brand);
        }
        if(metadata)metadata();
        if(post)publish();
    }
    private void prepare(Artwork cover,boolean rtl,int ticket,NoticeArt cachedBrand){
        final Context app=player.getApplicationContext();
        drawing=worker.submit(()->{
            if(Thread.currentThread().isInterrupted())return;
            NoticeArt prepared;
            try{prepared=NoticeArt.build(cover,rtl);}
            catch(RuntimeException|OutOfMemoryError invalid){prepared=null;}
            if(prepared==null&&!Thread.currentThread().isInterrupted()){
                try{prepared=cachedBrand!=null?cachedBrand:NoticeArt.brand(app,rtl);}
                catch(RuntimeException|OutOfMemoryError unavailable){return;}
            }
            if(prepared==null||Thread.currentThread().isInterrupted())return;
            final NoticeArt result=prepared;
            ui.post(()->{
                if(closed||ticket!=job||source!=cover||systemRtl!=rtl||image==result)return;
                image=result;
                if(result.brand)brand=result;
                metadata();publish();
            });
        });
    }
    private void metadata(){
        String title=Exit.digits(labels.title,en),artist=Exit.digits(labels.artist,en);
        MediaMetadata.Builder m=new MediaMetadata.Builder()
            .putString(MediaMetadata.METADATA_KEY_TITLE,title)
            .putString(MediaMetadata.METADATA_KEY_ARTIST,artist)
            .putString(MediaMetadata.METADATA_KEY_DISPLAY_TITLE,panelTitle)
            .putString(MediaMetadata.METADATA_KEY_DISPLAY_SUBTITLE,panelArtist);
        if(duration>0)m.putLong(MediaMetadata.METADATA_KEY_DURATION,duration);
        if(index>=0)m.putLong(MediaMetadata.METADATA_KEY_TRACK_NUMBER,index+1)
            .putLong(MediaMetadata.METADATA_KEY_NUM_TRACKS,count);
        if(!labels.album.isEmpty())m.putString(MediaMetadata.METADATA_KEY_ALBUM,Exit.digits(labels.album,en));
        if(image!=null){
            m.putBitmap(MediaMetadata.METADATA_KEY_DISPLAY_ICON,image.tile);
            // SystemUI can use ART as a full backdrop. Browsers and cars get a square thumbnail.
            m.putBitmap(MediaMetadata.METADATA_KEY_ART,image.art);
            m.putBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART,image.tile);
        }
        session.setMetadata(m.build());
    }
    private Notification.Action button(int icon,String text,String op){
        return new Notification.Action.Builder(android.graphics.drawable.Icon.createWithResource(player,icon),text,
            PendingIntent.getService(player,6,new Intent(player,Player.class).setAction(op),PendingIntent.FLAG_IMMUTABLE)).build();
    }
    private RemoteViews header(String title,String artist){
        // setGravity is not a RemoteViews method on Android 10. Set direction in XML.
        RemoteViews panel=new RemoteViews(player.getPackageName(),
                en?R.layout.notice_player_ltr:R.layout.notice_player_rtl);
        panel.setImageViewBitmap(R.id.panelTint,image.strip);
        panel.setImageViewBitmap(R.id.noticeCover,image.tile);
        panel.setTextViewText(R.id.title,title);
        panel.setTextViewText(R.id.noticeArtist,artist);
        panel.setViewVisibility(R.id.noticeTime,duration>0?View.VISIBLE:View.GONE);
        panel.setTextViewText(R.id.noticeTime,NoticeLabels.duration(duration,en));
        return panel;
    }
    void publish(){
        if(closed||labels==null)return;
        String title=panelTitle,by=panelArtist;
        int accent=palette.getInt("accent",0xffb4a1ff);
        Notification.Builder b=new Notification.Builder(player,Player.CHANNEL)
            .setSmallIcon(R.drawable.wave).setColor(image==null||image.brand?accent:image.accent)
            .setColorized(true).setShowWhen(false).setOnlyAlertOnce(true).setOngoing(playing)
            .setContentIntent(open).setContentTitle(title).setContentText(by)
            .setVisibility(Notification.VISIBILITY_PRIVATE)
            .addAction(button(R.drawable.w_prev,tr("قبلی","Previous"),"prev"))
            .addAction(button(playing?R.drawable.w_pause:R.drawable.w_play,
                playing?tr("مکث","Pause"):tr("پخش","Play"),"toggle"))
            .addAction(button(R.drawable.w_next,tr("بعدی","Next"),"next"))
            .addAction(new Notification.Action.Builder(android.graphics.drawable.Icon.createWithResource(player,R.drawable.leave),
                tr("خروج","Exit"),Exit.button(player)).build());
        // Modern media controls read the session. Supply the same thumbnail as
        // a real large icon for surfaces that read the notification instead.
        // On older devices the custom header already contains the thumbnail.
        boolean systemCard=NoticeArt.SYSTEM_CARD;
        Notification.MediaStyle style=systemCard?new Notification.MediaStyle():
            new Notification.DecoratedMediaCustomViewStyle();
        if(image!=null){
            if(systemCard)b.setLargeIcon(image.tile);
            else b.setCustomContentView(header(title,by));
        }
        b.setStyle(style.setMediaSession(session.getSessionToken()).setShowActionsInCompactView(0,1,2));
        Notification n=b.build();
        if(!foreground){
            player.startForeground(ID,n);
            foreground=true;
        }else player.getSystemService(NotificationManager.class).notify(ID,n);
    }
}
