package ir.mehdieslami.navachin;
import java.io.*;
import java.nio.charset.*;
import java.util.Locale;

// Only ID3 tags carried by the exact audio stream. Never infer timestamps.
final class TimedText {
    static String read(InputStream src) throws IOException {
        if(src==null)return "";
        DataInputStream in=new DataInputStream(new BufferedInputStream(src));
        if(in.readUnsignedByte()!=73||in.readUnsignedByte()!=68||in.readUnsignedByte()!=51)return "";
        int version=in.readUnsignedByte();in.readUnsignedByte();int flags=in.readUnsignedByte();
        int n=0;for(int i=0;i<4;i++){int b=in.readUnsignedByte();if(b>127)return "";n=(n<<7)|b;}
        if(n<10||n>2097152)return "";
        byte[] tag=new byte[n];in.readFully(tag);return parse(tag,version,flags);
    }
    static boolean plausible(String raw){
        if(raw==null||raw.indexOf('\ufffd')>=0||raw.length()>32000)return false;
        int lines=0,letters=0;
        for(String row:raw.split("[\\r\\n]+")){
            String line=row.replaceAll("^([\\[][^\\]]*\\]\\s*)+","").trim();
            if(line.isEmpty()||line.matches("(?i)[a-z]{2,3}\\s*[|:]\\s*(desc(ription)?|lyrics?)"))continue;
            int count=0;
            for(int i=0;i<line.length();i++)if(Character.isLetter(line.charAt(i)))count++;
            if(count>0){lines++;letters+=count;}
        }
        return lines>=2&&letters>=4;
    }
    static String parse(byte[] t,int v,int flags){
        if((v!=3&&v!=4)||(flags&0xc0)!=0)return "";
        String candidate="";
        for(int p=0;p+10<=t.length&&t[p]!=0;){
            String id=new String(t,p,4,StandardCharsets.US_ASCII);
            int size=0;
            for(int i=p+4;i<p+8;i++){
                int b=t[i]&255;if(v==4&&b>127)return "";
                size=(size<<(v==4?7:8))|b;
            }
            int options=t[p+9];p+=10;
            if(size<=0||size>t.length-p)return "";
            int start=p;p+=size;
            if(options!=0||size<8||size>65536)continue;
            boolean timed=id.equals("SYLT");
            if(!timed&&!id.equals("USLT"))continue;
            if(timed&&(t[start+4]!=2||t[start+5]!=1))continue;
            int enc=t[start]&255;if(enc>3)continue;
            String name=new String[]{"ISO-8859-1","UTF-16","UTF-16BE","UTF-8"}[enc];
            int step=(enc==1||enc==2)?2:1;
            int k=end(t,start+(timed?6:4),p,step)+step;
            if(k>=p)continue;
            try{
                if(!timed){
                    String raw=new String(t,k,p-k,name).replace("\u0000","").trim();
                    if(raw.length()<32000&&plausible(raw)&&(candidate.isEmpty()||raw.length()>candidate.length()))candidate=raw;
                    continue;
                }
                StringBuilder out=new StringBuilder();int previous=-1;
                while(k<p){
                    int e=end(t,k,p,step);
                    if(e+step+4>p)return "";
                    if(enc==1&&k+1<e){
                        if(t[k]==-1&&t[k+1]==-2)name="UTF-16LE";
                        if(t[k]==-2&&t[k+1]==-1)name="UTF-16BE";
                    }
                    String line=new String(t,k,e-k,name).replace("\ufeff","").replace('\r',' ').replace('\n',' ').trim();
                    k=e+step;int ms=0;for(int j=0;j<4;j++)ms=(ms<<8)|(t[k++]&255);
                    if(ms<0||ms<previous||ms>=36000000||line.length()>500)return "";
                    if(ms==previous)out.append(" ");
                    else out.append(String.format(Locale.ROOT,"\n[%02d:%02d.%03d]",ms/60000,ms/1000%60,ms%1000));
                    out.append(line);previous=ms;
                    if(out.length()>32000)return "";
                }
                if(plausible(out.toString()))return out.toString().trim();
            }catch(Exception invalid){return "";}
        }
        return candidate;
    }
    private static int end(byte[] t,int k,int limit,int step){
        for(;k+step<=limit;k+=step)if(t[k]==0&&(step==1||t[k+1]==0))return k;
        return limit;
    }
}
