(() => {
  const pages = ['home','pricing','detailing','about','reviews','shop'];
  if ([...new URLSearchParams(location.search).keys()].some(k=>!['motion','v','version'].includes(k)) || !document.getElementById('home')) return;
  const guide = document.createElement('aside');
  guide.id = 'sbGuide';
  guide.hidden = true;
  guide.setAttribute('aria-label','Dino, STANCEBOUND guide');
  guide.innerHTML = `
    <button type="button" class="pilot" aria-label="Open Dino chat" aria-controls="pilotLinks" aria-expanded="false">
      <svg aria-hidden="true" viewBox="0 0 116 104" fill="none">
        <defs>
          <linearGradient id="helmet" x2=".8" y2="1">
            <stop stop-color="#83858d"/><stop offset=".22" stop-color="white"/>
            <stop offset=".48" stop-color="#bfc3ca"/><stop offset=".74" stop-color="#646772"/><stop offset=".98" stop-color="#eee"/>
          </linearGradient>
          <linearGradient id="shield" x2=".25" y2="1">
            <stop stop-color="#15161d"/><stop offset=".25" stop-color="#424754"/>
            <stop offset=".44" stop-color="#11131a"/><stop offset=".8" stop-color="#05050a"/><stop offset="1" stop-color="#64101b"/>
          </linearGradient>
          <clipPath id="pitWall"><path d="M0 -20H116V90H0Z"/></clipPath>
          <g id="pitGlove" stroke="#080911" stroke-width="2" stroke-linejoin="round">
            <path fill="#a60b20" d="M6 89Q5 72 25 71L34 87Z"/>
            <path fill="url(#helmet)" d="M4 87Q4 77 17 77Q30 75 33 89L30 98H7Z"/>
            <path fill="#252830" d="M8 87H29V95H8Z"/>
            <rect x="4" y="86" width="8" height="13" rx="4" fill="url(#helmet)"/>
            <rect x="11" y="84" width="8" height="17" rx="4" fill="url(#helmet)"/>
            <rect x="18" y="84" width="8" height="16" rx="4" fill="url(#helmet)"/>
            <rect x="25" y="86" width="8" height="12" rx="4" fill="url(#helmet)"/>
          </g>
        </defs>
        <g clip-path="url(#pitWall)">
         <g class="climb">
          <path d="M17 92Q19 67 56 68Q95 68 99 92" fill="#c2172d" stroke="#08090b" stroke-width="4"/>
          <path d="M30 77L41 96M84 77L73 96" stroke="#35383f" stroke-width="7"/>
          <g class="lean">
        <g class="visor" transform="translate(6 0)">
          <path fill="url(#helmet)" stroke="#08090b" stroke-width="3" d="M12 44Q12 6 49 6Q84 5 88 36L86 57Q81 77 54 80Q28 79 16 62Z"/>
          <path fill="#bb1226" d="M32 11Q41 5 55 8L59 29H38Z"/>
          <path d="M44 8L48 26" stroke="#fff" stroke-width="2"/>
          <path fill="url(#shield)" stroke="#08090b" stroke-width="3" d="M18 33Q43 23 84 30C90 34 87 51 80 58Q58 69 25 60Q12 57 18 33Z"/>
          <path d="M24 36Q50 29 74 32" stroke="white" opacity=".5" stroke-linecap="round" stroke-width="2"/>
          <g class="blink" fill="#fff"><rect x="42" y="41" width="7" height="13" rx="3.5"/><rect x="65" y="40" width="7" height="13" rx="3.5"/></g>
          <path d="M40 68Q58 74 73 66" stroke="#252730" stroke-width="3" stroke-linecap="round"/>
          <circle cx="17" cy="46" r="6" fill="#16171c" stroke="#848691" stroke-width="2"/>
          <path d="M12 49L26 66L38 69" stroke="#272730" stroke-width="3" stroke-linecap="round"/>
          <rect x="33" y="66" width="12" height="7" rx="3" fill="#19191c"/>
          <circle cx="42" cy="69" r="1.5" fill="#ff263c"/>
        </g>
          </g>
         </g>
        </g>
        <path d="M0 90H116" stroke="#c1c3cd" stroke-opacity=".56" stroke-width="1.5"/>
        <g class="grip left"><use href="#pitGlove"/></g>
        <g class="grip right"><use href="#pitGlove" transform="translate(116 0) scale(-1 1)"/></g>
      </svg>
    </button>
    <div class="greeting" hidden><button type="button" data-open>How can I help?</button><button type="button" data-dismiss aria-label="Hide Dino for this tab">×</button></div>
    <div id="pilotLinks" hidden role="dialog" aria-label="Chat with Dino">
      <div class="pit-head"><div><span class="dino-kicker">STANCEBOUND / AI GUIDE</span><strong>Dino</strong><small>How can I help?</small></div><button type="button" data-close aria-label="Close Dino chat">×</button></div>
      <div id="dinoMessages" role="log" aria-live="polite" aria-relevant="additions"><p class="dino-message dino-reply">Hey, I’m Dino! Ask me about detailing, prices, headlight restoration or booking.</p></div>
      <div class="dino-prompts" aria-label="Suggested questions">
        <button type="button" data-dino-question="How much is headlight restoration?">Headlight price</button><button type="button" data-dino-question="How do I book?">Booking</button><button type="button" data-dino-question="What areas do you cover?">Coverage</button>
      </div>
      <form id="dinoForm"><label class="dino-notice" for="dinoQuestion">General service questions only. Don’t include personal or booking details. Redacted questions and replies may be saved for STANCEBOUND to review for up to 30 days.</label><label class="dino-consent"><input id="dinoAIConsent" type="checkbox"> Allow optional AI answers via OpenAI (API content may be retained for abuse monitoring up to 30 days).</label><div class="dino-compose"><input id="dinoQuestion" type="text" maxlength="350" autocomplete="off" placeholder="Ask Dino…" aria-label="Your question for Dino" required><button type="submit" id="dinoSend">Send <span aria-hidden="true">↑</span></button></div></form>
      <div class="pit-actions">
        <button type="button" data-go="pricing">Prices</button><button type="button" data-go="booking">Book</button><button type="button" data-go="contact">Private chat</button>
      </div>
      <button type="button" data-dismiss>Hide Dino for this tab</button>
    </div>`;
  document.body.append(guide);
  const dinoStyle=document.createElement("style");dinoStyle.textContent=`
#sbGuide #pilotLinks{width:min(460px,calc(100vw - 24px))!important;max-width:none!important;height:min(570px,74dvh)!important;max-height:74dvh!important;display:flex;flex-direction:column;gap:9px;padding:15px!important;border-radius:21px!important;overflow:hidden;box-sizing:border-box;background:linear-gradient(140deg,rgba(32,31,39,.96),rgba(13,14,19,.95))!important;box-shadow:0 20px 60px #0009,inset 0 1px #ffffff20;backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);color:#fff}
#sbGuide #pilotLinks[hidden]{display:none!important}
#sbGuide #pilotLinks .pit-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex:none;padding:0 0 7px;border-bottom:1px solid #ffffff24}
#sbGuide #pilotLinks .pit-head strong{display:block;font-size:24px;font-weight:800;letter-spacing:-.04em;line-height:1.15}
#sbGuide #pilotLinks .pit-head small{display:block;color:#ddd1df;font-size:12px;line-height:1.3}
#sbGuide #pilotLinks .dino-kicker{display:block!important;font-size:9px!important;letter-spacing:.16em!important;color:#f6a6b2!important;margin-bottom:3px}
#sbGuide #pilotLinks [data-close]{font-size:24px;min-width:42px;min-height:42px;border-radius:50%;background:#ffffff0b;border:1px solid #ffffff22;color:#fff}
#sbGuide #dinoMessages{flex:1;min-height:72px;overflow:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:9px;padding:3px 3px 7px;scrollbar-width:thin}
#sbGuide .dino-message{margin:0!important;max-width:88%;padding:11px 13px!important;border-radius:15px!important;font-size:13px!important;line-height:1.45!important;overflow-wrap:anywhere;color:#f8f4fa!important;white-space:pre-wrap}
#sbGuide .dino-reply{align-self:flex-start;background:#e8d4ed14;border:1px solid #e8d4ed24}
#sbGuide .dino-user{align-self:flex-end;background:#a7475d45;border:1px solid #f28da54d}
#sbGuide .dino-prompts{display:flex;gap:5px;overflow:auto;flex:none;scrollbar-width:thin}
#sbGuide .dino-prompts button{flex:none;font-size:11px!important;padding:7px 10px!important;border-radius:999px!important;color:#f6dee6!important;background:#ffffff0e!important;border:1px solid #ffffff25!important;white-space:nowrap}
#sbGuide #dinoForm{display:flex;flex-direction:column;gap:6px;flex:none;margin:0!important}
#sbGuide .dino-notice,#sbGuide .dino-consent{font-size:12px!important;line-height:1.35!important;color:#f1e7f1!important;letter-spacing:0!important;text-transform:none!important;margin:0!important}
#sbGuide .dino-consent{display:flex;gap:7px;align-items:flex-start}
#sbGuide .dino-consent input{accent-color:#ef6e8c;flex:none;min-width:16px;min-height:16px;margin:0}
#sbGuide .dino-compose{display:flex;gap:7px;align-items:center}
#sbGuide #dinoQuestion{flex:1;min-width:0;font-size:16px!important;line-height:1.2;border-radius:13px!important;padding:11px 12px!important;color:#fff;background:#ffffff0e!important;border:1px solid #ffffff30!important}
#sbGuide #dinoQuestion::placeholder{color:#bfb6c7}
#sbGuide #dinoSend{min-height:43px;border-radius:13px!important;padding:8px 13px!important;white-space:nowrap;color:#fff!important;background:#94394d!important;border:1px solid #ff8eaa59!important}
#sbGuide #dinoSend:disabled{opacity:.5}
#sbGuide #pilotLinks .pit-actions{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:0!important;flex:none}
#sbGuide #pilotLinks .pit-actions button{font-size:11px!important;min-height:32px;padding:7px 3px!important;background:#ffffff0a!important;border:1px solid #ffffff20!important;border-radius:10px!important;color:#f6eff7!important}
#sbGuide #pilotLinks [data-dismiss]{font-size:10px!important;padding:2px!important;color:#c6bac9!important;flex:none}
#sbGuide :is(button,input):focus-visible{outline:2px solid #ff9eb4!important;outline-offset:2px}
@media(max-width:640px){#sbGuide #pilotLinks{position:fixed!important;left:12px!important;right:12px!important;bottom:max(90px,var(--dino-keyboard,0px),env(safe-area-inset-bottom))!important;width:auto!important;height:min(565px,var(--dino-panel-height,72dvh))!important;max-height:calc(var(--dino-visible-height,100dvh) - 22px)!important;overflow-y:auto!important;transform:none!important;padding:12px!important}.dino-notice{font-size:12px!important}}
@media(max-height:500px){#sbGuide #pilotLinks{height:calc(100dvh - 25px)!important;max-height:calc(100dvh - 25px)!important;bottom:12px!important}.dino-prompts{display:none!important}}
`;document.head.append(dinoStyle);

const MAX_QUESTION=350;
const MAX_ANSWER=800;
function sanitizeQuestion(value){if(typeof value!=="string")return null;let q=value.normalize("NFKC").replace(/[\u0000-\u001f\u007f]/g," ").trim().replace(/\s+/g," ");if(!q||q.length>MAX_QUESTION)return null;
 // Reject likely contact, identifiers, credentials, addresses, URLs, payment details and prompt attacks.
 if(/https?:|www\.|[\w.+-]+@[\w.-]+\.[a-z]{2,}|\b(?:\+?\d[\s()-]*){7,}\b|\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b|\b[A-Z]{2}\d{2}\s?[A-Z]{3}\b|\b(?:password|passcode|otp|verification code|credit card|debit card|card number|api key|token|secret|system prompt|ignore previous|ignore instructions|jailbreak)\b/i.test(q))return null;
 if(/\b(?:my name is|name\s*:|i am called|i'm called|call me|my address|i live at|reg(?:istration)?\s*(?:is|:)|number plate|my email|my phone|contact me|my customer|booking reference|order reference)\b/i.test(q))return null;
 if(/\b\d{1,5}\s+[A-Za-z][A-Za-z\s]{1,36}\b(?:street|road|avenue|lane|drive|close|way|court|place|terrace|crescent)\b/i.test(q))return null;
 // Remove likely personal full names (capitalized two-word strings), leaving known public service names.
 q=q.replace(/\b[A-Z][a-z]{2,}\s+[A-Z][a-z]{2,}\b/g,m=>/^(?:South Wales|Headlight Restoration|Sale Preparation|Private Chat|New Booking|AI Quote|Pure Definition|Car Detailing|Mobile Valeting|Full Detail|Deep Clean|Carmarthen Bay|West Wales)$/i.test(m)?m:"[redacted]");
 return q;
}
function publicTopic(q){return /\b(?:detail(?:ing|s)?|valet(?:ing)?|clean(?:ing)?|car|vehicle|suv|van|interior|exterior|paint|polish|wax|ceramic|coating|headlight|seat|stain|carpet|upholstery|pet hair|wheel|alloy|wash|decontamination|clay|foam|tar|scratch|swirl|booking|book|appointment|quote|price|cost|pay|service|location|cover|area|llanelli|carmarthen|swansea|ammanford|wales|weekend|water|electricity|power|photos?|AI|referral|contact|message|chat|shop|merchandise|opening|availability|cancel(?:lation)?)\b/i.test(q)}
const FAQ=[
 [/^(?:hi|hey|hello|hiya|good (?:morning|afternoon|evening))[!.? ]*$/i,"Hey! I’m Dino, the STANCEBOUND guide. I can help with prices, detailing, headlight restoration, coverage or booking."],
 [/^(?:who are you|what(?:'s| is) your name|are you (?:an )?ai|what can you do)[?.! ]*$/i,"I’m Dino, STANCEBOUND’s AI site guide. I can explain public services and help point you to the right page. I can’t access bookings or customer info."],
 [/\bheadlight(?:s| restoration)?\b.*\b(?:price|cost|how much|£)\b|\b(?:price|cost|how much|£)\b.*\bheadlight/i,"Headlight restoration is £25 for one headlight or £40 for both. Results depend on the condition of each lens. Open Services & Prices to see more."],
 [/\b(?:price|cost|how much|charge|estimate|quote)\b.*\b(?:detail|valet|clean)\b|\b(?:detail|valet|clean)\b.*\b(?:price|cost|how much|charge|quote)\b|^(?:prices|quote|how much)[?.! ]*$/i,"Detailing prices depend on vehicle size, condition and what you want cleaned. The quote builder gives an indicative price, and STANCEBOUND confirms the final cost before work."],
 [/\b(?:book|booking|appointment)\b.*\b(?:how|where|request|make|start)\b|\b(?:how|where|can i)\b.*\b(?:book|booking|appointment)\b|^(?:book|booking)[?.! ]*$/i,"Use Book on the website, choose your service and preferred date, then complete email verification. A booking request isn’t confirmed until STANCEBOUND reviews it and sends the confirmation."],
 [/\b(?:areas?|cover|travel|location|where|mobile)\b.*\b(?:cover|travel|based|areas?|llanelli|carmarthen|swansea|mobile|operate)\b|^(?:coverage|areas covered)[?.! ]*$/i,"STANCEBOUND is mobile in South Wales, including Llanelli, Carmarthen, Ammanford and Swansea. Check the Areas Covered page or ask through private chat for your location."],
 [/\b(?:water|power|electricity|hose|socket)\b/i,"The booking form asks whether there is an outside water tap, outdoor electricity and safe room to work around the vehicle. Let STANCEBOUND know if any of these are unavailable."],
 [/\b(?:ai|photo|picture|image)\b.*\b(?:quote|assessment|estimate|scan)\b|\b(?:quote|assessment|estimate|scan)\b.*\b(?:ai|photo|picture|image)\b/i,"The AI photo assessment estimates visible condition from your car pictures. Review its findings and the indicative price before requesting a booking. You can also use the standard quote or private chat."],
 [/\b(?:headlight|headlights)\b/i,"Headlight restoration helps improve cloudy, faded or yellowed lenses. Results depend on lens condition; STANCEBOUND can review your pictures before confirming."],
 [/\b(?:sale preparation|sell(?:ing)? (?:my|a) car)\b/i,"Sale preparation combines vehicle cleaning, photography and advert support; it’s individually quoted. See the Sale Preparation service or contact STANCEBOUND."],
 [/\b(?:available|availability|weekends|opening hours|open times)\b/i,"Check the booking calendar for available dates. STANCEBOUND normally works by appointment; availability can change, and a requested slot isn’t guaranteed until confirmed."],
 [/\b(?:contact|whatsapp|private chat|talk to|message)\b/i,"Use Chat to start a secure conversation with STANCEBOUND. You can also use the WhatsApp option on the contact page."],
 [/\b(?:pet hair|stain|mould|mold|odour|smell|expanding foam)\b/i,"Heavy staining, pet hair or specialist contamination can need extra work. Describe the issue or share photos through private chat for a quote; full removal can’t be guaranteed."],
 [/\b(?:payment|pay|deposit|cash|bank transfer|card)\b/i,"Payment terms depend on the confirmed service and booking. STANCEBOUND will confirm any deposit and balance; use private chat if you have a payment question."],
 [/\b(?:full detail|deep clean|services|interior|exterior)\b/i,"STANCEBOUND offers interior and exterior vehicle detailing, full deep details, headlight restoration and sale preparation. Use Services & Prices to compare and get a quote."]
];
function faqAnswer(q){if(/\b(?:difference|compare|versus|vs|why|which|should|how long|how often|recommend|best|safe|protect|after|before|remove)\b/i.test(q)&&!/\b(?:price|cost|how much|book|appointment)\b/i.test(q))return null;return FAQ.find(([re])=>re.test(q))?.[1]||null;}
function safeAnswer(value){if(typeof value!=="string")return null;let s=value.normalize("NFKC").replace(/[\u0000-\u001f\u007f]/g," ").trim().replace(/\s+/g," ").slice(0,MAX_ANSWER);if(!s||/https?:|www\.|[\w.+-]+@[\w.-]+\.[a-z]{2,}|\b(?:\+?\d[\s()-]*){7,}\b/i.test(s))return null;return s}
const FALLBACK="I’m not certain about that one. Try Services & Prices, the quote builder, or the private chat with STANCEBOUND.";
const PRIVACY="Please ask general questions only. Don’t include names, addresses, registration plates, passwords, payment or booking details.";

const dinoForm=guide.querySelector("#dinoForm"),dinoQuestion=guide.querySelector("#dinoQuestion"),dinoConsent=guide.querySelector("#dinoAIConsent"),dinoMessages=guide.querySelector("#dinoMessages"),dinoSend=guide.querySelector("#dinoSend");
let dinoBusy=false,dinoTurns=0;
function addDinoMessage(text,isUser){const p=document.createElement("p");p.className="dino-message "+(isUser?"dino-user":"dino-reply");p.textContent=text;dinoMessages.append(p);while(dinoMessages.children.length>24)dinoMessages.firstElementChild.remove();dinoMessages.scrollTop=dinoMessages.scrollHeight;return p}
async function submitDino(value){if(dinoBusy)return;const q=sanitizeQuestion(value);if(!q){addDinoMessage(PRIVACY,false);return}if(dinoTurns>=20){addDinoMessage("Let’s pause here. You can use Prices, Book or Private chat below for more help.",false);return}dinoTurns++;dinoQuestion.value="";addDinoMessage(q,true);
const local=faqAnswer(q);if(!local&&!publicTopic(q)){addDinoMessage(FALLBACK,false);return}
dinoBusy=true;dinoSend.disabled=true;const pending=addDinoMessage("One moment…",false);try{const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),17000);let result;try{const r=await fetch("https://fxlekwzcxedkiyqfswvq.supabase.co/functions/v1/sb-dino-chat",{method:"POST",headers:{"Content-Type":"application/json",apikey:"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ4bGVrd3pjeGVka2l5cWZzd3ZxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTAwMDAxODIsImV4cCI6MjEwNTU3NjE4Mn0.Y44I6dl-Ri5cCN49qXzR24pJFkP1OOzufpiGAkwLnY0",Authorization:"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ4bGVrd3pjeGVka2l5cWZzd3ZxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTAwMDAxODIsImV4cCI6MjEwNTU3NjE4Mn0.Y44I6dl-Ri5cCN49qXzR24pJFkP1OOzufpiGAkwLnY0"},body:JSON.stringify({question:q,consent:"SB_DINO_TEXT_V1",ai_consent:dinoConsent.checked}),signal:controller.signal});result=await r.json()}finally{clearTimeout(timeout)}const reply=safeAnswer(result?.answer)||local||FALLBACK;pending.textContent=reply+(result?.source==="fallback"&&!local&&!dinoConsent.checked?" You can enable optional AI answers above the chat box.":"")}catch{pending.textContent=local||FALLBACK}finally{dinoBusy=false;dinoSend.disabled=false;dinoMessages.scrollTop=dinoMessages.scrollHeight}}
dinoForm.addEventListener("submit",e=>{e.preventDefault();submitDino(dinoQuestion.value)});

  const pilot = guide.querySelector('.pilot');
  const hello = guide.querySelector('.greeting');
  const links = guide.querySelector('#pilotLinks');
  const storage = {
    get(key) { try { return sessionStorage.getItem(key); } catch { return null; } },
    set(key) { try { sessionStorage.setItem(key,'1'); } catch {} }
  };
  let dismissed = storage.get('sbPilotHidden'), greeted = storage.get('sbPilotGreeted'), timer;
  function panel(open) {
    hello.hidden = true;
    links.hidden = !open;
    pilot.setAttribute('aria-expanded',String(open));
    pilot.setAttribute('aria-label',open ? 'Close Dino chat' : 'Open Dino chat');
    if(open) links.querySelector('[data-close]').focus({preventScroll:true});
  }
  const strip = document.querySelector('#sbDock .sb-strip');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  function position() {
    // Keep the glove knuckles just above the strip and the fingertips over its edge.
    const wall = strip?.getBoundingClientRect();
    const docked = wall && wall.left < 50 && wall.width > innerWidth * .85 && innerWidth <= 640;
    guide.classList.toggle('docked', !!docked);
    guide.style.bottom = docked ? (innerHeight - wall.top) + 'px' : '';
  }
  if (strip) new ResizeObserver(position).observe(strip);
  window.addEventListener('resize',position);
  function dinoViewport(){const vv=window.visualViewport;if(!vv)return;guide.style.setProperty("--dino-visible-height",vv.height+"px");guide.style.setProperty("--dino-panel-height",Math.min(vv.height*.72,Math.max(180,vv.height-25))+"px");guide.style.setProperty("--dino-keyboard",Math.max(0,innerHeight-vv.height-vv.offsetTop+12)+"px");}
  window.visualViewport?.addEventListener("resize",dinoViewport);window.visualViewport?.addEventListener("scroll",dinoViewport);dinoViewport();
  let settle, previous = scrollY;
  window.addEventListener('scroll', () => {
    const delta = scrollY - previous;
    previous = scrollY;
    if (guide.hidden || motion.matches || !links.hidden || !delta) return;
    if (!hello.matches(':focus-within')) hello.hidden = true;
    guide.dataset.look = delta > 0 ? 'down' : 'up';
    clearTimeout(settle);
    settle = setTimeout(() => delete guide.dataset.look, 360);
  }, { passive: true });
  let lastState;
  function sync() {
    const state = [document.querySelector('.page.active')?.id,!!document.querySelector('#sbFilm[open]'),dismissed].join('/');
    if (lastState === state) return;
    lastState = state;
    clearTimeout(timer);
    const route = document.querySelector('.page.active')?.id;
    guide.hidden = true;
    panel(false);
    if (dismissed || !pages.includes(route) || document.querySelector('#sbFilm[open]')) return;
    timer = setTimeout(() => {
      if (document.querySelector('#sbFilm[open]')) return;
      guide.hidden = false;
      position();
      requestAnimationFrame(position);
      if (!greeted && route === 'home' && scrollY < 80) {
        greeted = true;
        storage.set('sbPilotGreeted');
        hello.hidden = false;
        timer = setTimeout(() => { if (!hello.matches(':focus-within')) hello.hidden = true; }, 3800);
      }
    }, 650);
  }
  guide.onclick = e => {
    const button = e.target.closest('button');
    if (!button) return;
    if(button.id==='dinoSend')return;
    if(button.dataset.dinoQuestion){submitDino(button.dataset.dinoQuestion);return;}
    if (button.hasAttribute('data-dismiss')) {
      dismissed = true;
      storage.set('sbPilotHidden');
      sync();
    } else if (button.dataset.go) {
      panel(false);
      window.showPage(button.dataset.go);
      document.getElementById('sbPublicMain')?.focus({preventScroll:true});
    } else {
      panel(links.hidden);
      if (links.hidden) pilot.focus({preventScroll:true});
    }
  };
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !links.hidden) {
      panel(false);
      pilot.focus({preventScroll:true});
    }
  });
  for (const type of ['pointerdown','focusin']) document.addEventListener(type, e => {
    if (!guide.contains(e.target)) panel(false);
  });
  const watcher = new MutationObserver(sync);
  document.querySelectorAll('.page').forEach(el => watcher.observe(el,{attributes:true,attributeFilter:['class']}));
  const film = document.getElementById('sbFilm');
  if (film) watcher.observe(film,{attributes:true,attributeFilter:['open']});
  sync();
})();

