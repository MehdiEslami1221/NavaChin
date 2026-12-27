package ir.mehdieslami.navachin;

import android.app.Instrumentation;
import android.app.job.JobScheduler;
import android.content.Context;
import android.net.ConnectivityManager;
import android.os.Bundle;
import android.os.SystemClock;
import org.json.JSONObject;

/** Standalone test APK for a fresh isolated preview emulator with all networks disabled. */
public final class DeviceCheck extends Instrumentation {
    @Override public void onCreate(Bundle args){super.onCreate(args);start();}
    @Override public void onStart(){
        Bundle out=new Bundle();
        try {
            Context c=getTargetContext();
            check(c.getPackageName().equals("ir.mehdieslami.navachin.v5preview"));
            check(c.getSystemService(ConnectivityManager.class).getActiveNetwork()==null);
            KnowledgeStore first=new KnowledgeStore(c);
            first.load();
            check(first.version()==0&&first.base.getJSONArray("hosts").length()==34);
            String host=first.base.getJSONArray("hosts").getString(0);
            check(KnowledgePack.host(host)&&!KnowledgePack.host("127.0.0.1"));
            boolean invalid=false;
            try{KnowledgePack.parse("{\"a\":2,\"a\":3}");}catch(Exception expected){invalid=true;}
            check(invalid);
            first.close();
            KnowledgeSync.get(c).attach(null,1);
            long end=SystemClock.elapsedRealtime()+45000;
            do{
                SystemClock.sleep(350);
                KnowledgeStore fresh=new KnowledgeStore(c);
                fresh.load();
                JSONObject state=fresh.snapshot(false);
                boolean good=state.getString("error").equals("offline")&&fresh.meta.optLong("next")>0&&fresh.queue().length()==0;
                fresh.close();
                if(good&&c.getSystemService(JobScheduler.class).getPendingJob(KnowledgeJob.ID)!=null){
                    out.putString("result","PASS: 34 profiles, Android JSON, SQLite reopen, offline boot, empty queue, scheduled job");
                    finish(-1,out);return;
                }
            }while(SystemClock.elapsedRealtime()<end);
            throw new AssertionError("offline status or job missing");
        }catch(Throwable failure){
            out.putString("error",failure.getClass().getName()+" at "+failure.getStackTrace()[0]);
            finish(0,out);
        }
    }
    private static void check(boolean ok){if(!ok)throw new AssertionError("device check");}
}
