import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import {pathToFileURL} from "node:url";
import {spawn} from "node:child_process";
const root=process.cwd();
const tmp=await fs.mkdtemp(path.join(process.env.RUNNER_TEMP,"chrome-acceptance-"));
const downloads=path.join(tmp,"downloads");await fs.mkdir(downloads);
const received=path.join(tmp,"received");await fs.mkdir(received);let downloadIndex=0;
const exe=process.env.CHROMEDRIVER_EXE;
assert(exe,"ChromeDriver executable not found");
const proc=spawn(exe,["--port=9515","--allowed-ips=127.0.0.1"],{stdio:"ignore",windowsHide:true});
let sid, phase="startup";
const delay=ms=>new Promise(r=>setTimeout(r,ms));
async function wait(fn,label,ms=12000){const end=Date.now()+ms;while(Date.now()<end){const v=await fn();if(v)return v;await delay(200);}throw Error("Timeout: "+label);}
async function request(method,endpoint,body){
 const res=await fetch("http://127.0.0.1:9515"+endpoint,{method,...(body===undefined?{}:{headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}),signal:AbortSignal.timeout(20000)});
 const data=await res.json();if(!res.ok||data.value?.error)throw Error(endpoint+": "+(data.value?.error||res.status));return data.value;
}
const call=(method,endpoint,body)=>request(method,"/session/"+sid+endpoint,body);
const js=(script,...args)=>call("POST","/execute/sync",{script,args});
const cdp=(cmd,params)=>call("POST","/goog/cdp/execute",{cmd,params});
const click=selector=>js("const e=document.querySelector(arguments[0]);if(!e||e.disabled)throw Error('control unavailable');e.click()",selector);
async function nativeClick(selector){
 const e=await call("POST","/element",{using:"css selector",value:selector});
 await call("POST","/element/"+e["element-6066-11e4-a52e-4f735466cecf"]+"/click",{});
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
async function navigate(filename){await call("POST","/url",{url:pathToFileURL(filename).href});assert.equal(await js("return location.protocol"),"file:");}
async function download(action,extension){
 const before=new Set(await fs.readdir(downloads));await action();
 const name=await wait(async()=>{const names=await fs.readdir(downloads);return names.find(x=>!before.has(x)&&x.endsWith(extension)&&!x.endsWith(".crdownload"));},"download "+extension,20000);
 const dest=path.join(received,String(++downloadIndex)+"-"+name);await fs.rename(path.join(downloads,name),dest);return dest;
}
async function check(total,ana,pablo){
 await wait(async()=>await text("#summary-grid article:first-child strong")===String(total),"KPI "+total);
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
 await wait(async()=>{try{return await request("GET","/status");}catch{return false;}},"driver startup");
 const session=await request("POST","/session",{capabilities:{alwaysMatch:{browserName:"chrome",unhandledPromptBehavior:"ignore","goog:chromeOptions":{args:["--headless=new","--disable-background-networking","--disable-sync","--no-first-run","--window-size=1440,1000"],prefs:{"download.default_directory":downloads,"download.prompt_for_download":false,"download.directory_upgrade":true}},"goog:loggingPrefs":{browser:"ALL",performance:"ALL"}}}});
 sid=session.sessionId;console.log("CHROME",session.capabilities.browserVersion,"PLATFORM",session.capabilities.platformName,"CANDIDATE","2ab600d36edc41d0d88310f91d9542f5b27393fc");
 await cdp("Browser.setDownloadBehavior",{behavior:"allow",downloadPath:downloads});
 await offline();
 phase="generator";
 await navigate(path.join(root,"generar_dashboard.html"));
 await file("#review-files",demo("reviews.jsonl"));
 await wait(()=>ready("#generate-button"),"review import");
 assert.equal(await text("#review-count"),"7");
 await file("#config-file",demo("config.json"));
 await wait(async()=>await ready("#generate-button")&&!(await text("#config-summary")).includes("Sin cargar"),"config import");
 const genFingerprint=await js("return ReleaseMetadata.METADATA.fingerprint");
 assert.match(genFingerprint,/^[a-f0-9]{16}$/);
 const locales=["es-ES","en","fr-FR","de-DE","pt-PT","it-IT"];
 for(const locale of locales){await select("#generator-locale",locale);assert.equal(await js("return document.documentElement.lang"),locale==="en"?"en-GB":locale);}
 await select("#generator-locale","es-ES");
 const initial=await download(()=>click("#generate-button"),".html");
 await logCheck();
 phase="initial dashboard";await newTab();await navigate(initial);await setAll();await check(5,1,0);
 assert.equal(await js("return ReleaseMetadata.METADATA.fingerprint"),genFingerprint);
 console.log("INITIAL_KPI_OK");
 phase="update discard";await click('[data-tab="update"]');await file("#update-file",demo("update.jsonl"));await wait(()=>ready("#update-apply"),"preview update");await check(5,1,0);await click("#update-discard");await check(5,1,0);
 phase="update apply";await file("#update-file",demo("update.jsonl"));await wait(()=>ready("#update-apply"),"preview update again");await click("#update-apply");await check(6,1,1);
 phase="history";await file("#history-files",demo("history.jsonl"));await wait(()=>ready("#update-apply"),"history preview");await click("#update-apply");await check(7,2,1);console.log("DISCARD_UPDATE_HISTORY_OK");
 phase="themes and locales";const themes=["blue","yellow","green","warm-orange","violet","violet"];
 const accents=["#60a5fa","#eab308","#4ade80","#fb923c","#c4b5fd","#c4b5fd"];
 for(let k=0;k<locales.length;k++){
  await click('[data-tab="config"]');await select("#locale-select",locales[k]);await select("#theme-select",themes[k]);await click("#apply-config");
  assert.equal(await js("return document.documentElement.lang"),locales[k]==="en"?"en-GB":locales[k]);
  assert.equal(await js("return getComputedStyle(document.documentElement).getPropertyValue('--theme-accent').trim()"),accents[k]);
  await check(7,2,1);await click('[data-tab="ranking"]');
  phase="JPG "+locales[k]+" "+themes[k];
  let jpg;
  try {jpg=await download(()=>nativeClick("#ranking-export"),".jpg");}
  catch(error){console.log("RANKING_STATUS",await text("#ranking-status"),"DOWNLOAD_FILES",await fs.readdir(downloads));throw error;}
  const data=await fs.readFile(jpg);assert(data.length>1000&&data[0]===255&&data[1]===216);
  console.log("JPG_OK",locales[k],themes[k],data.length);
 }
 console.log("FIVE_THEMES_SIX_LOCALES_SIX_JPEGS_OK");
 phase="exports";await click('[data-tab="config"]');const cfg=await download(()=>click("#config-export"),".json");const config=JSON.parse(await fs.readFile(cfg,"utf8"));assert.equal(config.theme_id,"violet");assert.equal(config.ui_locale,"it-IT");
 await click('[data-tab="update"]');const jsonl=await download(()=>click("#reviews-export"),".jsonl");assert.equal((await fs.readFile(jsonl,"utf8")).trim().split(/\r?\n/).length,2);
 const backup=await download(()=>click("#backup-export"),".json");const saved=await download(()=>click("#dashboard-save"),".html");await click("#dashboard-save-confirm");await logCheck();
 phase="reopen";await newTab();await navigate(saved);await setAll();await check(7,2,1);assert.equal(await js("return document.documentElement.lang"),"it-IT");assert.equal(await js("return ReleaseMetadata.METADATA.fingerprint"),genFingerprint);await logCheck();
 phase="restore";await newTab();await navigate(path.join(root,"generar_dashboard.html"));await file("#backup-file",backup);await wait(()=>ready("#restore-backup"),"restore available");
 const restored=await download(async()=>{await click("#restore-backup");await wait(async()=>{try{await call("POST","/alert/accept",{});return true;}catch{return false;}},"restore confirmation");},".html");
 await logCheck();await newTab();await navigate(restored);await setAll();await check(7,2,1);assert.equal(await js("return document.documentElement.lang"),"it-IT");assert.equal(await js("return getComputedStyle(document.documentElement).getPropertyValue('--theme-accent').trim()"),"#c4b5fd");assert.equal(await js("return ReleaseMetadata.METADATA.fingerprint"),genFingerprint);await logCheck();
 console.log("CONFIG_JSONL_BACKUP_SAVE_RESTORE_OK",genFingerprint);
 console.log("SYNTHETIC_WINDOWS_CHROME_FILE_OFFLINE_PASS");
} catch(e){console.error("PHASE",phase,":",e.message);process.exitCode=1;}
finally{if(sid)try{await request("DELETE","/session/"+sid);}catch{}proc.kill();await delay(1000);await fs.rm(tmp,{recursive:true,force:true,maxRetries:5,retryDelay:500});}
