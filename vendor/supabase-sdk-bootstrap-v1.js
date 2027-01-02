/* Standalone loading guard. No Supabase import or network call. */
(()=>{
 'use strict';
 const admin=location.pathname.startsWith('/admin'),gate='[data-sb-sdk-gate]',notice='[data-sb-sdk-notice]';
 let ready=false,timer=0;
 const notices=()=>document.querySelectorAll(notice);
 const message=(text)=>{for(const n of notices()){n.hidden=false;n.textContent=text;}};
 function finish(){
  if(ready)return;ready=true;clearTimeout(timer);
  for(const b of document.querySelectorAll(gate)){b.removeAttribute('data-sb-sdk-gate');b.disabled=false;}
  for(const n of notices())n.hidden=true;
 }
 function unavailable(){
  if(ready)return;
  message(admin?'Secure admin services could not load. Reload the page before signing in.':'Secure booking and chat services could not load. Reload the page or contact STANCEBOUND directly.');
 }
 function guard(e){
  if(ready)return;
  const el=e.target;
  const blocked=e.type==='submit'?el.matches?.('#enquiryForm,#customerChatStartForm,#customerChatRecoverForm'):e.type==='keydown'?admin&&e.key==='Enter'&&!!el.closest?.('#login'):!!el.closest?.(gate);
  if(!blocked)return;
  e.preventDefault();e.stopImmediatePropagation();
  message(admin?'Secure admin services are not ready. Please wait or reload.':'Secure services are not ready. Please wait or reload.');
 }
 for(const type of ['click','submit','keydown'])document.addEventListener(type,guard,true);
 window.addEventListener('sb-sdk-ready',finish,{once:true});
 window.addEventListener('error',e=>{if(e.target?.id==='sb-supabase-sdk-entry')unavailable();},true);
 timer=setTimeout(()=>{if(!ready)message(admin?'Secure admin services are taking longer than expected. Reload if this persists.':'Secure services are taking longer than expected. Reload or contact STANCEBOUND if this persists.');},12000);
})();
