package ir.mehdieslami.navachin;
import java.util.Arrays;

public class NoticeColorsTest {
    public static void main(String[] args){
        int[] sample=new int[48*48];
        NoticeColors brand=new NoticeColors(null);
        assert brand.pixels[0]!=brand.pixels[143];
        assert Arrays.equals(brand.pixels,new NoticeColors(null).pixels);
        Arrays.fill(sample,0xffff2020);
        Arrays.fill(sample,0,500,0xff0000ff);
        int accent=new NoticeColors(sample).accent;
        assert (accent>>16&255)>(accent&255);
        Arrays.fill(sample,0xffffffff);
        for(int c:new NoticeColors(sample).pixels){
            assert (c>>>24)==255;
            assert (c>>16&255)<120&&(c>>8&255)<120&&(c&255)<130;
        }
        for(int i=0;i<sample.length;i++)sample[i]=((i+i/48)%2==0)?0xffffffff:0xff000000;
        int[] blurred=new NoticeColors(sample).pixels;
        for(int x=1;x<12;x++)assert blurred[x]==blurred[0];
        Arrays.fill(sample,0);
        assert (new NoticeColors(sample).accent>>>24)==255;
    }
}
