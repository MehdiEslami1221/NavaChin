package ir.mehdieslami.navachin;

import android.app.*;
import android.content.*;
import android.media.MediaMetadata;
import android.media.session.*;
import android.os.*;
import org.json.JSONObject;

/** One session, one foreground notification. SystemUI handles layout and progress. */
final class PlaybackNotice {
    static final int ID=217;
    private final Player player;
    private final MediaSession session;
    private final PendingIntent open;
    private final SharedPreferences palette;
    private int revision=-1,index=-1,count=-1,duration=-1;
    private boolean en,playing,closed,foreground;
    private NoticeLabels labels;
    private final NoticeBackdrop brand=NoticeBackdrop.create(null);
    private NoticeBackdrop background;
    private JSONObject track,tags;
    PlaybackNotice(Player player,MediaSession session,SharedPreferences palette){
        this.player=player;this.session=session;this.palette=palette;
        open=PendingIntent.getActivity(player,7,new Intent(player,MainActivity.class).setAction("player"),
            PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
        session.setSessionActivity(open);
    }
    void close(){
        closed=true;track=tags=null;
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
        bind(revision,track,tags,background,index,count,duration,en,playing,true);
    }
    void bind(int rev,JSONObject row,JSONObject info,NoticeBackdrop art,int at,int size,int total,
              boolean english,boolean active,boolean force){
        if(closed)return;
        if(art==null)art=brand;
        boolean different=background!=art||labels==null||rev!=revision||track!=row||tags!=info||en!=english;
        boolean metadata=force||different||changed(at,size,total);
        boolean post=force||different||active!=playing||duration!=total;
        if(!metadata&&!post)return;
        en=english;playing=active;index=at;count=size;duration=total;
        revision=rev;track=row;tags=info;background=art;
        if(different){
            labels=row==null?new NoticeLabels(en?"Loading…":"در حال بارگذاری…","","","","","",en):
                new NoticeLabels(info.optString("trackTitle"),info.optString("artist"),info.optString("album"),
                    row.optString("title"),NoticeLabels.performer(row.optString("artist"),
                        info.optString("albumArtist"),row.optString("albumArtist")),row.optString("album"),en);
        }
        if(metadata)metadata();
        if(post)publish();
    }
    private void metadata(){
        String title=NoticeLabels.directed(Exit.digits(labels.title,en)),artist=NoticeLabels.directed(Exit.digits(labels.artist,en));
        MediaMetadata.Builder m=new MediaMetadata.Builder()
            .putString(MediaMetadata.METADATA_KEY_TITLE,title)
            .putString(MediaMetadata.METADATA_KEY_ARTIST,artist)
            .putString(MediaMetadata.METADATA_KEY_DISPLAY_TITLE,title)
            .putString(MediaMetadata.METADATA_KEY_DISPLAY_SUBTITLE,artist);
        if(duration>0)m.putLong(MediaMetadata.METADATA_KEY_DURATION,duration);
        if(index>=0)m.putLong(MediaMetadata.METADATA_KEY_TRACK_NUMBER,index+1)
            .putLong(MediaMetadata.METADATA_KEY_NUM_TRACKS,count);
        if(!labels.album.isEmpty())m.putString(MediaMetadata.METADATA_KEY_ALBUM,Exit.digits(labels.album,en));
        // System media surfaces differ in which artwork key they read.
        if(background!=null)m.putBitmap(MediaMetadata.METADATA_KEY_ART,background.image)
            .putBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART,background.image);
        session.setMetadata(m.build());
    }
    private Notification.Action button(int icon,String text,String op){
        return new Notification.Action.Builder(android.graphics.drawable.Icon.createWithResource(player,icon),text,
            PendingIntent.getService(player,6,new Intent(player,Player.class).setAction(op),PendingIntent.FLAG_IMMUTABLE)).build();
    }
    void publish(){
        if(closed||labels==null)return;
        String title=NoticeLabels.directed(Exit.digits(labels.title,en)),by=NoticeLabels.directed(Exit.digits(labels.artist,en));
        int accent=background!=null?background.accent:palette.getInt("accent",0xffb4a1ff);
        Notification.Builder b=new Notification.Builder(player,Player.CHANNEL)
            .setSmallIcon(R.drawable.wave).setColor(accent)
            .setColorized(background!=null).setCategory(Notification.CATEGORY_TRANSPORT).setShowWhen(false).setOnlyAlertOnce(true).setOngoing(playing)
            .setContentIntent(open).setContentTitle(title).setContentText(by)
            .setVisibility(Notification.VISIBILITY_PRIVATE)
            .addAction(button(R.drawable.w_prev,tr("قبلی","Previous"),"prev"))
            .addAction(button(playing?R.drawable.w_pause:R.drawable.w_play,
                playing?tr("مکث","Pause"):tr("پخش","Play"),"toggle"))
            .addAction(button(R.drawable.w_next,tr("بعدی","Next"),"next"))
            .addAction(new Notification.Action.Builder(android.graphics.drawable.Icon.createWithResource(player,R.drawable.leave),
                tr("خروج","Exit"),Exit.button(player)).build());
        if(background!=null&&Build.VERSION.SDK_INT>=30)b.setLargeIcon(background.image);
        b.setStyle(new Notification.MediaStyle().setMediaSession(session.getSessionToken()).setShowActionsInCompactView(0,1,2));
        Notification n=b.build();
        if(!foreground){
            player.startForeground(ID,n);
            foreground=true;
        }else player.getSystemService(NotificationManager.class).notify(ID,n);
    }
}
