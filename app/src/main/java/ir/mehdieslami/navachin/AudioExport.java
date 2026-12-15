package ir.mehdieslami.navachin;

import android.media.MediaCodec;
import android.media.MediaExtractor;
import android.media.MediaFormat;
import android.media.MediaMuxer;
import android.os.ParcelFileDescriptor;
import java.io.File;
import java.io.IOException;
import java.nio.ByteBuffer;

// Copy AAC packets directly into the pending MediaStore entry, never publish video.
final class AudioExport {
    static long write(File source, ParcelFileDescriptor output) throws IOException {
        MediaExtractor extractor=new MediaExtractor();
        MediaMuxer muxer=null;
        try{
            extractor.setDataSource(source.getPath());
            int track=-1;
            for(int i=0;i<extractor.getTrackCount();i++){
                MediaFormat f=extractor.getTrackFormat(i);
                if(MediaFormat.MIMETYPE_AUDIO_AAC.equals(f.getString(MediaFormat.KEY_MIME))){track=i;break;}
            }
            if(track<0)throw new IOException("no_audio");
            extractor.selectTrack(track);
            muxer=new MediaMuxer(output.getFileDescriptor(),MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4);
            int destination=muxer.addTrack(extractor.getTrackFormat(track));
            muxer.start();
            ByteBuffer data=ByteBuffer.allocateDirect(256*1024);
            MediaCodec.BufferInfo info=new MediaCodec.BufferInfo();
            long first=extractor.getSampleTime(),last=-1;
            while(extractor.getSampleTrackIndex()>=0){
                if(Thread.currentThread().isInterrupted())throw new IOException("incomplete");
                long time=extractor.getSampleTime()-first;
                if((extractor.getSampleFlags()&MediaExtractor.SAMPLE_FLAG_ENCRYPTED)!=0||
                   extractor.getSampleSize()>data.capacity()||time<last)throw new IOException("no_audio");
                data.clear();
                int size=extractor.readSampleData(data,0);
                if(size<=0)throw new IOException("incomplete");
                info.set(0,size,time,MediaCodec.BUFFER_FLAG_KEY_FRAME);
                muxer.writeSampleData(destination,data,info);
                last=time;
                if(!extractor.advance())break;
            }
            if(last<0)throw new IOException("no_audio");
            muxer.stop();
            return output.getStatSize();
        }catch(IllegalArgumentException|IllegalStateException ex){
            throw new IOException("no_audio",ex);
        }finally{
            extractor.release();
            if(muxer!=null)try{muxer.release();}catch(RuntimeException ignored){}
        }
    }
}
