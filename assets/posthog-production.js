/* Optional, event-only analytics for the public CPD exam site.
 * Activate only with an authorized PostHog project token and matching region.
 * No SDK, cookies, replay, autocapture or user/account identifiers.
 */
(function (w, d) {
  "use strict";
  const loc = w.location;
  const PROJECT_TOKEN = "phc_mdGte9S9yANv9dnLHcPVxYzu363X8aRFzVDx5dZdSnSf";
  const INGEST_ORIGIN = "https://us.i.posthog.com"; // Match the actual project's US or EU region.
  const HOME = "/cpd-exam";
  const STORE = "cpd_analytics_visit_v1";
  const CONSENT = "cpd_posthog_consent_v1";
  const MAX_IDLE = 4 * 60 * 60 * 1000; // A timed Mock can take 3 hours.
  const queued = Array.isArray(w.__cpdCaptureQueue) ? w.__cpdCaptureQueue.slice(0, 16) : [];
  delete w.__cpdCaptureQueue;
  w.cpdCapture = function () {};
  if (loc.protocol !== "https:" || loc.hostname !== "coolingpowder-debug.github.io" ||
      (loc.pathname !== HOME && !loc.pathname.startsWith(HOME + "/")) ||
      !/^phc_[A-Za-z0-9_-]{16,}$/.test(PROJECT_TOKEN) ||
      !/^https:\/\/(us|eu)\.i\.posthog\.com$/.test(INGEST_ORIGIN) ||
      typeof w.fetch !== "function" ||
      typeof w.crypto?.randomUUID !== "function") return;

  const knownSources = {
    youtube:"youtube", yt:"youtube", tiktok:"tiktok", tik_tok:"tiktok", tt:"tiktok",
    lemon8:"lemon8", lemon8_app:"lemon8", google:"google", google_search:"google",
    x:"x", twitter:"x", facebook:"facebook", fb:"facebook",
    instagram:"instagram", ig:"instagram", bing:"bing", email:"email"
  };
  const knownMediums = new Set(["video","shorts","social","organic","search","referral","cpc","ppc","paid","email","link"]);
  const safeCampaign = /^(?:(?:math|thai|english|law|cdd|cpd)(?:_s[1-9][0-9]?)?_ep[0-9]{1,3}|ep[0-9]{1,3}|ocsc_2570)$/;
  function matchHost(host, domain) { return host === domain || host.endsWith("." + domain); }
  function stringParam(q, key) { return (q.get(key) || "").trim().toLowerCase(); }
  const q = new URLSearchParams(loc.search);
  const tag = stringParam(q, "utm_source");
  const rawMedium = stringParam(q, "utm_medium");
  const medium = knownMediums.has(rawMedium) ? rawMedium : "";
  const campaign = stringParam(q, "utm_campaign");
  const content = (q.get("utm_content") || "").trim();
  let ref = null;
  try { if (d.referrer) ref = new URL(d.referrer); } catch (_) {}
  function refSource(host) {
    if (matchHost(host,"youtube.com") || matchHost(host,"youtu.be")) return "youtube";
    if (matchHost(host,"tiktok.com")) return "tiktok";
    if (matchHost(host,"lemon8-app.com") || matchHost(host,"lemon8.com") || host === "lemon8.onelink.me") return "lemon8";
    if (/(?:^|\.)google\.(?:com|[a-z]{2}|com\.[a-z]{2}|co\.[a-z]{2})$/.test(host)) return "google";
    if (matchHost(host,"bing.com")) return "bing";
    if (matchHost(host,"x.com") || matchHost(host,"twitter.com") || host === "t.co") return "x";
    if (matchHost(host,"facebook.com") || host === "fb.me") return "facebook";
    if (matchHost(host,"instagram.com")) return "instagram";
    return "other_referrer";
  }
  const internal = ref && ref.hostname === loc.hostname &&
    (ref.pathname === HOME || ref.pathname.startsWith(HOME + "/"));
  const isExternal = ref && !internal;
  const first = {
    source: tag ? (Object.prototype.hasOwnProperty.call(knownSources,tag) ? knownSources[tag] : "other_tagged") :
      isExternal ? refSource(ref.hostname.toLowerCase()) : internal ? "internal_unknown" : "direct_or_unknown",
    attribution: tag ? "utm" : isExternal ? "referrer" : internal ? "internal" : "no_referrer"
  };
  if (tag && medium) first.medium = medium;
  if (tag && safeCampaign.test(campaign)) first.campaign = campaign;
  if (first.source === "youtube" && tag && /^[A-Za-z0-9_-]{11}$/.test(content)) first.content_id = content;
  if ((first.source === "tiktok" || first.source === "lemon8") && tag && /^[0-9]{5,24}$/.test(content)) first.content_id = content;

  function validVisit(v) {
    return v && typeof v.id === "string" && /^[0-9a-f-]{36}$/i.test(v.id) &&
      v.first && (typeof v.first.source === "string") &&
      Number.isFinite(v.last) && Date.now() - v.last >= 0 && Date.now() - v.last < MAX_IDLE;
  }
  // Revalidate sessionStorage so untrusted stored strings never enter analytics.
  function restoreFirst(v) {
    const f = v.first;
    const sources = new Set([...Object.values(knownSources), "other_tagged","other_referrer","internal_unknown","direct_or_unknown"]);
    const attrs = new Set(["utm","referrer","internal","no_referrer"]);
    if (!sources.has(f.source) || !attrs.has(f.attribution)) return null;
    const clean = {source:f.source, attribution:f.attribution};
    if (knownMediums.has(f.medium)) clean.medium=f.medium;
    if (typeof f.campaign==="string" && safeCampaign.test(f.campaign)) clean.campaign=f.campaign;
    if (typeof f.content_id==="string" && ((f.source==="youtube" && /^[A-Za-z0-9_-]{11}$/.test(f.content_id)) ||
          (["tiktok","lemon8"].includes(f.source) && /^[0-9]{5,24}$/.test(f.content_id)))) clean.content_id=f.content_id;
    return clean;
  }
  function privacySignal() {
    return w.navigator.globalPrivacyControl === true || w.navigator.doNotTrack === "1" || w.doNotTrack === "1";
  }
  function storedChoice() {
    try {
      const value=w.localStorage.getItem(CONSENT);
      return ["allow","decline"].includes(value) ? value : null;
    } catch (_) { return null; }
  }
  let choice=storedChoice(), visit=null;
  function trackingAllowed() { return choice==="allow" && !privacySignal(); }
  function makeVisit() {
    let visit = null;
  try {
    const saved = JSON.parse(w.sessionStorage.getItem(STORE) || "null");
    if (validVisit(saved)) {
      const clean = restoreFirst(saved);
      // A new explicit campaign may start a new visit in this tab.
      if (clean && (!tag || JSON.stringify(clean) === JSON.stringify(first))) visit={id:saved.id,first:clean,last:saved.last};
    }
  } catch (_) {}
  if (!visit) visit={id:w.crypto.randomUUID(),first,last:Date.now()};
  return visit;

  }
  function remember() {
    visit.last=Date.now();
    try { w.sessionStorage.setItem(STORE, JSON.stringify(visit)); } catch (_) {}
  }
  function pagePath() {
    const p=loc.pathname;
    if (p===HOME || p===HOME+"/" || p===HOME+"/index.html") return HOME+"/";
    // Never record unknown paths or query strings.
    return /^\/cpd-exam\/(?:ep[0-9]{1,3}|mock-test|thai-live-dead-syllables|apply-ocsc-2570)\.html$/.test(p)
      ? p : HOME+"/other";
  }
  let attempts = Object.create(null);
  function send(event, properties) {
    if (!trackingAllowed() || !visit) return;
    remember();
    const body=JSON.stringify({
      api_key:PROJECT_TOKEN,event,distinct_id:visit.id,timestamp:new Date().toISOString(),
      properties:{$process_person_profile:false,$geoip_disable:true,
        traffic_source:visit.first.source,attribution_method:visit.first.attribution,
        ...(visit.first.medium ? {traffic_medium:visit.first.medium} : {}),
        ...(visit.first.campaign ? {traffic_campaign:visit.first.campaign} : {}),
        ...(visit.first.content_id ? {traffic_content:visit.first.content_id} : {}),
        page_path:pagePath(),...properties}
    });
    // No awaited network, no retries, no effect on the exam.
    try { w.fetch(INGEST_ORIGIN+"/i/v0/e/",{
      method:"POST",headers:{"Content-Type":"application/json"},body,
      keepalive:true,credentials:"omit",referrerPolicy:"no-referrer"
    }).catch(function () {}); } catch (_) {}
  }
  w.cpdCapture=function(name,p) {
    if (!trackingAllowed() || !visit) return;
    p=p && typeof p==="object" ? p : {};
    if ((name==="start_exam" || name==="submit_exam") && ["quick_five","mock"].includes(p.exam_type)) {
      const type=p.exam_type;
      if (name==="start_exam") {
        const a={attempt_id:w.crypto.randomUUID()};
        if (type==="mock" && Number.isInteger(p.set_no) && p.set_no>=1 && p.set_no<=20) a.set_no=p.set_no;
        attempts[type]=a;
        send("exam_started",{exam_type:type,...a});
      } else {
        const a=attempts[type] || {};
        delete attempts[type];
        send("exam_completed",{exam_type:type,...a});
      }
      return;
    }
    if (["play_solution_short","play_home_short","click_youtube","click_youtube_channel","click_subscribe"].includes(name)) {
      const fields={};
      if (typeof p.video_id==="string" && /^[A-Za-z0-9_-]{11}$/.test(p.video_id)) fields.video_id=p.video_id;
      send(name,fields);
    }
  };
  function deactivate() {
    visit=null;
    attempts=Object.create(null);
    try { w.sessionStorage.removeItem(STORE); } catch (_) {}
  }
  function activate() {
    if (!trackingAllowed() || visit) return;
    visit=makeVisit();
    send("site_page_view",{});
  }
  let refreshConsentUI=function () {};
  function setChoice(value) {
    choice=value;
    try { w.localStorage.setItem(CONSENT,value); } catch (_) {}
    if (trackingAllowed()) activate(); else deactivate();
    refreshConsentUI(false);
  }
  // A choice in the same browser applies across all open pages of this site.
  w.addEventListener("storage",function(e){
    if(e.key!==CONSENT && e.key!==null) return;
    choice=storedChoice();
    if (trackingAllowed()) activate(); else deactivate();
    refreshConsentUI(choice===null);
  });

  function installConsentUI() {
    if (!d.body || d.getElementById("cpd-analytics-choice")) return;
    function element(name,text,css) {
      const el=d.createElement(name);
      if (text) el.textContent=text;
      if (css) el.style.cssText=css;
      return el;
    }
    const panel=element("aside","",
      "box-sizing:border-box;max-width:64rem;margin:6px auto;padding:9px 12px;border:1px solid #a5b4c2;border-radius:8px;background:#f8fafc;color:#172435;font:13px/1.5 system-ui,sans-serif");
    panel.id="cpd-analytics-choice";
    panel.setAttribute("aria-label","ตัวเลือกสถิติการใช้งาน PostHog");
    const title=element("strong","เลือกการเก็บสถิติ PostHog","display:block");
    const note=element("p","ขอเก็บสถิติแหล่งที่มาและการเริ่ม/จบแบบฝึก ด้วย PostHog (US Cloud) ใช้รหัสสุ่มของการเข้าเว็บ ไม่ส่งชื่อ อีเมล คำตอบ คะแนน ไม่บันทึกหน้าจอ และตั้งค่า PostHog ไม่ให้เก็บ IP ไว้กับเหตุการณ์ การไม่อนุญาตไม่กระทบการฝึกสอบ ตัวเลือกนี้ใช้กับ PostHog เท่านั้น ไม่ได้ปิด Google Analytics (GA4) ที่เว็บใช้อยู่","margin:2px 0 5px");
    const status=element("p","","margin:0 0 5px;color:#405568");
    status.setAttribute("role","status");
    const actions=element("div","","display:flex;flex-wrap:wrap;gap:6px;align-items:center");
    const btnCSS="border:1px solid #58748b;background:#fff;color:#17364d;border-radius:5px;padding:5px 9px;font:inherit;cursor:pointer";
    const allow=element("button","อนุญาต PostHog",btnCSS+";background:#0b4b68;color:#fff");
    const decline=element("button","ไม่อนุญาต",btnCSS);
    allow.type=decline.type="button";
    allow.addEventListener("click",function(){if(!privacySignal())setChoice("allow");});
    decline.addEventListener("click",function(){setChoice("decline");});
    actions.appendChild(allow);actions.appendChild(decline);
    panel.appendChild(title);panel.appendChild(note);panel.appendChild(status);panel.appendChild(actions);
    panel.hidden=true;
    d.body.insertBefore(panel,d.body.firstChild);

    const review=element("button","ตั้งค่าสถิติ PostHog",
      "color:inherit;background:transparent;border:0;padding:2px;font:inherit;text-decoration:underline;cursor:pointer");
    review.type="button";
    review.setAttribute("aria-controls",panel.id);
    // Keep the review control available even when the site's home-screen
    // footer is hidden during a timed exam. This is in flow, never an overlay.
    const footer=element("footer","","text-align:center;margin:8px;color:inherit;font:12px/1.4 system-ui,sans-serif");
    footer.id="cpd-analytics-footer";
    footer.appendChild(review);
    d.body.appendChild(footer);
    refreshConsentUI=function(show) {
      const blocked=privacySignal();
      allow.disabled=blocked;
      allow.textContent="อนุญาต PostHog";
      decline.textContent=choice==="allow" ? "ถอนการอนุญาต PostHog" : "ไม่อนุญาต";
      status.textContent=blocked ? "เบราว์เซอร์ขอไม่ให้ติดตาม: PostHog ปิดอยู่" :
        choice==="allow" ? "สถานะ: อนุญาตแล้ว (ถอนการอนุญาตได้ทุกเวลา)" :
        choice==="decline" ? "สถานะ: ไม่อนุญาต" :
        "ไม่มีการส่งสถิติ PostHog จนกว่าจะอนุญาต ระบบจำตัวเลือกในเบราว์เซอร์นี้";
      panel.hidden=!show;
      review.setAttribute("aria-expanded",String(show));
    };
    review.addEventListener("click",function(){
      const show=panel.hidden;
      refreshConsentUI(show);
      if (show && typeof panel.scrollIntoView==="function") panel.scrollIntoView({block:"nearest"});
    });
    refreshConsentUI(choice===null);
  }
  if(d.readyState==="loading") d.addEventListener("DOMContentLoaded",installConsentUI,{once:true});
  else installConsentUI();

  // Only replay the short in-memory startup queue when this browser already
  // gave affirmative consent. No past events are replayed after a new choice.
  if (trackingAllowed()) {
    activate();
    queued.forEach(function(args){
      if(Array.isArray(args)) w.cpdCapture(args[0],args[1]);
    });
  } else {
    deactivate();
  }
})(window,document);
