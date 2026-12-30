package ir.mehdieslami.navachin;

/** Small spatial colour map. Never retain a full resolution cover. */
final class NoticeColors {
    static final int SIDE=12;
    final int[] pixels=new int[SIDE*SIDE];
    final int accent;

    private static int mix(int a,int b,int weight){
        int inverse=100-weight;
        int r=((a>>16&255)*inverse+(b>>16&255)*weight)/100;
        int g=((a>>8&255)*inverse+(b>>8&255)*weight)/100;
        int blue=((a&255)*inverse+(b&255)*weight)/100;
        return 0xff000000|r<<16|g<<8|blue;
    }

    // Input is a 48x48 sample, or null for the NavaChin gradient.
    NoticeColors(int[] sample){
        int[] counts=new int[512],rs=new int[512],gs=new int[512],bs=new int[512];
        int best=0;
        int[] scores=new int[512];
        for(int y=0;y<SIDE;y++)for(int x=0;x<SIDE;x++){
            int t=(x+y)*100/(2*SIDE-2);
            int brand=t<50?mix(0xff7946e5,0xff315fbc,t*2):mix(0xff315fbc,0xff00c8de,2*t-100);
            int r=0,g=0,b=0;
            for(int j=0;j<4;j++)for(int i=0;i<4;i++){
                int c=sample==null?brand:sample[(4*y+j)*4*SIDE+4*x+i];
                if((c>>>24)<255)c=mix(0xff141728,c,(c>>>24)*100/255);
                int red=c>>16&255,green=c>>8&255,blue=c&255;
                r+=red;g+=green;b+=blue;
                int bin=(red>>5)*64+(green>>5)*8+(blue>>5);
                rs[bin]+=red;gs[bin]+=green;bs[bin]+=blue;
                counts[bin]++;
                // A coloured region can outweigh a neutral border.
                int chroma=Math.max(red,Math.max(green,blue))-Math.min(red,Math.min(green,blue));
                scores[bin]+=64+chroma;
                if(scores[bin]>scores[best])best=bin;
            }
            pixels[y*SIDE+x]=0xff000000|(r/16)<<16|(g/16)<<8|b/16;
        }
        // Repeated box blur suppresses faces and lettering before upscaling.
        int[] tmp=new int[pixels.length];
        for(int pass=0;pass<2;pass++){
            for(int y=0;y<SIDE;y++)for(int x=0;x<SIDE;x++){
                int r=0,g=0,b=0;
                for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){
                    int c=pixels[clamp(y+j)*SIDE+clamp(x+i)];
                    r+=c>>16&255;g+=c>>8&255;b+=c&255;
                }
                tmp[y*SIDE+x]=0xff000000|(r/25)<<16|(g/25)<<8|b/25;
            }
            System.arraycopy(tmp,0,pixels,0,tmp.length);
        }
        int n=counts[best];
        int tone=0xff000000|(rs[best]/n)<<16|(gs[best]/n)<<8|bs[best]/n;
        accent=shade(tone,0);
        for(int i=0;i<pixels.length;i++){
            pixels[i]=shade(mix(pixels[i],tone,18),10*(i/SIDE)/(SIDE-1));
        }
    }
    private static int shade(int c,int depth){
        int light=((c>>16&255)*30+(c>>8&255)*59+(c&255)*11)/100;
        int dim=Math.max(14,Math.min(58,light*58/255))+depth;
        return mix(c,0xff101010,dim);
    }
    private static int clamp(int x){return Math.max(0,Math.min(SIDE-1,x));}
}
