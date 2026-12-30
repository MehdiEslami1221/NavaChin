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
        Arrays.fill(sample,0xff101010);
        Arrays.fill(sample,0,800,0xff00cc44);
        int green=new NoticeColors(sample).accent;
        assert (green>>8&255)>(green>>16&255)+80;
        for(int i=0;i<sample.length;i++)sample[i]=i%48<24?0xffff0000:0xff0000ff;
        int[] split=new NoticeColors(sample).pixels;
        assert (split[0]>>16&255)>(split[11]>>16&255)+60;
        assert (split[6]&255)>20&&(split[6]>>16&255)>20;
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
