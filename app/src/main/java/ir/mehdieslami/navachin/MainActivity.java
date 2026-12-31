package ir.mehdieslami.navachin;


import android.app.*;
import android.content.*;
import android.database.Cursor;
import android.graphics.RectF;
import android.net.*;
import android.os.*;
import android.webkit.*;
import java.net.*;
import java.io.*;
import java.util.concurrent.*;
import org.json.*;

public class MainActivity extends Activity {
    static java.lang.ref.WeakReference<MainActivity> current=new java.lang.ref.WeakReference<>(null);
    private WebView web;
    private DownloadManager dm;
    private final ExecutorService pool = Executors.newFixedThreadPool(8);
    private static final String ORIGIN="https://navachin.invalid/";

    private volatile Artwork resultCover;
    // Only IDs already saved in the library can resolve to a local cover.
    private final android.util.LruCache<String,byte[]> pickCovers=new android.util.LruCache<>(8);
    private WebResourceResponse pickCover(String id){
        try{
            String ref;
            if(id.startsWith("file:")){
                JSONObject item=new JSONObject(getSharedPreferences(FILES,MODE_PRIVATE).getString(id,"{}"));
                ref=item.optString("uri");
            }else ref=Transfers.uri(this,id);
            if(ref.startsWith("content:")){
                byte[] data=pickCovers.get(ref);
                if(data==null){
                    try(ByteArrayOutputStream out=new ByteArrayOutputStream()){
                        android.graphics.Bitmap thumb=getContentResolver().loadThumbnail(Uri.parse(ref),new android.util.Size(384,384),null);
                        thumb.compress(android.graphics.Bitmap.CompressFormat.JPEG,90,out);
                        data=out.toByteArray();
                    }catch(Exception unavailable){
                        Artwork art=Artwork.read(this,ref,true,new JSONObject());
                        data=art==null?new byte[0]:art.jpeg;
                    }
                    if(data.length<=512*1024)pickCovers.put(ref,data);
                }
                if(data.length>0){
                    WebResourceResponse image=new WebResourceResponse("image/jpeg",null,new ByteArrayInputStream(data));
                    image.setResponseHeaders(java.util.Collections.singletonMap("Cache-Control","no-store"));
                    return image;
                }
            }
        }catch(Exception ignored){}
        return new WebResourceResponse("image/jpeg",null,404,"No cover",java.util.Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));
    }

    private volatile int coverRequest;
    private AppUpdate updates;
    private boolean homeDrawn;
    private LaunchArt launch;
    private boolean revealing;
    private final Runnable releaseLaunch=()->{
        if(launch==null||isDestroyed())return;
        web.evaluateJavascript("window.launchBrand?.(false)",null);
        removeLaunch();
    };
    private final Runnable launchTimeout=()->{
        if(isDestroyed()||homeDrawn)return;
        // A slow WebView must never reveal an empty header.
        web.evaluateJavascript("document.body.classList.contains('rendered21')",result->{
            if(isDestroyed()||homeDrawn)return;
            if("true".equals(result))markHomeDrawn();
            else{
                web.reload();
                web.postDelayed(this::retryLaunch,12000);
            }
        });
    };
    private void retryLaunch(){
        if(!homeDrawn&&!isDestroyed())launchTimeout.run();
    }
    private void markHomeDrawn(){
        if(isDestroyed()||homeDrawn)return;
        homeDrawn=true;
        web.removeCallbacks(launchTimeout);
        web.evaluateJavascript("document.documentElement.lang",lang->updates.language("\"en\"".equals(lang)));
        showHome();
    }
    // The WebView, intro and update check can finish in any order.
    private void showHome(){
        if(isDestroyed()||launch==null||revealing||!homeDrawn||updates.waiting()||!launch.finished())return;
        LaunchArt art=launch;
        revealing=true;
        // A stalled page must not trap the user behind the overlay.
        launch.postDelayed(releaseLaunch,1500);
        web.evaluateJavascript("window.launchBrand?.(true)",result->{
            if(isDestroyed()||launch!=art)return;
            art.removeCallbacks(releaseLaunch);
            if(result==null||!result.startsWith("[")){revealHome(null);return;}
            RectF bounds=null;
            try{
                JSONArray a=new JSONArray(result);
                RectF r=new RectF((float)a.getDouble(0),(float)a.getDouble(1),
                    (float)a.getDouble(2),(float)a.getDouble(3));
                if(r.left>=0&&r.top>=0&&r.right<=1&&r.bottom<=1&&!r.isEmpty())bounds=r;
            }catch(JSONException ignored){ /* Fall back to a plain fade. */ }
            revealHome(bounds);
        });
    }
    private void revealHome(RectF bounds){
        LaunchArt art=launch;
        art.postOnAnimation(new Runnable(){
            long last=-1,elapsed;
            public void run(){
                if(launch!=art||isDestroyed())return;
                if(!art.hasWindowFocus()){last=-1;art.postOnAnimation(this);return;}
                long now=SystemClock.uptimeMillis();
                if(last>=0)elapsed+=Math.min(50,now-last);
                last=now;
                float t=Math.min(1f,(float)elapsed/art.revealMs());
                art.reveal(bounds,t);
                applyEdges();
                if(t<1){art.postOnAnimation(this);return;}
                art.postDelayed(releaseLaunch,1500);
                web.evaluateJavascript("window.launchBrand?.(false)",value->{
                    if(launch!=art||isDestroyed())return;
                    web.postVisualStateCallback(2L,new WebView.VisualStateCallback(){
                        @Override public void onComplete(long id){if(launch==art)removeLaunch();}
                    });
                });
            }
        });
    }
    private void removeLaunch(){
        if(launch==null)return;
        LaunchArt art=launch;
        launch=null;
        revealing=false;
        art.removeCallbacks(releaseLaunch);
        if(art.getParent() instanceof android.view.ViewGroup)
            ((android.view.ViewGroup)art.getParent()).removeView(art);
        web.setImportantForAccessibility(android.view.View.IMPORTANT_FOR_ACCESSIBILITY_AUTO);
        applyEdges();
    }
    private int edgeTop=0xff080c1a,edgeBottom=0xff080c1a;
    private static int blendEdge(int color,float amount){
        if(amount>=1)return color;
        return android.graphics.Color.rgb(
            Math.round(8+amount*(android.graphics.Color.red(color)-8)),
            Math.round(12+amount*(android.graphics.Color.green(color)-12)),
            Math.round(26+amount*(android.graphics.Color.blue(color)-26)));
    }
    private void applyEdges(){
        if(isDestroyed()||isFinishing())return;
        android.view.Window w=getWindow();
        float amount=launch==null?1f:1f-launch.backgroundOpacity();
        int status=blendEdge(edgeTop,amount);
        int nav=blendEdge(edgeBottom,amount);
        w.setStatusBarColor(status);
        w.setNavigationBarColor(nav);
        android.view.View decor=w.getDecorView();
        int lightTop=android.view.View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
        int lightBottom=android.view.View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
        int flags=decor.getSystemUiVisibility() & ~(lightTop|lightBottom);
        if(android.graphics.Color.luminance(status)>.18)flags|=lightTop;
        if(android.graphics.Color.luminance(nav)>.18)flags|=lightBottom;
        if(flags!=decor.getSystemUiVisibility())decor.setSystemUiVisibility(flags);
    }
    private void attachLaunch(android.widget.FrameLayout root){
        boolean english=getSharedPreferences("launch",MODE_PRIVATE).getBoolean("english",false);
        launch=new LaunchArt(this,new LaunchMotion(),english,this::showHome);
        root.addView(launch,-1,-1);
    }
    private final HeatState heat=new HeatState();
    private int powerFlags(){
        PowerManager pm=getSystemService(PowerManager.class);
        int status=-1;
        try{status=pm.getCurrentThermalStatus();}catch(RuntimeException ignored){}
        int flags=heat.sample(status,SystemClock.elapsedRealtime());
        if(pm.isPowerSaveMode())flags|=2;
        if(getSystemService(ActivityManager.class).isLowRamDevice())flags|=4;
        return flags;
    }
    private final Runnable refreshHeat=()->{
        if(web!=null&&!isDestroyed())web.evaluateJavascript("window.refreshPower6 && refreshPower6()",null);
    };
    private final PowerManager.OnThermalStatusChangedListener thermalChange=status->{
        heat.sample(status,SystemClock.elapsedRealtime());
        web.removeCallbacks(refreshHeat);
        refreshHeat.run();
        if(status<PowerManager.THERMAL_STATUS_MODERATE)web.postDelayed(refreshHeat,20050);
    };
    private void watchTemperature(boolean enable){
        try{
            PowerManager power=getSystemService(PowerManager.class);
            if(enable)power.addThermalStatusListener(thermalChange);
            else power.removeThermalStatusListener(thermalChange);
        }catch(RuntimeException ignored){}
    }

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);current=new java.lang.ref.WeakReference<>(this);

        android.widget.FrameLayout root=new android.widget.FrameLayout(this);
        Intent entry=getIntent();
        if(entry!=null&&LaunchMotion.shouldPlay(Intent.ACTION_MAIN.equals(entry.getAction()),state!=null,
                (entry.getFlags()&Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY)!=0))attachLaunch(root);
        setContentView(root);
        if(Build.VERSION.SDK_INT>=31)getSplashScreen().setOnExitAnimationListener(view->view.remove());
        getWindow().setStatusBarContrastEnforced(false);
        getWindow().setNavigationBarContrastEnforced(false);
        applyEdges();
        // Retire only private copies managed by the previous beta.
        deleteFile("nava-qwen25-q8.gguf");
        deleteFile("nava-model.part");
        getSharedPreferences(FILES,MODE_PRIVATE).registerOnSharedPreferenceChangeListener(localObserver);
        SharedPreferences limits=getSharedPreferences("limits6",0);
        if(!limits.getBoolean("lite604",false)){
            limits.edit().clear().putBoolean("private",limits.getBoolean("private",false)).putBoolean("lite604",true).apply();
        }
        dm=getSystemService(DownloadManager.class);
        updates=new AppUpdate(this,pool,this::showHome);
        web=new WebView(this);
        web.setVerticalScrollBarEnabled(false);
        web.setOverScrollMode(android.view.View.OVER_SCROLL_NEVER);
        web.setBackgroundColor(0xff080c1a);
        WebSettings s=web.getSettings();
        s.setSupportZoom(false);s.setBuiltInZoomControls(false);s.setDisplayZoomControls(false);
        s.setUseWideViewPort(false);s.setLoadWithOverviewMode(false);web.setHorizontalScrollBarEnabled(false);
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setJavaScriptCanOpenWindowsAutomatically(false);
        web.setWebViewClient(new WebViewClient(){
            public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){ return true; }
            public WebResourceResponse shouldInterceptRequest(WebView w,WebResourceRequest r){
                String u=r.getUrl().toString();
                if(u.startsWith(ORIGIN)){
                    String name=u.substring(ORIGIN.length());
                    // Restrict the in-app previews to the same three packaged launcher PNGs.
                    if(name.startsWith("widget-preview/")){
                        int image;
                        switch(name){
                            case "widget-preview/deck.png":image=R.drawable.preview_deck;break;
                            case "widget-preview/voice.png":image=R.drawable.preview_voice;break;
                            case "widget-preview/lists.png":image=R.drawable.preview_lists;break;
                            default:return new WebResourceResponse("text/plain","UTF-8",null);
                        }
                        return new WebResourceResponse("image/png",null,getResources().openRawResource(image));
                    }
                    if(name.matches("genres[.]webp|wall[67][.]webp|muharramKarbala[.]webp|ramadanCrescent[.]webp"))try{
                        return new WebResourceResponse("image/webp",null,getAssets().open(name));
                    }catch(IOException ignored){}
                    if(name.matches("wall[0-5][.]jpg"))try{
                        return new WebResourceResponse("image/jpeg",null,getAssets().open(name));
                    }catch(IOException ignored){}
                    if(name.matches("personal/[0-9]+"))try{
                        WebResourceResponse image=new WebResourceResponse("image/jpeg",null,openFileInput("wall.jpg"));
                        image.setResponseHeaders(java.util.Collections.singletonMap("Cache-Control","no-store"));
                        return image;
                    }catch(IOException ignored){}
                    if(name.startsWith("pick-art/"))return pickCover(r.getUrl().getLastPathSegment());
                    if(name.startsWith("phone-art/")){
                        String key=r.getUrl().getLastPathSegment();
                        WebResourceResponse art=PhoneIndex.thumbnail(MainActivity.this,scanned.get(key));
                        if(art!=null)return art;
                        return new WebResourceResponse("image/jpeg",null,404,"No cover",java.util.Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));
                    }
                    if(name.startsWith("cover/")){
                        Artwork art=Player.cover;
                        if(resultCover!=null&&name.equals("cover/"+resultCover.token))art=resultCover;
                        if(art!=null&&name.equals("cover/"+art.token)){
                            WebResourceResponse response=new WebResourceResponse("image/jpeg",null,new ByteArrayInputStream(art.jpeg));
                            response.setResponseHeaders(java.util.Collections.singletonMap("Cache-Control","no-store"));
                            return response;
                        }
                    }
                    if(name.matches("index[.]html|knowledge[.]js|backup[.]js|themes[.]js|themes[.]css|reader[.]js|finder[.]js|nova[.]js|app[.]js|pulse[.]js|discovery[.]js|finglish[.]js|finglish-data[.]js|style[.]css|logo[.]png|IRANSansX-Regular[.]ttf")) try{
                        String mime=name.endsWith("ttf")?"font/ttf":name.endsWith("png")?"image/png":name.endsWith("js")?"application/javascript":name.endsWith("css")?"text/css":"text/html";
                        return new WebResourceResponse(mime,name.endsWith("ttf")?null:"UTF-8",getAssets().open(name));
                    }catch(Exception ignored){}
                }
                return new WebResourceResponse("text/plain","UTF-8",null);
            }
        });
        web.addJavascriptInterface(new Bridge(),"Nava");
        if(launch!=null)web.setImportantForAccessibility(android.view.View.IMPORTANT_FOR_ACCESSIBILITY_NO_HIDE_DESCENDANTS);
        root.addView(web,0,new android.widget.FrameLayout.LayoutParams(-1,-1));
        web.postDelayed(launchTimeout,12000);
        KnowledgeSync.get(this).preload();
        web.loadUrl(ORIGIN+"index.html");
        watchTemperature(true);
    }
    private static URL checked(String input)throws Exception{
        URL url=new URI(input).toURL();
        if(!"https".equals(url.getProtocol()) || url.getUserInfo()!=null || url.getHost().isEmpty()
            || (url.getPort()!=-1 && url.getPort()!=443)) throw new IOException("HTTPS");
        String domain=url.getHost().toLowerCase(java.util.Locale.ROOT);
        if(!domain.matches("(?=.{4,253}$)([a-z0-9][a-z0-9-]{0,62}[.])+[a-z]{2,24}")
                ||domain.matches("(.*[.])?(localhost|internal|local|home|lan|arpa|invalid|onion|navachin[.]mehdieslami[.]ir)"))
            throw new IOException("address");
        for(InetAddress a:InetAddress.getAllByName(url.getHost())){
            if((a instanceof Inet4Address && (a.getAddress()[0]==0 || ((a.getAddress()[0]&255)==100 && (a.getAddress()[1]&192)==64)))||a.isAnyLocalAddress()||a.isLoopbackAddress()||a.isSiteLocalAddress()||a.isLinkLocalAddress()
                ||a.isMulticastAddress()||(a instanceof Inet6Address && (a.getAddress()[0]&254)==252))
                throw new IOException("address");
        }
        return url;
    }
    static HttpURLConnection connect(String link,long offset)throws Exception{
        return connect(link,offset,null,0);
    }
    private static HttpURLConnection connect(String link,long offset,
            java.util.concurrent.ConcurrentMap<Integer,HttpURLConnection> active,int id)throws Exception{
        URL url=checked(link);
        for(int i=0;i<6;i++){
            HttpURLConnection c=(HttpURLConnection)url.openConnection();
            c.setInstanceFollowRedirects(false);
            c.setConnectTimeout(16000);
            c.setReadTimeout(14000);
            if(offset==-1 && (link.contains("/?s=")||link.contains("/wp-json/wp/v2/search"))){c.setConnectTimeout(7000);c.setReadTimeout(8000);}
            if("lrclib.net".equalsIgnoreCase(url.getHost())){
                c.setConnectTimeout(5000);c.setReadTimeout(7000);
                c.setRequestProperty("User-Agent","NavaChin/6.0.24 (https://github.com/MehdiEslami1221/NavaChin)");
            }else c.setRequestProperty("User-Agent","NavaChin/1.0 (https://mehdieslami.ir)");
            c.setRequestProperty("Accept-Encoding","identity");
            if(offset==-3){
                c.setConnectTimeout(5000);c.setReadTimeout(5000);
                c.setRequestProperty("Range","bytes=0-2097161");
            }
            if(offset==-2)c.setRequestProperty("Range","bytes=0-4095");
            if(offset>0)c.setRequestProperty("Range","bytes="+offset+"-");
            if(active!=null)active.put(id,c);
            int status;
            try{status=c.getResponseCode();}catch(IOException e){c.disconnect();throw e;}
            boolean page=active!=null&&offset==-1;
            long retry=status==429||page?KnowledgeSync.retryAfter(c.getHeaderField("Retry-After"),System.currentTimeMillis()):0;
            boolean challenge=page&&"challenge".equalsIgnoreCase(c.getHeaderField("cf-mitigated"));
            if(status>=200&&status<300&&!challenge&&retry<=System.currentTimeMillis())return c;
            String location=c.getHeaderField("Location");
            if(challenge||retry>System.currentTimeMillis()||status<300||status>=400||location==null||status==304){
                String reason=retry>System.currentTimeMillis()?"rate:"+retry:challenge?"restricted":"HTTP "+status;
                IOException error=new SourceResponse.Refusal(reason,c,status);
                c.disconnect();throw error;
            }
            c.disconnect();
            URL target=new URL(url,location);
            if(active!=null&&!target.getHost().equalsIgnoreCase(url.getHost())){
                String h=target.getHost().toLowerCase(java.util.Locale.ROOT);
                throw new IOException("https".equals(target.getProtocol())&&target.getUserInfo()==null
                    &&(target.getPort()==-1||target.getPort()==443)&&KnowledgePack.host(h)?"redirect:"+h:"restricted");
            }
            url=checked(target.toString());
        }
        throw new IOException("redirect");
    }
    private void reply(int id,String val,String err){reply(id,val,err,"");}
    private void reply(int id,String val,String err,String source){
        web.post(()->{if(!isDestroyed())web.evaluateJavascript("answer("+id+","+JSONObject.quote(val)+","+JSONObject.quote(err)+","+JSONObject.quote(source)+")",null);});
    }
    static String clean(String name){
        String n=name.replaceAll("[^\\p{L}\\p{N} _()-]"," ").trim();
        return n.length()==0?"NavaChin":n.substring(0,Math.min(68,n.length()));
    }
    @Override protected void onNewIntent(Intent i){
        super.onNewIntent(i);
        setIntent(i);

        web.evaluateJavascript("window.receive && receive()",null);
    }
    private static final int PICK_AUDIO=181,VOICE=182;
    private static final String FILES="pickedAudio";
    // Invalidate the WebView's search index after imports, removals or restore.
    private final java.util.concurrent.atomic.AtomicLong localRevision = new java.util.concurrent.atomic.AtomicLong();
    private final SharedPreferences.OnSharedPreferenceChangeListener localObserver =
            (prefs, key) -> localRevision.incrementAndGet();
    private void callback(String fn,String arg){
        if(!isDestroyed())web.evaluateJavascript(fn+"("+JSONObject.quote(arg)+")",null);
    }
    private static String audioPermission(){
        return Build.VERSION.SDK_INT>=33?"android.permission.READ_MEDIA_AUDIO":"android.permission.READ_EXTERNAL_STORAGE";
    }
    private final java.util.concurrent.atomic.AtomicInteger scanId=new java.util.concurrent.atomic.AtomicInteger();
    private volatile java.util.Map<String,JSONObject> scanned=java.util.Collections.emptyMap();
    private void scanMusic(int seq,boolean force){
        try{
            if(checkSelfPermission(audioPermission())!=0)throw new SecurityException();
            java.util.Map<String,JSONObject> items=PhoneIndex.read(this,force,scanId,seq);
            if(seq!=scanId.get())return;
            scanned=items;
            JSONArray page=new JSONArray();
            for(JSONObject full:items.values()){
                if(seq!=scanId.get())return;
                JSONObject item=new JSONObject(full.toString());item.remove("uri");
                page.put(item);
                if(page.length()==200){sendPage(seq,page,false);page=new JSONArray();}
            }
            sendPage(seq,page,true);
        }catch(Exception e){runOnUiThread(()->{if(seq==scanId.get())callback("phonePage","error");});}
    }
    private static final int PHONE_EDIT=705,PHONE_TRASH=706,PHONE_LRC=707,PHONE_RING=708;
    private JSONObject pendingDevice;
    private String pendingName;
    private void fileMessage(String status){callback("deviceResult",status);}
    private void completeDeviceEdit(JSONObject song,String name,boolean granted){
        Uri uri=Uri.parse(song.optString("uri"));
        pool.execute(()->{
            try{
                if(name==null){
                    if(!granted||Build.VERSION.SDK_INT<30){
                        if(getContentResolver().delete(uri,null,null)!=1)throw new IOException();
                    }
                    getSharedPreferences(FILES,0).edit().remove(song.getString("key")).apply();
                    getSharedPreferences("long2",0).edit().remove(song.getString("key")).apply();
                }else{
                    ContentValues values=new ContentValues();
                    values.put("_display_name",name);
                    if(getContentResolver().update(uri,values,null,null)!=1)throw new IOException();
                }
                runOnUiThread(()->fileMessage("rescan"));
            }catch(RecoverableSecurityException ex){
                runOnUiThread(()->{
                    if(granted){fileMessage("error");return;}
                    requestDeviceEdit(song,name,ex.getUserAction().getActionIntent());
                });
            }catch(Exception e){runOnUiThread(()->fileMessage("error"));}
        });
    }
    private void requestDeviceEdit(JSONObject song,String name,PendingIntent prompt){
        pendingDevice=song;pendingName=name;
        try{startIntentSenderForResult(prompt.getIntentSender(),name==null?PHONE_TRASH:PHONE_EDIT,null,0,0,0);}
        catch(Exception e){pendingDevice=null;fileMessage("error");}
    }
    private void changeRingtone(JSONObject song){
        if(!android.provider.Settings.System.canWrite(this)){
            pendingDevice=song;
            startActivityForResult(new Intent(android.provider.Settings.ACTION_MANAGE_WRITE_SETTINGS,Uri.parse("package:"+getPackageName())),PHONE_RING);
            return;
        }
        Uri uri=Uri.parse(song.optString("uri"));
        android.media.RingtoneManager.setActualDefaultRingtoneUri(this,android.media.RingtoneManager.TYPE_RINGTONE,uri);
        fileMessage(uri.equals(android.media.RingtoneManager.getActualDefaultRingtoneUri(this,android.media.RingtoneManager.TYPE_RINGTONE))?"ok":"error");
    }
    private void deviceOperation(JSONObject song,String op,String value){
        if(song==null||pendingDevice!=null||checkSelfPermission(audioPermission())!=0)return;
        Uri uri=Uri.parse(song.optString("uri"));
        String filename=song.optString("filename");
        try{
            if(op.equals("share")){
                startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("audio/*")
                    .putExtra(Intent.EXTRA_STREAM,uri).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION),filename));
                return;
            }
            if(op.equals("lyrics")){
                pendingDevice=song;
                startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("*/*").addCategory(Intent.CATEGORY_OPENABLE),PHONE_LRC);
                return;
            }
            if(!op.matches("rename|delete|ring"))return;
            if(op.equals("ring")){changeRingtone(song);return;}
            boolean rename=op.equals("rename");
            int dot=filename.lastIndexOf('.');
            if(rename&&(value==null||value.trim().isEmpty()||value.startsWith(".")||value.contains("/")||value.contains("\\")||value.length()>160)){fileMessage("error");return;}
            String name=rename?value.trim()+(dot>0?filename.substring(dot):""):null;
            if(rename)for(JSONObject item:scanned.values()){
                if(item.optString("volume").equals(song.optString("volume"))&&item.optString("folder").equals(song.optString("folder"))
                   &&name.equalsIgnoreCase(item.optString("filename"))){fileMessage("error");return;}
            }
            if(Build.VERSION.SDK_INT>=30){
                java.util.List<Uri> files=java.util.Collections.singletonList(uri);
                requestDeviceEdit(song,name,rename?android.provider.MediaStore.createWriteRequest(getContentResolver(),files):
                    android.provider.MediaStore.createDeleteRequest(getContentResolver(),files));
            }else completeDeviceEdit(song,name,false);
        }catch(Exception ex){pendingDevice=null;fileMessage("error");}
    }
    private void readDeviceLyrics(JSONObject song,Uri uri){
        pool.execute(()->{
            try(InputStream in=getContentResolver().openInputStream(uri);ByteArrayOutputStream out=new ByteArrayOutputStream()){
                byte[] buf=new byte[4096];
                for(int n;(n=in.read(buf))!=-1;){
                    if(out.size()+n>100000)throw new IOException();
                    out.write(buf,0,n);
                }
                String raw=out.toString("UTF-8");
                if(raw.indexOf(0)>=0||raw.trim().isEmpty())throw new IOException();
                String payload=new JSONObject().put("key",song.getString("key")).put("raw",raw).toString();
                runOnUiThread(()->callback("phoneLyrics",payload));
            }catch(Exception e){runOnUiThread(()->fileMessage("error"));}
        });
    }
    private void sendPage(int seq,JSONArray page,boolean last){
        String data="["+last+","+page.toString()+"]";
        runOnUiThread(()->{if(seq==scanId.get())callback("phonePage",data);});
    }
    private void importFiles(Intent data){
        java.util.ArrayList<Uri> uris=new java.util.ArrayList<>();
        if(data.getClipData()!=null){
            ClipData items=data.getClipData();
            for(int i=0;i<items.getItemCount();i++)uris.add(items.getItemAt(i).getUri());
        }else if(data.getData()!=null)uris.add(data.getData());
        pool.execute(()->{
            SharedPreferences prefs=getSharedPreferences(FILES,MODE_PRIVATE);
            int added=0;
            for(Uri uri:uris){
                if(uri==null||!"content".equals(uri.getScheme()))continue;
                try{
                    ContentResolver resolver=getContentResolver();
                    String mime=resolver.getType(uri);
                    if(mime==null||!mime.startsWith("audio/"))continue;
                    String title="Music";
                    try(Cursor c=resolver.query(uri,new String[]{android.provider.OpenableColumns.DISPLAY_NAME},null,null,null)){
                        if(c!=null&&c.moveToFirst()&&!c.isNull(0))title=c.getString(0);
                    }
                    String key="file:"+java.util.UUID.nameUUIDFromBytes(uri.toString().getBytes("UTF-8"));
                    if(prefs.contains(key))continue;
                    resolver.takePersistableUriPermission(uri,Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    JSONObject item=new JSONObject().put("key",key).put("title",title).put("uri",uri.toString());
                    prefs.edit().putString(key,item.toString()).apply();
                    added++;
                }catch(Exception ignored){}
            }
            String count=String.valueOf(added);
            runOnUiThread(()->callback("imported",count));
        });
    }
    private static final int EXPORT=190, RESTORE=191, LIMIT=12*1024*1024;
    private String pendingBackup;
    // Keep the photo outside the JS bridge. Only commit the staged JPEG on confirmation.
    private volatile String stagedPhoto="";
    private String packSettings(String payload)throws Exception{
        JSONObject root=new JSONObject(payload);
        JSONObject parts=root.optJSONObject("parts");
        if(parts==null||!"personal".equals(parts.optString("wall")))return payload;
        File file=getFileStreamPath("wall.jpg");
        if(file.length()<=0||file.length()>8*1024*1024)throw new IOException();
        byte[] image=java.nio.file.Files.readAllBytes(file.toPath());
        root.put("photo",android.util.Base64.encodeToString(image,android.util.Base64.NO_WRAP));
        return root.toString();
    }
    private String unpackSettings(JSONObject root)throws Exception{
        stagedPhoto="";
        File file=getCacheDir();
        File temp=new File(file,"restore-wall.jpg");
        temp.delete();
        JSONObject parts=root.optJSONObject("parts");
        if("NavaChin/2".equals(root.optString("format"))&&parts!=null&&"personal".equals(parts.optString("wall"))){
            byte[] data=android.util.Base64.decode(root.getString("photo"),android.util.Base64.DEFAULT);
            android.graphics.BitmapFactory.Options info=new android.graphics.BitmapFactory.Options();
            info.inJustDecodeBounds=true;
            android.graphics.BitmapFactory.decodeByteArray(data,0,data.length,info);
            if(!"image/jpeg".equals(info.outMimeType)||info.outWidth<1||info.outHeight<1||
                    info.outWidth>2560||info.outHeight>2560)throw new IOException();
            android.graphics.Bitmap image=android.graphics.BitmapFactory.decodeByteArray(data,0,data.length);
            if(image==null)throw new IOException();
            try(FileOutputStream out=new FileOutputStream(temp)){
                if(!image.compress(android.graphics.Bitmap.CompressFormat.JPEG,95,out))throw new IOException();
            }finally{image.recycle();}
            stagedPhoto=java.util.UUID.randomUUID().toString();
            root.put("photoToken",stagedPhoto);
        }else root.remove("photoToken");
        root.remove("photo");
        return root.toString();
    }
    private void preferenceFile(Uri uri, String payload, boolean writing){
        pool.execute(()->{
            String result;
            try{
                if(!"content".equals(uri.getScheme()))throw new IOException();
                if(writing){
                    byte[] bytes=packSettings(payload).getBytes("UTF-8");
                    if(bytes.length>LIMIT)throw new IOException();
                    try(OutputStream out=getContentResolver().openOutputStream(uri,"wt")){
                        out.write(bytes);
                    }
                    result="ok";
                }else{
                    try(InputStream in=getContentResolver().openInputStream(uri)){
                        ByteArrayOutputStream out=new ByteArrayOutputStream();
                        byte[] bytes=new byte[8192];
                        for(int n;(n=in.read(bytes))!=-1;){
                            if(out.size()+n>LIMIT)throw new IOException();
                            out.write(bytes,0,n);
                        }
                        result=unpackSettings(new JSONObject(out.toString("UTF-8")));
                    }
                }
            }catch(Exception e){result="error";}
            final String answer=result;
            runOnUiThread(()->callback("backupResult",answer));
        });
    }
    private static final int WALL=192;
    private void importWall(Uri uri){
        pool.execute(()->{
            File temp=getFileStreamPath("wall.tmp");
            String result="";
            try{
                if(uri==null||!"content".equals(uri.getScheme()))throw new IOException();
                android.graphics.Bitmap image=android.graphics.ImageDecoder.decodeBitmap(
                    android.graphics.ImageDecoder.createSource(getContentResolver(),uri),(decoder,info,src)->{
                        int w=info.getSize().getWidth(),h=info.getSize().getHeight();
                        double scale=Math.min(1,2560.0/Math.max(w,h));
                        decoder.setAllocator(android.graphics.ImageDecoder.ALLOCATOR_SOFTWARE);
                        decoder.setTargetSize(Math.max(1,(int)(w*scale)),Math.max(1,(int)(h*scale)));
                    });
                try(FileOutputStream out=new FileOutputStream(temp)){
                    if(!image.compress(android.graphics.Bitmap.CompressFormat.JPEG,90,out))throw new IOException();
                }finally{image.recycle();}
                if(temp.renameTo(getFileStreamPath("wall.jpg")))result=Long.toString(System.currentTimeMillis());
            }catch(Exception ignored){}finally{temp.delete();}
            final String key=result;
            runOnUiThread(()->callback("wallResult",key));
        });
    }
    @Override protected void onActivityResult(int code,int status,Intent data){
        super.onActivityResult(code,status,data);
        if(code>=PHONE_EDIT&&code<=PHONE_RING){
            JSONObject item=pendingDevice;pendingDevice=null;
            if(item==null)return;
            if(code==PHONE_RING){
                try{if(android.provider.Settings.System.canWrite(this))changeRingtone(item);else fileMessage("error");}
                catch(Exception e){fileMessage("error");}
            }else if(status==RESULT_OK){
                if(code==PHONE_LRC){if(data!=null)readDeviceLyrics(item,data.getData());}
                else completeDeviceEdit(item,pendingName,true);
            }
            return;
        }
        if(code==WALL){
            if(status==RESULT_OK&&data!=null)importWall(data.getData());
            return;
        }
        if(code==EXPORT||code==RESTORE){
            String payload=pendingBackup;
            pendingBackup=null;
            if(status==RESULT_OK&&data!=null)preferenceFile(data.getData(),payload,code==EXPORT);
            return;
        }
        if(code==PICK_AUDIO&&status==RESULT_OK&&data!=null)importFiles(data);
        if(code==VOICE){
            java.util.ArrayList<String> words=data==null?null:data.getStringArrayListExtra(android.speech.RecognizerIntent.EXTRA_RESULTS);
            callback("voiceResult",status==RESULT_OK&&words!=null&&!words.isEmpty()?words.get(0):"");
        }
    }
    private final Meter meter=new Meter();
    private volatile boolean visible;
    // Playback controls may also come from the headset or the launcher.
    static void playerChanged(){
        MainActivity a=current.get();
        if(a==null || !a.visible || a.web==null)return;
        a.web.post(()->{
            if(a.visible && current.get()==a && !a.isDestroyed())
                a.web.evaluateJavascript("window.pollPlayer && pollPlayer()",null);
        });
    }
    @Override protected void onResume(){super.onResume();updates.resume();visible=true;syncSnowSensor();
        applyScreenPreference();
        if(web!=null)web.evaluateJavascript("window.refreshAccess && refreshAccess();window.pollPlayer && pollPlayer();window.refreshPower6 && refreshPower6()",null);
    }
    @Override protected void onPause(){updates.pause();if(recognizer!=null){releaseSpeech();callback("speechState","cancel");}checkOnReturn=true;visible=false;syncSnowSensor();web.setKeepScreenOn(false);meter.close();super.onPause();}
    @Override protected void onStop(){
        // Don't leave an interrupted overlay on top of the player on unlock.
        if(launch!=null)releaseLaunch.run();
        super.onStop();
    }
    @Override public void onRequestPermissionsResult(int code,String[] names,int[] results){
        super.onRequestPermissionsResult(code,names,results);
        if(code==41||code==7||code==42){
            String key=code==42?"audio":code==41?"mic":"alerts";
            boolean granted=results.length>0&&results[0]==0;
            boolean blocked=!granted&&names.length>0&&!shouldShowRequestPermissionRationale(names[0]);
            getSharedPreferences("access",MODE_PRIVATE).edit().putBoolean(key,blocked).apply();
            callback("accessResult",key);
        }
    }
    private int openSequence;
    private void openAudio(Uri uri,String type){
        int seq=++openSequence;
        pool.execute(()->{
            String result="";
            try{
                if(uri==null||!"content".equals(uri.getScheme())||uri.getAuthority()==null)throw new IllegalArgumentException();
                String mime=getContentResolver().getType(uri);
                if(mime==null||mime.equals("application/octet-stream"))mime=type;
                if(mime==null||!mime.startsWith("audio/"))throw new IllegalArgumentException();
                String title="NavaChin";
                try(Cursor c=getContentResolver().query(uri,new String[]{android.provider.OpenableColumns.DISPLAY_NAME},null,null,null)){
                    if(c!=null&&c.moveToFirst()&&!c.isNull(0))title=c.getString(0);
                }catch(Exception ignored){}
                if(title.trim().isEmpty())title="NavaChin";
                String id="view:"+java.util.UUID.nameUUIDFromBytes(uri.toString().getBytes("UTF-8"));
                result=new JSONObject().put("key",id).put("id",id).put("title",title.substring(0,Math.min(256,title.length()))).toString();
            }catch(Exception ignored){}
            String json=result;
            runOnUiThread(()->{
                if(seq!=openSequence||isDestroyed())return;
                Player.external=uri;
                callback("openedAudio",json);
            });
        });
    }
    private boolean keepPlayingScreen;
    private void applyScreenPreference(){
        boolean playing=false;
        if(visible && keepPlayingScreen){
            try{playing=new JSONObject(Player.snapshot).optBoolean("playing");}
            catch(Exception ignored){}
        }
        if(web!=null)web.setKeepScreenOn(playing);
    }

    // Foreground, one-shot reads only. Never resolve a clipboard URI through a content provider.
    private boolean checkOnReturn;
    private long offeredClip=-1;
    private int untimedLinkHash;
    @Override public void onWindowFocusChanged(boolean focused){
        super.onWindowFocusChanged(focused);
        if(focused)applyEdges();
        if(focused&&visible&&checkOnReturn&&web!=null){
            checkOnReturn=false;
            web.evaluateJavascript("window.suggestSite && suggestSite()",null);
        }
    }
    private static boolean sensitive(ClipDescription d){
        return d!=null&&d.getExtras()!=null&&d.getExtras().getBoolean("android.content.extra.IS_SENSITIVE",false);
    }
    private static final java.util.regex.Pattern WEB_LINK=java.util.regex.Pattern.compile(
        "(?i)(?<![\\w@])https?://[^\\s<>\"\\p{Z}]+");
    private static String firstLink(ClipData data){
        if(data==null||data.getItemCount()==0||sensitive(data.getDescription()))return "";
        ClipData.Item item=data.getItemAt(0);
        CharSequence plain=item.getText();
        if(plain==null&&item.getUri()!=null)plain=item.getUri().toString();
        if(plain==null||plain.length()>8192)return "";
        String text=plain.toString().trim();
        java.util.regex.Matcher m=WEB_LINK.matcher(text);
        if(m.find()){
            String value=m.group();
            if(value.length()!=text.length()){
                value=value.replaceFirst("[،؛»”.,!]+$","");
                if(value.endsWith(")")&&!value.contains("("))value=value.substring(0,value.length()-1);
            }
            return value;
        }
        // Also allow a bare host copied from the address bar.
        if(text.length()<=3000&&text.matches("(?iu)(?:[\\p{L}\\p{N}-]+\\.)+[\\p{L}]{2,63}(?:[/?#]\\S*)?"))
            return "https://"+text;
        return "";
    }
    private void readSiteClip(int ticket,boolean manual){
        if(!visible||!hasWindowFocus()||isDestroyed()||isFinishing())return;
        String link="";
        try{
            ClipboardManager manager=getSystemService(ClipboardManager.class);
            ClipDescription desc=manager.getPrimaryClipDescription();
            if(desc!=null&&!sensitive(desc)&&(manual||desc.getTimestamp()==0||desc.getTimestamp()!=offeredClip)){
                ClipData data=manager.getPrimaryClip();
                link=firstLink(data);
                if(!link.isEmpty()){
                    long stamp=data.getDescription().getTimestamp();
                    if(!manual&&stamp==0&&offeredClip==0&&link.hashCode()==untimedLinkHash)link="";
                    else {offeredClip=stamp;untimedLinkHash=stamp==0?link.hashCode():0;}
                }
            }
        }catch(RuntimeException ignored){}
        if(link.length()>3000)link="";
        web.evaluateJavascript("window.siteClipResult && siteClipResult("+ticket+","+JSONObject.quote(link)+")",null);
    }

    // One foreground request at a time. Never start the microphone again after cancellation.
    private android.speech.SpeechRecognizer recognizer;
    private Runnable speechTimeout;
    private void releaseSpeech(){
        if(speechTimeout!=null){web.removeCallbacks(speechTimeout);speechTimeout=null;}
        android.speech.SpeechRecognizer old=recognizer;
        recognizer=null;
        if(old!=null){
            try{old.cancel();}catch(Exception ignored){}
            try{old.destroy();}catch(Exception ignored){}
        }
    }
    private void startSpeech(String language,boolean offline){
        releaseSpeech();
        if(!visible||isFinishing()||isDestroyed()){callback("speechState","cancel");return;}
        if(checkSelfPermission("android.permission.RECORD_AUDIO")!=0){callback("speechState","9");return;}
        try{
            if(offline){
                if(Build.VERSION.SDK_INT<31||!android.speech.SpeechRecognizer.isOnDeviceRecognitionAvailable(this)){
                    callback("speechState","13");return;
                }
                recognizer=android.speech.SpeechRecognizer.createOnDeviceSpeechRecognizer(this);
            }else{
                if(!android.speech.SpeechRecognizer.isRecognitionAvailable(this)){callback("speechState","missing");return;}
                recognizer=android.speech.SpeechRecognizer.createSpeechRecognizer(this);
            }
            final android.speech.SpeechRecognizer currentSpeech=recognizer;
            currentSpeech.setRecognitionListener(new android.speech.RecognitionListener(){
                private boolean valid(){return recognizer==currentSpeech&&!isDestroyed();}
                public void onReadyForSpeech(Bundle p){if(valid())callback("speechState","ready");}
                public void onBeginningOfSpeech(){}
                public void onRmsChanged(float rms){}
                public void onBufferReceived(byte[] buf){}
                public void onEndOfSpeech(){if(valid())callback("speechState","processing");}
                public void onPartialResults(Bundle p){}
                public void onEvent(int type,Bundle p){}
                public void onError(int code){
                    if(!valid())return;
                    releaseSpeech();callback("speechState",String.valueOf(code));
                }
                public void onResults(Bundle b){
                    if(!valid())return;
                    java.util.ArrayList<String> words=b==null?null:b.getStringArrayList(android.speech.SpeechRecognizer.RESULTS_RECOGNITION);
                    releaseSpeech();
                    if(words!=null)for(String w:words)if(w!=null&&!w.trim().isEmpty()){
                        callback("voiceResult",w.trim());return;
                    }
                    callback("speechState","7");
                }
            });
            Intent i=new Intent(android.speech.RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
            i.putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE_MODEL,android.speech.RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
            i.putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE,"en-US".equals(language)?"en-US":"fa-IR");
            i.putExtra(android.speech.RecognizerIntent.EXTRA_CALLING_PACKAGE,getPackageName());
            speechTimeout=()->{if(recognizer==currentSpeech){releaseSpeech();callback("speechState","6");}};
            web.postDelayed(speechTimeout,20000);
            currentSpeech.startListening(i);
        }catch(Exception e){releaseSpeech();callback("speechState","missing");}
    }

    private final ExecutorService labels=Executors.newSingleThreadExecutor();
    private boolean snowRequested, snowListening;
    private long lastShake;
    private final android.hardware.SensorEventListener snowMotion=new android.hardware.SensorEventListener(){
        public void onAccuracyChanged(android.hardware.Sensor sensor,int accuracy){}
        public void onSensorChanged(android.hardware.SensorEvent e){
            float[] a=e.values;
            if(visible && snowListening && a[0]*a[0]+a[1]*a[1]+a[2]*a[2]>360 &&
                    e.timestamp-lastShake>700000000L){
                lastShake=e.timestamp;
                web.evaluateJavascript("window.scatterSnow && scatterSnow()",null);
            }
        }
    };
    private void syncSnowSensor(){
        boolean needed=visible && snowRequested && !isDestroyed();
        if(needed==snowListening)return;
        android.hardware.SensorManager manager=getSystemService(android.hardware.SensorManager.class);
        if(manager==null)return;
        if(!needed){manager.unregisterListener(snowMotion);snowListening=false;return;}
        android.hardware.Sensor sensor=manager.getDefaultSensor(android.hardware.Sensor.TYPE_ACCELEROMETER);
        if(sensor!=null)snowListening=manager.registerListener(snowMotion,sensor,android.hardware.SensorManager.SENSOR_DELAY_GAME);
    }

    void knowledgeMessage(String op,int request,String json){
        web.post(()->{
            if(isDestroyed()||isFinishing()||current.get()!=this||!(ORIGIN+"index.html").equals(web.getUrl()))return;
            web.postWebMessage(new WebMessage("nc5:"+op+":"+request+":"+json),Uri.parse(ORIGIN));
        });
    }
    public class Bridge{
        @JavascriptInterface public String appVersionName(){
            try{return getPackageManager().getPackageInfo(getPackageName(),0).versionName;}
            catch(android.content.pm.PackageManager.NameNotFoundException ignored){return "";}
        }
        @JavascriptInterface public void knowledge(int request,String op,String input){
            if(request<=0||op==null||input==null||current.get()!=MainActivity.this)return;
            KnowledgeSync service=KnowledgeSync.get(MainActivity.this);
            switch(op){
                case "boot":service.attach(MainActivity.this,request);break;
                case "manual":service.manual(MainActivity.this,request);break;
                case "observe":service.observe(input);break;
                case "structure":case "live":service.optSignal(op,"yes".equals(input));break;
                case "page5":service.page(input);break;
                case "blocked5":service.blocked(input);break;
                case "forgetCandidates":service.forgetCandidates();break;
                case "consent":service.consent("yes".equals(input));break;
                case "export":case "validate":case "restore":
                    service.transfer(MainActivity.this,request,op,input);break;
            }
        }

        @JavascriptInterface public void pickWall(){
            runOnUiThread(()->{
                try{startActivityForResult(new Intent(Intent.ACTION_GET_CONTENT).setType("image/*").addCategory(Intent.CATEGORY_OPENABLE),WALL);}
                catch(Exception e){callback("wallResult","");}
            });
        }
        @JavascriptInterface public void removeWall(){deleteFile("wall.jpg");}
        @JavascriptInterface public void snowMotionEnabled(boolean enabled){
            runOnUiThread(()->{snowRequested=enabled;syncSnowSensor();});
        }
        @JavascriptInterface public void vpnSettings(){
            runOnUiThread(()->{
                try{startActivity(new Intent(android.provider.Settings.ACTION_VPN_SETTINGS));}
                catch(ActivityNotFoundException | SecurityException unavailable){
                    launch(new Intent(android.provider.Settings.ACTION_WIRELESS_SETTINGS));
                }
            });
        }

        @JavascriptInterface public String queueInfo(){return Player.queueInfo;}
        @JavascriptInterface public void lyricLabel(String key,String id){
            if(key.isEmpty()||key.length()>4096||id.length()>256)return;
            labels.execute(()->{
                try{
                    String uri;
                    if(id.startsWith("file:")){
                        JSONObject t=scanned.get(id);
                        if(t==null)t=new JSONObject(getSharedPreferences(FILES,MODE_PRIVATE).getString(id,"{}"));
                        uri=t.optString("uri");
                    }else uri=Transfers.uri(MainActivity.this,id);
                    if(!uri.startsWith("content:"))return;
                    try(InputStream in=getContentResolver().openInputStream(Uri.parse(uri))){
                        if(!TimedText.read(in).isEmpty())runOnUiThread(()->callback("markLyrics9",key));
                    }
                }catch(Exception ignored){}
            });
        }
        @JavascriptInterface public void recognize(String lang,boolean local){runOnUiThread(()->startSpeech(lang,local));}
        @JavascriptInterface public void stopSpeech(){runOnUiThread(()->releaseSpeech());}
        @JavascriptInterface public boolean offlineVoice(){
            try{return Build.VERSION.SDK_INT>=31&&android.speech.SpeechRecognizer.isOnDeviceRecognitionAvailable(MainActivity.this);}
            catch(Exception e){return false;}
        }

        @JavascriptInterface public void privateHistory(boolean pause){
            getSharedPreferences("limits6",0).edit().putBoolean("private",pause).apply();
            KnowledgeSync.get(MainActivity.this).privacy();
            if(pause)Transfers.forgetSources();
            if(pause)getSharedPreferences("continue600",MODE_PRIVATE).edit().clear().apply();
        }
        @JavascriptInterface public String resumeHint(){
            if(getSharedPreferences("limits6",0).getBoolean("private",false))return "";
            SharedPreferences saved=getSharedPreferences("continue600",MODE_PRIVATE);
            if(!saved.contains("key"))return "";
            try{return new JSONObject().put("key",saved.getString("key","")).put("ms",saved.getInt("ms",0)).toString();}
            catch(JSONException e){return "";}
        }
        // Keep reporting temperature when the user has turned off our own reductions.
        @JavascriptInterface public boolean heatLimitEnabled(){
            return getSharedPreferences("limits6",MODE_PRIVATE).getBoolean("heatLimit",true);
        }
        @JavascriptInterface public void setHeatLimitEnabled(boolean enabled){
            getSharedPreferences("limits6",MODE_PRIVATE).edit().putBoolean("heatLimit",enabled).apply();
        }
        @JavascriptInterface public int powerLimits(){return powerFlags();}
        @JavascriptInterface public boolean conserve(){return HeatState.conserve(powerLimits(),heatLimitEnabled());}

        @JavascriptInterface public void siteClipboard(int ticket,boolean manual){
            runOnUiThread(()->readSiteClip(ticket,manual));
        }
        @JavascriptInterface public void screenDuringPlayback(boolean enabled){
            runOnUiThread(()->{
                keepPlayingScreen=enabled;
                applyScreenPreference();
            });
        }

        @JavascriptInterface public String permissionState(String key){
            boolean mic="mic".equals(key);
            if("audio".equals(key))return checkSelfPermission(audioPermission())==0?"on":
                getSharedPreferences("access",MODE_PRIVATE).getBoolean(key,false)?"settings":"ask";
            if(!mic&&!"alerts".equals(key))return "unknown";
            if(mic?checkSelfPermission("android.permission.RECORD_AUDIO")==0:
                    getSystemService(NotificationManager.class).areNotificationsEnabled())return "on";
            if(!mic&&(Build.VERSION.SDK_INT<33||checkSelfPermission("android.permission.POST_NOTIFICATIONS")==0))return "settings";
            return getSharedPreferences("access",MODE_PRIVATE).getBoolean(key,false)?"settings":"ask";
        }
        @JavascriptInterface public void managePermission(String key){
            if(!"mic".equals(key)&&!"audio".equals(key)&&!"alerts".equals(key))return;
            runOnUiThread(()->{
                boolean mic="mic".equals(key);
                if("ask".equals(permissionState(key))){
                    String permission="audio".equals(key)?audioPermission():mic?"android.permission.RECORD_AUDIO":"android.permission.POST_NOTIFICATIONS";
                    requestPermissions(new String[]{permission},"audio".equals(key)?42:mic?41:7);
                }else{
                    Intent details=new Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                        Uri.parse("package:"+getPackageName()));
                    if(mic||"audio".equals(key)){launch(details);return;}
                    try{
                        startActivity(new Intent(android.provider.Settings.ACTION_APP_NOTIFICATION_SETTINGS)
                            .putExtra(android.provider.Settings.EXTRA_APP_PACKAGE,getPackageName()));
                    }catch(Exception e){launch(details);}
                }
            });
        }
        @JavascriptInterface public void playerPalette(int surface,int ink,int accent){
            SharedPreferences prefs=getSharedPreferences("playerPalette",MODE_PRIVATE);
            prefs.edit().putInt("surface",surface|0xff000000).putInt("ink",ink|0xff000000)
                .putInt("accent",accent|0xff000000).apply();
            Widgets.refresh(MainActivity.this,Widgets.Deck.class);
        }
        @JavascriptInterface public String audioFrame(){
            if(!visible||checkSelfPermission("android.permission.RECORD_AUDIO")!=0)return "";
            return meter.sample(Player.audioId);
        }
        @JavascriptInterface public void stopMeter(){meter.close();}

        @JavascriptInterface public void listen(String lang){speech(lang,false);}
        @JavascriptInterface public void findSong(String lang){speech(lang,true);}
        private void speech(String lang,boolean search){
            runOnUiThread(()->{
                Intent i=new Intent(android.speech.RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
                i.putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE_MODEL,android.speech.RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
                i.putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE,"fa-IR".equals(lang)?"fa-IR":"en-US");
                i.putExtra(android.speech.RecognizerIntent.EXTRA_PROMPT,search?("fa-IR".equals(lang)?"اسم آهنگ، آلبوم یا خواننده رو بگو":"Say a song, album or artist name"):"fa-IR".equals(lang)?"پخش، توقف، بعدی، قبلی":"Play, stop, next, previous");

                i.putExtra(android.speech.RecognizerIntent.EXTRA_MAX_RESULTS,1);
                try{startActivityForResult(i,VOICE);}catch(Exception e){callback("voiceResult","#missing");}
            });
        }
        @JavascriptInterface public void bluetoothSettings(){
            launch(new Intent(android.provider.Settings.ACTION_BLUETOOTH_SETTINGS));
        }
        @JavascriptInterface public boolean finishPhoto(String token,boolean apply){
            if(stagedPhoto.isEmpty()||!stagedPhoto.equals(token))return false;
            stagedPhoto="";
            File temp=new File(getCacheDir(),"restore-wall.jpg");
            return apply?temp.renameTo(getFileStreamPath("wall.jpg")):temp.delete();
        }
        @JavascriptInterface public String savedSound(){
            return getSharedPreferences("audio",0).getString("mix","{}");
        }
        @JavascriptInterface public void restoreSound(String value){
            if(value!=null&&value.length()<=4096)getSharedPreferences("audio",0).edit().putString("mix",value).apply();
        }
        @JavascriptInterface public void backup(String payload){
            runOnUiThread(()->{
                boolean writing=!payload.isEmpty();
                Intent i=new Intent(writing?Intent.ACTION_CREATE_DOCUMENT:Intent.ACTION_OPEN_DOCUMENT)
                    .addCategory(Intent.CATEGORY_OPENABLE).setType("application/json");
                if(writing)i.putExtra(Intent.EXTRA_TITLE,payload.contains("NavaIntents/1")?"NavaChin-assistant.json":payload.contains("NavaMix/1")?"NavaChin-playlists.json":"NavaChin-settings.json");
                pendingBackup=payload;
                try{startActivityForResult(i,writing?EXPORT:RESTORE);}
                catch(Exception e){pendingBackup=null;callback("backupResult","error");}
            });
        }
        @JavascriptInterface public void pick(){
            runOnUiThread(()->{
                Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("audio/*").addCategory(Intent.CATEGORY_OPENABLE)
                    .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION)
                    .putExtra(Intent.EXTRA_ALLOW_MULTIPLE,true);
                try{startActivityForResult(i,PICK_AUDIO);}catch(Exception e){callback("imported","0");}
            });
        }
        @JavascriptInterface public void scanPhone(){
            int seq=scanId.incrementAndGet();
            pool.execute(()->scanMusic(seq,false));
        }
        @JavascriptInterface public void refreshPhone(){
            int seq=scanId.incrementAndGet();
            pool.execute(()->scanMusic(seq,true));
        }
        @JavascriptInterface public void deviceFile(String key,String op,boolean english){
            JSONObject item=scanned.get(key);
            runOnUiThread(()->deviceOperation(item,op,null));
        }
        @JavascriptInterface public void renameDevice(String key,String stem){
            JSONObject item=scanned.get(key);
            runOnUiThread(()->deviceOperation(item,"rename",stem));
        }
        @JavascriptInterface public void selectionTick(){
            runOnUiThread(()->web.performHapticFeedback(android.view.HapticFeedbackConstants.CLOCK_TICK));
        }
        @JavascriptInterface public void longOptions(boolean enabled,int min,boolean auto){
            if(min!=5&&min!=10&&min!=15&&min!=30)return;
            getSharedPreferences("limits6",0).edit().putBoolean("keepLong2",enabled).putInt("minLong2",min).putBoolean("autoLong2",auto).apply();
        }
        @JavascriptInterface public String longPoint(String k){
            return getSharedPreferences("long2",0).getString(k,"[0,0]");
        }
        @JavascriptInterface public String longPoints(){
            return new JSONObject(getSharedPreferences("long2",0).getAll()).toString();
        }
        @JavascriptInterface public void clearLong(String k){
            SharedPreferences.Editor e=getSharedPreferences("long2",0).edit();
            if(k.isEmpty()){e.clear();getSharedPreferences("continue600",0).edit().clear().apply();}else e.remove(k);
            e.apply();
        }
        @JavascriptInterface public void remapDevice(String raw){
            if(checkSelfPermission(audioPermission())!=0||raw.length()>60000)return;
            try{
                JSONArray rows=new JSONArray(raw);
                SharedPreferences plays=getSharedPreferences("plays",0),recent=getSharedPreferences("deviceRecent",0);
                SharedPreferences.Editor counts=plays.edit(),dates=recent.edit(),files=getSharedPreferences(FILES,0).edit();
                for(int i=0;i<rows.length()&&i<100;i++){
                    JSONArray r=rows.getJSONArray(i);
                    String key=r.getString(0);
                    JSONObject item=scanned.get(key);
                    if(item==null)continue;
                    files.putString(key,item.toString());
                    JSONArray point=r.optJSONArray(3);
                    if(point!=null&&point.optInt(0)>0&&point.optInt(1)==item.optInt("duration")&&point.optInt(0)<point.optInt(1))
                        getSharedPreferences("long2",0).edit().putString(key,point.toString()).apply();
                    counts.putInt(key,Math.max(plays.getInt(key,0),r.getInt(1)));
                    dates.putLong(key,Math.max(recent.getLong(key,0),r.getLong(2)));
                }
                files.apply();counts.apply();dates.apply();
            }catch(Exception ignored){}
        }
        @JavascriptInterface public String deviceRecent(){
            return new JSONObject(getSharedPreferences("deviceRecent",0).getAll()).toString();
        }
        @JavascriptInterface public void endScan(){
            scanId.incrementAndGet();
            scanned=java.util.Collections.emptyMap();
        }
        @JavascriptInterface public void savePhone(String keys){
            final java.util.Map<String,JSONObject> records=scanned;
            int seq=scanId.get();
            pool.execute(()->{
                boolean ok=false;
                try{
                    if(checkSelfPermission(audioPermission())!=0)throw new SecurityException();
                    JSONArray a=new JSONArray(keys);
                    SharedPreferences.Editor edit=getSharedPreferences(FILES,MODE_PRIVATE).edit();
                    for(int i=0;i<a.length();i++){
                        String key=a.getString(i);
                        JSONObject item=records.get(key);
                        if(item==null)throw new IOException();
                        edit.putString(key,item.toString());
                    }
                    if(seq==scanId.get())ok=edit.commit();
                }catch(Exception ignored){}
                String result=ok?"ok":"error";
                runOnUiThread(()->{if(seq==scanId.get())callback("phoneSaved",result);});
            });
        }
        @JavascriptInterface public long localRevision(){return localRevision.get();}
        @JavascriptInterface public String local(){
            JSONArray a=new JSONArray();
            for(Object entry:getSharedPreferences(FILES,MODE_PRIVATE).getAll().values())try{
                JSONObject o=new JSONObject(entry.toString());o.remove("uri");a.put(o);
            }catch(Exception ignored){}
            return a.toString();
        }
        @JavascriptInterface public void removeEntries(String kind,String data){
            boolean files="files".equals(kind);
            if(!files&&!"stats".equals(kind))return;
            SharedPreferences prefs=getSharedPreferences(files?FILES:"plays",MODE_PRIVATE);
            try{
                JSONArray keys=new JSONArray(data);
                SharedPreferences.Editor edit=prefs.edit();
                java.util.Set<String> grants=new java.util.HashSet<>();
                if(files)for(android.content.UriPermission grant:getContentResolver().getPersistedUriPermissions())
                    grants.add(grant.getUri().toString());
                for(int n=0;n<keys.length();n++){
                    String key=keys.getString(n);
                    if(files){
                        if(!key.startsWith("file:"))continue;
                        String uri=new JSONObject(prefs.getString(key,"{}")).optString("uri");
                        if(grants.contains(uri))try{getContentResolver().releasePersistableUriPermission(Uri.parse(uri),Intent.FLAG_GRANT_READ_URI_PERMISSION);}catch(SecurityException ignored){}
                    }
                    edit.remove(key);
                }
                edit.apply();
            }catch(org.json.JSONException ignored){}
        }
        @JavascriptInterface public void forgetFile(String key){
            if(!key.startsWith("file:"))return;
            SharedPreferences prefs=getSharedPreferences(FILES,MODE_PRIVATE);
            try{
                Uri u=Uri.parse(new JSONObject(prefs.getString(key,"{}")).getString("uri"));
                getContentResolver().releasePersistableUriPermission(u,Intent.FLAG_GRANT_READ_URI_PERMISSION);
            }catch(Exception ignored){}
            prefs.edit().remove(key).apply();
        }
        @JavascriptInterface public String stats(){return new JSONObject(getSharedPreferences("plays",MODE_PRIVATE).getAll()).toString();}
        @JavascriptInterface public void dropStat(String key){getSharedPreferences("plays",MODE_PRIVATE).edit().remove(key).apply();}
        @JavascriptInterface public void clearStats(){getSharedPreferences("deviceRecent",0).edit().clear().apply();getSharedPreferences("journal6",0).edit().clear().apply();getSharedPreferences("plays",MODE_PRIVATE).edit().clear().apply();}
        @JavascriptInterface public String queueView(){return Player.queueView;}

        @JavascriptInterface public void launchPreferences(boolean english){
            SharedPreferences prefs=getSharedPreferences("launch",MODE_PRIVATE);
            if(prefs.getBoolean("english",false)!=english)prefs.edit().putBoolean("english",english).apply();
            runOnUiThread(()->{
                if(launch!=null&&!isDestroyed())launch.preferences(english);
            });
        }
        @JavascriptInterface public void homeReady(){
            runOnUiThread(()->{
                if(isDestroyed()||homeDrawn)return;
                web.postVisualStateCallback(1L,new WebView.VisualStateCallback(){
                    @Override public void onComplete(long requestId){
                        if(!isDestroyed())web.postOnAnimation(MainActivity.this::markHomeDrawn);
                    }
                });
            });
        }
        @JavascriptInterface public void lockFeedback(){
            runOnUiThread(()->{
                WebView target=web;
                if(target==null || !target.hasWindowFocus())return;
                try{
                    Vibrator motor;
                    if(Build.VERSION.SDK_INT>=31){
                        VibratorManager manager=getSystemService(VibratorManager.class);
                        motor=manager==null?null:manager.getDefaultVibrator();
                    }else{
                        motor=getSystemService(Vibrator.class);
                    }
                    if(motor!=null && motor.hasVibrator()){
                        motor.vibrate(VibrationEffect.createOneShot(90,VibrationEffect.DEFAULT_AMPLITUDE));
                        return;
                    }
                }catch(RuntimeException ignored){
                    // Devices without an available vibration service can still provide touch feedback.
                }
                if(!target.performHapticFeedback(android.view.HapticFeedbackConstants.LONG_PRESS))
                    target.performHapticFeedback(android.view.HapticFeedbackConstants.VIRTUAL_KEY);
            });
        }
        @JavascriptInterface public int api(){return Build.VERSION.SDK_INT;}
        @JavascriptInterface public void downloadMode(int mode){Transfers.setParallel(MainActivity.this,mode);}
        @JavascriptInterface public String downloadStats(boolean sources){return Transfers.stats(sources);}
        @JavascriptInterface public String changes(long revision){return Transfers.changes(MainActivity.this,revision);}
        @JavascriptInterface public void addBatch(String batch){
            pool.execute(()->{
                int added=add(batch);
                runOnUiThread(()->callback("batchResult",String.valueOf(added)));
            });
        }
        @JavascriptInterface public String jobs(){return Transfers.list(MainActivity.this);}
        @JavascriptInterface public int add(String batch){
            try{
                int count=Transfers.enqueue(MainActivity.this,new JSONObject(batch));
                if(count>0){
                    startForegroundService(new Intent(MainActivity.this,Transfers.class));
                }
                return count;
            }catch(Exception e){return -1;}
        }
        @JavascriptInterface public void manageQueue(String op,String request){
            pool.execute(()->{
                int changed=-1;
                try{
                    changed=Transfers.manage(MainActivity.this,op,request);
                    if(changed>0&&("resume".equals(op)||"retry".equals(op)||"front".equals(op)))
                        startForegroundService(new Intent(MainActivity.this,Transfers.class));
                }catch(Exception e){changed=-1;}
                final String count=Integer.toString(changed);
                runOnUiThread(()->callback("queueResult",count));
            });
        }
        @JavascriptInterface public void action(String op,String id){
            if(op.matches("pause|resume|cancel|retry|first|clear")){
                try{startForegroundService(new Intent(MainActivity.this,Transfers.class).setAction(op).putExtra("id",id));}catch(Exception ignored){}
            }
        }
        @JavascriptInterface public void exit(boolean all){
            runOnUiThread(()->{if(all)Exit.close(MainActivity.this);else if(!moveTaskToBack(true))finish();});
        }
        @JavascriptInterface public String timedText(String token){return Player.timedText(token);}
        @JavascriptInterface public String now(){return Player.snapshot;}
        @JavascriptInterface public void systemBars(int top,int bottom){
            runOnUiThread(()->{
                edgeTop=top|0xff000000;edgeBottom=bottom|0xff000000;
                applyEdges();
            });
        }
        @JavascriptInterface public void music(String command,String value){
            if(!command.matches("start|toggle|next|prev|seek|shuffle|repeat|stop|play|pause|resumeCurrent|restartCurrent|rewind|single|sleep|loopMark|sound|dropQueue|append|jump"))return;
            runOnUiThread(()->{
                try{
                    Intent i=new Intent(MainActivity.this,Player.class).setAction(command);
                    if(command.equals("start")){
                        Player.request=value;
                        startForegroundService(i);
                    }else if(command.equals("stop"))stopService(i);
                    else startService(i.putExtra("value",value));
                }catch(Exception e){Player.snapshot="{\"error\":true}";}
            });
        }
        @JavascriptInterface public void widgetLists(boolean en,String data){
            Widgets.publish(MainActivity.this,en,data);
        }
        @JavascriptInterface public void pin(String type){
            runOnUiThread(()->{
                try{
                    android.appwidget.AppWidgetManager wm=android.appwidget.AppWidgetManager.getInstance(MainActivity.this);
                    Class<?> provider="voice".equals(type)?Widgets.Voice.class:"deck".equals(type)?Widgets.Deck.class:Widgets.Lists.class;
                    // Let the launcher load previewLayout / previewImage. One UI can reject
                    // a full, interactive RemoteViews in the pin confirmation dialog.
                    if(wm.isRequestPinAppWidgetSupported()&&
                        wm.requestPinAppWidget(new ComponentName(MainActivity.this,provider),null,null))return;
                }catch(Exception ignored){}
                callback("pinHelp","");
            });
        }
        @JavascriptInterface public String shared(){
            Intent i=getIntent();
            String widget=Widgets.consume(MainActivity.this,i);
            if(!widget.isEmpty())return widget;
            if("player".equals(i.getAction())){i.setAction(null);return "#player";}
            if("queue".equals(i.getAction())){i.setAction(null);return "#queue";}
            if(Intent.ACTION_VIEW.equals(i.getAction())){
                i.setAction(null);
                openAudio(i.getData(),i.getType());
                return "";
            }
            if(Intent.ACTION_SEND.equals(i.getAction())){
                String t=i.getStringExtra(Intent.EXTRA_TEXT);
                i.setAction(null);return t==null?"":"shared "+t;
            }
            return "";
        }
        @JavascriptInterface public String network(){
            ConnectivityManager m=getSystemService(ConnectivityManager.class);
            NetworkCapabilities n=m.getNetworkCapabilities(m.getActiveNetwork());
            return n==null||!n.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)?"offline":n.hasTransport(NetworkCapabilities.TRANSPORT_VPN)?"VPN":"online";
        }
        @JavascriptInterface public void resultTags(int request,String id,String url){
            coverRequest=request;
            if(url==null||url.length()>4096||id==null)return;
            pool.execute(()->{
                if(request!=coverRequest)return;
                try{
                    // Resolve only Android IDs already scanned or granted to this app.
                    // A missing device file should never turn into a network lookup.
                    String uri="";
                    if(id.startsWith("file:")){
                        JSONObject item=scanned.get(id);
                        if(item==null)item=new JSONObject(getSharedPreferences(FILES,MODE_PRIVATE).getString(id,"{}"));
                        uri=item.optString("uri");
                    }else if(!id.isEmpty())uri=Transfers.uri(MainActivity.this,id);
                    boolean local=uri!=null&&uri.startsWith("content:");
                    if(!local&&(!id.isEmpty()||url.isEmpty()))return;
                    if(!local&&(conserve()||getSystemService(ConnectivityManager.class).isActiveNetworkMetered()))return;
                    JSONObject tags=new JSONObject();
                    Artwork art=Artwork.read(MainActivity.this,local?uri:url,local,tags);
                    if(request!=coverRequest||isDestroyed())return;
                    resultCover=art;
                    tags.remove("timedText");tags.put("cover",art==null?"":art.token).put("request",request);
                    runOnUiThread(()->{if(!isDestroyed()&&request==coverRequest)callback("renderTags",tags.toString());});
                }catch(Exception ignored){}
            });
        }
        private volatile int generation;
        private final java.util.concurrent.ConcurrentMap<Integer,HttpURLConnection> active=new java.util.concurrent.ConcurrentHashMap<>();
        // Player lookups have their own cancellation scope. Search and its radar
        // can stop without interrupting an unrelated lyrics request.
        private volatile int lyricGeneration;
        private final java.util.concurrent.ConcurrentMap<Integer,HttpURLConnection> lyricActive=new java.util.concurrent.ConcurrentHashMap<>();
        @JavascriptInterface public void cancelLyrics(){
            lyricGeneration++;
            for(HttpURLConnection c:lyricActive.values())c.disconnect();
        }
        @JavascriptInterface public void cancelSearch(){
            generation++;
            for(HttpURLConnection c:active.values())c.disconnect();
        }
        @JavascriptInterface public void request(int id,String url,String options){
            final boolean lyrics="lyrics".equals(options);
            final int epoch=lyrics?lyricGeneration:generation;
            final java.util.concurrent.ConcurrentMap<Integer,HttpURLConnection> connections=lyrics?lyricActive:active;
            pool.execute(()->{
                HttpURLConnection c=null;
                try{
                    if(epoch!=(lyrics?lyricGeneration:generation))return;
                    boolean download=options.equals("probe");
                    c=connect(url,download?-2:-1,connections,id);
                    connections.put(id,c);if(epoch!=(lyrics?lyricGeneration:generation))return;
                    try(InputStream in=new BufferedInputStream(c.getInputStream())){
                        if(download){
                            in.mark(32);
                            String ext=Transfers.format(in);
                            String hint="";
                            if("mp3".equals(ext))try{
                                in.reset();
                                byte[] head=new byte[10];new DataInputStream(in).readFully(head);
                                int len=0;for(int n=6;n<10;n++)len=(len<<7)|(head[n]&127);
                                if(head[0]==73&&head[1]==68&&head[2]==51&&len>0&&len<=4086){
                                    byte[] tag=new byte[len];new DataInputStream(in).readFully(tag);
                                    if(!TimedText.parse(tag,head[3],head[5]).isEmpty())hint="|lyrics";
                                }
                            }catch(Exception ignored){}
                            long size=c.getContentLengthLong();
                            String range=c.getHeaderField("Content-Range");
                            if(range!=null && range.contains("/"))try{size=Long.parseLong(range.substring(range.lastIndexOf('/')+1));}catch(Exception ignored){}
                            reply(id,ext+"|"+size+hint,"");
                        }else{
                            ByteArrayOutputStream body=new ByteArrayOutputStream();
                            byte[] buf=new byte[16384];
                            for(int n;(n=in.read(buf))!=-1;){
                                if(body.size()+n>3000000)throw new IOException("size");
                                body.write(buf,0,n);
                            }
                            reply(id,body.toString("UTF-8"),"",SourceResponse.kind(c));
                        }
                    }
                }catch(Exception e){
                    String m=e.getMessage();
                    if(epoch==(lyrics?lyricGeneration:generation))reply(id,"",e instanceof UnknownHostException?"dns":
                        e instanceof SocketTimeoutException?"timeout":
                        m!=null&&m.matches("HTTP [0-9]+|format|size|rate:[0-9]+|redirect:[a-z0-9.-]{4,120}|restricted")?m:"network",
                        e instanceof SourceResponse.Refusal&&((SourceResponse.Refusal)e).live?"http":"");
                }finally{connections.remove(id);if(c!=null)c.disconnect();}
            });
        }
        @JavascriptInterface public String statuses(){
            JSONObject all=new JSONObject();
            try(Cursor c=dm.query(new DownloadManager.Query())){
                while(c!=null && c.moveToNext()){
                    JSONArray a=new JSONArray();
                    for(String key:new String[]{DownloadManager.COLUMN_STATUS,DownloadManager.COLUMN_BYTES_DOWNLOADED_SO_FAR,DownloadManager.COLUMN_TOTAL_SIZE_BYTES,DownloadManager.COLUMN_REASON})
                        a.put(c.getLong(c.getColumnIndexOrThrow(key)));
                    all.put(""+c.getLong(c.getColumnIndexOrThrow(DownloadManager.COLUMN_ID)),a);
                }
            }catch(Exception ignored){}
            return all.toString();
        }
        @JavascriptInterface public void cancel(long id){
            try(Cursor c=dm.query(new DownloadManager.Query().setFilterById(id))){
                if(c!=null&&c.moveToFirst()&&c.getInt(c.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS))<8)dm.remove(id);
            }catch(Exception ignored){}
        }
        @JavascriptInterface public void play(long id){
            Uri uri=dm.getUriForDownloadedFile(id);
            if(uri!=null)launch(new Intent(Intent.ACTION_VIEW).setDataAndType(uri,"audio/*").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION));
        }
        private String storeUrl(){
            return "https://cafebazaar.ir/app/" + getPackageName();
        }
        private boolean openStore(Intent intent){
            try { startActivity(intent); return true; }
            catch(ActivityNotFoundException | SecurityException unavailable){ return false; }
        }
        @JavascriptInterface public void rateBazaar(){
            runOnUiThread(()->{
                if(isFinishing() || isDestroyed())return;
                Uri page=Uri.parse("bazaar://details?id=" + getPackageName());
                String market="com.farsitel.bazaar";
                if(openStore(new Intent(Intent.ACTION_EDIT,page).setPackage(market)))return;
                if(openStore(new Intent(Intent.ACTION_VIEW,page).setPackage(market)))return;
                if(!openStore(new Intent(Intent.ACTION_VIEW,Uri.parse(storeUrl()))))
                    callback("bazaarUnavailable",storeUrl());
            });
        }
        @JavascriptInterface public void open(String url){
            if("https://t.me/Mr_MehdiEslami".equals(url)||"https://instagram.com/mage.code".equals(url)||"https://mehdieslami.ir".equals(url))
                launch(new Intent(Intent.ACTION_VIEW,Uri.parse(url)));
        }
        @JavascriptInterface public void share(){
            launch(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT,"NavaChin 🎧 "+storeUrl()),"نواچین"));
        }
        private void launch(Intent i){runOnUiThread(()->{try{startActivity(i);}catch(Exception e){callback("launchFailed","");}});}
    }
    @Override public void onBackPressed(){if(launch!=null)return;web.evaluateJavascript("back()",v->{if(!"true".equals(v))finish();});}
    @Override protected void onDestroy(){
        getSharedPreferences(FILES,MODE_PRIVATE).unregisterOnSharedPreferenceChangeListener(localObserver);
        updates.close();watchTemperature(false);web.removeCallbacks(refreshHeat);web.removeCallbacks(launchTimeout);removeLaunch();labels.shutdownNow();releaseSpeech();if(current.get()==this)current.clear();pool.shutdownNow();web.destroy();super.onDestroy();}
}
