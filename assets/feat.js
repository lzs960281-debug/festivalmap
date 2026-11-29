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
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-fm-save]");if(!b)return;e.preventDefault();var id=b.getAttribute("data-id")||"",S=getS(),i=S.indexOf(id);if(!/^[\w-]{1,40}$/.test(id))return;
 if(i>-1)S.splice(i,1);else S.push(id);if(!putS(S)){toast("Storage blocked");return}FM.syncSave();toast(i>-1?b.getAttribute("data-toff"):b.getAttribute("data-ton"));
 try{G.dispatchEvent(new CustomEvent("fm-saved"))}catch(x){}});
document.readyState==="loading"?document.addEventListener("DOMContentLoaded",FM.syncSave):FM.syncSave();
G.addEventListener("storage",function(e){if(e.key==="fm-saved"||e.key===null){FM.syncSave();try{G.dispatchEvent(new CustomEvent("fm-saved"))}catch(x){}}});
/* 배포 뒤 끝난 축제의 캘린더 묶음은 한국 시간 오늘 기준으로 숨긴다 */
function hideEnded(){var t=new Date(Date.now()+9*36e5).toISOString().slice(0,10);[].forEach.call(document.querySelectorAll("[data-fm-cal-end]"),function(x){if(x.getAttribute("data-fm-cal-end")<t){x.hidden=true;x.style.display="none"}})}
FM.hideEnded=hideEnded;document.readyState==="loading"?document.addEventListener("DOMContentLoaded",hideEnded):hideEnded();
})(typeof window!=="undefined"?window:globalThis);
/* 전국 축제 지도 '내 일정'(2026-11-30): 방문자가 직접 짜는 일정. 이 기기 브라우저 localStorage 'fm-plan' 에만 저장(서버·로그인·쿠키 없음).
   자동 순서·이동 시간 계산 없음(길찾기 링크만). 공유 링크 ?plan= 에는 항목 id·날짜·시간만(최대 12개, 메모 제외). */
(function(G){if(typeof document==="undefined")return;var FM=G.FM=G.FM||{};
var LANG=(document.documentElement.lang||"ko").slice(0,2);
var TT={ko:{add:"＋ 내 일정에 담기",added:"일정에 담김",tadd:"내 일정에 담았어요",tdup:"이미 내 일정에 있어요",full:"일정은 최대 40개까지 담을 수 있어요",blocked:"이 브라우저에서는 저장이 막혀 있어요",
  empty:"아직 담은 곳이 없어요. 축제 쪽이나 '함께 즐길 곳' 카드의 '＋ 내 일정에 담기'를 눌러 보세요.",date:"날짜",time:"시간",memo:"메모",up:"위로",down:"아래로",del:"빼기",route:"길찾기",
  share:"링크로 공유",ics:"캘린더 파일(.ics) 받기",print:"인쇄용 보기",clear:"모두 비우기",cfm:"내 일정을 모두 비울까요? 되돌릴 수 없어요.",nodate:"날짜 미정",
  shared:"받은 일정이에요. 내 일정에 합치면 이 기기에 저장돼요.",merge:"내 일정에 합치기",merged:"내 일정에 합쳤어요",copied:"공유 링크를 복사했어요(메모는 빠져요)",
  noics:"날짜를 넣은 항목이 없어 캘린더 파일을 만들 수 없어요",saved:"찜한 축제에서 옮기기",nosaved:"찜한 축제가 없어요",moved:"찜한 축제를 일정에 담았어요",
  fest:"축제",place:"장소",over12:"공유 링크에는 앞의 12개만 들어가요",unknown:"(이름을 찾지 못한 항목)"},
 en:{add:"+ Add to my plan",added:"In my plan",tadd:"Added to my plan",tdup:"Already in my plan",full:"Up to 40 items",blocked:"Storage is blocked in this browser",
  empty:"Nothing here yet. Tap '+ Add to my plan' on a festival page.",date:"Date",time:"Time",memo:"Note",up:"Move up",down:"Move down",del:"Remove",route:"Directions",
  share:"Share link",ics:"Download calendar (.ics)",print:"Print view",clear:"Clear all",cfm:"Clear your whole plan? This cannot be undone.",nodate:"No date",
  shared:"This is a shared plan. Merge it to save it on this device.",merge:"Merge into my plan",merged:"Merged into my plan",copied:"Link copied (notes are not included)",
  noics:"Add a date to at least one item first",saved:"Move from saved festivals",nosaved:"No saved festivals",moved:"Saved festivals added",
  fest:"Festival",place:"Place",over12:"Only the first 12 items go into the link",unknown:"(unknown item)"},
 ja:{add:"＋ マイ日程に追加",added:"日程に追加済み",tadd:"マイ日程に追加しました",tdup:"すでにマイ日程にあります",full:"最大40件まで追加できます",blocked:"このブラウザでは保存できません",
  empty:"まだ何もありません。祭りのページで「＋ マイ日程に追加」を押してください。",date:"日付",time:"時間",memo:"メモ",up:"上へ",down:"下へ",del:"削除",route:"経路",
  share:"リンクで共有",ics:"カレンダー(.ics)を保存",print:"印刷用表示",clear:"すべて消去",cfm:"マイ日程をすべて消去しますか?元に戻せません。",nodate:"日付未定",
  shared:"共有された日程です。統合するとこの端末に保存されます。",merge:"マイ日程に統合",merged:"統合しました",copied:"リンクをコピーしました(メモは含まれません)",
  noics:"日付のある項目がありません",saved:"保存した祭りから移す",nosaved:"保存した祭りがありません",moved:"保存した祭りを追加しました",
  fest:"祭り",place:"場所",over12:"リンクには最初の12件のみ入ります",unknown:"(不明な項目)"},
 zh:{add:"＋ 加入我的行程",added:"已加入行程",tadd:"已加入我的行程",tdup:"已在我的行程中",full:"最多可加入40项",blocked:"此浏览器无法保存",
  empty:"还没有内容。请在庆典页面点击“＋ 加入我的行程”。",date:"日期",time:"时间",memo:"备注",up:"上移",down:"下移",del:"移除",route:"路线",
  share:"通过链接分享",ics:"下载日历(.ics)",print:"打印视图",clear:"全部清空",cfm:"确定清空全部行程吗?无法恢复。",nodate:"日期未定",
  shared:"这是分享的行程。合并后会保存在本设备。",merge:"合并到我的行程",merged:"已合并",copied:"已复制链接(不含备注)",
  noics:"没有填写日期的项目",saved:"从收藏的庆典移入",nosaved:"没有收藏的庆典",moved:"已加入收藏的庆典",
  fest:"庆典",place:"地点",over12:"链接只包含前12项",unknown:"(未知项目)"}};
var T=TT[LANG]||TT.ko;
var K="fm-plan",MAX=40;
function clean(s,n){return String(s==null?"":s).replace(/[\u0000-\u001f\u007f<>]/g,"").slice(0,n||80)}
function okid(s){return /^[\w-]{1,40}$/.test(s||"")}
function okd(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(s||""))return false;var x=new Date(s+"T00:00:00Z");return !isNaN(x)&&x.toISOString().slice(0,10)===s}
function blen(ch){var c=ch.codePointAt(0);return c<128?1:c<2048?2:c<65536?3:4}
function fold(line){var out=[],cur="",n=0;Array.from(line).forEach(function(ch){var b=blen(ch);if(n+b>75){out.push(cur);cur=" "+ch;n=1+b}else{cur+=ch;n+=b}});out.push(cur);return out.join("\r\n")}
function okurl(s){return /^(https:\/\/|\.\.?\/|\/(?!\/))[^\s"'<>]*$/.test(s||"")}
function okt(s){return /^([01]\d|2[0-3]):[0-5]\d$/.test(s||"")}
function get(){try{var a=JSON.parse(localStorage.getItem(K)||"[]");return Array.isArray(a)?a.filter(function(x){return x&&okid(x.id)}):[]}catch(e){return []}}
function put(a){try{localStorage.setItem(K,JSON.stringify(a.slice(0,MAX)));return true}catch(e){return false}}
function toast(m){FM.toast?FM.toast(m):0}
function fromBtn(b){var d=b.dataset;return {id:clean(d.id,40),k:d.kind==="f"?"f":"p",n:clean(d.name,60),u:okurl(d.href)?d.href:"",
  la:+d.lat||0,lo:+d.lng||0,s:okd(d.start)?d.start:"",e:okd(d.end)?d.end:"",d:"",t:"",m:""}}
FM.planAdd=function(it){if(!it||!okid(it.id))return;var P=get();if(P.some(function(x){return x.id===it.id})){toast(T.tdup);return}if(P.length>=MAX){toast(T.full);return}
  if(!it.d&&it.s){var now=new Date(Date.now()+9*36e5).toISOString().slice(0,10);it.d=it.s>=now?it.s:(it.e&&it.e>=now?now:"")}
  P.push(it);if(!put(P)){toast(T.blocked);return}toast(T.tadd);sync()};
function sync(){var P=get().map(function(x){return x.id});[].forEach.call(document.querySelectorAll("[data-fm-plan]"),function(b){var on=P.indexOf(b.dataset.id)>-1;
  b.setAttribute("aria-pressed",on?"true":"false");b.classList.toggle("on",on);var l=b.querySelector("[data-fm-plan-l]")||b;l.textContent=on?"\u2713 "+T.added:T.add})}
FM.planSync=sync;
G.addEventListener("storage",function(e){if(e.key===K||e.key===null){sync();if(document.getElementById("fm-plan")&&!(document.activeElement&&document.activeElement.closest&&document.activeElement.closest("#fm-plan")))render()}});
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-fm-plan]");if(!b)return;e.preventDefault();FM.planAdd(fromBtn(b))});
document.readyState==="loading"?document.addEventListener("DOMContentLoaded",sync):sync();

/* ── 일정 쪽(#fm-plan 이 있는 쪽에서만) ── */
function el(t,a,txt){var x=document.createElement(t);if(a)for(var k in a){if(k==="cls")x.className=a[k];else x.setAttribute(k,a[k])}if(txt!=null)x.textContent=txt;return x}
function mapUrl(x){return x.la&&x.lo?"https://map.kakao.com/link/to/"+encodeURIComponent(x.n||"")+","+x.la+","+x.lo:""}
function enc(P){return P.slice(0,12).map(function(x){return x.id+(x.d||x.t?"~"+(x.d?x.d.replace(/-/g,""):"")+(x.t?"~"+x.t.replace(":",""):""):"")}).join(".")}
function dec(s){return String(s||"").split(".").slice(0,12).map(function(p){var a=p.split("~"),d=a[1]||"",t=a[2]||"";
  d=/^\d{8}$/.test(d)?d.slice(0,4)+"-"+d.slice(4,6)+"-"+d.slice(6):"";t=/^\d{4}$/.test(t)?t.slice(0,2)+":"+t.slice(2):"";
  return okid(a[0])?{id:a[0],d:okd(d)?d:"",t:okt(t)?t:""}:null}).filter(function(r,i,A){return r&&A.findIndex(function(y){return y&&y.id===r.id})===i})}
var IDX=null,IDXP=null;
function jget(u,dflt){return fetch(u).then(function(r){if(!r.ok)throw 0;return r.json()}).catch(function(){return dflt})}
function index(){if(IDX)return Promise.resolve(IDX);if(IDXP)return IDXP;var root=(document.getElementById("fm-plan").dataset.root||"/");
  return IDXP=Promise.all([jget(root+"data/festivals.json",null),jget(root+"assets/places.json",null)]).then(function(a){IDXP=null;var I={};if(a[0]&&a[1])IDX=I;a[0]=a[0]||{festivals:[]};a[1]=a[1]||{};
    (a[0].festivals||[]).forEach(function(f){var nd=f.date_unconfirmed;I[f.id]={k:"f",n:f.name,la:f.lat,lo:f.lng,s:nd||!okd(f.start)?"":f.start,e:nd||!okd(f.end)?"":f.end,u:(document.getElementById("fm-plan").dataset.fp||"/festival/")+String(f.id).replace(/[^\w-]/g,"")+"/"}});
    Object.keys(a[1]).forEach(function(id){var p=a[1][id];if(!I[id])I[id]={k:"p",n:p[0],la:p[1],lo:p[2],u:""}});return I})}
function ics(P){var rows=P.filter(function(x){return okd(x.d)});if(!rows.length)return "";var st=new Date().toISOString().replace(/[-:]/g,"").replace(/\.\d+/,"");
  var esc=function(s){return String(s||"").replace(/\\/g,"\\\\").replace(/;/g,"\\;").replace(/,/g,"\\,").replace(/\r?\n/g,"\\n")};
  var L=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//festivalmap.kr//My plan//KO","CALSCALE:GREGORIAN","METHOD:PUBLISH"];
  rows.forEach(function(x,i){var d=x.d.replace(/-/g,""),nx=new Date(Date.UTC(+x.d.slice(0,4),+x.d.slice(5,7)-1,+x.d.slice(8)+1)).toISOString().slice(0,10).replace(/-/g,"");
    L.push("BEGIN:VEVENT","UID:plan-"+x.id+"-"+d+"-"+i+"@festivalmap.kr","DTSTAMP:"+st);
    if(okt(x.t)){/* 한국 시간(UTC+9, 서머타임 없음)을 UTC 로 적는다(VTIMEZONE 없이도 같은 시각으로 읽게) */
      var s0=Date.UTC(+x.d.slice(0,4),+x.d.slice(5,7)-1,+x.d.slice(8),+x.t.slice(0,2)-9,+x.t.slice(3)),z=function(ms){return new Date(ms).toISOString().replace(/[-:]/g,"").replace(/\.\d+/,"")};
      L.push("DTSTART:"+z(s0),"DTEND:"+z(s0+36e5))}else L.push("DTSTART;VALUE=DATE:"+d,"DTEND;VALUE=DATE:"+nx);
    L.push("SUMMARY:"+esc(x.n));if(x.m)L.push("DESCRIPTION:"+esc(x.m));L.push("TRANSP:TRANSPARENT","END:VEVENT")});
  L.push("END:VCALENDAR");return L.map(fold).join("\r\n")+"\r\n"}
function render(){var box=document.getElementById("fm-plan");if(!box)return;var P=get();box.textContent="";
  if(!P.length){box.appendChild(el("p",{cls:"note"},T.empty));return}
  var ol=el("ol",{cls:"plist"});P.forEach(function(x,i){var li=el("li",{cls:"pitem"}),top=el("div",{cls:"ptop"});
    var nm=okurl(x.u)?el("a",{href:x.u},x.n||T.unknown):el("b",null,x.n||T.unknown);top.appendChild(el("span",{cls:"pk"},x.k==="f"?T.fest:T.place));top.appendChild(nm);li.appendChild(top);
    var row=el("div",{cls:"prow"});
    function field(lab,type,val,key,extra){var l=el("label",null,lab+" "),inp=el("input",{type:type});inp.value=val||"";for(var k in extra||{})inp.setAttribute(k,extra[k]);
      inp.addEventListener("change",function(){var Q=get(),j=Q.findIndex(function(y){return y.id===x.id});if(j<0)return;var v=clean(inp.value,key==="m"?200:10);
        if((key==="d"&&v&&!okd(v))||(key==="t"&&v&&!okt(v))){inp.value=Q[j][key]||"";return}Q[j][key]=v;if(!put(Q))toast(T.blocked)});l.appendChild(inp);return l}
    row.appendChild(field(T.date,"date",x.d,"d"));row.appendChild(field(T.time,"time",x.t,"t"));row.appendChild(field(T.memo,"text",x.m,"m",{maxlength:"200"}));li.appendChild(row);
    var act=el("div",{cls:"pact"});
    function btn(lab,fn,dis){var b=el("button",{type:"button",cls:"btn"},lab);if(dis)b.disabled=true;b.addEventListener("click",fn);act.appendChild(b);return b}
    btn("\u2191 "+T.up,function(){move(i,-1)},i===0).setAttribute("aria-label",(x.n||"")+" "+T.up);
    btn("\u2193 "+T.down,function(){move(i,1)},i===P.length-1).setAttribute("aria-label",(x.n||"")+" "+T.down);
    var mu=mapUrl(x);if(mu){var a=el("a",{cls:"btn",href:mu,target:"_blank",rel:"noopener"},T.route);act.appendChild(a)}
    btn(T.del,function(){var Q=get().filter(function(y){return y.id!==x.id});if(!put(Q)){toast(T.blocked);return}render();sync()}).setAttribute("aria-label",(x.n||"")+" "+T.del);
    li.appendChild(act);ol.appendChild(li)});
  box.appendChild(ol)}
function move(i,dlt){var Q=get(),j=i+dlt;if(i<0||i>=Q.length||j<0||j>=Q.length)return;var t=Q[i];Q[i]=Q[j];Q[j]=t;if(!put(Q)){toast(T.blocked);return}render();
  var bs=document.querySelectorAll("#fm-plan .pitem")[j];if(bs){var b=bs.querySelectorAll(".pact button")[dlt<0?0:1];if(b&&!b.disabled)b.focus();else if(bs.querySelector("button:not([disabled])"))bs.querySelector("button:not([disabled])").focus()}}
function tools(){var t=document.getElementById("fm-plan-tools");if(!t)return;t.textContent="";
  function btn(lab,fn){var b=el("button",{type:"button",cls:"btn"},lab);b.addEventListener("click",fn);t.appendChild(b)}
  btn(T.share,function(){var P=get();if(!P.length)return;var u=location.href.split(/[?#]/)[0]+"?plan="+enc(P);var done=function(){toast(P.length>12?T.copied+" · "+T.over12:T.copied)};if(P.length>12&&navigator.share)toast(T.over12);if(navigator.share)navigator.share({title:document.title,url:u}).catch(function(){});else if(navigator.clipboard)navigator.clipboard.writeText(u).then(done,function(){prompt("",u)});else prompt("",u)});
  btn(T.ics,function(){var s=ics(get());if(!s){toast(T.noics);return}var u=URL.createObjectURL(new Blob([s],{type:"text/calendar;charset=utf-8"})),a=el("a",{href:u,download:"my-festival-plan.ics"});document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},5000)});
  btn(T.print,function(){G.print()});
  btn(T.saved,moveSaved);
  btn(T.clear,function(){if(get().length&&confirm(T.cfm)){if(!put([])){toast(T.blocked);return}render();sync()}})}
/* 찜한 축제 → 일정(이미 있는 것·40개 넘는 것은 건너뜀). 11/30: 지도 첫 화면 찜 칸의 링크(?from=saved)로도 부른다 */
function moveSaved(){var S=FM.saved?FM.saved():[];if(!S.length){toast(T.nosaved);return}index().then(function(I){var P=get(),n=0,full=false;
  var now=new Date(Date.now()+9*36e5).toISOString().slice(0,10);
  S.forEach(function(id){var f=I[id];if(!f||f.k!=="f"||P.some(function(x){return x.id===id}))return;if(P.length>=MAX){full=true;return}
    P.push({id:id,k:"f",n:f.n,u:f.u,la:f.la,lo:f.lo,s:f.s,e:f.e,d:!f.s?"":f.s>=now?f.s:(f.e>=now?now:""),t:"",m:""});n++});
  if(n&&!put(P)){toast(T.blocked);return}toast(full?T.full:n?T.moved:S.some(function(id){return P.some(function(x){return x.id===id})})?T.tdup:T.nosaved);render();sync()})}
function shared(){var q=new URLSearchParams(location.search).get("plan");if(!q)return;var R=dec(q);if(!R.length)return;var box=document.getElementById("fm-plan-shared");if(!box)return;
  index().then(function(I){box.hidden=false;box.textContent="";box.appendChild(el("p",{cls:"note"},T.shared));var ul=el("ul",{cls:"plist"});
    R.forEach(function(r){var f=I[r.id];ul.appendChild(el("li",{cls:"pitem"},(r.d||T.nodate)+(r.t?" "+r.t:"")+" · "+(f?f.n:T.unknown)))});box.appendChild(ul);
    var b=el("button",{type:"button",cls:"btn primary"},T.merge);b.addEventListener("click",function(){var P=get(),n=0,full=false;R.forEach(function(r){var f=I[r.id];if(!f||P.some(function(x){return x.id===r.id}))return;if(P.length>=MAX){full=true;return}
      P.push({id:r.id,k:f.k,n:f.n,u:f.u,la:f.la,lo:f.lo,s:f.s||"",e:f.e||"",d:r.d,t:r.t,m:""});n++});if(n&&!put(P)){toast(T.blocked);return}toast(full?T.full:n?T.merged:T.tdup);box.hidden=true;
      var sp=new URLSearchParams(location.search);sp.delete("plan");var qs=sp.toString();try{history.replaceState(null,"",location.pathname+(qs?"?"+qs:"")+location.hash)}catch(e){}render();sync();var fb=document.querySelector("#fm-plan button,#fm-plan input");if(fb)fb.focus()});
    box.appendChild(b)})}
function boot(){if(!document.getElementById("fm-plan"))return;tools();render();shared();
  var sp=new URLSearchParams(location.search);if(sp.get("from")==="saved"){sp.delete("from");var qs=sp.toString();try{history.replaceState(null,"",location.pathname+(qs?"?"+qs:""))}catch(e){}moveSaved()}}
document.readyState==="loading"?document.addEventListener("DOMContentLoaded",boot):boot();
})(typeof window!=="undefined"?window:globalThis);
