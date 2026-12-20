package ir.mehdieslami.navachin;

import android.content.*;
import android.media.session.*;
import android.media.MediaDescription;
import android.media.browse.MediaBrowser.MediaItem;
import android.os.*;
import android.service.media.MediaBrowserService;
import java.util.*;
import java.util.concurrent.*;
import org.json.*;

public final class CarLibrary extends MediaBrowserService {
    private final ExecutorService scans=Executors.newSingleThreadExecutor();
    private final Handler main=new Handler(Looper.getMainLooper());
    private static CarLibrary browser;
    private static MediaSession shared;
    private static Player owner;
    private static MediaSession getSession(Context c){
        if(shared==null)shared=new MediaSession(c.getApplicationContext(),"NavaChin");
        return shared;
    }
    static MediaSession acquire(Player p){owner=p;return getSession(p);}
    static void detach(Player p){
        if(owner==p)owner=null;
        if(browser!=null)browser.idleSession();
        else if(shared!=null){shared.release();shared=null;}
    }
    static void selectCar(String id,String query){if(browser!=null)browser.carStart(id,query);}
    static final long AUTO=PlaybackState.ACTION_PLAY_FROM_MEDIA_ID|PlaybackState.ACTION_PLAY_FROM_SEARCH;
    private void idleSession(){
        shared.setActive(false);
        shared.setMetadata(null);
        shared.setPlaybackState(new PlaybackState.Builder().setState(PlaybackState.STATE_STOPPED,0,0)
            .setActions(AUTO|PlaybackState.ACTION_PLAY).build());
        shared.setCallback(new MediaSession.Callback(){
            public void onPlay(){carStart(null,"");}
            public void onPlayFromMediaId(String id,Bundle e){carStart(id,null);}
            public void onPlayFromSearch(String query,Bundle e){carStart(null,query);}
        });
    }
    @Override public void onCreate(){
        super.onCreate();browser=this;
        MediaSession s=getSession(this);
        if(owner==null)idleSession();
        setSessionToken(s.getSessionToken());
    }

    private boolean destroyed;
    private static final String ROOT="local";
    private boolean english(){return getSharedPreferences("widgetDisplay",0).getBoolean("en",false);}
    @Override public BrowserRoot onGetRoot(String name,int uid,Bundle hints){
        if(name==null)return null;
        if(uid!=android.os.Process.myUid()&&uid!=android.os.Process.SYSTEM_UID&&
          !name.equals("com.google.android.projection.gearhead")&&!name.equals("com.google.android.googlequicksearchbox"))return null;
        return new BrowserRoot(ROOT,null);
    }
    private List<JSONObject> readRows(){
        Map<String,JSONObject> entries=new LinkedHashMap<>();
        for(Object value:getSharedPreferences("pickedAudio",0).getAll().values())try{
            JSONObject o=new JSONObject(value.toString());
            String key=o.getString("key");
            if(!key.startsWith("file:"))continue;
            String title=o.optString("title");
            if(title.isEmpty())title=o.optString("filename","NavaChin");
            entries.put(key,new JSONObject().put("key",key).put("id",key).put("title",title)
                .put("artist",o.optString("artist")).put("album",o.optString("album")));
        }catch(Exception ignored){}
        try{
            JSONArray jobs=new JSONArray(Transfers.list(this));
            for(int i=0;i<jobs.length();i++){
                JSONObject o=jobs.getJSONObject(i);
                if("done".equals(o.optString("state")))entries.put(o.getString("key"),o);
            }
        }catch(Exception ignored){}
        List<JSONObject> result=new ArrayList<>(entries.values());
        result.sort((a,b)->a.optString("title").compareToIgnoreCase(b.optString("title")));
        return result;
    }
    private MediaItem item(String id,String title,String artist,int flag){
        return new MediaItem(new MediaDescription.Builder().setMediaId(id).setTitle(title).setSubtitle(artist).build(),flag);
    }
    @Override public void onLoadChildren(String parent,Result<List<MediaItem>> response){
        response.detach();
        scans.execute(()->{
            List<MediaItem> list=new ArrayList<>();
            try{
                List<JSONObject> rows=readRows();
                if(ROOT.equals(parent)&&rows.size()>80){
                    for(int i=0;i<rows.size();i+=80){
                        String title=(english()?"Tracks ":"آهنگ‌ها ")+(i+1)+" – "+Math.min(i+80,rows.size());
                        list.add(item("group"+i,Exit.digits(title,english()),"NavaChin",MediaItem.FLAG_BROWSABLE));
                    }
                }else if(ROOT.equals(parent)||parent.matches("group[0-9]{1,6}")){
                    int start=ROOT.equals(parent)?0:Integer.parseInt(parent.substring(5));
                    for(int i=start;i<Math.min(rows.size(),start+80);i++){
                        JSONObject r=rows.get(i);
                        list.add(item("play:"+r.getString("id"),r.optString("title"),r.optString("artist"),MediaItem.FLAG_PLAYABLE));
                    }
                }
            }catch(Exception ignored){}
            response.sendResult(list);
        });
    }
    void carStart(String id,String query){
        if(destroyed)return;
        scans.execute(()->{
            List<JSONObject> rows=readRows();
            String term=query==null?"":query.trim().toLowerCase(Locale.ROOT);
            int found=-1;
            for(int i=0;i<rows.size();i++){
                JSONObject t=rows.get(i);
                if(id!=null?("play:"+t.optString("id")).equals(id):
                        (t.optString("artist")+" "+t.optString("title")).toLowerCase(Locale.ROOT).contains(term)){
                    found=i;break;
                }
            }
            if(found<0)return;
            try{
                JSONArray songs=new JSONArray();
                for(int n=0;n<Math.min(rows.size(),200);n++)songs.put(rows.get((found+n)%rows.size()));
                String payload=new JSONObject().put("songs",songs).put("en",english()).put("index",0).toString();
                main.post(()->{
                    if(destroyed)return;
                    try{
                        Player.request=payload;
                        startForegroundService(new Intent(this,Player.class).setAction("start"));
                    }catch(RuntimeException ignored){Player.request="";}
                });
            }catch(Exception ignored){}
        });
    }
    @Override public void onDestroy(){destroyed=true;browser=null;if(owner==null&&shared!=null){shared.release();shared=null;}scans.shutdownNow();super.onDestroy();}
}
