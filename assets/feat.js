/* 전국 축제 지도 공용: 공유·캘린더(.ics). 외부 SDK·앱 키 없음(2026-11-29) */
(function(G){var FM=G.FM={};
function okd(s){return /^\d{4}-\d{2}-\d{2}$/.test(s||"")}
function ymd(s){return s.replace(/-/g,"")}
function next(s){var p=s.split("-").map(Number);return new Date(Date.UTC(p[0],p[1]-1,p[2]+1)).toISOString().slice(0,10).replace(/-/g,"")}
function esc(s){return String(s==null?"":s).replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g,"").replace(/\\/g,"\\\\").replace(/;/g,"\\;").replace(/,/g,"\\,").replace(/\r?\n/g,"\\n")}
function blen(ch){var c=ch.codePointAt(0);return c<128?1:c<2048?2:c<65536?3:4}
/* 75바이트(UTF-8) 줄 접기. 글자 중간은 자르지 않는다. 이어지는 줄은 공백 1칸으로 시작 */
function fold(line){var out=[],cur="",n=0;Array.from(line).forEach(function(ch){var b=blen(ch);if(n+b>75){out.push(cur);cur=" "+ch;n=1+b}else{cur+=ch;n+=b}});out.push(cur);return out.join("\r\n")}
FM.ics=function(ev,now){if(!okd(ev.start)||!okd(ev.end)||ev.end<ev.start)return "";
 var id=String(ev.id||"festival").replace(/[^\w-]/g,""),st=(now||new Date()).toISOString().replace(/[-:]/g,"").replace(/\.\d+/,"");
 var url=/^https:\/\/[^\s"'<>]+$/.test(ev.url||"")?ev.url:"";
 var L=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//festivalmap.kr//Festival Map//KO","CALSCALE:GREGORIAN","METHOD:PUBLISH","BEGIN:VEVENT",
  "UID:"+id+"-"+ymd(ev.start)+"@festivalmap.kr","DTSTAMP:"+st,"DTSTART;VALUE=DATE:"+ymd(ev.start),"DTEND;VALUE=DATE:"+next(ev.end),"SUMMARY:"+esc(ev.name)];
 if(ev.loc)L.push("LOCATION:"+esc(ev.loc));if(url)L.push("URL:"+url);if(ev.desc)L.push("DESCRIPTION:"+esc(ev.desc));
 L.push("TRANSP:TRANSPARENT","END:VEVENT","END:VCALENDAR");return L.map(fold).join("\r\n")+"\r\n"};
FM.gcal=function(ev){if(!okd(ev.start)||!okd(ev.end))return "";var c=encodeURIComponent;
 return "https://calendar.google.com/calendar/render?action=TEMPLATE&text="+c(ev.name||"")+"&dates="+ymd(ev.start)+"/"+next(ev.end)+"&location="+c(ev.loc||"")+"&details="+c(String(ev.desc||"").slice(0,500))};
if(typeof document==="undefined")return;
function toast(msg){var t=document.getElementById("fm-toast");if(!t){t=document.createElement("div");t.id="fm-toast";t.setAttribute("role","status");t.setAttribute("aria-live","polite");
 t.style.cssText="position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:3000;background:rgba(17,17,17,.92);color:#fff;font-size:14px;line-height:1.45;padding:8px 16px;border-radius:12px;max-width:calc(100% - 32px);text-align:center;word-break:break-all;pointer-events:none;opacity:0;transition:opacity .15s";document.body.appendChild(t)}
 t.textContent=msg;t.style.opacity="1";clearTimeout(t._h);t._h=setTimeout(function(){t.style.opacity="0"},msg.length>40?6000:2200)}
function legacyCopy(s){var a=document.createElement("textarea");a.value=s;a.setAttribute("readonly","");a.style.cssText="position:fixed;top:-1000px;opacity:0";document.body.appendChild(a);a.select();var r=false;try{r=document.execCommand("copy")}catch(e){}a.remove();return r}
function copy(s){return new Promise(function(ok,no){function old(){legacyCopy(s)?ok():no()}if(navigator.clipboard&&G.isSecureContext)navigator.clipboard.writeText(s).then(ok,old);else old()})}
FM.share=function(b){var url=b.getAttribute("data-url")||location.href.split(/[?#]/)[0],title=b.getAttribute("data-title")||document.title,text=b.getAttribute("data-text")||title;
 function fb(){copy(url).then(function(){toast(b.getAttribute("data-done")||"Link copied")},function(){toast((b.getAttribute("data-fail")||"")+" "+url)})}
 if(navigator.share){navigator.share({title:title,text:text,url:url}).catch(function(e){if(!e||e.name!=="AbortError")fb()})}else fb()};
FM.download=function(b){var d=b.dataset,s=FM.ics({id:d.id,name:d.name,start:d.start,end:d.end,loc:d.loc,url:d.url,desc:d.desc});if(!s)return;
 var u=URL.createObjectURL(new Blob([s],{type:"text/calendar;charset=utf-8"})),a=document.createElement("a");a.href=u;a.download="festival-"+String(d.id||"event").replace(/[^\w-]/g,"")+".ics";
 document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},5000);if(d.done)toast(d.done)};
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-fm-share],[data-fm-ics]");if(!b)return;e.preventDefault();b.hasAttribute("data-fm-share")?FM.share(b):FM.download(b)});
/* 11/29 M1 저장(찜): localStorage 'fm-saved'(축제 id 배열). 막혀 있으면 조용히 안내만 */
function getS(){try{var a=JSON.parse(localStorage.getItem("fm-saved")||"[]");return Array.isArray(a)?a:[]}catch(e){return []}}
function putS(a){try{localStorage.setItem("fm-saved",JSON.stringify(a));return true}catch(e){return false}}
FM.saved=getS;
FM.syncSave=function(){var S=getS();[].forEach.call(document.querySelectorAll("[data-fm-save]"),function(b){var on=S.indexOf(b.getAttribute("data-id"))>-1,l=b.querySelector("[data-fm-save-l]");
 b.setAttribute("aria-pressed",on?"true":"false");b.classList.toggle("on",on);if(l){l.textContent="";var st=document.createElement("span");st.setAttribute("aria-hidden","true");st.textContent=on?"\u2605":"\u2606";l.appendChild(st);l.appendChild(document.createTextNode(" "+(on?b.getAttribute("data-on"):b.getAttribute("data-off"))))}})};
/* 11/29 p3: 받은 저장 목록을 내 저장에 담기(서버 없음, 이 브라우저 localStorage 만) */
FM.toast=toast;
FM.addSaved=function(ids){var S=getS();(ids||[]).forEach(function(i){i=String(i).replace(/[^\w-]/g,"");if(i&&S.indexOf(i)<0)S.push(i)});var ok=putS(S);FM.syncSave();try{G.dispatchEvent(new CustomEvent("fm-saved"))}catch(x){}return ok};
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-fm-save]");if(!b)return;e.preventDefault();var id=b.getAttribute("data-id"),S=getS(),i=S.indexOf(id);
 if(i>-1)S.splice(i,1);else S.push(id);if(!putS(S)){toast("Storage blocked");return}FM.syncSave();toast(i>-1?b.getAttribute("data-toff"):b.getAttribute("data-ton"));
 try{G.dispatchEvent(new CustomEvent("fm-saved"))}catch(x){}});
document.readyState==="loading"?document.addEventListener("DOMContentLoaded",FM.syncSave):FM.syncSave();
/* 배포 뒤 끝난 축제의 캘린더 묶음은 한국 시간 오늘 기준으로 숨긴다 */
function hideEnded(){var t=new Date(Date.now()+9*36e5).toISOString().slice(0,10);[].forEach.call(document.querySelectorAll("[data-fm-cal-end]"),function(x){if(x.getAttribute("data-fm-cal-end")<t){x.hidden=true;x.style.display="none"}})}
FM.hideEnded=hideEnded;document.readyState==="loading"?document.addEventListener("DOMContentLoaded",hideEnded):hideEnded();
})(typeof window!=="undefined"?window:globalThis);
