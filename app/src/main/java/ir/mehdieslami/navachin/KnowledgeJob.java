package ir.mehdieslami.navachin;

import android.app.job.*;
import android.content.ComponentName;
import android.content.Context;

/** A single coalesced, network-constrained job. No polling service. */
public final class KnowledgeJob extends JobService {
    static final int ID=5607;
    static void schedule(Context app,long at){
        JobScheduler js=app.getSystemService(JobScheduler.class);
        if(at<=0){js.cancel(ID);return;}
        JobInfo job=new JobInfo.Builder(ID,new ComponentName(app,KnowledgeJob.class))
            .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
            .setMinimumLatency(Math.max(1000L,at-System.currentTimeMillis()))
            .build();
        js.schedule(job);
    }
    @Override public boolean onStartJob(JobParameters params){
        KnowledgeSync.get(this).due(()->jobFinished(params,false));
        return true;
    }
    @Override public boolean onStopJob(JobParameters params){
        KnowledgeSync.get(this).interruptJob();
        return true;
    }
}
