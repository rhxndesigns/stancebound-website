(() => {
"use strict";
const HOME="https://www.stancebound.com/";
const URL="https://fxlekwzcxedkiyqfswvq.supabase.co/functions/v1/";
const KEY="sb_publishable_FNT90aCj5_w4rJypLsw3Bg_iLNpOYld";
const STRIPE_KEY="pk_live_51UIxZRGSyw34b3iW7tEgVWZ4Jl1n0smOgWPWpNPnHTkG3HrpCHoBNX4jtyd0zltvHA0YQkgj7c6LWiwcJzEafyMF00LTy0YWRI";
const $=id=>document.getElementById(id);
const inputs=[...document.querySelectorAll(".pin input")], form=$("pinForm"), btn=$("verifyBtn"), status=$("status"), payBtn=$("payBtn"), payStatus=$("payStatus"), checkBtn=$("checkPayment"), resumeBtn=$("resumePayment");
const storeKey="sb_payment_recovery_v1";
let stripe, elements, paymentElement, payment=null, credentials=null, verifying=false, confirming=false, loading=false, checking=false, locked=false, slowTimer, formTimer, generation=0;
function message(el,text,error=false){el.textContent=text;el.classList.toggle("error",error)}
function setStatus(t,e){message(status,t,e)}
function setPay(t,e){message(payStatus,t,e)}
function amount(n,c){return new Intl.NumberFormat("en-GB",{style:"currency",currency:String(c||"gbp").toUpperCase()}).format(Number(n))}
async function api(name,body,ms=12000){
 const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),ms);
 try{
  const res=await fetch(URL+name,{method:"POST",headers:{"apikey":KEY,"Content-Type":"application/json"},body:JSON.stringify(body),signal:controller.signal,cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer"});
  let data;try{data=await res.json()}catch{}
  return {ok:res.ok,data:data||{}};
 }finally{clearTimeout(timer)}
}
function saveRecovery(){
 try{sessionStorage.setItem(storeKey,JSON.stringify({credentials,until:Date.now()+86400000}))}catch{}
}
function clearRecovery(){try{sessionStorage.removeItem(storeKey)}catch{}}
function loadRecovery(){
 try{const item=JSON.parse(sessionStorage.getItem(storeKey)||"null");if(item?.until>Date.now()&&/^[0-9a-f-]{36}$/i.test(item.credentials?.payment_request_id)&&/^[0-9a-f]{64}$/i.test(item.credentials?.access_token))return item.credentials}catch{}
 clearRecovery();return null
}
function showDetails(p){
 $("pinView").hidden=true;$("detailsView").classList.add("show");
 $("hello").textContent=p?.customer?.first_name?"HELLO, "+p.customer.first_name.toUpperCase()+".":"Your payment";
 $("vehicle").textContent=p?.vehicle||"—";$("service").textContent=p?.service||"—";
 $("amount").textContent=p?.amount!=null?amount(p.amount,p.currency):"—";
}
function revealRecovery(text,error=true){
 checkBtn.hidden=false;checkBtn.disabled=checking;resumeBtn.hidden=true;
 payBtn.disabled=true;payBtn.textContent="Awaiting confirmation";setPay(text,error)
}
function showPaid(data){
 clearRecovery();clearTimeout(slowTimer);clearTimeout(formTimer);
 $("pinView").hidden=true;$("detailsView").classList.remove("show");$("successAmount").textContent=amount(data.amount,data.currency);$("successView").classList.add("show");
}
async function checkStatus(){
 if(!credentials||checking)return;
 checking=true;checkBtn.disabled=true;resumeBtn.hidden=true;
 setPay("Checking the payment record with STANCEBOUND…");
 try{
  const {ok,data}=await api("sb-payment-status",credentials);
  if(!ok)throw Error("status unavailable");
  if(data.state==="paid"){showPaid(data);return}
  if(data.state==="retry_same"&&!confirming&&!loading){
   if(data.amount!=null){payment={...payment,amount:data.amount,currency:data.currency};$("amount").textContent=amount(data.amount,data.currency)}
   setPay("No payment was completed. You can safely resume this same payment.");
   resumeBtn.hidden=false;resumeBtn.disabled=false;
  }else{
   setPay(data.state==="closed"?"This payment is closed. Contact STANCEBOUND before trying again.":"Payment has not yet been confirmed. Please do not pay again. Check again shortly or contact STANCEBOUND.");
  }
 }catch{setPay("We couldn't check your payment yet. Do not pay again until STANCEBOUND confirms its status.",true)}
 finally{checking=false;checkBtn.disabled=false}
}
async function mountCard(){
 if(loading||confirming||!credentials)return;
 loading=true;const run=++generation;
 resumeBtn.hidden=true;checkBtn.hidden=false;payBtn.disabled=true;payBtn.textContent="Loading secure payment…";setPay("Opening secure checkout…");
 try{
  if(!stripe)throw Error("stripe unavailable");
  const {ok,data}=await api("create-stripe-payment-session",credentials);
  if(!ok||!data?.success||!data.client_secret){revealRecovery("Checkout could not open. Check payment status before trying again.");return}
  try{paymentElement?.destroy()}catch{}
  elements=stripe.elements({clientSecret:data.client_secret,appearance:{theme:"night",variables:{colorPrimary:"#ffffff",colorBackground:"#070707",colorText:"#ffffff",colorDanger:"#ff7d7d",borderRadius:"10px",fontFamily:"Arial, Helvetica, sans-serif"}}});
  paymentElement=elements.create("payment",{layout:"tabs",wallets:{applePay:"auto",googlePay:"auto"}});
  formTimer=setTimeout(()=>{if(run===generation){generation++;revealRecovery("The card form took too long to load. Check status before resuming.");try{paymentElement?.destroy()}catch{}}},15000);
  paymentElement.on("loaderror",()=>{if(run!==generation)return;clearTimeout(formTimer);generation++;revealRecovery("The card form couldn't load. Check payment status before resuming.")});
  paymentElement.on("ready",()=>{if(run!==generation)return;clearTimeout(formTimer);setPay("");payBtn.disabled=false;payBtn.textContent="Pay "+amount(payment?.amount??data.amount,payment?.currency??data.currency)});
  paymentElement.mount("#payment-element");
 }catch{revealRecovery("Checkout did not respond. Check payment status before trying again.")}
 finally{loading=false}
}
checkBtn.addEventListener("click",()=>checkStatus());
resumeBtn.addEventListener("click",()=>mountCard());
payBtn.addEventListener("click",async()=>{
 if(payBtn.disabled||!elements||!credentials||confirming)return;
 confirming=true;payBtn.disabled=true;resumeBtn.hidden=true;payBtn.textContent="Processing…";
 setPay("Checking payment details…");
 slowTimer=setTimeout(()=>revealRecovery("Still waiting for your bank. Do not pay again. You can check the current payment status."),20000);
 try{
  const {error:submitError}=await elements.submit();
  if(submitError){setPay(submitError.message||"Check the details above.",true);payBtn.disabled=false;payBtn.textContent="Pay "+amount(payment.amount,payment.currency);return}
  setPay("Waiting for your bank. Complete any verification it requests.");
  const {error}=await stripe.confirmPayment({elements,confirmParams:{return_url:HOME+"pay/"},redirect:"if_required"});
  revealRecovery(error?"The payment response requires checking.":"Checking confirmation from STANCEBOUND…",!!error);
 }catch{revealRecovery("Connection interrupted. Check payment status before paying again.")}
 finally{
  clearTimeout(slowTimer);confirming=false;
  if(payBtn.disabled)await checkStatus();
 }
});
function clearPin(){inputs.forEach(i=>i.value="");if(!locked)inputs[0].focus()}
inputs.forEach((input,index)=>{
 input.addEventListener("input",()=>{input.value=input.value.replace(/\D/g,"").slice(-1);if(input.value&&index<inputs.length-1)inputs[index+1].focus();if(inputs.every(i=>i.value))form.requestSubmit()});
 input.addEventListener("keydown",e=>{if(e.key==="Backspace"&&!input.value&&index>0)inputs[index-1].focus()});
 input.addEventListener("paste",e=>{const digits=(e.clipboardData?.getData("text")||"").replace(/\D/g,"").slice(0,4);if(!digits)return;e.preventDefault();digits.split("").forEach((d,i)=>{inputs[i].value=d});inputs[digits.length-1]?.focus();if(digits.length===4)form.requestSubmit()})
});
form.addEventListener("submit",async e=>{
 e.preventDefault();if(btn.disabled||credentials||verifying||locked)return;
 const pin=inputs.map(i=>i.value).join("");if(!/^\d{4}$/.test(pin)){setStatus("Enter all four digits.",true);return}
 verifying=true;btn.disabled=true;inputs.forEach(i=>i.disabled=true);btn.textContent="Verifying…";setStatus("Checking your PIN…");
 try{
  const {ok,data}=await api("verify-payment-pin",{pin});
  if(data.code==="PAYMENT_LOCKED"){locked=true;btn.textContent="Payment locked";setStatus("This payment has been locked. Contact STANCEBOUND for help.",true);return}
  if(data.code==="NO_ACTIVE_PAYMENT"){setStatus("No active payment. Ask STANCEBOUND to check before issuing another PIN.",true);clearPin();return}
  if(!ok||!data.success||!data.verified){setStatus(data.attempts_remaining!=null?"Incorrect PIN. "+data.attempts_remaining+" attempts remaining.": "Could not verify the PIN. Check with STANCEBOUND.",true);clearPin();return}
  credentials={payment_request_id:data.payment_request_id,access_token:data.access_token};
  if(!credentials.payment_request_id||!credentials.access_token){credentials=null;throw Error("Missing payment credentials")}
  payment=data.payment||{};saveRecovery();showDetails(payment);await mountCard();
 }catch{setStatus("Verification took too long or couldn't connect. No card payment was submitted. Please try again or contact STANCEBOUND.",true)}
 finally{verifying=false;if(!locked&&!credentials){btn.disabled=false;btn.textContent="Verify payment";inputs.forEach(i=>i.disabled=false)}}
});
function boot(){
 try{stripe=window.Stripe?.(STRIPE_KEY)}catch{}
 const redirected=new URLSearchParams(location.search).has("payment_intent_client_secret");
 if(redirected)history.replaceState(null,"",location.pathname);
 credentials=loadRecovery();
 if(credentials){showDetails(null);revealRecovery("Recovering your previous payment. Please do not pay again.");checkStatus();return}
 if(redirected){showDetails(null);revealRecovery("Payment was returned by your bank. This device no longer has the verification session. Contact STANCEBOUND before paying again.");checkBtn.hidden=true;return}
 if(!stripe){setStatus("Secure payments could not load. Check your connection and refresh, or contact STANCEBOUND.",true);return}
 btn.disabled=false;btn.textContent="Verify payment";setStatus("");inputs[0].focus()
}
boot();
})();