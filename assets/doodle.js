/* AI태식이네 전국 축제 지도 — 한국판 구글 두들 엔진 (K-Doodle v1.0)
 * 4계절 기본 테마(봄·여름·가을·겨울) + 대한민국 10대 국경일·명절·스페셜 자동 전환 및 자동 복귀
 * 4개 언어(ko/en/ja/zh) · KST(UTC+9) 기준 · 외부 리소스·쿠키·개인정보 0건 · prefers-reduced-motion 존중
 * 미리보기 쿼리: ?date=YYYY-MM-DD | ?doodle=xmas|newyear|seollal|samil|children|hyunchung|gwangbok|chuseok|gaecheon|hangeul | ?season=spring|summer|autumn|winter
 */
(function () {
  "use strict";

  var SVG_ATTR = 'xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true"';
  function makeSvgNode(markup) {
    try {
      var doc = new DOMParser().parseFromString(markup, "image/svg+xml");
      if (doc && doc.documentElement && doc.documentElement.tagName.toLowerCase() === "svg") {
        return document.importNode(doc.documentElement, true);
      }
    } catch (e) {}
    return null;
  }
  var ICONS = {
    winter: '<svg ' + SVG_ATTR + '><g stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M12 2.5v19M3.8 7.2l16.4 9.6M20.2 7.2L3.8 16.8"/><path d="M9.6 4.8L12 7l2.4-2.2M9.6 19.2L12 17l2.4 2.2"/></g></svg>',
    spring: '<svg ' + SVG_ATTR + '><g fill="currentColor"><circle cx="12" cy="6.2" r="3.2"/><circle cx="17.5" cy="10.2" r="3.2"/><circle cx="15.4" cy="16.6" r="3.2"/><circle cx="8.6" cy="16.6" r="3.2"/><circle cx="6.5" cy="10.2" r="3.2"/></g><circle cx="12" cy="12" r="2.2" fill="#ffe066"/></svg>',
    summer: '<svg ' + SVG_ATTR + '><circle cx="12" cy="9.5" r="4.2" fill="#ffd43b"/><path d="M12 2.2v2M17.2 4.3l-1.4 1.4M6.8 4.3l1.4 1.4M19.3 9.5h-2M6.7 9.5h-2" stroke="#ffd43b" stroke-width="1.8" stroke-linecap="round"/><path d="M2.5 17.5c2-1.8 4-1.8 6 0s4 1.8 6 0 4-1.8 7 0M2.5 21c2-1.6 4-1.6 6 0s4 1.6 6 0 4-1.6 7 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    autumn: '<svg ' + SVG_ATTR + '><path d="M12 2.5l2.3 4.8 4.4-1.5-2.1 4.4 4 1.8-4.5 2.4 1.2 3.2-4.3-1.4V21.5h-2v-5.3l-4.3 1.4 1.2-3.2-4.5-2.4 4-1.8-2.1-4.4 4.4 1.5z" fill="currentColor"/></svg>',
    xmas: '<svg ' + SVG_ATTR + '><path d="M12 2.2l1.1 2.3 2.5.3-1.8 1.7.4 2.5-2.2-1.2-2.2 1.2.4-2.5-1.8-1.7 2.5-.3z" fill="#ffd43b"/><path d="M12 7.2l5.6 6.8h-2.4l3.5 4.8H5.3l3.5-4.8H6.4z" fill="currentColor"/><rect x="10.6" y="18.8" width="2.8" height="3" rx=".7" fill="#ffd43b"/><circle cx="10.8" cy="13.2" r="1" fill="#ff6b6b"/><circle cx="13.7" cy="16.2" r="1" fill="#ffd43b"/></svg>',
    newyear: '<svg ' + SVG_ATTR + '><path d="M12 5.2v2.2M6.5 7.5l1.6 1.6M17.5 7.5l-1.6 1.6M4 13h2.2M17.8 13H20" stroke="#ffd43b" stroke-width="1.8" stroke-linecap="round"/><path d="M7.2 15.5a4.8 4.8 0 0 1 9.6 0z" fill="#ffd43b"/><path d="M2.5 16.5h19M4.5 19.8c2.2-1.2 4.8-1.2 7.5 0 2.7 1.2 5.3 1.2 7.5 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    seollal: '<svg ' + SVG_ATTR + '><path d="M8.5 5.2c1.2 1.2 5.8 1.2 7 0l-1.3 3H9.8z" fill="#ffd43b"/><path d="M9.2 8.2h5.6c2.8 1.5 4.7 4.4 4.7 7.6 0 3.3-3.1 5.4-7.5 5.4S4.5 19.1 4.5 15.8c0-3.2 1.9-6.1 4.7-7.6z" fill="currentColor"/><path d="M8.5 8.5h7" stroke="#ffd43b" stroke-width="1.9" stroke-linecap="round"/><circle cx="12" cy="14.5" r="2.2" fill="#ffd43b"/></svg>',
    taegeuk: '<svg ' + SVG_ATTR + '><circle cx="12" cy="12" r="9.2" fill="#fff" stroke="currentColor" stroke-width="1.2"/><path d="M12 2.8a9.2 9.2 0 0 1 0 18.4 4.6 4.6 0 0 1 0-9.2 4.6 4.6 0 0 0 0-9.2z" fill="#c60c30"/><path d="M12 21.2a9.2 9.2 0 0 1 0-18.4 4.6 4.6 0 0 0 0 9.2 4.6 4.6 0 0 1 0 9.2z" fill="#003478"/></svg>',
    children: '<svg ' + SVG_ATTR + '><ellipse cx="8.2" cy="9.2" rx="4.2" ry="5.2" fill="#ff758f"/><ellipse cx="15.8" cy="8.2" rx="4.2" ry="5.2" fill="#ffd43b"/><path d="M8.2 14.4c0 3 1.4 4.5 1.8 7.2M15.8 13.4c0 3.2-1.4 5-1.8 8.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    hyunchung: '<svg ' + SVG_ATTR + '><circle cx="12" cy="10.2" r="5.6" stroke="currentColor" stroke-width="2"/><path d="M8.8 14.8L6.5 21.2l3.4-1.7 2.1-3.4M15.2 14.8l2.3 6.4-3.4-1.7-2.1-3.4" fill="currentColor"/></svg>',
    chuseok: '<svg ' + SVG_ATTR + '><circle cx="12" cy="10.5" r="6.8" fill="#ffd43b"/><path d="M4.2 17.5a3 3 0 0 1 2.8-3 3.8 3.8 0 0 1 7.2-.6 2.8 2.8 0 0 1 5.6.8 2.6 2.6 0 0 1-2.6 2.8z" fill="currentColor" opacity=".92"/></svg>',
    gaecheon: '<svg ' + SVG_ATTR + '><circle cx="12" cy="7.5" r="3.2" fill="#ffd43b"/><path d="M3 19.2L9.5 10l3.2 4.4 2.5-3.2L21 19.2z" fill="currentColor"/><path d="M7.5 13.2h9" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round" opacity=".65"/></svg>',
    hangeul: '<svg ' + SVG_ATTR + '><path d="M4.2 6.2h5.2v5.2" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/><circle cx="16.8" cy="8.8" r="2.7" stroke="#ffd43b" stroke-width="2.1"/><rect x="5" y="14.2" width="5.4" height="5.2" rx=".8" stroke="#ffd43b" stroke-width="2"/><path d="M14.2 14.4v5h5.2" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  var SEASONS = {
    winter: {
      icon: "winter", a: "#0b4f8a", b: "#38bdf8", da: "#58a6ff", db: "#38bdf8",
      badge: { ko: "겨울 축제 시즌", en: "Winter Season", ja: "冬祭りシーズン", zh: "冬季庆典季" }
    },
    spring: {
      icon: "spring", a: "#b8326a", b: "#f48fb1", da: "#f48fb1", db: "#fbcfe8",
      badge: { ko: "봄꽃 축제 시즌", en: "Spring Blossoms", ja: "春の花祭り", zh: "春季赏花季" }
    },
    summer: {
      icon: "summer", a: "#026aa7", b: "#38bdf8", da: "#4fc3f7", db: "#fde047",
      badge: { ko: "여름 축제 시즌", en: "Summer Festivals", ja: "夏祭りシーズン", zh: "夏季庆典季" }
    },
    autumn: {
      icon: "autumn", a: "#b44d12", b: "#f59e0b", da: "#f59e0b", db: "#fb923c",
      badge: { ko: "가을 단풍 시즌", en: "Autumn Foliage", ja: "秋の紅葉祭り", zh: "秋季红叶季" }
    }
  };

  /* 대한민국 10대 국경일·명절·스페셜 두들 (종료 즉시 기본 계절로 자동 복귀) */
  var DOODLES = {
    xmas: {
      icon: "xmas", mood: "fest", a: "#146c43", b: "#d4af37", bg: "#eef8f2", ink: "#0f5132", bd: "#86cfa8",
      dbg: "#11241a", dink: "#86efac", dbd: "#276749",
      text: {
        ko: "크리스마스 스페셜 · 빛축제와 겨울 마켓을 지도에서 만나 보세요",
        en: "Christmas Special · Explore Korea's winter lights & holiday markets",
        ja: "クリスマス特集 · 韓国の光の祭りとクリスマスマーケットを探そう",
        zh: "圣诞特别季 · 在地图上探索韩国冬季灯光节与圣诞市集"
      }
    },
    newyear: {
      icon: "newyear", mood: "fest", a: "#b84214", b: "#f59e0b", bg: "#fff6ec", ink: "#8a2e0b", bd: "#f3b982",
      dbg: "#29180d", dink: "#fdba74", dbd: "#9a3412",
      text: {
        ko: "새해 해돋이 스페셜 · 전국 해맞이 명소와 일출 시각을 확인하세요",
        en: "New Year Sunrise · Check sunrise festivals & first-light times across Korea",
        ja: "新年初日の出特集 · 韓国各地の初日の出祭りと日の出時刻をチェック",
        zh: "新年日出特别季 · 查看韩国各地迎日出庆典与日出时刻"
      }
    },
    seollal: {
      icon: "seollal", mood: "fest", a: "#a61c2b", b: "#d4af37", bg: "#fdf2f2", ink: "#841623", bd: "#ebb2b8",
      dbg: "#2a1216", dink: "#fda4af", dbd: "#9f1239",
      text: {
        ko: "설날 연휴 · 새해 복 많이 받으세요! 전국 설맞이 전통 행사를 모아 봤어요",
        en: "Seollal (Korean Lunar New Year) · Discover traditional New Year events",
        ja: "旧正月(ソルラル)連休 · 韓国の伝統行事とお正月イベントをまとめました",
        zh: "韩国春节连休 · 新年快乐！汇总韩国各地传统迎新活动"
      }
    },
    samil: {
      icon: "taegeuk", mood: "calm", a: "#163d7a", b: "#c60c30", bg: "#f2f6fc", ink: "#123266", bd: "#aac2e4",
      dbg: "#121c2d", dink: "#93c5fd", dbd: "#2a4a7f",
      text: {
        ko: "3·1절 · 독립을 외친 그날의 뜻을 기립니다",
        en: "Independence Movement Day (Mar 1) · Honoring Korea's March 1st spirit",
        ja: "三一節(3月1日) · 韓国の祝日 — 地域の記念行事をご案内します",
        zh: "三一节(3月1日) · 韩国法定纪念日"
      }
    },
    children: {
      icon: "children", mood: "fest", a: "#0b6fa4", b: "#ff758f", bg: "#f0f8ff", ink: "#0a527a", bd: "#9bd0ee",
      dbg: "#10202e", dink: "#7dd3fc", dbd: "#1d5b84",
      text: {
        ko: "어린이날 스페셜 · 아이와 함께 가기 좋은 전국 축제를 찾아보세요",
        en: "Children's Day · Family-friendly festivals across Korea",
        ja: "こどもの日特集 · 家族で楽しめる韓国のお祭りを探そう",
        zh: "韩国儿童节 · 探索适合亲子同游的韩国庆典"
      }
    },
    hyunchung: {
      icon: "hyunchung", mood: "solemn", a: "#334155", b: "#64748b", bg: "#f3f5f8", ink: "#1e293b", bd: "#cbd5e1",
      dbg: "#161b22", dink: "#cbd5e1", dbd: "#475569",
      text: {
        ko: "현충일 · 순국선열과 호국영령을 추모합니다",
        en: "Memorial Day (June 6) · Remembering those who served Korea",
        ja: "顕忠日(6月6日) · 韓国の戦没者追悼記念日",
        zh: "显忠日(6月6日) · 韩国法定追悼纪念日"
      }
    },
    gwangbok: {
      icon: "taegeuk", mood: "calm", a: "#103e80", b: "#d4af37", bg: "#f2f6fc", ink: "#0f346b", bd: "#a8c0e4",
      dbg: "#121c2d", dink: "#93c5fd", dbd: "#274c82",
      text: {
        ko: "광복절 · 빛을 되찾은 날, 전국 기념 행사와 여름 축제를 함께 확인하세요",
        en: "National Liberation Day (Aug 15) · Commemorating Korea's liberation",
        ja: "光復節(8月15日) · 韓国の祝日 — 各地の記念イベントと夏祭り",
        zh: "光复节(8月15日) · 韩国法定假日与各地纪念活动"
      }
    },
    chuseok: {
      icon: "chuseok", mood: "fest", a: "#37306b", b: "#e8b931", bg: "#f5f3fc", ink: "#2b2457", bd: "#c5bce8",
      dbg: "#1a1730", dink: "#fde68a", dbd: "#4c438f",
      text: {
        ko: "추석 한가위 · 풍성한 한가위 보내세요! 연휴 전통·달맞이 행사 모아 보기",
        en: "Chuseok (Korean Harvest Festival) · Explore autumn heritage events",
        ja: "秋夕(チュソク)連休 · 韓国の伝統行事とお月見イベントをご案内",
        zh: "韩国中秋(秋夕)连休 · 探索韩国传统民俗与赏月庆典"
      }
    },
    gaecheon: {
      icon: "gaecheon", mood: "calm", a: "#1c5d99", b: "#d99b26", bg: "#f2f7fc", ink: "#154675", bd: "#a6c7e6",
      dbg: "#111f2e", dink: "#93c5fd", dbd: "#255787",
      text: {
        ko: "개천절 · 맑은 가을 하늘 아래 연휴 축제를 지도에서 찾아보세요",
        en: "National Foundation Day (Oct 3) · Enjoy Korea's autumn holiday festivals",
        ja: "開天節(10月3日) · 韓国の建国記念日と秋の連休イベント",
        zh: "开天节(10月3日) · 韩国法定假日与秋季庆典"
      }
    },
    hangeul: {
      icon: "hangeul", mood: "fest", a: "#15616d", b: "#d4af37", bg: "#eff8f9", ink: "#0f4952", bd: "#9cd2d9",
      dbg: "#102226", dink: "#67e8f9", dbd: "#1d6370",
      text: {
        ko: "한글날 · 아름다운 우리 글의 날, 한글·가을 문화 축제를 만나 보세요",
        en: "Hangeul Day (Oct 9) · Celebrating the Korean alphabet & autumn culture",
        ja: "ハングルの日(10月9日) · 韓国語文字の記念日と秋の文化祭り",
        zh: "韩文日(10月9日) · 纪念韩文创制与韩国秋季文化庆典"
      }
    }
  };

  /* 음력 명절(우주항공청·KASI 공식 월력요항 확인분만 등록 — 추측 금지) */
  var LUNAR_RANGES = [
    ["2027-02-06", "2027-02-09", "seollal"],
    ["2027-09-14", "2027-09-16", "chuseok"]
  ];

  function pad2(n) { return n < 10 ? "0" + n : String(n); }

  function getLang() {
    var raw = (window.I18N && window.I18N.lang) || document.documentElement.lang || "ko";
    raw = String(raw).toLowerCase();
    if (raw.indexOf("ja") === 0) return "ja";
    if (raw.indexOf("zh") === 0) return "zh";
    if (raw.indexOf("en") === 0) return "en";
    return "ko";
  }

  function getKstYmd() {
    var qd = (location.search.match(/[?&]date=(\d{4}-\d{2}-\d{2})/) || [])[1];
    if (qd) {
      var p = qd.split("-");
      return { y: +p[0], m: +p[1], d: +p[2], iso: qd };
    }
    var kst = new Date(Date.now() + 9 * 3600 * 1000);
    var y = kst.getUTCFullYear(), m = kst.getUTCMonth() + 1, d = kst.getUTCDate();
    return { y: y, m: m, d: d, iso: y + "-" + pad2(m) + "-" + pad2(d) };
  }

  function seasonOf(m) {
    if (m === 12 || m <= 2) return "winter";
    if (m >= 3 && m <= 5) return "spring";
    if (m >= 6 && m <= 8) return "summer";
    return "autumn";
  }

  function doodleOf(dt) {
    var qk = (location.search.match(/[?&]doodle=([a-z]+)/) || [])[1];
    if (qk && Object.prototype.hasOwnProperty.call(DOODLES, qk)) return qk;
    for (var i = 0; i < LUNAR_RANGES.length; i++) {
      var r = LUNAR_RANGES[i];
      if (dt.iso >= r[0] && dt.iso <= r[1]) return r[2];
    }
    var m = dt.m, d = dt.d;
    if (m === 12 && d >= 10 && d <= 25) return "xmas";
    if ((m === 12 && d >= 31) || (m === 1 && d <= 2)) return "newyear";
    if (m === 3 && d === 1) return "samil";
    if (m === 5 && (d === 4 || d === 5)) return "children";
    if (m === 6 && d === 6) return "hyunchung";
    if (m === 8 && (d === 14 || d === 15)) return "gwangbok";
    if (m === 10 && d === 3) return "gaecheon";
    if (m === 10 && (d === 8 || d === 9)) return "hangeul";
    return null;
  }

  var lang = getLang();
  var dt = getKstYmd();
  var qs = (location.search.match(/[?&]season=(spring|summer|autumn|winter)/) || [])[1];
  var season = qs || seasonOf(dt.m);
  var dkey = qs ? null : doodleOf(dt);
  var dd = dkey ? DOODLES[dkey] : null;
  var sn = SEASONS[season] || SEASONS.winter;
  var root = document.documentElement;

  root.setAttribute("data-fm-season", season);
  if (dkey) root.setAttribute("data-fm-doodle", dkey);
  if (dd && dd.mood) root.setAttribute("data-fm-mood", dd.mood);

  var a = dd ? dd.a : sn.a;
  var b = dd ? dd.b : sn.b;
  root.style.setProperty("--dd-a", a);
  root.style.setProperty("--dd-b", b);
  if (dd) {
    root.style.setProperty("--dd-bg", dd.bg);
    root.style.setProperty("--dd-ink", dd.ink);
    root.style.setProperty("--dd-bd", dd.bd);
    root.style.setProperty("--dd-dbg", dd.dbg);
    root.style.setProperty("--dd-dink", dd.dink);
    root.style.setProperty("--dd-dbd", dd.dbd);
  }

  /* 1) 상단 로고 뱃지 한국판 구글 두들 SVG 교체 (지도 화면 .glogo .logo 및 하위 페이지 .top .logo i) */
  var iconKey = dd ? dd.icon : sn.icon;
  var svgHtml = ICONS[iconKey] || ICONS.winter;
  var labelTxt = dd ? (dd.text[lang] || dd.text.ko) : (sn.badge[lang] || sn.badge.ko);
  var logos = document.querySelectorAll(".glogo .logo, .top .logo i");
  for (var li = 0; li < logos.length; li++) {
    logos[li].textContent = "";
    var lgSvg = makeSvgNode(svgHtml);
    if (lgSvg) logos[li].appendChild(lgSvg);
    logos[li].classList.add("fm-dlogo");
    logos[li].setAttribute("title", labelTxt);
  }

  /* 2) 스페셜 두들 리본/배너 표시 (기간 외에는 자동 숨김·기본 계절 복귀) */
  var mapWrap = document.getElementById("mapwrap-d");
  if (mapWrap) {
    /* 지도 메인 화면 */
    var hday = document.getElementById("hday");
    if (dd && hday) {
      hday.className = "hday fm-dd fm-dd-m-" + dd.mood + " dd-" + dkey;
      hday.textContent = "";
      var hIco = document.createElement("span");
      hIco.className = "fm-dd-ico";
      hIco.setAttribute("aria-hidden", "true");
      var hSvg = makeSvgNode(svgHtml);
      if (hSvg) hIco.appendChild(hSvg);
      var hTxt = document.createElement("span");
      hTxt.textContent = labelTxt;
      hday.appendChild(hIco);
      hday.appendChild(hTxt);
      hday.hidden = false;
    }

    /* 엄숙 추모일(현충일 등)은 화려한 파티클·장식 자동 일시정지 */
    if (dd && dd.mood === "solemn") {
      mapWrap.classList.add("solemn-on");
      return;
    }

    /* 계절 캔버스 활성화 (겨울: winter-on, 봄·여름·가을: season-*) */
    var wcard = document.getElementById("wcard");
    if (season === "winter") {
      mapWrap.classList.add("winter-on");
      if (wcard) wcard.hidden = false;
      /* 크리스마스 소품(트리·선물·산타)은 12/10~12/25 또는 ?doodle=xmas 에만 표시, 12/26 자동 복귀! */
      if (dkey !== "xmas") mapWrap.classList.add("xmas-off");
    } else {
      var box = document.getElementById("sdeco");
      var scard = document.getElementById("scard");
      var T = {
        spring: {
          p: ["🌸", "🌸", "💮", "🌼"],
          ch: [["🌷", 24, "l", "250px", "s"], ["🌳", 58, "r", "240px", ""], ["🐝", 28, "t", "30%", "b"], ["🦋", 30, "t", "62%", "b opt"], ["🌱", 30, "l", "292px", "s opt"], ["🐣", 30, "r", "306px", "b opt"]],
          card: ["🌸 봄꽃 축제 시즌", "벚꽃·유채·튤립 축제가 이어지는 때예요. 꽃 피는 시기는 날씨에 따라 1~2주 달라지니 개화 소식을 꼭 확인하세요."]
        },
        summer: {
          p: ["💧", "🫧", "💧"],
          ch: [["⛱️", 50, "l", "250px", "s"], ["🏖️", 54, "r", "240px", ""], ["🐚", 26, "l", "300px", "b opt"], ["🍉", 30, "r", "304px", "b opt"], ["🐬", 34, "t", "40%", "b opt"]],
          card: ["🏖️ 여름 축제 시즌", "바다·물놀이·불꽃 축제의 계절이에요. 한낮 더위와 소나기에 대비하고, 야간 행사는 막차 시간을 미리 확인하세요."]
        },
        autumn: {
          p: ["🍁", "🍂", "🍁", "🍃"],
          ch: [["🌾", 48, "l", "250px", "s"], ["🍁", 56, "r", "240px", "s"], ["🐿️", 30, "l", "298px", "b opt"], ["🌰", 26, "r", "300px", "b opt"], ["🎑", 34, "t", "45%", "opt"]],
          card: ["🍁 가을 축제 시즌", "단풍·국화·먹거리 축제가 몰리는 때예요. 주말 정체가 심하니 대중교통이나 이른 출발을 권해요."]
        }
      }[season];
      if (T && box) {
        mapWrap.classList.add("season-" + season);
        var g = document.createElement("div");
        g.className = "ground";
        box.appendChild(g);
        for (var pi = 0; pi < 10; pi++) {
          var pc = document.createElement("span");
          pc.className = "pc";
          pc.textContent = T.p[pi % T.p.length];
          pc.style.left = (Math.random() * 100) + "%";
          pc.style.fontSize = (12 + Math.random() * 10) + "px";
          pc.style.animationDuration = (16 + Math.random() * 14) + "s";
          pc.style.animationDelay = (-Math.random() * 20) + "s";
          box.appendChild(pc);
        }
        T.ch.forEach(function (c) {
          var el = document.createElement("span");
          el.className = "ch " + c[4];
          el.textContent = c[0];
          el.style.fontSize = Math.round(c[1] * 0.78) + "px";
          if (c[2] === "l") { el.style.left = c[3]; el.style.bottom = "12px"; }
          else if (c[2] === "r") { el.style.right = c[3]; el.style.bottom = "11px"; }
          else { el.style.left = c[3]; el.style.top = "70px"; }
          box.appendChild(el);
        });
        var sc = window.I18N && window.I18N.season;
        if (sc) {
          if (!sc[season]) scard = null;
          else T.card = sc[season];
        }
        if (scard && window.innerWidth >= 1100) {
          var bEl = document.createElement("b"); bEl.textContent = T.card[0];
          var sEl = document.createElement("span"); sEl.textContent = T.card[1];
          var nEl = document.createElement("nav");
          var navItems = sc ? [["weekend/", sc.weekend]] : [["weekend/", "이번 주말"], ["region/", "지역별"], ["guide/", "가이드"]];
          navItems.forEach(function (it) {
            var lk = document.createElement("a"); lk.href = it[0]; lk.textContent = it[1]; nEl.appendChild(lk);
          });
          scard.textContent = "";
          scard.appendChild(bEl); scard.appendChild(sEl); scard.appendChild(nEl);
          scard.hidden = false;
        }
      }
    }
  } else if (dd) {
    /* 하위 페이지(지역·월별·축제 상세 등 전 페이지): 스페셜 기간에만 헤더 아래 슬림 1줄 두들 리본 자동 표시 */
    var hdr = document.querySelector("header.top");
    if (hdr && !document.getElementById("fm-dbar")) {
      var bar = document.createElement("div");
      bar.id = "fm-dbar";
      bar.className = "fm-dbar fm-dd-m-" + dd.mood + " dd-" + dkey;
      bar.setAttribute("role", "note");
      var bIn = document.createElement("div");
      bIn.className = "fm-dbar-in";
      var bIco = document.createElement("span");
      bIco.className = "fm-dd-ico";
      bIco.setAttribute("aria-hidden", "true");
      var bSvg = makeSvgNode(svgHtml);
      if (bSvg) bIco.appendChild(bSvg);
      var bTxt = document.createElement("span");
      bTxt.textContent = labelTxt;
      bIn.appendChild(bIco);
      bIn.appendChild(bTxt);
      bar.appendChild(bIn);
      hdr.insertAdjacentElement("afterend", bar);
    }
  }
})();
