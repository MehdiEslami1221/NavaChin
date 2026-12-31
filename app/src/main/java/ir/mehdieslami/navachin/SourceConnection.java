package ir.mehdieslami.navachin;

import java.io.*;
import java.net.*;

final class SourceConnection {
    private SourceConnection() {}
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
    static HttpURLConnection connect(String link,long offset,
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
}
