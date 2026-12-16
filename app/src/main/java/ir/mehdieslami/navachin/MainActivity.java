package ir.mehdieslami.navachin;

import android.app.*;
import android.content.*;
import android.database.Cursor;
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

    private static boolean launched;
    private boolean intro;
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);current=new java.lang.ref.WeakReference<>(this);
        intro=!launched && state==null && Intent.ACTION_MAIN.equals(getIntent().getAction());
        launched=true;
        dm=getSystemService(DownloadManager.class);
        web=new WebView(this);
        web.setBackgroundColor(0xff060b1b);
        WebSettings s=web.getSettings();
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
                    if(name.startsWith("cover/")){
                        Artwork art=Player.cover;
                        if(art!=null&&name.equals("cover/"+art.token)){
                            WebResourceResponse response=new WebResourceResponse("image/jpeg",null,new ByteArrayInputStream(art.jpeg));
                            response.setResponseHeaders(java.util.Collections.singletonMap("Cache-Control","no-store"));
                            return response;
                        }
                    }
                    if(name.matches("index.html|app.js|discovery.js|style.css|logo.png|IRANSansX-Regular.ttf")) try{
                        String mime=name.endsWith("ttf")?"font/ttf":name.endsWith("png")?"image/png":name.endsWith("js")?"application/javascript":name.endsWith("css")?"text/css":"text/html";
                        return new WebResourceResponse(mime,"UTF-8",getAssets().open(name));
                    }catch(Exception ignored){}
                }
                return new WebResourceResponse("text/plain","UTF-8",null);
            }
        });
        web.addJavascriptInterface(new Bridge(),"Nava");
        setContentView(web);
        if(Build.VERSION.SDK_INT>=31){
            getSplashScreen().setOnExitAnimationListener(v->v.animate().alpha(0f).setDuration(170).withEndAction(v::remove).start());
        }
        web.loadUrl(ORIGIN+"index.html");
    }
    private static URL checked(String input)throws Exception{
        URL url=new URI(input).toURL();
        if(!"https".equals(url.getProtocol()) || url.getUserInfo()!=null || url.getHost().isEmpty()
            || (url.getPort()!=-1 && url.getPort()!=443)) throw new IOException("HTTPS");
        for(InetAddress a:InetAddress.getAllByName(url.getHost())){
            if((a instanceof Inet4Address && (a.getAddress()[0]==0 || ((a.getAddress()[0]&255)==100 && (a.getAddress()[1]&192)==64)))||a.isAnyLocalAddress()||a.isLoopbackAddress()||a.isSiteLocalAddress()||a.isLinkLocalAddress()
                ||a.isMulticastAddress()||(a instanceof Inet6Address && (a.getAddress()[0]&254)==252))
                throw new IOException("address");
        }
        return url;
    }
    static HttpURLConnection connect(String link,long offset)throws Exception{
        URL url=checked(link);
        for(int i=0;i<6;i++){
            HttpURLConnection c=(HttpURLConnection)url.openConnection();
            c.setInstanceFollowRedirects(false);
            c.setConnectTimeout(16000);
            c.setReadTimeout(14000);
            c.setRequestProperty("User-Agent","NavaChin/1.0 (https://mehdieslami.ir)");
            c.setRequestProperty("Accept-Encoding","identity");
            if(offset==-3){
                c.setConnectTimeout(5000);c.setReadTimeout(5000);
                c.setRequestProperty("Range","bytes=0-2097161");
            }
            if(offset==-2)c.setRequestProperty("Range","bytes=0-4095");
            if(offset>0)c.setRequestProperty("Range","bytes="+offset+"-");
            int status=c.getResponseCode();
            if(status>=200 && status<300)return c;
            String location=c.getHeaderField("Location");
            c.disconnect();
            if(status<300||status>=400||location==null)throw new IOException("HTTP "+status);
            url=checked(new URL(url,location).toString());
        }
        throw new IOException("redirect");
    }
    private void reply(int id,String val,String err){
        web.post(()->{if(!isDestroyed())web.evaluateJavascript("answer("+id+","+JSONObject.quote(val)+","+JSONObject.quote(err)+")",null);});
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
    private void callback(String fn,String arg){
        if(!isDestroyed())web.evaluateJavascript(fn+"("+JSONObject.quote(arg)+")",null);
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
    private static final int EXPORT=190, RESTORE=191, LIMIT=262144;
    private String pendingBackup;
    private void preferenceFile(Uri uri, String payload, boolean writing){
        pool.execute(()->{
            String result;
            try{
                if(!"content".equals(uri.getScheme()))throw new IOException();
                if(writing){
                    byte[] bytes=payload.getBytes("UTF-8");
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
                        result=new JSONObject(out.toString("UTF-8")).toString();
                    }
                }
            }catch(Exception e){result="error";}
            final String answer=result;
            runOnUiThread(()->callback("backupResult",answer));
        });
    }
    @Override protected void onActivityResult(int code,int status,Intent data){
        super.onActivityResult(code,status,data);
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
    @Override protected void onResume(){super.onResume();visible=true;
        if(web!=null)web.evaluateJavascript("window.refreshAccess && refreshAccess()",null);
    }
    @Override protected void onPause(){visible=false;meter.close();super.onPause();}
    @Override public void onRequestPermissionsResult(int code,String[] names,int[] results){
        super.onRequestPermissionsResult(code,names,results);
        if(code==41||code==7){
            String key=code==41?"mic":"alerts";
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
    public class Bridge{
        @JavascriptInterface public String permissionState(String key){
            boolean mic="mic".equals(key);
            if(!mic&&!"alerts".equals(key))return "unknown";
            if(mic?checkSelfPermission("android.permission.RECORD_AUDIO")==0:
                    getSystemService(NotificationManager.class).areNotificationsEnabled())return "on";
            if(!mic&&(Build.VERSION.SDK_INT<33||checkSelfPermission("android.permission.POST_NOTIFICATIONS")==0))return "settings";
            return getSharedPreferences("access",MODE_PRIVATE).getBoolean(key,false)?"settings":"ask";
        }
        @JavascriptInterface public void managePermission(String key){
            if(!"mic".equals(key)&&!"alerts".equals(key))return;
            runOnUiThread(()->{
                boolean mic="mic".equals(key);
                if("ask".equals(permissionState(key))){
                    String permission=mic?"android.permission.RECORD_AUDIO":"android.permission.POST_NOTIFICATIONS";
                    requestPermissions(new String[]{permission},mic?41:7);
                }else{
                    Intent details=new Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                        Uri.parse("package:"+getPackageName()));
                    if(mic){launch(details);return;}
                    try{
                        startActivity(new Intent(android.provider.Settings.ACTION_APP_NOTIFICATION_SETTINGS)
                            .putExtra(android.provider.Settings.EXTRA_APP_PACKAGE,getPackageName()));
                    }catch(Exception e){launch(details);}
                }
            });
        }
        @JavascriptInterface public int level(){
            if(!visible||checkSelfPermission("android.permission.RECORD_AUDIO")!=0)return -1;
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
                i.putExtra(android.speech.RecognizerIntent.EXTRA_PROMPT,search?("fa-IR".equals(lang)?"اسم آهنگ یا خواننده رو بگو":"Say a track or artist name"):"fa-IR".equals(lang)?"پخش، توقف، بعدی، قبلی":"Play, stop, next, previous");
                i.putExtra(android.speech.RecognizerIntent.EXTRA_MAX_RESULTS,1);
                try{startActivityForResult(i,VOICE);}catch(Exception e){callback("voiceResult","#missing");}
            });
        }
        @JavascriptInterface public void bluetoothSettings(){
            launch(new Intent(android.provider.Settings.ACTION_BLUETOOTH_SETTINGS));
        }
        @JavascriptInterface public void backup(String payload){
            runOnUiThread(()->{
                boolean writing=!payload.isEmpty();
                Intent i=new Intent(writing?Intent.ACTION_CREATE_DOCUMENT:Intent.ACTION_OPEN_DOCUMENT)
                    .addCategory(Intent.CATEGORY_OPENABLE).setType("application/json");
                if(writing)i.putExtra(Intent.EXTRA_TITLE,"NavaChin-settings.json");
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
        @JavascriptInterface public String local(){
            JSONArray a=new JSONArray();
            for(Object entry:getSharedPreferences(FILES,MODE_PRIVATE).getAll().values())try{
                JSONObject o=new JSONObject(entry.toString());o.remove("uri");a.put(o);
            }catch(Exception ignored){}
            return a.toString();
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
        @JavascriptInterface public void clearStats(){getSharedPreferences("plays",MODE_PRIVATE).edit().clear().apply();}
        @JavascriptInterface public String queueView(){return Player.queueView;}

        @JavascriptInterface public boolean showIntro(){return intro;}
        @JavascriptInterface public int api(){return Build.VERSION.SDK_INT;}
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
        @JavascriptInterface public void action(String op,String id){
            if(op.matches("pause|resume|cancel|retry|first|clear")){
                try{startForegroundService(new Intent(MainActivity.this,Transfers.class).setAction(op).putExtra("id",id));}catch(Exception ignored){}
            }
        }
        @JavascriptInterface public void exit(boolean all){
            runOnUiThread(()->{if(all)Exit.close(MainActivity.this);else finishAndRemoveTask();});
        }
        @JavascriptInterface public String now(){return Player.snapshot;}
        @JavascriptInterface public void music(String command,String value){
            if(!command.matches("start|toggle|next|prev|seek|shuffle|repeat|stop|play|pause|rewind|single|sleep|jump"))return;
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
        @JavascriptInterface public String shared(){
            Intent i=getIntent();
            if("player".equals(i.getAction())){i.setAction(null);return "#player";}
            if("queue".equals(i.getAction())){i.setAction(null);return "#queue";}
            if(Intent.ACTION_VIEW.equals(i.getAction())){
                i.setAction(null);
                openAudio(i.getData(),i.getType());
                return "";
            }
            if(Intent.ACTION_SEND.equals(i.getAction())){
                String t=i.getStringExtra(Intent.EXTRA_TEXT);
                i.setAction(null);return t==null?"":t;
            }
            return "";
        }
        @JavascriptInterface public String network(){
            ConnectivityManager m=getSystemService(ConnectivityManager.class);
            NetworkCapabilities n=m.getNetworkCapabilities(m.getActiveNetwork());
            return n==null?"offline":n.hasTransport(NetworkCapabilities.TRANSPORT_VPN)?"VPN":"online";
        }
        @JavascriptInterface public void request(int id,String url,String options){
            pool.execute(()->{
                HttpURLConnection c=null;
                try{
                    boolean download=options.equals("probe");
                    c=connect(url,download?-2:-1);
                    try(InputStream in=new BufferedInputStream(c.getInputStream())){
                        if(download){
                            String ext=Transfers.format(in);
                            long size=c.getContentLengthLong();
                            String range=c.getHeaderField("Content-Range");
                            if(range!=null && range.contains("/"))try{size=Long.parseLong(range.substring(range.lastIndexOf('/')+1));}catch(Exception ignored){}
                            reply(id,ext+"|"+size,"");
                        }else{
                            ByteArrayOutputStream body=new ByteArrayOutputStream();
                            byte[] buf=new byte[16384];
                            for(int n;(n=in.read(buf))!=-1;){
                                if(body.size()+n>3000000)throw new IOException("size");
                                body.write(buf,0,n);
                            }
                            reply(id,body.toString("UTF-8"),"");
                        }
                    }
                }catch(Exception e){
                    String m=e.getMessage();
                    reply(id,"",m!=null&&m.matches("HTTP [0-9]+|format|size")?m:"network");
                }finally{if(c!=null)c.disconnect();}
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
        @JavascriptInterface public void open(String url){
            if(url.equals("https://t.me/Mr_MehdiEslami")||url.matches("https://(github.com/MehdiEslami1221/NavaChin(/issues|/releases)?|instagram.com/mage.code|mehdieslami.ir)"))launch(new Intent(Intent.ACTION_VIEW,Uri.parse(url)));
        }
        @JavascriptInterface public void share(){
            launch(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT,"NavaChin 🎧 https://github.com/MehdiEslami1221/NavaChin"),"نواچین"));
        }
        private void launch(Intent i){runOnUiThread(()->{try{startActivity(i);}catch(Exception e){android.widget.Toast.makeText(MainActivity.this,"برنامه‌ای برای باز کردنش پیدا نشد",0).show();}});}
    }
    @Override public void onBackPressed(){web.evaluateJavascript("back()",v->{if(!"true".equals(v))finish();});}
    @Override protected void onDestroy(){if(current.get()==this)current.clear();pool.shutdownNow();web.destroy();super.onDestroy();}
}
