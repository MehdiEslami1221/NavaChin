package ir.mehdieslami.navachin;

import java.util.Locale;
import java.util.regex.Pattern;

/** Only for the notification and media-session display fields. Never write tags back. */
final class NoticeLabels {
    private static final Pattern LINKS=Pattern.compile(
        "(?i)(?:https?://|www\\.)[^\\s\\])}]+|(?:[a-z0-9][a-z0-9-]{0,62}\\.){1,5}(?:ir|com|net|org|info|co|io|me|music|biz|cc|app|site|download|xyz|tv|pro|in|to|top|media|online|us|de|uk|ly|ws|mobi)\\b(?:/[^\\s\\])}]*)?");
    private static final Pattern HANDLES=Pattern.compile(
        "(?i)(^|[\\s|•·(\\[{–—-])@[a-z0-9_][a-z0-9_.-]*");
    private static final Pattern BRANDS=Pattern.compile(
        "(?i)(^|[^a-z0-9\\u0600-\\u06ff])(?:up[ _-]?musics?|music[ _-]?viral|musics?[-_ ]?fa|musicdel|sevilmusic|musico|music[ _-]?af|download1music|melovaz|rozmusic|beh[ _-]?musics?|آپ[ ‌_-]?موزیک|موزیک[ ‌_-]?فا)(?![a-z0-9\\u0600-\\u06ff])");
    private static final Pattern PROMO=Pattern.compile(
        "(?i)(?:download(?:ed)? (?:from|at)|free download|دانلود (?:آهنگ|اهنگ|موزیک|از)|پخش اختصاصی(?: از)?|کانال تلگرام|کانال رسمی|تلگرام|اینستاگرام|telegram)(?:\\s*[:|–-])?(?=\\s|$)");
    private static final Pattern SUFFIX=Pattern.compile(
        "(?i)(^|[\\s|@(\\[{–—-])\\.\\s*(?:com|ir|net|org|info|co|biz|me|music|cc|site|xyz|online)\\b");
    private static final Pattern EMPTY=Pattern.compile(
        "(?i)\\[[\\s@|]*\\]|\\([\\s@|]*\\)|\\{[\\s@|]*\\}");
    private static final Pattern STRAY=Pattern.compile("(?<!\\S)[@＠]+(?!\\S)|\\s+(?:\\.{3,}|…)\\s*$");
    private static final Pattern EDGE=Pattern.compile(
        "(?i)^[\\s@＠|:•·_–—~-]+|[\\s@＠|:•·_–—~-]+$");
    private static final Pattern EXT=Pattern.compile(
        "(?i)\\.(?:mp3|m4a|ogg|flac|wav|opus|aac|wma|mp4)$");
    private static final Pattern SPACES=Pattern.compile("[\\s\\p{Z}]+");
    private static final Pattern SEPARATOR=Pattern.compile("\\s+[-–—]\\s+");
    final String title,artist,album;

    static String clean(String value){
        if(value==null)return "";
        String s=value.substring(0,Math.min(value.length(),1024))
            .replaceAll("[\\x00-\\x1f\\u200b\\u200e\\u200f\\u202a-\\u202e\\u2066-\\u2069]"," ");
        s=EXT.matcher(s.trim()).replaceFirst("");
        s=LINKS.matcher(s).replaceAll(" ");
        s=HANDLES.matcher(s).replaceAll("$1");
        s=BRANDS.matcher(s).replaceAll("$1");
        s=SUFFIX.matcher(s).replaceAll("$1").replace('_',' ');
        s=PROMO.matcher(s).replaceAll(" ");
        s=EMPTY.matcher(s).replaceAll(" ");
        s=STRAY.matcher(s).replaceAll(" ");
        s=EDGE.matcher(SPACES.matcher(s).replaceAll(" ")).replaceAll("");
        return s.equalsIgnoreCase("<unknown>")||s.equalsIgnoreCase("unknown artist")||
            s.equals("ناشناس")||s.equals("خواننده ناشناس")||s.equalsIgnoreCase("unknown")||s.equalsIgnoreCase("null")?"":s;
    }
    private static String prefer(String tag,String fallback){
        String s=clean(tag);
        return s.isEmpty()?clean(fallback):s;
    }
    static String performer(String... candidates){
        for(String candidate:candidates){
            String value=clean(candidate);
            String key=value.replaceAll("[\\s‌_-]","");
            if(!key.isEmpty()&&!key.equalsIgnoreCase("NavaChin")&&!key.equals("نواچین")
                    &&!key.equalsIgnoreCase("VariousArtists")&&!key.equals("هنرمندانمختلف"))return value;
        }
        return "";
    }

    // Keep numbers, parentheses and mixed scripts in the direction of each line.
    static String directed(String text){
        for(int i=0;i<text.length();){
            int cp=text.codePointAt(i);
            byte dir=Character.getDirectionality(cp);
            if(dir==Character.DIRECTIONALITY_LEFT_TO_RIGHT)return "\u200e"+text+"\u200e";
            if(dir==Character.DIRECTIONALITY_RIGHT_TO_LEFT||dir==Character.DIRECTIONALITY_RIGHT_TO_LEFT_ARABIC)
                return "\u200f"+text+"\u200f";
            i+=Character.charCount(cp);
        }
        return text;
    }

    NoticeLabels(String tagTitle,String tagArtist,String tagAlbum,String name,String performer,String record,boolean en){
        String by=performer(tagArtist,performer),what=prefer(tagTitle,name);
        if(by.isEmpty()){
            String combined=clean(name).replaceFirst("^\\p{Nd}+\\s+[-–—]\\s+","");
            String[] pair=SEPARATOR.split(combined,2);
            if(pair.length==2&&pair[0].matches(".*\\p{L}.*")&&
                    (what.equalsIgnoreCase(clean(name))||what.equalsIgnoreCase(pair[1]))){
                by=performer(pair[0]);
                if(!by.isEmpty())what=pair[1];
            }
        }
        String[] parts=SEPARATOR.split(what,2);
        if(parts.length==2){
            if(parts[0].equalsIgnoreCase(by))what=parts[1];
            else if(parts[1].equalsIgnoreCase(by))what=parts[0];
        }
        title=what.isEmpty()?(en?"Untitled":"بدون عنوان"):what;
        artist=by.isEmpty()?(en?"Unknown artist":"خواننده نامشخص"):by;
        album=prefer(tagAlbum,record);
    }
    static String duration(long ms,boolean en){
        if(ms<=0)return "";
        long sec=ms/1000;
        String s=sec<3600?String.format(Locale.ROOT,"%02d:%02d",sec/60,sec%60)
            :String.format(Locale.ROOT,"%d:%02d:%02d",sec/3600,sec/60%60,sec%60);
        if(!en)for(int n=0;n<10;n++)s=s.replace((char)('0'+n),(char)('۰'+n));
        return "\u2066"+s+"\u2069";
    }
}
