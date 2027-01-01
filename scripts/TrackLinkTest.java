package ir.mehdieslami.navachin;
import java.util.Base64;
import java.io.ByteArrayOutputStream;
import java.util.zip.DeflaterOutputStream;
public final class TrackLinkTest {
    public static void main(String[] args) throws Exception {
        String data="[\"پشت پنجره\",\"نواچین\",\"https://media.example.org/1.mp3\"]";
        String link=TrackLink.encode(data);
        assert link.startsWith("https://navachin.mehdieslami.ir/share#1");
        assert !link.contains("mp3");
        assert TrackLink.decode(link).equals(data);
        assert TrackLink.decode(link.replace("#","?d=")).equals(data);
        for(String bad:new String[]{link.replace("https:", "http:"), link.replace(".ir/", ".ir.example/"),
                link.replace("/share","/admin"), link+"?", link+"aa",link.substring(0,link.length()-3),link.replace("#1","#2")})
            assert TrackLink.decode(bad).isEmpty();
        ByteArrayOutputStream buf=new ByteArrayOutputStream();
        try(DeflaterOutputStream out=new DeflaterOutputStream(buf)){out.write(new byte[500000]);}
        assert TrackLink.decode(link.split("#")[0]+"#1"+Base64.getUrlEncoder().withoutPadding().encodeToString(buf.toByteArray())).isEmpty();
        System.out.println(link);
    }
}
