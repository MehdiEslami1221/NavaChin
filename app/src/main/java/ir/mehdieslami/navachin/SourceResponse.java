package ir.mehdieslami.navachin;

import java.io.IOException;
import java.net.HttpURLConnection;
import java.net.ResponseCache;
import java.util.Locale;

/** Tag responses already obtained by the normal request, never revalidate for statistics. */
final class SourceResponse {
    static boolean fresh(HttpURLConnection c){
        try{return uncached(c);}catch(RuntimeException unknown){return false;}
    }
    private static boolean uncached(HttpURLConnection c){
        String source=c.getHeaderField("X-Android-Response-Source");
        if(source!=null&&!source.startsWith("NETWORK "))return false;
        if(source==null&&c.getUseCaches()&&ResponseCache.getDefault()!=null)return false;
        String age=c.getHeaderField("Age");
        if(age!=null&&!age.trim().equals("0"))return false;
        for(String name:new String[]{"X-Cache","CF-Cache-Status"}){
            String cache=c.getHeaderField(name);
            if(cache!=null&&cache.toLowerCase(Locale.ROOT).matches(".*(hit|stale|revalidated|updating).*"))return false;
        }
        return true;
    }
    static String kind(HttpURLConnection c){
        if(!fresh(c))return "";
        String type=c.getContentType();
        if(type==null)return "";
        switch(type.split(";",2)[0].trim().toLowerCase(Locale.ROOT)){
            case "text/html":case "application/xhtml+xml":return "html";
            case "application/json":return "json";
            default:return "";
        }
    }
    static final class Refusal extends IOException{
        final boolean live;
        Refusal(String message,HttpURLConnection c,int status){
            super(message);live=(status>=400&&status<=599||status>=200&&status<300)&&fresh(c);
        }
    }
}
