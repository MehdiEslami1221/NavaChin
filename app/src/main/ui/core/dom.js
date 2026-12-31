'use strict';
const appVersionLabel=(()=>{
 try{
  const v=Nava.appVersionName();
  if(typeof v==='string' && /^[0-9]+(?:\.[0-9]+){2}(?:[-.][a-zA-Z0-9.-]+)?$/.test(v))return 'NavaChin '+v;
 }catch(e){}
 return 'NavaChin';
})();
const $=q=>document.querySelector(q), main=$('main'), dialog=$('dialog');

const paths={
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
 heat:'M14 13.6V5a3 3 0 0 0-6 0v8.6a5 5 0 1 0 6 0 M11 9v8m0 0a1 1 0 1 0 .01 0M18 5h2m-2 4h1',
 refresh:'M20 5v6h-6M4 19v-6h6M20 11a8 8 0 0 0-15-3M4 13a8 8 0 0 0 15 3',
 bluetooth:'M6 6l12 12-6 4V2l6 4L6 18',
 home:'M3 10 12 3 21 10V21H15V14H9V21H3Z',
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0M16 16l6 6',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
 down:'M12 3v12m-5-5 5 5 5-5M3 15v2a4 4 0 0 0 4 4h10a4 4 0 0 0 4-4v-2',
 note:'M9 17V5l12-3v12M9 17a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0M21 14a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 11v6M12 7v.2',
 resetMix:'M3 11a9 9 0 1 1 2.4 7M3 5v6h6',
 arrow:'M20 12H4m7-7-7 7 7 7',play:'M6 5.2Q6 2 9 3.8l11 6.7q2.4 1.5 0 3L9 20.2Q6 22 6 18.8Z',heart:'M12 21 3 12C-2 4 7 0 12 6 17 0 26 4 21 12Z',
 close:'M5 5l14 14M5 19 19 5',flash:'M7 8h10v13H7zM9 8V2h6v6M12 14v3'
};
const tabIcons=['home','search','phoneNote','down','note'],icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';');
const get=(k,f=[])=>Store5.has(k)?Store5.read(k):JSON.parse(localStorage.getItem(k)||'null')??f;
Object.assign(paths,{
 settings:'M3 6h7m4 0h7M3 18h3m4 0h11M3 12h12m4 0h2M10 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0M15 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0M6 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 pause:'M8 5v14m8-14v14',check:'M4 13l5 5L20 6',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
 list:'M8 5h13M8 12h13M8 19h13M3 5h.2M3 12h.2M3 19h.2',up:'M12 21V5M5 12l7-7 7 7',star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z'
});
