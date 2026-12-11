/* 전국 축제 지도 쪽별 처음 안내(2026-12-01). 문구는 빌드가 window.PG 로 그 쪽 언어만 넣는다. 저장: localStorage fm-pg-<종류>(닫기·완료 때), fm-pg-off(모두 끔). */
(function(){var C=window.PG,M=document.querySelector("main[data-pg]");if(!C||!M)return;
var K="fm-pg-"+C.kind,OFF="fm-pg-off",RM=matchMedia("(prefers-reduced-motion: reduce)").matches,U=C.ui;
function sg(k){try{return localStorage.getItem(k)}catch(e){return "1"}}function ss(k){try{localStorage.setItem(k,String(Date.now()))}catch(e){}}
var cards=C.cards.filter(function(c){var t=document.querySelector(c[2]);return t&&t.getClientRects().length>0});if(!cards.length)return;
var st=document.createElement("style");st.textContent=".fmg{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:1200;width:min(420px,calc(100vw - 24px));max-height:40vh;max-height:40dvh;overflow:auto;background:var(--panel);color:var(--ink);border:1px solid var(--line);border-radius:var(--r3);box-shadow:var(--shadow);padding:14px 16px 12px}"+
".fmg h2{margin:0 26px 4px 0;font-size:15px;line-height:1.35}.fmg p{margin:0;font-size:13.5px;color:var(--sub);line-height:1.55}.fmg .fmg-n{display:flex;align-items:center;justify-content:space-between;margin-top:10px;gap:8px;flex-wrap:wrap}.fmg .fmg-d{font-size:12px;color:var(--mute)}.fmg .fmg-b{display:flex;gap:6px;flex-wrap:wrap}"+
".fmg button{border:1px solid var(--line);background:var(--chip);color:inherit;border-radius:var(--r2);padding:6px 12px;cursor:pointer;min-height:36px;font:inherit;font-size:13px}.fmg button.pri{background:var(--brand);border-color:var(--brand);color:var(--brand-ink)}.fmg .fmg-x{position:absolute;top:0;right:0;border:0;background:none;font-size:18px;line-height:1;min-height:44px;min-width:44px;padding:4px 8px;color:var(--mute)}"+".fmg .fmg-b button,.fmg-open{position:relative}.fmg .fmg-b button::after{content:'';position:absolute;inset:-4px -3px}.fmg-open::after{content:'';position:absolute;inset:-7px 0}.fmg .fmg-off{min-height:36px}"+"@media (max-height:700px){.fmg{max-height:32vh;max-height:32dvh}}"+
".fmg .fmg-off{border:0;background:none;padding:6px 0;color:var(--mute);text-decoration:underline;font-size:12px}.fmg button:focus-visible,.fmg-open:focus-visible{outline:2px solid var(--focus);outline-offset:2px}"+
".fmg-hl{outline:2px solid var(--brand)!important;outline-offset:3px;border-radius:var(--r2);scroll-margin-top:72px;scroll-margin-bottom:42vh}.fmg-more{display:inline-block;margin-top:4px;font-weight:600;color:var(--brand-fg)}"+
".fmg-open{margin:6px 0 0;border:1px solid var(--line);background:var(--chip);border-radius:999px;padding:2px 12px;font-size:12.5px;cursor:pointer;color:var(--sub);min-height:30px;display:inline-block}.fmg-open.on{border-color:var(--brand);color:var(--brand-fg);background:var(--brand-soft)}";
document.head.appendChild(st);
var box=null,i=0,hl=null,btn=document.createElement("button");btn.type="button";btn.className="fmg-open";btn.textContent=U.open;btn.setAttribute("aria-label",U.label);
var h1=M.querySelector("h1");if(h1)h1.insertAdjacentElement("afterend",btn);else M.insertBefore(btn,M.firstChild);
function unhl(){if(hl){hl.classList.remove("fmg-hl");hl=null}}
function close(off){unhl();ss(K);if(off)ss(OFF);btn.classList.remove("on");if(box){var f=box.contains(document.activeElement);box.remove();box=null;if(f)btn.focus()}}
function draw(focus,point){var c=cards[i],last=i===cards.length-1;unhl();box.textContent="";
 var x=document.createElement("button");x.type="button";x.className="fmg-x";x.textContent="×";x.setAttribute("aria-label",U.close);x.onclick=function(){close()};
 var h2=document.createElement("h2");h2.id="fmg-h";h2.textContent=c[0];
 var p=document.createElement("p");p.textContent=c[1];
 if(last&&C.howto){var a=document.createElement("a");a.href=C.howto;a.target="_blank";a.rel="noopener";a.className="fmg-more";a.textContent=U.more;p.appendChild(document.createTextNode(" "));p.appendChild(a)}
 var nav=document.createElement("div");nav.className="fmg-n";
 var d=document.createElement("span");d.className="fmg-d";d.textContent=(i+1)+" / "+cards.length;
 var btns=document.createElement("span");btns.className="fmg-b";
 var off=document.createElement("button");off.type="button";off.className="fmg-off";off.textContent=U.off;off.onclick=function(){close(true)};btns.appendChild(off);
 if(!last){var s=document.createElement("button");s.type="button";s.className="fmg-s";s.textContent=U.skip;s.onclick=function(){close()};btns.appendChild(s)}
 var g=document.createElement("button");g.type="button";g.className="pri fmg-g";g.textContent=last?U.done:U.next;g.onclick=function(){if(last)close();else{i++;draw(true,true)}};btns.appendChild(g);
 nav.appendChild(d);nav.appendChild(btns);box.appendChild(x);box.appendChild(h2);box.appendChild(p);box.appendChild(nav);
 var t=document.querySelector(c[2]);if(t){hl=t;t.classList.add("fmg-hl");if(point){try{t.scrollIntoView({block:"start",behavior:RM?"auto":"smooth"})}catch(e){}}}
 if(focus)g.focus()}
function show(focus,point){if(box)return;i=0;box=document.createElement("div");box.className="fmg";box.setAttribute("role","dialog");box.setAttribute("aria-labelledby","fmg-h");document.body.appendChild(box);draw(focus,point)}
btn.onclick=function(){btn.classList.remove("on");box?close():show(true,true)};
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&box)close()});
var force=/[?&]guide=1\b/.test(location.search);if(!force&&(sg(K)||sg(OFF)))return;
var touched=false;function mark(){touched=true}["pointerdown","keydown","wheel","touchstart","scroll"].forEach(function(ev){(ev==="scroll"?window:document).addEventListener(ev,mark,{once:true,passive:true,capture:true})});
setTimeout(function(){if(box)return;if(touched&&!force){btn.classList.add("on");return}var t=document.querySelector(cards[0][2]),r=t&&t.getBoundingClientRect();if(!r||r.top<0||r.top>innerHeight*0.6){btn.classList.add("on");return}show(false,false)},1500)})(); /* 12/4 P2: 자동 표시는 화면을 움직이지 않음, 대상이 화면 밖이면 단추만 강조 */
