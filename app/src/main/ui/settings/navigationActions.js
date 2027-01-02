clickHandlers.push(function navigationActions({a,v,i,t,el,e,inSheet,sheetKey}){
 switch(a){
 case 'expandDock':case 'foldDock':toggleDock(a==='foldDock',e.isTrusted&&e.detail===0);break;
 case 'close':if(selectPhone&&$('#phoneRows'))exitSelect();else closeTool();break;
 case 'prefPage':openPref(v);break;
 case 'prefFind':findPref();break;
 case 'profile':settings();break;
 case 'about':about();break;
 case 'rateBazaar':Nava.rateBazaar();break;
 case 'link':Nava.open(['https://instagram.com/mage.code','https://mehdieslami.ir'][i]);break;
 case 'share':Nava.share();break;

 default:return false;
 }
});
