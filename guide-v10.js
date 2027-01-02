(() => {
  const pages = ['home','pricing','detailing','about','reviews','shop'];
  const query=new URLSearchParams(location.search);
  if ([...query.keys()].some(k=>!['motion','v','version','service'].includes(k)) || (query.has('service')&&!['polish','clean','advice'].includes(query.get('service'))) || !document.getElementById('home')) return;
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
      <div class="pit-head"><div class="dino-title"><i aria-hidden="true" class="dino-status"></i><div><strong>Dino</strong><small>STANCEBOUND · AI guide</small></div></div><button type="button" data-close aria-label="Close Dino chat">×</button></div>
      <div id="dinoMessages" role="log" aria-live="polite" aria-relevant="additions"><p class="dino-message dino-reply">Hey, I’m Dino! Ask me about detailing, light scratches, prices, headlights or booking.</p></div>
      <div class="dino-prompts" aria-label="Suggested questions">
        <button type="button" data-dino-question="Can you improve faint scratches?">Light scratches</button><button type="button" data-dino-question="How much is headlight restoration?">Headlight price</button><button type="button" data-dino-question="How do I book?">Booking</button><button type="button" data-dino-question="What areas do you cover?">Coverage</button>
      </div>
      <form id="dinoForm"><div class="dino-settings"><p id="dinoPrivacy" class="dino-notice">General service questions only. No personal or booking details. Questions are screened for some identifiers, not guaranteed anonymous. Questions and replies may be saved and reviewed by STANCEBOUND for up to 30 days.</p><label class="dino-consent"><input id="dinoAIConsent" type="checkbox" aria-describedby="dinoProvider"><span>AI answers via OpenAI <small>(optional)</small></span></label><p class="dino-provider" id="dinoProvider">OpenAI may retain API content for abuse monitoring for up to 30 days.</p></div><div class="dino-compose"><input id="dinoQuestion" type="text" maxlength="350" autocomplete="off" placeholder="Ask Dino…" aria-label="Your question for Dino" aria-describedby="dinoPrivacy" required><button type="submit" id="dinoSend">Send <span aria-hidden="true">↑</span></button></div></form>
      <div class="pit-actions">
        <button type="button" data-go="pricing">Prices</button><button type="button" data-go="booking">Book</button><button type="button" data-go="contact">Private chat</button>
      </div>
      <button type="button" data-dismiss>Hide Dino for this tab</button>
    </div>`;
  document.body.append(guide);
  const dinoStyle=document.createElement("style");dinoStyle.textContent=`
#sbGuide #pilotLinks .dino-polish-link{align-self:flex-start;min-height:44px!important;padding:10px 14px!important;border:1px solid #f7768c85!important;border-radius:12px!important;color:#fff!important;background:#742039b8!important;font-size:14px!important}
#sbGuide #pilotLinks .dino-polish-link:focus-visible{outline:2px solid #ff9baa!important;outline-offset:3px}

/* Quiet smoked-glass cockpit. Only Dino's chat chrome is changed. */
#sbGuide #pilotLinks{
 width:min(470px,calc(100vw - 24px))!important;max-width:none!important;
 height:min(590px,calc(100dvh - 145px))!important;max-height:calc(100dvh - 145px)!important;
 display:flex;flex-direction:column;gap:10px;padding:18px!important;box-sizing:border-box;
 border:1px solid #e7eaf143!important;border-radius:25px!important;overflow:hidden;
 background:radial-gradient(ellipse at 100% 0%,#9d274b36,transparent 64%),linear-gradient(143deg,#343743c9,#17191fe5 55%,#201620e6)!important;
 box-shadow:inset 0 1px 0 #ffffff26,0 22px 65px #0008,0 0 34px #fa385421;
 -webkit-backdrop-filter:blur(24px) saturate(1.24);backdrop-filter:blur(24px) saturate(1.24);color:#fff;
 animation:sbDinoFloat .36s cubic-bezier(.2,.72,.25,1) both;
}
@keyframes sbDinoFloat{from{opacity:0;translate:0 9px;scale:.985}to{opacity:1;translate:0 0;scale:1}}
#sbGuide #pilotLinks[hidden]{display:none!important}
#sbGuide #pilotLinks::before{content:"";position:absolute;top:0;left:8%;right:auto;width:40%;height:2px;border-radius:99px;background:linear-gradient(90deg,transparent,#e83a56be,#ffb0bb,#ed345a66,transparent);box-shadow:0 0 11px #f32e5554;pointer-events:none}
#sbGuide #pilotLinks .pit-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex:none;padding:0 0 9px;border-bottom:1px solid #ffffff18}
#sbGuide .dino-title{display:flex;align-items:center;gap:11px;min-width:0}
#sbGuide .dino-status{display:block;width:38px;height:38px;flex:none;position:relative;border-radius:50%;border:1px solid #dce2ed3d;background:radial-gradient(circle at 30% 20%,#f9f9ff48,transparent 52%),linear-gradient(142deg,#55596580,#161920a6);box-shadow:inset 0 1px 0 #ffffff32}
#sbGuide .dino-status::after{content:"";position:absolute;inset:10px;border-radius:50%;border:2px solid #ff667b;border-bottom-color:#ff6d7b24;box-shadow:0 0 12px #ff37548a;rotate:-35deg}
#sbGuide #pilotLinks .pit-head strong{display:block;font-size:21px;font-weight:780;letter-spacing:-.04em;line-height:1.15}
#sbGuide #pilotLinks .pit-head small{display:block;color:#c9cbd2;font-size:11px;line-height:1.35;letter-spacing:.005em;margin-top:3px}
#sbGuide #pilotLinks [data-close]{font-size:26px;min-width:44px;min-height:44px;border-radius:50%;background:#ffffff09;border:1px solid #ffffff21;color:#fff;line-height:1}
#sbGuide #dinoMessages{flex:1;min-height:80px;overflow:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:10px;padding:5px 2px 7px;scrollbar-width:thin;scrollbar-color:#d4d6df3b transparent}
#sbGuide .dino-message{margin:0!important;max-width:91%;padding:12px 14px!important;border-radius:17px!important;font-size:14px!important;line-height:1.5!important;overflow-wrap:anywhere;color:#f8f8fa!important;white-space:pre-wrap}
#sbGuide .dino-reply{align-self:flex-start;background:linear-gradient(155deg,#a4a9ba20,#757b9011);border:1px solid #edf0f326;border-bottom-left-radius:5px!important}
#sbGuide .dino-user{align-self:flex-end;background:linear-gradient(145deg,#a92a45ad,#701e37c7);border:1px solid #ff83985a;border-bottom-right-radius:5px!important}
#sbGuide .dino-prompts{display:flex;gap:6px;overflow:auto;flex:none;scrollbar-width:thin;padding:1px 0}
#sbGuide #pilotLinks:has(.dino-user) .dino-prompts{display:none}
#sbGuide .dino-prompts button{flex:none;font-size:12px!important;min-height:42px!important;padding:7px 12px!important;border-radius:999px!important;color:#ececf1!important;background:#f7f7ff08!important;border:1px solid #ffffff23!important;white-space:nowrap}
#sbGuide #dinoForm{display:flex;flex-direction:column;gap:8px;flex:none;margin:0!important}
#sbGuide .dino-settings{display:grid;gap:5px;padding:0 2px}
#sbGuide .dino-notice,#sbGuide .dino-consent,#sbGuide .dino-provider{font-size:11.5px!important;line-height:1.4!important;letter-spacing:0!important;text-transform:none!important;margin:0!important;color:#d4d5dd!important}
#sbGuide .dino-consent{display:flex;gap:7px;align-items:center;min-height:27px;color:#f5f4f8!important;font-weight:650!important;cursor:pointer}
#sbGuide .dino-consent small{font-size:11px;font-weight:500;color:#c3c5cf}
#sbGuide .dino-consent input{accent-color:#e43754;flex:none;width:18px;min-width:18px;height:18px;min-height:18px;margin:0}
#sbGuide .dino-provider{padding-left:25px;color:#bfc1cc!important}
#sbGuide .dino-compose{display:flex;gap:6px;align-items:center;padding:4px;background:#0b0c123c;border:1px solid #e3e7f039;border-radius:18px;box-shadow:inset 0 1px 0 #ffffff0d}
#sbGuide #dinoQuestion{flex:1;min-width:0;min-height:44px;font-size:16px!important;line-height:1.25;border-radius:13px!important;padding:10px 10px!important;color:#fff;background:transparent!important;border:0!important;box-shadow:none!important}
#sbGuide #dinoQuestion::placeholder{color:#bdc0cc}
#sbGuide #dinoSend{min-height:44px;min-width:68px;gap:6px;border-radius:13px!important;padding:9px 12px!important;white-space:nowrap;color:#fff!important;background:linear-gradient(140deg,#a12740,#66192c)!important;border:1px solid #fc7187a6!important;box-shadow:inset 0 1px 0 #fff2,0 2px 10px #c3284940;font-weight:750!important;font-size:13px!important}
#sbGuide #dinoSend:disabled{opacity:.48;cursor:wait}
#sbGuide #pilotLinks .pit-actions{display:flex;flex-wrap:wrap;justify-content:center;gap:5px;margin:0!important;flex:none}
#sbGuide #pilotLinks .pit-actions button{flex:1 1 auto;min-width:0;min-height:44px;font-size:12px!important;padding:7px 6px!important;flex-direction:row!important;gap:4px!important;background:transparent!important;border:1px solid #ffffff13!important;border-radius:12px!important;color:#e2e3e8!important}
#sbGuide #pilotLinks [data-dismiss]{font-size:11px!important;min-height:30px!important;padding:1px!important;color:#bfc0ca!important;flex:none;margin:0 auto!important;text-decoration:underline;text-underline-offset:3px}
#sbGuide #pilotLinks button:is(:hover,:focus-visible){border-color:#ff8294!important;color:#fff!important}
#sbGuide :is(button,input):focus-visible{outline:2px solid #ff9eb4!important;outline-offset:2px}
@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){#sbGuide #pilotLinks{background:linear-gradient(145deg,#292c35,#17191f)!important}}
@media(max-width:640px){
 #sbGuide #pilotLinks{position:fixed!important;left:12px!important;right:12px!important;bottom:max(90px,var(--dino-keyboard,0px),env(safe-area-inset-bottom))!important;width:auto!important;
 height:min(590px,var(--dino-panel-height,74dvh))!important;max-height:calc(var(--dino-visible-height,100dvh) - 24px)!important;overflow-y:auto!important;transform:none!important;padding:14px!important;gap:8px;border-radius:23px!important}
 #sbGuide #pilotLinks .pit-head{padding-bottom:7px}
 #sbGuide .dino-message{font-size:13px!important;padding:10px 12px!important}
 #sbGuide .dino-prompts button{font-size:11px!important;padding-inline:9px!important}
 #sbGuide .dino-notice,#sbGuide .dino-consent,#sbGuide .dino-provider{font-size:11.5px!important;line-height:1.38!important}
 #sbGuide #pilotLinks .pit-actions button{font-size:11.5px!important;padding-inline:5px!important}
}
@media(max-height:500px){#sbGuide #pilotLinks{height:calc(100dvh - 25px)!important;max-height:calc(100dvh - 25px)!important;bottom:12px!important;overflow-y:auto!important}.dino-prompts{display:none!important}}
@media(prefers-reduced-motion:reduce){#sbGuide #pilotLinks{animation:none!important}}
html.sbm-calm #sbGuide #pilotLinks{animation:none!important}
@media(prefers-contrast:more){#sbGuide #pilotLinks{background:#17191f!important;border-color:#b8bbc6!important}.dino-message{border-color:#a0a3ab!important}}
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
const polishTopic=q=>/\b(?:scratch(?:es)?|swirl(?:s| marks)?|polish(?:ing|ed)?|dull paint|light marks?)\b/i.test(q);
const polishReply="Light scratches, swirl marks and dull paint can sometimes be improved with polishing. Deeper scratches may remain, so STANCEBOUND needs to assess the paint first. Polishing is quoted separately from the cleaning estimate.";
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
function faqAnswer(q){if(polishTopic(q))return polishReply;if(/\b(?:difference|compare|versus|vs|why|which|should|how long|how often|recommend|best|safe|protect|after|before|remove)\b/i.test(q)&&!/\b(?:price|cost|how much|book|appointment)\b/i.test(q))return null;return FAQ.find(([re])=>re.test(q))?.[1]||null;}
function safeAnswer(value){if(typeof value!=="string")return null;let s=value.normalize("NFKC").replace(/[\u0000-\u001f\u007f]/g," ").trim().replace(/\s+/g," ").slice(0,MAX_ANSWER);if(!s||/https?:|www\.|[\w.+-]+@[\w.-]+\.[a-z]{2,}|\b(?:\+?\d[\s()-]*){7,}\b/i.test(s))return null;return s}
const FALLBACK="I’m not certain about that one. Try Services & Prices, the quote builder, or the private chat with STANCEBOUND.";
const PRIVACY="Please ask general questions only. Don’t include names, addresses, registration plates, passwords, payment or booking details.";

const dinoForm=guide.querySelector("#dinoForm"),dinoQuestion=guide.querySelector("#dinoQuestion"),dinoConsent=guide.querySelector("#dinoAIConsent"),dinoMessages=guide.querySelector("#dinoMessages"),dinoSend=guide.querySelector("#dinoSend");
let dinoBusy=false,dinoTurns=0;
function addDinoMessage(text,isUser){const p=document.createElement("p");p.className="dino-message "+(isUser?"dino-user":"dino-reply");p.textContent=text;dinoMessages.append(p);while(dinoMessages.children.length>24)dinoMessages.firstElementChild.remove();dinoMessages.scrollTop=dinoMessages.scrollHeight;return p}
async function submitDino(value){if(dinoBusy)return;const q=sanitizeQuestion(value);if(!q){addDinoMessage(PRIVACY,false);return}if(dinoTurns>=20){addDinoMessage("Let’s pause here. You can use Prices, Book or Private chat below for more help.",false);return}dinoTurns++;dinoQuestion.value="";addDinoMessage(q,true);
const local=faqAnswer(q);if(polishTopic(q)){addDinoMessage(polishReply,false);const action=document.createElement("button");action.type="button";action.dataset.dinoPolish="1";action.className="dino-polish-link";action.textContent="Get a cleaning & polish estimate";dinoMessages.append(action);dinoMessages.scrollTop=dinoMessages.scrollHeight;return}
if(!local&&!publicTopic(q)){addDinoMessage(FALLBACK,false);return}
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
    if(button.dataset.dinoPolish){panel(false);if(typeof window.sbQuoteOpen==='function'){window.showPage?.('pricing');window.sbQuoteOpen('polish')}else location.assign('/?service=polish#pricing');return;}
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

