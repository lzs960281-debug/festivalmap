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
  noics:"날짜를 넣은 항목이 없어 캘린더 파일을 만들 수 없어요",saved:"예전에 담아 둔 축제 가져오기",nosaved:"가져올 축제가 없어요",moved:"예전에 담아 둔 축제를 내 일정에 넣었어요",
  fest:"축제",place:"장소",over12:"공유 링크에는 앞의 12개만 들어가요",unknown:"(이름을 찾지 못한 항목)",grab:"끌어서 순서 바꾸기",reord:"순서를 바꿨어요"},
 en:{add:"+ Add to my plan",added:"In my plan",tadd:"Added to my plan",tdup:"Already in my plan",full:"Up to 40 items",blocked:"Storage is blocked in this browser",
  empty:"Nothing here yet. Tap '+ Add to my plan' on a festival page.",date:"Date",time:"Time",memo:"Note",up:"Move up",down:"Move down",del:"Remove",route:"Directions",
  share:"Share link",ics:"Download calendar (.ics)",print:"Print view",clear:"Clear all",cfm:"Clear your whole plan? This cannot be undone.",nodate:"No date",
  shared:"This is a shared plan. Merge it to save it on this device.",merge:"Merge into my plan",merged:"Merged into my plan",copied:"Link copied (notes are not included)",
  noics:"Add a date to at least one item first",saved:"Bring in festivals you kept earlier",nosaved:"Nothing to bring in",moved:"Festivals you kept earlier are now in your plan",
  fest:"Festival",place:"Place",over12:"Only the first 12 items go into the link",unknown:"(unknown item)",grab:"Drag to reorder",reord:"Order changed"},
 ja:{add:"＋ マイ日程に追加",added:"日程に追加済み",tadd:"マイ日程に追加しました",tdup:"すでにマイ日程にあります",full:"最大40件まで追加できます",blocked:"このブラウザでは保存できません",
  empty:"まだ何もありません。祭りのページで「＋ マイ日程に追加」を押してください。",date:"日付",time:"時間",memo:"メモ",up:"上へ",down:"下へ",del:"削除",route:"経路",
  share:"リンクで共有",ics:"カレンダー(.ics)を保存",print:"印刷用表示",clear:"すべて消去",cfm:"マイ日程をすべて消去しますか?元に戻せません。",nodate:"日付未定",
  shared:"共有された日程です。統合するとこの端末に保存されます。",merge:"マイ日程に統合",merged:"統合しました",copied:"リンクをコピーしました(メモは含まれません)",
  noics:"日付のある項目がありません",saved:"以前選んだ祭りを取り込む",nosaved:"取り込む祭りがありません",moved:"以前選んだ祭りをマイ日程に入れました",
  fest:"祭り",place:"場所",over12:"リンクには最初の12件のみ入ります",unknown:"(不明な項目)",grab:"ドラッグで並べ替え",reord:"順番を変えました"},
 zh:{add:"＋ 加入我的行程",added:"已加入行程",tadd:"已加入我的行程",tdup:"已在我的行程中",full:"最多可加入40项",blocked:"此浏览器无法保存",
  empty:"还没有内容。请在庆典页面点击“＋ 加入我的行程”。",date:"日期",time:"时间",memo:"备注",up:"上移",down:"下移",del:"移除",route:"路线",
  share:"通过链接分享",ics:"下载日历(.ics)",print:"打印视图",clear:"全部清空",cfm:"确定清空全部行程吗?无法恢复。",nodate:"日期未定",
  shared:"这是分享的行程。合并后会保存在本设备。",merge:"合并到我的行程",merged:"已合并",copied:"已复制链接(不含备注)",
  noics:"没有填写日期的项目",saved:"导入以前选好的庆典",nosaved:"没有可导入的庆典",moved:"已把以前选好的庆典加入我的行程",
  fest:"庆典",place:"地点",over12:"链接只包含前12项",unknown:"(未知项目)",grab:"拖动调整顺序",reord:"已调整顺序"}};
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
/* 11/30 p8: 일정이 바뀌면 'fm-plan' 이벤트를 보낸다(지도 첫 화면의 '내 일정' 칸이 듣는다). sync() 안에서는 보내지 않는다(다시 그리기와 맞물려 돌지 않게) */
function ping(){try{G.dispatchEvent(new CustomEvent("fm-plan"))}catch(x){}}
function put(a){try{localStorage.setItem(K,JSON.stringify(a.slice(0,MAX)))}catch(e){return false}ping();return true}
function toast(m){FM.toast?FM.toast(m):0}
function fromBtn(b){var d=b.dataset;return {id:clean(d.id,40),k:d.kind==="f"?"f":"p",n:clean(d.name,60),u:okurl(d.href)?d.href:"",
  la:+d.lat||0,lo:+d.lng||0,s:okd(d.start)?d.start:"",e:okd(d.end)?d.end:"",d:"",t:"",m:""}}
FM.planAdd=function(it){if(!it||!okid(it.id))return;var P=get();if(P.some(function(x){return x.id===it.id})){toast(T.tdup);return}if(P.length>=MAX){toast(T.full);return}
  if(!it.d&&it.s){var now=new Date(Date.now()+9*36e5).toISOString().slice(0,10);it.d=it.s>=now?it.s:(it.e&&it.e>=now?now:"")}
  P.push(it);if(!put(P)){toast(T.blocked);return}toast(T.tadd);sync();if(!document.getElementById("fm-plan"))openD(document.activeElement,it.id)};
function sync(){badge();var P=get().map(function(x){return x.id});[].forEach.call(document.querySelectorAll("[data-fm-plan]"),function(b){var on=P.indexOf(b.dataset.id)>-1;
  b.setAttribute("aria-pressed",on?"true":"false");b.classList.toggle("on",on);var l=b.querySelector("[data-fm-plan-l]")||b;l.textContent=on?"\u2713 "+T.added:T.add})}
FM.planSync=sync;
FM.planIds=function(){return get().map(function(x){return x.id})};
/* 11/30 p8: 받은 축제 목록(?saved=)을 한 번에 담기 — 이미 있는 것은 건너뛰고 40개까지, 안내는 한 번만 */
FM.planAddMany=function(items){var P=get(),n=0,full=false,now=new Date(Date.now()+9*36e5).toISOString().slice(0,10);
  (items||[]).forEach(function(it){if(!it||!okid(it.id)||P.some(function(x){return x.id===it.id}))return;if(P.length>=MAX){full=true;return}
    var s=okd(it.s)?it.s:"",e=okd(it.e)?it.e:"";P.push({id:it.id,k:"f",n:clean(it.n,60),u:okurl(it.u)?it.u:"",la:+it.la||0,lo:+it.lo||0,s:s,e:e,d:!s?"":s>=now?s:(e&&e>=now?now:""),t:"",m:""});n++});
  if(n&&!put(P)){toast(T.blocked);return 0}toast(full?T.full:n?T.tadd:T.tdup);sync();return n};
G.addEventListener("storage",function(e){if(e.key===K||e.key===null){sync();ping();if(document.getElementById("fm-plan")&&!(document.activeElement&&document.activeElement.closest&&document.activeElement.closest("#fm-plan")))render()}});
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-fm-plan]");if(!b)return;e.preventDefault();FM.planAdd(fromBtn(b))});
/* 11/30 패널 7차: 축제 쪽의 '저장' 단추를 '내 일정에 담기' 하나로 합쳤다. 예전에 저장('fm-saved')해 둔 축제는 한 번만 내 일정으로 옮긴다.
   옮긴 id 는 'fm-saved-moved' 에 적어 둔다(일정에서 뺀 축제가 새로 고칠 때마다 되살아나지 않게). 'fm-saved' 자체는 지우지 않는다(읽기만 한다). 11/30 p8: 지도 첫 화면도 '내 일정' 하나만 쓰고, 축제 목록을 받은 뒤 FM.planAbsorb 로 같은 이전을 한다.
   look(id): 그 축제의 일정 항목({n,u,la,lo,s,e})을 돌려주는 함수 — 축제 쪽은 담기 단추, 일정 쪽은 축제 목록에서 찾는다. */
var KM="fm-saved-moved";
function moved(){try{var a=JSON.parse(localStorage.getItem(KM)||"[]");return Array.isArray(a)?a:[]}catch(e){return []}}
function markMoved(ids){try{var M=moved();ids.forEach(function(i){if(okid(i)&&M.indexOf(i)<0)M.push(i)});localStorage.setItem(KM,JSON.stringify(M.slice(-200)));return true}catch(e){return false}}
function absorb(look,say){var S=FM.saved?FM.saved():[],M=moved(),todo=S.filter(function(id){return okid(id)&&M.indexOf(id)<0});if(!todo.length)return;
  var P=get(),n=0,done=[],now=new Date(Date.now()+9*36e5).toISOString().slice(0,10);
  todo.forEach(function(id){var f=look(id);if(!f)return;
    if(!P.some(function(x){return x.id===id})){if(P.length>=MAX)return;
      P.push({id:id,k:"f",n:f.n,u:f.u,la:f.la,lo:f.lo,s:f.s||"",e:f.e||"",d:!f.s?"":f.s>=now?f.s:(f.e&&f.e>=now?now:""),t:"",m:""});n++}
    done.push(id)});
  if(!done.length||(n&&!put(P))||!markMoved(done))return;
  if(n){sync();if(document.getElementById("fm-plan"))render();if(say)toast(T.moved)}}
FM.planAbsorb=function(look){absorb(look,true)};
function unmoved(){var M=moved();return (FM.saved?FM.saved():[]).filter(function(id){return okid(id)&&M.indexOf(id)<0})}
function start(){if(!document.getElementById("fm-plan"))absorb(function(id){var b=document.querySelector('[data-fm-plan][data-kind="f"][data-id="'+id+'"]');return b?fromBtn(b):null});sync()}
document.readyState==="loading"?document.addEventListener("DOMContentLoaded",start):start();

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
/* 12/1 대표님 '마우스로 끌어서 순서 바꾸기': 손잡이(⠿)만 끈다(입력칸·링크는 그대로). Pointer Events 로 마우스·터치·펜 하나로.
   6px 넘게 움직여야 시작, 놓으면 저장. Esc·pointercancel·창 blur 는 취소. 목록·화면 끝에서 자동 스크롤. 키보드·화면 읽기는 ↑↓ 단추. */
function reord(from,to){var Q=get();if(from===to||from<0||from>=Q.length||to<0||to>=Q.length)return false;Q.splice(to,0,Q.splice(from,1)[0]);if(!put(Q)){toast(T.blocked);return false}toast(T.reord);return true}
function dragSort(ol,done){var items=[].slice.call(ol.children),D=null;if(items.length<2)return;
  items.forEach(function(li,i){li.classList.add("dg-on");var h=el("span",{cls:"dgh","aria-hidden":"true",title:T.grab},"⠿");li.insertBefore(h,li.firstChild);
    h.addEventListener("pointerdown",function(e){if(D||(e.pointerType==="mouse"&&e.button!==0))return;e.preventDefault();begin(e,h,li,i)})});
  function otop(){return ol.getBoundingClientRect().top}
  function begin(e,h,li,f){var t0=otop(),R=items.map(function(x){var r=x.getBoundingClientRect();return {t:r.top-t0,h:r.height}}),gp=Math.max(0,R[1].t-R[0].t-R[0].h);
    D={h:h,li:li,f:f,to:f,id:e.pointerId,y0:e.clientY-t0,y:e.clientY,on:false,R:R,st:R[f].h+gp,v:0,tm:0,sc:ol.closest(".fmd-body")};
    try{h.setPointerCapture(e.pointerId)}catch(x){}
    h.addEventListener("pointermove",mv);h.addEventListener("pointerup",up);h.addEventListener("pointercancel",cancel);G.addEventListener("blur",cancel);document.addEventListener("keydown",key,true)}
  function mv(e){if(!D||e.pointerId!==D.id)return;D.y=e.clientY;
    if(!D.on){if(Math.abs(D.y-otop()-D.y0)<6)return;D.on=true;document.documentElement.classList.add("dg-busy");D.li.classList.add("dg-cur");items.forEach(function(x){if(x!==D.li)x.classList.add("dg-sib")})}
    paint();auto()}
  function paint(){var R=D.R,f=D.f,last=R[R.length-1],dy=Math.max(-R[f].t,Math.min(last.t+last.h-R[f].t-R[f].h,D.y-otop()-D.y0)),tp=R[f].t+dy,bt=tp+R[f].h,to=f,k;   /* 위로 갈 땐 끄는 항목 윗변, 아래로 갈 땐 아랫변이 이웃 가운데를 넘으면 자리 바꿈(끝까지 끌면 맨 위·맨 아래가 확실히 됨) */
    for(k=f+1;k<R.length;k++)if(bt>R[k].t+R[k].h/2)to=k;
    for(k=f-1;k>=0;k--)if(tp<R[k].t+R[k].h/2)to=k;
    D.to=to;D.li.style.transform="translateY("+dy+"px)";
    items.forEach(function(x,k){if(x===D.li)return;var s=k>f&&k<=to?-D.st:k<f&&k>=to?D.st:0;x.style.transform=s?"translateY("+s+"px)":""})}
  function auto(){var a=0,b=G.innerHeight,y=D.y,v=0;if(D.sc){var r=D.sc.getBoundingClientRect();a=r.top;b=r.bottom}
    if(y<a+48)v=-Math.min(16,(a+48-y)/3);else if(y>b-48)v=Math.min(16,(y-b+48)/3);D.v=v;
    if(v&&!D.tm)D.tm=setInterval(function(){if(!D||!D.v){if(D){clearInterval(D.tm);D.tm=0}return}if(D.sc)D.sc.scrollTop+=D.v;else G.scrollBy(0,D.v);paint()},16)}
  function stop(ok){if(!D)return;var d=D;D=null;clearInterval(d.tm);d.h.removeEventListener("pointermove",mv);d.h.removeEventListener("pointerup",up);d.h.removeEventListener("pointercancel",cancel);
    G.removeEventListener("blur",cancel);document.removeEventListener("keydown",key,true);try{d.h.releasePointerCapture(d.id)}catch(x){}
    document.documentElement.classList.remove("dg-busy");items.forEach(function(x){x.style.transform="";x.classList.remove("dg-sib","dg-cur")});
    if(ok&&d.on&&d.to!==d.f)done(d.f,d.to)}
  function up(e){if(D&&e.pointerId===D.id)stop(true)}
  function cancel(){stop(false)}
  function key(e){if(D&&e.key==="Escape"){e.preventDefault();e.stopPropagation();stop(false)}}}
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
  box.appendChild(ol);dragSort(ol,function(f,t){if(reord(f,t)){render();sync()}})}
function move(i,dlt){var Q=get(),j=i+dlt;if(i<0||i>=Q.length||j<0||j>=Q.length)return;var t=Q[i];Q[i]=Q[j];Q[j]=t;if(!put(Q)){toast(T.blocked);return}render();
  var bs=document.querySelectorAll("#fm-plan .pitem")[j];if(bs){var b=bs.querySelectorAll(".pact button")[dlt<0?0:1];if(b&&!b.disabled)b.focus();else if(bs.querySelector("button:not([disabled])"))bs.querySelector("button:not([disabled])").focus()}}
function tools(){var t=document.getElementById("fm-plan-tools");if(!t)return;t.textContent="";
  function btn(lab,fn){var b=el("button",{type:"button",cls:"btn"},lab);b.addEventListener("click",fn);t.appendChild(b)}
  btn(T.share,function(){var P=get();if(!P.length)return;var u=location.href.split(/[?#]/)[0]+"?plan="+enc(P);var done=function(){toast(P.length>12?T.copied+" · "+T.over12:T.copied)};if(P.length>12&&navigator.share)toast(T.over12);if(navigator.share)navigator.share({title:document.title,url:u}).catch(function(){});else if(navigator.clipboard)navigator.clipboard.writeText(u).then(done,function(){prompt("",u)});else prompt("",u)});
  btn(T.ics,function(){var s=ics(get());if(!s){toast(T.noics);return}var u=URL.createObjectURL(new Blob([s],{type:"text/calendar;charset=utf-8"})),a=el("a",{href:u,download:"my-festival-plan.ics"});document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},5000)});
  btn(T.print,function(){G.print()});
  if(unmoved().length)btn(T.saved,moveSaved);   /* 11/30 p8: 아직 못 옮긴 예전 값이 남아 있을 때만(보통은 자동으로 옮겨져 보이지 않는다) */
  btn(T.clear,function(){if(get().length&&confirm(T.cfm)){if(!put([])){toast(T.blocked);return}render();sync()}})}
/* 예전 저장값(fm-saved) 가운데 아직 안 옮긴 것 → 일정(이미 있는 것·40개 넘는 것은 건너뜀). 옛 링크 ?from=saved 로도 부른다. 일정에서 뺀 축제는 되살리지 않는다 */
function moveSaved(){var S=unmoved();if(!S.length){tools();return}index().then(function(I){var P=get(),n=0,full=false;
  var now=new Date(Date.now()+9*36e5).toISOString().slice(0,10);
  S.forEach(function(id){var f=I[id];if(!f||f.k!=="f"||P.some(function(x){return x.id===id}))return;if(P.length>=MAX){full=true;return}
    P.push({id:id,k:"f",n:f.n,u:f.u,la:f.la,lo:f.lo,s:f.s,e:f.e,d:!f.s?"":f.s>=now?f.s:(f.e>=now?now:""),t:"",m:""});n++});
  if(n&&!put(P)){toast(T.blocked);return}if(!full)markMoved(S.filter(function(id){return !I[id]||P.some(function(x){return x.id===id})}));   /* 자료에 없는(끝났거나 바뀐) 옛 id 도 끝난 것으로 적는다 */
  toast(full?T.full:n?T.moved:S.some(function(id){return P.some(function(x){return x.id===id})})?T.tdup:T.nosaved);render();sync();tools()})}
function shared(){var q=new URLSearchParams(location.search).get("plan");if(!q)return;var R=dec(q);if(!R.length)return;var box=document.getElementById("fm-plan-shared");if(!box)return;
  index().then(function(I){box.hidden=false;box.textContent="";box.appendChild(el("p",{cls:"note"},T.shared));var ul=el("ul",{cls:"plist"});
    R.forEach(function(r){var f=I[r.id];ul.appendChild(el("li",{cls:"pitem"},(r.d||T.nodate)+(r.t?" "+r.t:"")+" · "+(f?f.n:T.unknown)))});box.appendChild(ul);
    var b=el("button",{type:"button",cls:"btn primary"},T.merge);b.addEventListener("click",function(){var P=get(),n=0,full=false;R.forEach(function(r){var f=I[r.id];if(!f||P.some(function(x){return x.id===r.id}))return;if(P.length>=MAX){full=true;return}
      P.push({id:r.id,k:f.k,n:f.n,u:f.u,la:f.la,lo:f.lo,s:f.s||"",e:f.e||"",d:r.d,t:r.t,m:""});n++});if(n&&!put(P)){toast(T.blocked);return}toast(full?T.full:n?T.merged:T.tdup);box.hidden=true;
      var sp=new URLSearchParams(location.search);sp.delete("plan");var qs=sp.toString();try{history.replaceState(null,"",location.pathname+(qs?"?"+qs:"")+location.hash)}catch(e){}render();sync();var fb=document.querySelector("#fm-plan button,#fm-plan input");if(fb)fb.focus()});
    box.appendChild(b)})}
function boot(){if(!document.getElementById("fm-plan"))return;tools();render();shared();
  var sp=new URLSearchParams(location.search);if(sp.get("from")==="saved"){sp.delete("from");var qs=sp.toString();try{history.replaceState(null,"",location.pathname+(qs?"?"+qs:""))}catch(e){}moveSaved()}
  else if(FM.saved&&FM.saved().some(function(id){return moved().indexOf(id)<0}))index().then(function(I){absorb(function(id){var f=I[id];return f&&f.k==="f"?f:null},true);tools()})}
document.readyState==="loading"?document.addEventListener("DOMContentLoaded",boot):boot();
/* ── 11/30 대표님 '작은 사이드 창': 상단 메뉴 '내 일정'(숫자 배지) → 오른쪽(휴대폰은 아래) 서랍. 페이지를 떠나지 않고 보기·순서 바꾸기·빼기.
   담기 누르면 잠깐 열려 보여 줌(자동으로 닫지 않음). 닫기: 버튼·Esc·바깥 누르기. role=dialog + aria-modal + 포커스 가두기, 닫으면 연 자리로 포커스 되돌림. */
var DR={ko:{title:"내 일정",all:"전체 일정 보기",close:"닫기",empty:"아직 담은 곳이 없어요. '＋ 내 일정에 담기'를 누르면 여기에 모여요.",n:"개",just:"방금 담음",note:"이 기기 브라우저에만 저장돼요"},
  en:{title:"My plan",all:"Open full plan",close:"Close",empty:"Nothing here yet. Tap '+ Add to my plan' and items gather here.",n:" items",just:"Just added",note:"Saved in this browser only"},
  ja:{title:"マイ日程",all:"日程ページを開く",close:"閉じる",empty:"まだ何もありません。「＋ マイ日程に追加」を押すとここに集まります。",n:"件",just:"追加しました",note:"このブラウザーにだけ保存"},
  zh:{title:"我的行程",all:"查看完整行程",close:"关闭",empty:"还没有项目。点“＋ 加入我的行程”后会显示在这里。",n:"项",just:"刚加入",note:"仅保存在本浏览器"}};
DR=DR[LANG]||DR.ko;
function badge(){if(!DR||!DR.title)return;var n=get().length;[].forEach.call(document.querySelectorAll("[data-fm-plan-n]"),function(b){b.textContent=n?String(n):"";b.hidden=!n;
  var a=b.closest("a");if(a)a.setAttribute("aria-label",DR.title+(n?" "+n+DR.n:""))})}
function planHref(){var a=document.querySelector("a.nplan");return a?a.getAttribute("href"):"/plan/"}
function dcss(){if(document.getElementById("fmd-css")||!document.head)return;var s=el("style",{id:"fmd-css"});s.textContent=
  ".npc{display:inline-flex;align-items:center;justify-content:center;min-width:18px;height:18px;margin-left:4px;padding:0 5px;border-radius:9px;background:var(--accent,#c2410c);color:#fff;font-size:11px;font-weight:700;line-height:1}.npc[hidden]{display:none}"+
  ".fmd-bg{position:fixed;inset:0;background:rgba(0,0,0,.28);z-index:3000}.fmd{position:fixed;z-index:3001;top:0;right:0;bottom:0;width:min(360px,100vw);display:flex;flex-direction:column;background:var(--panel,#fff);color:var(--ink,#111);border-left:1px solid var(--line,#ddd);box-shadow:-6px 0 24px rgba(0,0,0,.18)}"+
  ".fmd[hidden],.fmd-bg[hidden]{display:none}.fmd-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 8px 8px 16px;border-bottom:1px solid var(--line,#ddd)}.fmd-hd h2{margin:0;font-size:17px}"+
  ".fmd button,.fmd a.fb{min-height:44px;min-width:44px;border:1px solid var(--line,#ddd);background:var(--panel,#fff);color:inherit;border-radius:10px;padding:0 10px;font:inherit;font-size:14px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;text-decoration:none}"+
  ".fmd button[disabled]{opacity:.4;cursor:default}.fmd .fx{font-size:22px;border:0}.fmd-body{overflow:auto;flex:1}.fmd-l{list-style:none;margin:0;padding:8px 12px}.fmd-l li{border:1px solid var(--line,#ddd);border-radius:10px;padding:8px 10px;margin:0 0 8px}.fmd-l li.nw{outline:2px solid var(--accent,#c2410c)}"+
  ".fmd-l b,.fmd-l .nm{display:block;font-size:15px;word-break:keep-all}.fmd-l small{display:block;color:var(--sub,#555);font-size:13px;margin:2px 0 6px}.fmd-r{display:flex;gap:6px;flex-wrap:wrap}"+
  ".fmd-ft{display:flex;flex-wrap:wrap;gap:6px;padding:10px 12px;border-top:1px solid var(--line,#ddd)}.fmd-ft .pri{background:var(--ink,#111);color:var(--panel,#fff);border-color:var(--ink,#111)}.fmd-note{width:100%;margin:0;color:var(--sub,#555);font-size:12px}.fmd-e{padding:16px;margin:0;color:var(--sub,#555)}"+
  ".dg-on{position:relative;padding-left:40px!important}.dgh{position:absolute;left:0;top:0;bottom:0;width:32px;min-height:44px;display:flex;align-items:center;justify-content:center;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;color:var(--sub,#777);font-size:20px;line-height:1;border-radius:10px 0 0 10px;border-right:1px dashed var(--line,#ddd)}.dgh:hover{background:rgba(127,127,127,.12);color:var(--ink,#111)}"+
  ".dg-sib{transition:transform .15s ease}.dg-cur{z-index:5;box-shadow:0 10px 28px rgba(0,0,0,.25);outline:2px solid var(--accent,#c2410c);background:var(--panel,#fff)}html.dg-busy,html.dg-busy *{user-select:none!important;-webkit-user-select:none!important;cursor:grabbing!important}"+
  "@media (max-width:640px){.fmd{top:auto;left:0;width:100%;max-height:72vh;border-left:0;border-top:1px solid var(--line,#ddd);border-radius:14px 14px 0 0;box-shadow:0 -6px 24px rgba(0,0,0,.18)}}";
  document.head.appendChild(s)}
var DW=null,DBG=null,OPENER=null,NEWID="";
function drawer(){if(DW)return DW;dcss();DBG=el("div",{cls:"fmd-bg"});DBG.hidden=true;DBG.addEventListener("click",closeD);
  DW=el("div",{cls:"fmd",role:"dialog","aria-modal":"true","aria-labelledby":"fmd-h"});DW.hidden=true;
  var hd=el("div",{cls:"fmd-hd"});hd.appendChild(el("h2",{id:"fmd-h"},DR.title));var x=el("button",{type:"button",cls:"fx","aria-label":DR.close},"×");x.addEventListener("click",closeD);hd.appendChild(x);DW.appendChild(hd);
  DW.appendChild(el("div",{cls:"fmd-body"}));
  var ft=el("div",{cls:"fmd-ft"});ft.appendChild(el("a",{cls:"fb pri",href:planHref()},DR.all));
  var sh=el("button",{type:"button"},T.share);sh.addEventListener("click",function(){var P=get();if(!P.length)return;var u=new URL(planHref(),location.href).href.split(/[?#]/)[0]+"?plan="+enc(P);
    var done=function(){toast(P.length>12?T.copied+" · "+T.over12:T.copied)};if(navigator.share)navigator.share({title:DR.title,url:u}).catch(function(){});else if(navigator.clipboard)navigator.clipboard.writeText(u).then(done,function(){prompt("",u)});else prompt("",u)});ft.appendChild(sh);
  var ic=el("button",{type:"button"},T.ics);ic.addEventListener("click",function(){var s=ics(get());if(!s){toast(T.noics);return}var u=URL.createObjectURL(new Blob([s],{type:"text/calendar;charset=utf-8"})),a=el("a",{href:u,download:"my-festival-plan.ics"});document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},5000)});ft.appendChild(ic);
  ft.appendChild(el("p",{cls:"fmd-note"},DR.note));DW.appendChild(ft);
  DW.addEventListener("keydown",function(e){if(e.key==="Escape"){e.preventDefault();closeD();return}if(e.key!=="Tab")return;
    var f=[].filter.call(DW.querySelectorAll("a[href],button:not([disabled])"),function(n){return n.getClientRects().length>0});if(!f.length)return;
    var a=f[0],z=f[f.length-1];if(e.shiftKey&&(document.activeElement===a||!DW.contains(document.activeElement))){e.preventDefault();z.focus()}else if(!e.shiftKey&&(document.activeElement===z||!DW.contains(document.activeElement))){e.preventDefault();a.focus()}});
  document.addEventListener("focusin",function(e){if(DW&&!DW.hidden&&!DW.contains(e.target))DW.querySelector(".fx").focus()});
  document.body.appendChild(DBG);document.body.appendChild(DW);return DW}
function drawList(focusSel){if(!DW)return;var box=DW.querySelector(".fmd-body"),P=get();box.textContent="";
  DW.querySelector("#fmd-h").textContent=DR.title+(P.length?" ("+P.length+")":"");
  if(!P.length){box.appendChild(el("p",{cls:"fmd-e"},DR.empty))}else{
  var ol=el("ol",{cls:"fmd-l"});P.forEach(function(x,i){var li=el("li",x.id===NEWID?{cls:"nw"}:null);
    li.appendChild(okurl(x.u)?el("a",{cls:"nm",href:x.u},x.n||T.unknown):el("b",null,x.n||T.unknown));
    li.appendChild(el("small",null,(x.id===NEWID?DR.just+" · ":"")+(okd(x.d)?x.d:T.nodate)+(okt(x.t)?" "+x.t:"")));
    var r=el("div",{cls:"fmd-r"});
    function b(lab,aria,fn,dis,key){var k=el("button",{type:"button","aria-label":aria,"data-k":key+i},lab);if(dis)k.disabled=true;k.addEventListener("click",fn);r.appendChild(k)}
    b("↑",(x.n||"")+" "+T.up,function(){dmove(i,-1)},i===0,"u");b("↓",(x.n||"")+" "+T.down,function(){dmove(i,1)},i===P.length-1,"d");
    b(T.del,(x.n||"")+" "+T.del,function(){var Q=get().filter(function(y){return y.id!==x.id});if(!put(Q)){toast(T.blocked);return}after('[data-k="x'+Math.min(i,Q.length-1)+'"]')},false,"x");
    li.appendChild(r);ol.appendChild(li)});box.appendChild(ol);dragSort(ol,function(f,t){if(reord(f,t))after(null)})}
  if(focusSel){var f=DW.querySelector(focusSel);if(f&&!f.disabled)f.focus();else DW.querySelector(".fx").focus()}}
function dmove(i,d){var Q=get(),j=i+d;if(i<0||i>=Q.length||j<0||j>=Q.length)return;var t=Q[i];Q[i]=Q[j];Q[j]=t;if(!put(Q)){toast(T.blocked);return}
  after('[data-k="'+(d<0?"u":"d")+j+'"]:not([disabled]),[data-k="'+(d<0?"d":"u")+j+'"]')}
function after(sel){drawList(sel);sync();if(document.getElementById("fm-plan"))render()}
function openD(opener,newId){drawer();OPENER=opener||document.activeElement;NEWID=newId||"";DW.querySelector("a.fb").setAttribute("href",planHref());DBG.hidden=false;DW.hidden=false;drawList();DW.querySelector(".fx").focus()}
function closeD(){if(!DW||DW.hidden)return;DW.hidden=true;DBG.hidden=true;NEWID="";var o=OPENER;OPENER=null;if(o&&o.focus&&document.contains(o))o.focus()}
FM.planDrawer=openD;
document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[data-fm-drawer]");if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;
  if(document.getElementById("fm-plan"))return;   /* 일정 쪽에서는 그 쪽 목록을 그대로 쓴다 */
  e.preventDefault();openD(a)});
G.addEventListener("storage",function(e){if(e.key===K||e.key===null){badge();if(DW&&!DW.hidden&&!DW.contains(document.activeElement))drawList()}});
document.readyState==="loading"?document.addEventListener("DOMContentLoaded",function(){dcss();badge()}):(dcss(),badge());
})(typeof window!=="undefined"?window:globalThis);

;(function(){function lists(){return [].slice.call(document.querySelectorAll("ul.aw,table.near tbody"))}
function init(){var bars=document.querySelectorAll("[data-fm-awsort]");if(!bars.length)return;lists().forEach(function(u){[].forEach.call(u.children,function(c,i){c.setAttribute("data-o",i)})});
[].forEach.call(bars,function(bar){bar.hidden=false;bar.addEventListener("click",function(ev){var b=ev.target.closest("button[data-ord]");if(!b)return;var by=b.getAttribute("data-ord");
lists().forEach(function(u){var a=[].slice.call(u.children);a.sort(function(x,y){return by==="dist"?(+x.getAttribute("data-dist")||0)-(+y.getAttribute("data-dist")||0):(+x.getAttribute("data-o"))-(+y.getAttribute("data-o"))});a.forEach(function(c){u.appendChild(c)})});
[].forEach.call(document.querySelectorAll("[data-fm-awsort] button"),function(x){var on=x.getAttribute("data-ord")===by;x.classList.toggle("on",on);x.setAttribute("aria-pressed",on?"true":"false")})})})}
document.readyState==="loading"?document.addEventListener("DOMContentLoaded",init):init()})();
