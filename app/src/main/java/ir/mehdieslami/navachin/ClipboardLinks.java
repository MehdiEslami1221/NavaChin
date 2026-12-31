package ir.mehdieslami.navachin;

import android.content.ClipData;
import android.content.ClipDescription;

final class ClipboardLinks {
    private ClipboardLinks() {}
    static boolean sensitive(ClipDescription d){
        return d!=null&&d.getExtras()!=null&&d.getExtras().getBoolean("android.content.extra.IS_SENSITIVE",false);
    }
    private static final java.util.regex.Pattern WEB_LINK=java.util.regex.Pattern.compile(
        "(?i)(?<![\\w@])https?://[^\\s<>\"\\p{Z}]+");
    static String firstLink(ClipData data){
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
}
