"""Run with JSON_JAR pointing to org.json. The HTTP stream and Android preferences are synthetic."""
from pathlib import Path
import os,subprocess,tempfile
base=Path(__file__).resolve().parents[1]/'app/src/main/java/ir/mehdieslami/navachin'
jar=os.environ['JSON_JAR']
files={
'SystemClock.java':"""package android.os;
public final class SystemClock {public static long elapsedRealtime(){return 2000;}}""",
'SharedPreferences.java':"""package android.content;
public class SharedPreferences {
 public int day,quota,writes;
 public long used;
 public int getInt(String k,int d){return k.equals("day")?day:quota;}
 public long getLong(String k,long d){return used;}
 public SharedPreferences edit(){return this;}
 public SharedPreferences putInt(String k,int n){day=n;return this;}
 public SharedPreferences putLong(String k,long n){used=n;return this;}
 public void apply(){writes++;}
}""",
'Check.java':"""package ir.mehdieslami.navachin;
import java.io.*;
import java.util.*;
import java.util.concurrent.*;
import org.json.*;
import android.content.SharedPreferences;
public class Check {
 static final int MB=1048576;
 static void window(DownloadPolicy.Slots slots,int active,int bytes){
    for(int i=0;i<4;i++)slots.sample(active,true,500,bytes);
 }
 public static void main(String[] args)throws Exception{
    DownloadPolicy.Slots slots=new DownloadPolicy.Slots();
    assert slots.target(0)==3&&slots.target(1)==1&&slots.target(5)==5;
    window(slots,3,2000);assert slots.target(0)==4;
    window(slots,4,2010);assert slots.target(0)==3;
    slots.reset();window(slots,3,2000);window(slots,4,2600);assert slots.target(0)==4;
    window(slots,4,2700);window(slots,4,2680);assert slots.target(0)==5;
    for(int i=0;i<10;i++){slots.error();slots.sample(5,true,500,0);}
    assert slots.target(0)==1&&slots.target(4)==4;
    DownloadPolicy.Sources hosts=new DownloadPolicy.Sources();
    assert !hosts.prefer("a","b",1);
    hosts.record("a",MB,1000,10,true);hosts.record("b",MB,980,11,true);
    assert !hosts.prefer("b","a",12);
    hosts.record("b",MB,400,15,true);assert hosts.prefer("b","a",20);
    hosts.record("b",0,0,21,false);assert hosts.prefer("a","b",22);
    assert !hosts.prefer("a","b",2000000);
    hosts.clear();assert !hosts.prefer("a","b",25);
    TransferMeter meter=new TransferMeter();
    meter.open("one");meter.open("one");meter.open("two");
    meter.sample(0,true,null,3,true);meter.add("one",300);meter.add("one",100);meter.add("two",100);
    assert meter.sample(500,true,null,3,true)==1000;
    meter.close("two");meter.add("one",100);meter.sample(1000,true,null,2,true);
    JSONObject data=new JSONObject(meter.snapshot(true,3));
    assert data.getLong("speed")==200&&data.getLong("peak")==1000&&data.getLong("average")==600;
    assert data.getInt("open")==2&&data.getJSONArray("sources").length()==1;
    assert !meter.snapshot(false,4).contains("one");
    JSONObject end=new JSONObject(meter.summary());
    assert end.getInt("open")==0&&end.getLong("speed")==0&&end.getLong("peak")==1000;
    assert !meter.summary().contains("one");
    for(int i=3;i<55;i++)meter.sample(500*i,true,null,2,false);
    assert new JSONObject(meter.snapshot(false,3)).getJSONArray("points").length()==40;
    SharedPreferences prefs=new SharedPreferences();prefs.quota=1;
    TransferUsage counter=new TransferUsage(prefs);
    ExecutorService pool=Executors.newFixedThreadPool(5);
    List<Future<Integer>> tasks=new ArrayList<>();
    for(int i=0;i<5;i++)tasks.add(pool.submit(()->{
       int total=0;
       byte[] buf=new byte[4091];
       try(InputStream in=new BufferedInputStream(counter.wrap(new ByteArrayInputStream(new byte[MB*2])),65536)){
          for(int n;(n=in.read(buf))>=0;)total+=n;
       }catch(IOException expected){assert expected.getMessage().equals("quota");}
       return total;
    }));
    pool.shutdown();
    int total=0;for(Future<Integer> f:tasks)total+=f.get(8,TimeUnit.SECONDS);
    counter.flush();assert !counter.allowed()&&prefs.used==MB&&total==MB:total+" / "+prefs.used;
    assert prefs.writes<=3:prefs.writes;
    SharedPreferences unbounded=new SharedPreferences();
    TransferUsage noCap=new TransferUsage(unbounded);
    try(InputStream in=noCap.wrap(new ByteArrayInputStream(new byte[MB+129]))){
       assert in.readAllBytes().length==MB+129;
    }
    noCap.flush();assert unbounded.used==MB+129&&unbounded.writes<5;
    System.out.println("Smart probes, rollback, source history, bounded samples, five-stream quota and flush passed.");
 }
}"""}
with tempfile.TemporaryDirectory() as d:
    tmp=Path(d)
    for name,value in files.items():(tmp/name).write_text(value)
    cmd=['javac','-cp',jar,'-d',d]+[str(tmp/k) for k in files]+[str(base/f) for f in ('DownloadPolicy.java','TransferMeter.java','TransferUsage.java')]
    subprocess.run(cmd,check=True)
    subprocess.run(['java','-ea','-cp',d+os.pathsep+jar,'ir.mehdieslami.navachin.Check'],check=True,timeout=18)
