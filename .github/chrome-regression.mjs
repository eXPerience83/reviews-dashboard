import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import {pathToFileURL} from "node:url";
import {spawn} from "node:child_process";
import {buildArtifacts, verifyHashedScripts} from "../scripts/build_store_generator.mjs";
// Regression harness derived from the verified r52 Windows Chrome preflight.
// Only checked-in fictional demo data; no API credentials or live requests.
const root=process.cwd();
const {generator, fingerprint} = buildArtifacts();
assert.equal((await fs.readFile(path.join(root,"generar_dashboard.html"),"utf8")).replace(/\r\n/g,"\n"),generator,"checked-in generator matches current sources");
const requiredNotice=(await fs.readFile(path.join(root,"NOTICE"),"utf8")).trim();
const tmp=await fs.mkdtemp(path.join(process.env.RUNNER_TEMP,"chrome-acceptance-"));
const downloads=path.join(tmp,"downloads");await fs.mkdir(downloads);
const received=path.join(tmp,"received");await fs.mkdir(received);let downloadIndex=0;
const exe=process.env.CHROMEDRIVER_EXE;
assert(exe,"ChromeDriver executable not found");
const proc=spawn(exe,["--port=9515","--allowed-ips=127.0.0.1"],{stdio:"ignore",windowsHide:true});
let sid, phase="driver startup";
const delay=ms=>new Promise(r=>setTimeout(r,ms));
async function wait(fn,label,ms=12000){const end=Date.now()+ms;while(Date.now()<end){const v=await fn();if(v)return v;await delay(200);}throw Error("Timeout: "+label);}
async function request(method,endpoint,body,timeoutMs=20000){
 const res=await fetch("http://127.0.0.1:9515"+endpoint,{method,...(body===undefined?{}:{headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}),signal:AbortSignal.timeout(timeoutMs)});
 const data=await res.json();if(!res.ok||data.value?.error)throw Error(endpoint+": "+(data.value?.error||res.status));return data.value;
}
const call=(method,endpoint,body)=>request(method,"/session/"+sid+endpoint,body);
const js=(script,...args)=>call("POST","/execute/sync",{script,args});
const cdp=(cmd,params)=>call("POST","/goog/cdp/execute",{cmd,params});
const click=selector=>js("const e=document.querySelector(arguments[0]);if(!e||e.disabled)throw Error('control unavailable');e.click()",selector);
async function nativeClick(selector){
 // WebDriver's edge scrolling may put a control underneath the sticky tabs.
 // Center it as a user could by scrolling; retain the real pointer click.
 await js("document.querySelector(arguments[0]).scrollIntoView({block:'center',inline:'center',behavior:'instant'})",selector);
 const hit=()=>js("const e=document.querySelector(arguments[0]);const r=e.getBoundingClientRect();const x=(Math.max(0,r.left)+Math.min(innerWidth,r.right))/2,y=(Math.max(0,r.top)+Math.min(innerHeight,r.bottom))/2;const top=document.elementFromPoint(x,y);return {reachable:!!top&&e.contains(top)&&!e.disabled,blocker:top?.tagName||'NONE',sticky:!!top?.closest('.tabs')}",selector);
 try{
   await wait(async()=>(await hit()).reachable,"click target "+selector,3000);
   const e=await call("POST","/element",{using:"css selector",value:selector});
   await call("POST","/element/"+e["element-6066-11e4-a52e-4f735466cecf"]+"/click",{});
 }catch(error){
   console.error("CLICK_TARGET",selector,JSON.stringify(await hit()));
   throw error;
 }
}
const select=(selector,value)=>js("const e=document.querySelector(arguments[0]);e.value=arguments[1];if(e.value!==arguments[1])throw Error('option missing');e.dispatchEvent(new Event('change',{bubbles:true}));",selector,value);
const text=selector=>js("return document.querySelector(arguments[0])?.textContent?.trim()||''",selector);
const ready=selector=>js("const e=document.querySelector(arguments[0]);return !!e&&!e.disabled",selector);
async function file(selector,filename){
 const e=await call("POST","/element",{using:"css selector",value:selector});
 const id=e["element-6066-11e4-a52e-4f735466cecf"];
 await call("POST","/element/"+id+"/value",{text:filename,value:[filename]});
}
const demo=name=>path.join(root,"docs","demo",name);
async function navigate(filename){assert(verifyHashedScripts(await fs.readFile(filename,"utf8")),"CSP hashes cover executable scripts");await call("POST","/url",{url:pathToFileURL(filename).href});await wait(()=>js("return !!document.querySelector('#release-footer')?.innerText.trim()"),"release metadata ready");assert.equal(await js("return location.protocol"),"file:");const footer=await js("return document.querySelector('footer')?.innerText||''");assert(footer.includes(requiredNotice),"required copyright notice visible in footer");assert(footer.includes("PolyForm Noncommercial License 1.0.0"),"software license retained");assert(!footer.includes("CC BY 4.0")&&!footer.includes("CC BY 3.0 DE"),"data credits not in compact footer");const generator=await js("return !!document.querySelector('#generator-about')");if(generator){await click("#generator-about summary");}else{await click("#footer-about");assert(await js("return document.activeElement?.dataset.tab==='info'&&!document.querySelector('[data-panel=info]').hidden"));}const about=await js("return document.querySelector('#generator-about,[data-panel=info]').innerText");assert(about.includes("CC BY 4.0")&&about.includes("CC BY 3.0 DE"),"independent data notices accessible in About");assert(await js("return ['release.apifyNotice','release.googleNotice','release.privacyNotice'].every(k=>!!document.querySelector('[data-i18n=\"'+k+'\"]')?.innerText.trim())&&!!document.querySelector('#info-fingerprint')?.innerText&&!!document.querySelector('#info-changes li')&&!!document.querySelector('a[href=\"https://github.com/eXPerience83/reviews-dashboard/blob/main/CHANGELOG.md\"]')"),"complete About content available offline");if(generator){await click("#generator-about summary");}else{await click('[data-tab="summary"]');}assert.equal(await js("return ReleaseMetadata.METADATA.fingerprint"),fingerprint);console.log("VISIBLE_NOTICES_PASS");}
async function download(action,extension){
 // Isolate each download so repeated filenames and pending files cannot collide.
 const index=++downloadIndex;
 const directory=path.join(downloads,String(index));await fs.mkdir(directory);
 await cdp("Browser.setDownloadBehavior",{behavior:"allow",downloadPath:directory});
 await action();
 let name;
 try{
   name=await wait(async()=>{const names=await fs.readdir(directory);return names.find(x=>x.endsWith(extension)&&!x.endsWith(".crdownload"));},"download "+extension,30000);
 }catch(error){
   const entries=await fs.readdir(directory);
   console.error("DOWNLOAD_TIMEOUT",index,extension,"files",entries.length,"partial",entries.filter(x=>x.endsWith(".crdownload")).length);
   await logCheck();
   throw error;
 }
 const dest=path.join(received,String(index)+"-"+name);await fs.rename(path.join(directory,name),dest);return dest;
}
async function check(total,ana,pablo){
 await wait(async()=>await text("[data-review-filter='computable'] strong")===String(total),"KPI "+total);
 const rows=await js("return [...document.querySelectorAll('#ranking-table tbody tr')].map(r=>[r.cells[1]?.querySelector('.small')?.textContent,r.cells[2]?.textContent?.trim()]).sort()");
 assert.deepEqual(rows,[["ana",String(ana)],["carlos","1"],["pablo",String(pablo)]]);
}
async function setAll(){await wait(()=>ready("#period-select"),"period selector");await select("#period-select","all");}
async function newTab(){const tab=await call("POST","/window/new",{type:"tab"});await call("POST","/window",{handle:tab.handle});await cdp("Browser.setDownloadBehavior",{behavior:"allow",downloadPath:downloads});await offline();}
async function offline(){await cdp("Network.enable",{});await cdp("Network.emulateNetworkConditions",{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});}
async function logCheck(){
 const browser=await call("POST","/log",{type:"browser"});
 const perf=await call("POST","/log",{type:"performance"});
 const external=perf.map(x=>JSON.parse(x.message).message).filter(x=>x.method==="Network.requestWillBeSent"&&/^https?:/i.test(x.params.request.url));
 const severe=browser.filter(x=>x.level==="SEVERE");
 console.log("BROWSER_ERRORS",severe.length,"HTTP_REQUESTS",external.length);
 // Only synthetic fixture errors. Do not output raw browser logs or URLs.
 assert.equal(severe.length,0);assert.equal(external.length,0);
}
try {
 await wait(async()=>{try{return (await request("GET","/status",undefined,2000)).ready===true;}catch{return false;}},"driver startup",30000);
 phase="Chrome session startup";
 // Cold Windows runners can take longer to launch Chrome than an ordinary WebDriver command.
 const session=await request("POST","/session",{capabilities:{alwaysMatch:{browserName:"chrome",unhandledPromptBehavior:"ignore","goog:chromeOptions":{args:["--headless=new","--disable-background-networking","--disable-sync","--no-first-run","--window-size=1440,1000"],prefs:{"download.default_directory":downloads,"download.prompt_for_download":false,"download.directory_upgrade":true}},"goog:loggingPrefs":{browser:"ALL",performance:"ALL"}}}},90000);
 sid=session.sessionId;console.log("CHROME",session.capabilities.browserVersion,"PLATFORM",session.capabilities.platformName,"CANDIDATE",process.env.GITHUB_SHA ?? "local");
 phase="Chrome offline setup";
 await cdp("Browser.setDownloadBehavior",{behavior:"allow",downloadPath:downloads});
 await offline();



 // #52 preflight: verify Chrome's actual Intl support before enabling UI locales.
 phase="regional locale Intl preflight";
 const regional=await js("return arguments[0].map(tag=>{const number=new Intl.NumberFormat(tag);const date=new Intl.DateTimeFormat(tag,{timeZone:'Europe/Madrid',year:'numeric',month:'long',day:'numeric'});return {tag,canonical:Intl.getCanonicalLocales(tag)[0],numberSupported:Intl.NumberFormat.supportedLocalesOf([tag]).length===1,dateSupported:Intl.DateTimeFormat.supportedLocalesOf([tag]).length===1,numberLocale:number.resolvedOptions().locale,dateLocale:date.resolvedOptions().locale,number:number.format(1234.5),date:date.format(new Date('2026-03-29T12:00:00Z')),timeZone:date.resolvedOptions().timeZone}})",["ca-ES-valencia","ca-ES","eu-ES","gl-ES"]);
 for(const entry of regional){assert.equal(entry.canonical,entry.tag);assert.equal(entry.timeZone,"Europe/Madrid");assert(entry.number&&entry.date);}
 console.log("REGIONAL_INTL_PREFLIGHT",JSON.stringify(regional));
 const gen=path.join(root,"generar_dashboard.html");
 const locs=["es-ES","en","fr-FR","de-DE","pt-PT","it-IT","ca-ES-valencia","ca-ES","eu-ES","gl-ES"];
 const kpiKeys=["kpi.googleTotal","kpi.googleScore","kpi.periodReviews","kpi.periodRating","kpi.storeGoal","identified","unidentified","kpi.exclusions","kpi.low","kpi.audit"];
 async function kpiCheck(google=false) {
   const state=await js("return {rows:[...document.querySelectorAll('#summary-grid .summary-row')].map(e=>e.children.length),labels:[...document.querySelectorAll('#summary-grid .kpi-label')].map(e=>e.textContent),expected:arguments[0].map(k=>DashboardI18n.t(document.querySelector('#locale-select').value,k)),values:[...document.querySelectorAll('#summary-grid .kpi strong')].map(e=>e.textContent),overflow:[...document.querySelectorAll('#summary-grid .kpi, #summary-grid .kpi-link')].some(e=>e.scrollWidth>e.clientWidth+1),width:document.querySelector('#summary-grid').getBoundingClientRect().right,viewport:innerWidth}",kpiKeys);
   assert.deepEqual(state.rows,[5,5]);assert.deepEqual(state.labels,state.expected);assert.equal(state.overflow,false);assert(state.width<=state.viewport+1);
   if(!google)assert.deepEqual(state.values.slice(0,2),["—","—"]);
   else assert.deepEqual(state.values.slice(0,2),["1234","4,50★"]);
   assert(await js("return document.documentElement.lang===(document.querySelector('#locale-select').value==='en'?'en-GB':document.querySelector('#locale-select').value)"));
 }
 async function responsive(google=false) {
   for(const width of [1440,1024,800,390]){
     await cdp("Emulation.setDeviceMetricsOverride",{width,height:1000,deviceScaleFactor:1,mobile:false});
     await kpiCheck(google);
     const columns=await js("return [...document.querySelectorAll('#summary-grid .summary-row')].map(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length)");
     assert.deepEqual(columns,width<=480?[1,1]:width<=900?[2,2]:[5,5]);
     console.log("KPI_RESPONSIVE_PASS",width,google?"global":"unavailable");
   }
   await cdp("Emulation.setDeviceMetricsOverride",{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
 }
 async function reviewCount(expected) {
   const result=await js("return {n:document.querySelector('#reviews-table tbody td.empty')?0:document.querySelectorAll('#reviews-table tbody tr').length,period:document.querySelector('#period-select').value,visible:!document.querySelector('[data-panel=reviews]').hidden}");
   assert.equal(result.n,expected);assert.equal(result.period,"all");assert.equal(result.visible,true);
 }
 async function drillDown() {
   const counts={computable:5,identified:2,unidentified:2,excluded_all:3,low:2,audit:0};
   for(const [filter,count] of Object.entries(counts)) {
     await tab("reviews");await put("#review-search","synthetic-no-match");
     await tab("summary");const selector="[data-review-filter='"+filter+"']";
     assert.equal(await text(selector+" strong"),String(count));
     await nativeClick(selector);
     assert(await js("return document.querySelector('#review-filter').value===arguments[0]&&document.querySelector('#review-search').value===''&&document.activeElement.id==='review-filter'",filter));
     await reviewCount(count);
   }
   await tab("reviews");
   for(const [filter,count] of Object.entries({excluded_edited:1,multiple:1,excluded_other:1,outside_ranking:0,excluded_all:3})){
     await select("#review-filter",filter);await reviewCount(count);
     console.log("EXCLUSION_FILTER_PASS",filter,count);
   }
   
   await tab("summary");
   console.log("KPI_DRILLDOWN_PASS",Object.keys(counts).length);
 }
 const put=(sel,value)=>js("const e=document.querySelector(arguments[0]);e.value=arguments[1];e.dispatchEvent(new Event('input',{bubbles:true}));",sel,value);
 const confirm=()=>wait(async()=>{try{await call("POST","/alert/accept",{});return true;}catch{return false;}},"confirmation");
 const tab=name=>click('[data-tab="'+name+'"]');
 const readJson=async f=>JSON.parse(await fs.readFile(f,"utf8"));
 async function verifyJpg(filename){const data=await fs.readFile(filename);assert(data.length>1000);assert.equal(data.readUInt16BE(0),0xffd8);assert.equal(data.readUInt16BE(data.length-2),0xffd9);}

 const embedded=async f=>{const html=await fs.readFile(f,"utf8");return JSON.parse(html.match(/<script id="dashboard-data" type="application\/json">([\s\S]*?)<\/script>/)[1]);};
 const exportConfig=async()=>{await tab("config");return readJson(await download(()=>nativeClick("#config-export"),".json"));};
 const comparableConfig=cfg=>{const c=structuredClone(cfg);assert(Number.isFinite(Date.parse(c.metadata?.exported_at)),"valid export timestamp");delete c.metadata.exported_at;return c;};
 const getPerson=(cfg,id)=>cfg.salespeople.find(p=>p.id===id);
 const assertPayload=(p,count)=>{assert.equal(p.reviews.length,count);assert.equal(p.reviews.find(r=>r.reviewId==="demo-fictional-review-2").stars,4);};
 async function verifyMetrics(count,ana,pablo){await setAll();await check(count,ana,pablo);}
 phase="demo generation and wrong configuration rejection";
 await navigate(gen);assert.equal(await js("return ReleaseMetadata.METADATA.fingerprint"),fingerprint);
 phase="local logo raster decoding";
 const raster=await call("POST","/execute/async",{script:"const done=arguments[arguments.length-1];(async()=>{const c=document.createElement('canvas');c.width=800;c.height=400;const ctx=c.getContext('2d');ctx.fillStyle='#336699';ctx.fillRect(0,0,800,400);const result=[];for(const type of ['image/png','image/jpeg']){const blob=await new Promise(r=>c.toBlob(r,type));const url=await ConfigCodec.normalizeLogoFile(blob);const decoded=await ConfigCodec.decodeLogoDataUrl(url);result.push({type,width:decoded?.width,height:decoded?.height,png:url.startsWith('data:image/png;base64,')});}let rejected=false;try{await ConfigCodec.normalizeLogoFile(new Blob(['<svg>'+ ' '.repeat(30)],{type:'image/png'}));}catch{rejected=true;}done({result,rejected});})().catch(e=>done({error:String(e)}));",args:[]});
 assert.deepEqual(raster,{result:[{type:"image/png",width:512,height:256,png:true},{type:"image/jpeg",width:512,height:256,png:true}],rejected:true});
 console.log("LOGO_RASTER_DECODE_PASS");
 phase="demo generation and wrong configuration rejection";
 for(const entry of regional){
   await select("#generator-locale",entry.tag);
   assert(await js("return document.documentElement.lang===arguments[0]&&DashboardI18n.formatLocale(arguments[0])===arguments[1]",entry.tag,entry.numberSupported&&entry.dateSupported?entry.tag:"es-ES"));
   assert(await js("return DashboardI18n.keys.every(key=>DashboardI18n.t(arguments[0],key)!==key)",entry.tag));
 }
 await select("#generator-locale","es-ES");
 await file("#review-files",demo("reviews.jsonl"));await wait(()=>ready("#generate-button"),"demo import");
 const wrong=path.join(tmp,"wrong-config.json");
 const cfg=await readJson(demo("config.json"));await fs.writeFile(wrong,JSON.stringify({...cfg,store:{id:"demo-other-store",title:"Otra tienda ficticia"}}));
 await file("#config-file",wrong);await wait(async()=>!(await ready("#generate-button")),"wrong config blocked");
 await file("#config-file",demo("config.json"));await wait(()=>ready("#generate-button"),"correct config");
 phase="generator local logo upload and reset";
 assert(await js("const e=document.querySelector('#logo-remove');return e.hidden&&e.disabled&&getComputedStyle(e).display==='none'"),"remove control hidden without logo");
 const logoFile=path.join(tmp,"synthetic-logo.png");
 await fs.writeFile(logoFile,Buffer.from("iVBORw0KGgoAAAANSUhEUgAAACAAAAAQCAIAAAD4YuoOAAAAIElEQVR4nGM87NDAQEvARFPTRy0YtWDUglELRi2gEgAAjwQBo+YyD88AAAAASUVORK5CYII=","base64"));
 await file("#logo-file",logoFile);await wait(()=>ready("#logo-remove"),"logo preview");
 assert(await js("return !document.querySelector('#logo-preview').hidden&&document.querySelector('#logo-preview').width===32&&document.querySelector('#logo-preview').height===16"));
 assert(await js("const e=document.querySelector('#logo-remove');return !e.hidden&&!e.disabled&&getComputedStyle(e).display!=='none'"),"remove control visible with logo");
 const branded=await download(()=>click("#generate-button"),".html");assert((await embedded(branded)).config.logo_data_url.startsWith("data:image/png;base64,"));
 await js("document.querySelector('#logo-remove').focus()");await click("#logo-remove");assert(await js("const e=document.querySelector('#logo-remove');return document.querySelector('#logo-preview').hidden&&e.hidden&&e.disabled&&getComputedStyle(e).display==='none'&&document.activeElement===document.querySelector('#logo-file')"),"remove hides control and returns focus to file input");
 const brandedConfig=path.join(tmp,"branded-generator-config.json");await fs.writeFile(brandedConfig,JSON.stringify((await embedded(branded)).config));
 await file("#config-file",brandedConfig);await wait(()=>ready("#logo-remove"),"imported logo control ready");assert(await js("const e=document.querySelector('#logo-remove');return !e.hidden&&getComputedStyle(e).display!=='none'"));
 await file("#config-file",demo("config.json"));await wait(()=>ready("#generate-button"),"unbranded config restored");assert(await js("const e=document.querySelector('#logo-remove');return e.hidden&&e.disabled&&getComputedStyle(e).display==='none'"));
 phase="demo generation and wrong configuration rejection";
 await logCheck();
 const initial=await download(()=>click("#generate-button"),".html");assertPayload(await embedded(initial),7);assert.equal((await embedded(initial)).config.logo_data_url,undefined);
 phase="dashboard local logo preview, persistence and reset";
 await newTab();await navigate(branded);assert(await js("return !document.querySelector('#brand-logo').hidden&&document.querySelector('#brand-mark').hidden"));
 await tab("ranking");const brandedJpg=await download(()=>nativeClick("#ranking-export"),".jpg");await verifyJpg(brandedJpg);
 const logoPixel=await call("POST","/execute/async",{script:"const done=arguments[arguments.length-1];(async()=>{const bytes=Uint8Array.from(atob(arguments[0]),c=>c.charCodeAt(0));const bitmap=await createImageBitmap(new Blob([bytes],{type:'image/jpeg'}));const canvas=document.createElement('canvas');canvas.width=bitmap.width;canvas.height=bitmap.height;const ctx=canvas.getContext('2d');ctx.drawImage(bitmap,0,0);bitmap.close();done(Array.from(ctx.getImageData(80,55,1,1).data));})().catch(e=>done({error:String(e)}));",args:[(await fs.readFile(brandedJpg)).toString("base64")]});
 assert(Array.isArray(logoPixel)&&Math.abs(logoPixel[0]-195)<30&&Math.abs(logoPixel[1]-64)<30&&Math.abs(logoPixel[2]-128)<30,"branded ranking includes synthetic logo pixels");
 await tab("config");
 await js("document.querySelector('#theme-select').focus()");
 await call("POST","/actions",{actions:[{type:"key",id:"logo-keyboard",actions:[{type:"keyDown",value:"\uE004"},{type:"keyUp",value:"\uE004"}]}]});
 assert(await js("const e=document.querySelector('#logo-file');const r=e.getBoundingClientRect();const s=getComputedStyle(e);return document.activeElement===e&&e.matches(':focus-visible')&&r.width>1&&r.height>1&&s.clip==='auto'&&s.outlineStyle!=='none'"),"native logo file input has visible keyboard focus");
 await file("#logo-file",logoFile);await wait(()=>ready("#logo-remove"),"dashboard logo preview");
 await click("#logo-remove");await click("#apply-config");assert(await js("return document.querySelector('#brand-logo').hidden&&!document.querySelector('#brand-mark').hidden"));
 await file("#logo-file",logoFile);await wait(()=>ready("#logo-remove"),"dashboard replacement logo");await click("#apply-config");
 const logoCfg=await exportConfig();assert(logoCfg.logo_data_url.startsWith("data:image/png;base64,"));
 const logoSaved=await download(()=>click("#dashboard-save"),".html");await click("#dashboard-save-confirm");assert.equal((await embedded(logoSaved)).config.logo_data_url,logoCfg.logo_data_url);
 await tab("update");const logoBackup=await download(()=>nativeClick("#backup-export"),".json");assert.equal((await readJson(logoBackup)).payload.config.logo_data_url,logoCfg.logo_data_url);
 await newTab();await navigate(gen);await file("#backup-file",logoBackup);await wait(()=>ready("#restore-backup"),"logo restore available");const logoRestored=await download(async()=>{await click("#restore-backup");await confirm();},".html");assert.equal((await embedded(logoRestored)).config.logo_data_url,logoCfg.logo_data_url);
 await newTab();await navigate(logoRestored);assert(await js("return !document.querySelector('#brand-logo').hidden"));
 console.log("LOGO_PORTABILITY_PASS");
 phase="logo isolation across distinct store selection identities";
 await newTab();await navigate(gen);
 const ambiguousStores=path.join(tmp,"synthetic-logo-store-isolation.jsonl");
 const identityRows=[
   {storeId:"demo-shared-local-id",title:"Synthetic local-only store",reviewId:"demo-logo-isolation-1",publishedAtDate:"2026-11-10T12:00:00.000Z",scrapedAt:"2026-11-28T12:00:00.000Z",stars:5,text:"Synthetic fixture"},
   {storeId:"demo-shared-local-id",placeId:"demo-fictional-place-id",title:"Synthetic stable store",reviewId:"demo-logo-isolation-2",publishedAtDate:"2026-11-10T12:00:00.000Z",scrapedAt:"2026-11-28T12:00:00.000Z",stars:5,text:"Synthetic fixture"},
 ];
 await fs.writeFile(ambiguousStores,identityRows.map(row=>JSON.stringify(row)).join("\n")+"\n");
 await file("#review-files",ambiguousStores);
 await wait(()=>js("return document.querySelectorAll('#store-selector option').length===3"),"two distinct store identities");
 const storeKeys=await js("return Array.from(document.querySelector('#store-selector').options).map(o=>o.value).filter(Boolean)");
 assert.equal(storeKeys.length,2);
 assert(storeKeys.includes("id:demo-shared-local-id")&&storeKeys.includes("placeId:demo-fictional-place-id"));
 assert(await js("return ConfigCodec.sameStoreIdentity({id:'demo-shared-local-id'},{id:'demo-shared-local-id',placeId:'demo-fictional-place-id'})"),"legacy identity match would carry logo");
 await select("#store-selector","id:demo-shared-local-id");await wait(()=>ready("#generate-button"),"local store selected");
 await file("#logo-file",logoFile);await wait(()=>ready("#logo-remove"),"first store logo preview");
 const isolatedA=await download(()=>click("#generate-button"),".html");assert((await embedded(isolatedA)).config.logo_data_url);
 await select("#store-selector","placeId:demo-fictional-place-id");await wait(()=>ready("#generate-button"),"stable store selected");
 assert(await js("return document.querySelector('#logo-preview').hidden&&document.querySelector('#logo-remove').hidden&&document.querySelector('#logo-remove').disabled"),"logo draft cleared when store key changes");
 const isolatedB=await download(()=>click("#generate-button"),".html");const bPayload=await embedded(isolatedB);assert.equal(bPayload.store.placeId,"demo-fictional-place-id");assert.equal(bPayload.config.logo_data_url,undefined);
 await select("#store-selector","id:demo-shared-local-id");assert(await js("return document.querySelector('#logo-preview').hidden"),"old logo draft not revived");
 console.log("LOGO_STORE_ISOLATION_PASS");
 phase="demo initial and localized UI";await newTab();await navigate(initial);assert(await js("return document.querySelector('#period-select').value===DashboardAnalytics.DEFAULT_PERIOD_ID"));await verifyMetrics(5,1,0);
 for(const locale of locs){
   await tab("config");await select("#locale-select",locale);await click("#apply-config");await verifyMetrics(5,1,0);
   await kpiCheck();
   await tab("ranking");const localizedJpg=await download(()=>nativeClick("#ranking-export"),".jpg");await verifyJpg(localizedJpg);
   await tab("info");assert.equal(await js("return document.querySelector('#info-changes').children.length")>0,true);assert(await js("return !document.querySelector('#info-change-history')&&document.querySelector('#info-changes').children.length===ReleaseMetadata.METADATA.changes.length"));
   assert(await js("return document.querySelector('#apply-config').classList.contains('primary')&&!document.querySelector('#config-export').classList.contains('primary')"));
   console.log("KPI_LOCALE_PASS",locale);
   for(const name of ["summary","ranking","reviews","alerts","update","config","info"]){await tab(name);assert(await js("return !document.querySelector('[data-panel=\""+name+"\"]').hidden"));}
   await logCheck();
 }
 // Exercise portable language preferences on each of the four new locales.
 for(const {tag} of regional){
   phase="regional persistence: "+tag;
   await tab("config");await select("#locale-select",tag);await click("#apply-config");
   assert.equal((await exportConfig()).ui_locale,tag);
   await tab("update");
   const regionalBackup=await download(()=>nativeClick("#backup-export"),".json");
   const regionalPayload=(await readJson(regionalBackup)).payload;assert.equal(regionalPayload.config.ui_locale,tag);assertPayload(regionalPayload,7);
   const regionalHtml=await download(()=>nativeClick("#dashboard-save"),".html");await click("#dashboard-save-confirm");
   assert.equal((await embedded(regionalHtml)).config.ui_locale,tag);
   const originalHandle=await call("GET","/window");
   await newTab();await navigate(regionalHtml);await verifyMetrics(5,1,0);assert(await js("return document.documentElement.lang===arguments[0]",tag));
   await call("DELETE","/window");await call("POST","/window",{handle:originalHandle});
   await newTab();await navigate(gen);await file("#backup-file",regionalBackup);await wait(()=>ready("#restore-backup"),"regional restore");
   const regionalRestored=await download(async()=>{await nativeClick("#restore-backup");await confirm();},".html");
   assert.equal((await embedded(regionalRestored)).config.ui_locale,tag);
   await navigate(regionalRestored);await verifyMetrics(5,1,0);assert(await js("return document.documentElement.lang===arguments[0]",tag));
   await logCheck();await call("DELETE","/window");await call("POST","/window",{handle:originalHandle});
   console.log("REGIONAL_PERSISTENCE_PASS",tag);
 }
 await tab("config");await select("#locale-select","es-ES");await click("#apply-config");
 await responsive();
 await drillDown();
 phase="all themes";
 for(const theme of ["blue","yellow","green","warm-orange","violet"]){
   phase="all themes: "+theme;
   await tab("config");await select("#theme-select",theme);await click("#apply-config");
   await verifyMetrics(5,1,0);assert.equal((await exportConfig()).theme_id??"blue",theme);
   await tab("ranking");await verifyJpg(await download(()=>nativeClick("#ranking-export"),".jpg"));
   await logCheck();
 }
 await tab("config");await select("#theme-select","blue");await click("#apply-config");
 await tab("update");assert(await js("const a=document.querySelector('[for=update-file]').getBoundingClientRect(),b=document.querySelector('[for=history-files]').getBoundingClientRect();return b.top-a.bottom>=7"));
 console.log("UPDATE_BUTTON_GAP_PASS");
 await tab("ranking");const jpg=await download(()=>nativeClick("#ranking-export"),".jpg");await verifyJpg(jpg);
 phase="discard and apply update";await tab("update");await file("#update-file",demo("update.jsonl"));await wait(()=>ready("#update-apply"),"preview");
 await verifyMetrics(5,1,0);await click("#update-discard");await verifyMetrics(5,1,0);
 await file("#update-file",demo("update.jsonl"));await wait(()=>ready("#update-apply"),"preview again");await click("#update-apply");await verifyMetrics(6,1,1);
 phase="history";await tab("update");await file("#history-files",demo("history.jsonl"));await wait(()=>ready("#update-apply"),"history preview");await click("#update-apply");await verifyMetrics(7,2,1);
 const observation=await download(()=>click("#reviews-export"),".jsonl");assert.equal((await fs.readFile(observation,"utf8")).trim().split("\n").length,2);
 const backup=await download(()=>click("#backup-export"),".json");assertPayload((await readJson(backup)).payload,9);
 phase="theme fallback and wrong store config";
 await tab("config");await file("#config-import",wrong);await wait(async()=>await js("return document.querySelector('#config-status').classList.contains('error')")&&await ready("#config-import"),"wrong config rejected");
 assert.equal((await exportConfig()).store.id,cfg.store.id);
 for(const theme of [undefined,"unsupported-demo-theme"]){
  const fallback=path.join(tmp,"fallback-"+(theme||"absent")+".json");
  await fs.writeFile(fallback,JSON.stringify({...cfg,theme_id:theme}));
  await file("#config-import",fallback);
  await confirm();
  await wait(async()=>await ready("#config-import")&&await js("return !document.querySelector('#config-status').classList.contains('error')"),"fallback config processed");
  const imported=await exportConfig();
  assert.equal(imported.theme_id??"blue","blue");
  console.log("THEME_FALLBACK_PASS",theme??"absent");
  assert.equal(await js("return document.querySelector('#theme-select').value"),"blue");
  await verifyMetrics(7,2,1);
 }
 phase="goals and commercial actions";await tab("config");
 await put("#store-goal","240");await put("#default-person-goal","24");
 await put('tr[data-person="ana"] [data-field="aliases"]',"ana, anita");
 await click('tr[data-person="pablo"] [data-field="ranking"]');
 await select("#theme-select","violet");await click("#apply-config");
 let edited=await exportConfig();assert.equal(edited.goals.store_reviews_per_month,240);assert.equal(edited.goals.salesperson_default_reviews_per_month,24);
 assert(getPerson(edited,"ana").aliases.includes("anita"));assert.equal(getPerson(edited,"pablo").show_in_ranking,false);assert.equal(edited.theme_id,"violet");
 await click('tr[data-person="ana"] [data-action="ignore-person"]');edited=await exportConfig();assert.equal(getPerson(edited,"ana").status,"ignored");
 await click('tr[data-person="ana"] [data-action="reactivate-person"]');edited=await exportConfig();assert.equal(getPerson(edited,"ana").status,"active");
 await select('tr[data-person="pablo"] [data-field="merge-target"]',"carlos");
 await click('tr[data-person="pablo"] [data-action="merge-person"]');edited=await exportConfig();assert.equal(getPerson(edited,"pablo").merged_into,"carlos");assert.equal(getPerson(edited,"marta").status,"ignored");
 await logCheck();
 phase="portable state";
 await tab("update");const finalBackup=await download(()=>click("#backup-export"),".json");const p=(await readJson(finalBackup)).payload;assertPayload(p,9);assert.equal(getPerson(p.config,"pablo").merged_into,"carlos");
 const saved=await download(()=>click("#dashboard-save"),".html");await click("#dashboard-save-confirm");assertPayload(await embedded(saved),9);
 for(let i=0;i<2;i++){await newTab();await navigate(saved);await setAll();assert.equal(await text("[data-review-filter='computable'] strong"),"7");assert.deepEqual(comparableConfig(await exportConfig()),comparableConfig(edited));assert.equal(await js("return ReleaseMetadata.METADATA.fingerprint"),fingerprint);await logCheck();}
 phase="restore";await newTab();await navigate(gen);await file("#backup-file",finalBackup);await wait(()=>ready("#restore-backup"),"restore available");
 const restored=await download(async()=>{await click("#restore-backup");await confirm();},".html");assertPayload(await embedded(restored),9);await logCheck();
 await newTab();await navigate(restored);await setAll();assert.equal(await text("[data-review-filter='computable'] strong"),"7");assert.deepEqual(comparableConfig(await exportConfig()),comparableConfig(edited));await logCheck();
 phase="optional Google context";
 await newTab();await navigate(gen);
 const google=path.join(tmp,"demo-google-context.jsonl");
 const rows=(await fs.readFile(demo("reviews.jsonl"),"utf8")).trim().split("\n").map(line=>({...JSON.parse(line),reviewsCount:1234,totalScore:4.5}));
 await fs.writeFile(google,rows.map(row=>JSON.stringify(row)).join("\n")+"\n");
 await file("#review-files",google);await wait(()=>ready("#generate-button"),"synthetic Google context");
 await file("#config-file",demo("config.json"));await wait(()=>ready("#generate-button"),"synthetic Google config");
 const withGoogle=await download(()=>click("#generate-button"),".html");await newTab();await navigate(withGoogle);await verifyMetrics(5,1,0);await responsive(true);await select("#period-select",await js("return DashboardAnalytics.DEFAULT_PERIOD_ID"));await kpiCheck(true);await setAll();await tab("ranking");const googleJpg=await download(()=>nativeClick("#ranking-export"),".jpg");await verifyJpg(googleJpg);await logCheck();

 // #13: verify dynamic controls and attribution without changing earlier metrics.
 // Keep the new attribution fixture independent of the earlier metrics checks.
 phase="dynamic form and attribution baseline";
 const correctionFile=path.join(tmp,"demo-attribution.jsonl");
 const correctionRows=rows.map(row=>row.reviewId==="demo-fictional-review-4"
   ? {...row,reviewId:"demo\ra",text:"Comentario ficticio lunetademo."}
   : row);
 const extraReview={...correctionRows.find(row=>row.reviewId==="demo\ra"),
   reviewId:"demo\na",text:"Comentario ficticio lucerodemo."};
 correctionRows.push(extraReview);
 await fs.writeFile(correctionFile,correctionRows.map(row=>JSON.stringify(row)).join("\n")+"\n");
 await newTab();await navigate(gen);
 await file("#review-files",correctionFile);await wait(()=>ready("#generate-button"),"attribution fixture");
 await file("#config-file",demo("config.json"));await wait(()=>ready("#generate-button"),"attribution config");
 const correctionHtml=await download(()=>click("#generate-button"),".html");
 const originalIds=(await embedded(correctionHtml)).reviews.map(row=>row.reviewId);
 assert(originalIds.includes("demo\ra")&&originalIds.includes("demo\na"));
 await newTab();await navigate(correctionHtml);await setAll();
 assert.equal(await text("[data-review-filter='computable'] strong"),"6");
 await tab("reviews");
 const baseline=await js("const fields=[...document.querySelectorAll('#reviews-table [data-assign-person],#reviews-table [data-assign-alias],#reviews-table [data-new-person],#config-table [data-field]')];const ids=[...document.querySelectorAll('[id]')].map(e=>e.id);return {fields:fields.length,withoutId:fields.filter(e=>!e.id).length,withoutName:fields.filter(e=>!e.name).length,withoutAccessibleLabel:fields.filter(e=>!e.getAttribute('aria-label')&&!e.labels?.length).length,duplicateIds:ids.length-new Set(ids).size};");
 assert(baseline.fields>0);
 assert.equal(baseline.withoutId,0);assert.equal(baseline.withoutName,0);assert.equal(baseline.withoutAccessibleLabel,0);assert.equal(baseline.duplicateIds,0);
 console.log("DYNAMIC_FORM_PASS",JSON.stringify(baseline));
 const aliasRow='[data-review-key="review-64-65-6d-6f-d-61"]';
 const newRow='[data-review-key="review-64-65-6d-6f-a-61"]';
 assert.equal(await js("return document.querySelectorAll(arguments[0]).length",aliasRow),1);
 assert.equal(await js("return document.querySelectorAll(arguments[0]).length",newRow),1);
 assert.equal(await text("[data-review-filter='identified'] strong"),"2");
 phase="disclosure and draft preservation";
 assert.equal(await js("return document.querySelectorAll('#reviews-table details[open]').length"),0);
 await nativeClick(aliasRow+" summary");
 await select(aliasRow+" [data-assign-person]","ana");
 await put(aliasRow+" [data-assign-alias]","lunetademo");
 await nativeClick(newRow+" summary");await put(newRow+" [data-new-person]","Comercial Demo");await put(newRow+" [data-assign-alias]","lucerodemo");
 await put("#review-search","synthetic-no-match");await put("#review-search","");
 assert(await js("const row=document.querySelector(arguments[0]);return row.open&&row.querySelector('[data-assign-alias]').value==='lunetademo'&&row.querySelector('[data-assign-person]').value==='ana'",aliasRow));
 assert(await js("const row=document.querySelector(arguments[0]);return row.open&&row.querySelector('[data-new-person]').value==='Comercial Demo'&&row.querySelector('[data-assign-alias]').value==='lucerodemo'",newRow));
 phase="assign existing commercial from review";
 await select(aliasRow+" [data-assign-person]","ana");
 await put(aliasRow+" [data-assign-alias]","lunetademo");
 await nativeClick(aliasRow+' [data-action="assign-alias"]');
 assert.equal(await text("[data-review-filter='computable'] strong"),"6");
 assert.equal(await text("[data-review-filter='identified'] strong"),"3");
 assert(await js("return document.activeElement===document.querySelector(arguments[0]+' summary')&&!document.querySelector(arguments[0]).open",aliasRow));
 assert(await js("const row=document.querySelector(arguments[0]);return row.open&&row.querySelector('[data-new-person]').value==='Comercial Demo'",newRow));
 phase="create commercial from review";
 await put(newRow+" [data-assign-alias]","lucerodemo");
 await put(newRow+" [data-new-person]","Comercial Demo");
 await nativeClick(newRow+' [data-action="create-from-review"]');
 assert.equal(await text("[data-review-filter='computable'] strong"),"6");
 assert.equal(await text("[data-review-filter='identified'] strong"),"4");
 assert(await js("return document.activeElement===document.querySelector(arguments[0]+' summary')&&!document.querySelector(arguments[0]).open",newRow));
 const attributionConfig=await exportConfig();
 assert(getPerson(attributionConfig,"ana").aliases.includes("lunetademo"));
 const created=attributionConfig.salespeople.find(person=>person.name==="Comercial Demo");
 assert(created?.aliases.includes("lucerodemo"));
 assert.equal(created.status,"active");
 assert.equal(created.show_in_ranking,true);
 await logCheck();
 console.log("REVIEW_ATTRIBUTION_PASS");
 console.log("INTEGRATED_OFFLINE_GLOBAL_KPI_PASS",fingerprint);
} catch(e){console.error("PHASE",phase,":",e.message);process.exitCode=1;}
finally{if(sid)try{await request("DELETE","/session/"+sid);}catch{}proc.kill();await delay(1000);await fs.rm(tmp,{recursive:true,force:true,maxRetries:5,retryDelay:500});}
