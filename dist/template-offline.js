/* The page template came with calls to its maker's own service (views, music library, error reports).
   This invitation runs on its own, so they are answered here instead of leaving the guest's device.
   Must run before the template's scripts. */
(()=>{'use strict';
const foreign=url=>{try{return /(^|\.)(chungdoi|soloflag)\.com$/.test(new URL(url,location.href).hostname);}catch{return false;}};
const send=window.fetch;
window.fetch=function(input,options){
 const url=typeof input==='string'||input instanceof URL?String(input):input?.url;
 // 404 reads as "nothing there": the template neither retries nor waits.
 return foreign(url)?Promise.resolve(new Response('{}',{status:404,headers:{'Content-Type':'application/json'}})):send.apply(this,arguments);
};
const beacon=navigator.sendBeacon;
if(beacon)navigator.sendBeacon=function(url){return foreign(url)||beacon.apply(navigator,arguments);};
})();
