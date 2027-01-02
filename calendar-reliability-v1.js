(function(){
  const grid=document.getElementById('calendarGrid'),label=document.getElementById('calendarMonth'),dateInput=document.getElementById('bookingDate');
  const selectionBox=document.getElementById('calendarSelection'),selectionText=document.getElementById('calendarSelectionText');
  if(!grid||!label||!dateInput)return;
  const calendar=document.getElementById('availabilityCalendar');
  const message=document.createElement('div');
  message.className='sb-calendar-status';message.style.cssText='margin:12px 0;color:inherit;font-size:14px;line-height:1.5';
  const status=document.createElement('p');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
  const retry=document.createElement('button');retry.type='button';retry.textContent='Retry availability';retry.className='btn';retry.hidden=true;retry.style.cssText='margin:8px 12px 4px 0;min-height:44px';
  const contact=document.createElement('a');contact.href='https://wa.me/447832840851';contact.target='_blank';contact.rel='noopener noreferrer';contact.textContent='Ask about a date';contact.hidden=true;contact.style.cssText='display:inline-block;padding:12px 0;color:inherit;text-decoration:underline';contact.setAttribute('aria-label','Ask about availability on WhatsApp (opens a new tab)');
  message.append(status,retry,contact);grid.before(message);
  const today=()=>{const d=new Date();d.setHours(0,0,0,0);return d};
  const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const monthOf=d=>d.slice(0,7);
  const empty=()=>({open:new Map(),booked:new Set(),pending:new Set()});
  let view=new Date(today().getFullYear(),today().getMonth(),1),snapshot=empty(),state='loading',requestId=0,active;
  let checkedDate='';
  const domain='https://fxlekwzcxedkiyqfswvq.supabase.co/rest/v1/';
  const key='sb_publishable_FNT90aCj5_w4rJypLsw3Bg_iLNpOYld';
  function rows(value){if(!Array.isArray(value))throw Error('Invalid calendar response');return value}
  async function readWindow(start,end,signal){
    const options={headers:{apikey:key,Authorization:'Bearer '+key},cache:'no-store',signal};
    const rpc={...options,method:'POST',headers:{...options.headers,'Content-Type':'application/json'},body:JSON.stringify({p_start:start,p_end:end})};
    const query='booking_availability?select=availability_date,is_available,start_time,end_time&availability_date=gte.'+encodeURIComponent(start)+'&availability_date=lte.'+encodeURIComponent(end)+'&is_available=eq.true';
    const responses=await Promise.all([fetch(domain+query,options),fetch(domain+'rpc/sb_public_booked_dates',rpc),fetch(domain+'rpc/sb_public_calendar_status',rpc)]);
    if(responses.some(r=>!r.ok))throw Error('Availability could not be checked');
    const [open,booked,statuses]=(await Promise.all(responses.map(r=>r.json()))).map(rows);
    if(statuses.some(r=>!['booked','pending'].includes(r.booking_status)))throw Error('Invalid calendar status');
    const occupied=new Set([...booked.map(r=>r.booking_date),...statuses.filter(r=>r.booking_status==='booked').map(r=>r.booking_date)]);
    return {open:new Map(open.filter(r=>r.is_available===true).map(r=>[r.availability_date,r])),booked:occupied,pending:new Set(statuses.filter(r=>r.booking_status==='pending'&&!occupied.has(r.booking_date)).map(r=>r.booking_date))};
  }
  function eligible(val,snap){return !!val&&val>=iso(today())&&snap.open.has(val)&&!snap.booked.has(val)&&!snap.pending.has(val)}
  async function bounded(start,end,controller){const timer=setTimeout(()=>controller.abort(),10000);try{return await readWindow(start,end,controller.signal)}finally{clearTimeout(timer)}}
  function updateSelection(){
    if(!selectionBox||!selectionText)return;
    if(!dateInput.value){selectionBox.classList.remove('has-selection');selectionText.textContent='Tap an available date above';return}
    const [y,m,d]=dateInput.value.split('-').map(Number);
    selectionText.textContent='Selected: '+new Date(y,m-1,d).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
    selectionBox.classList.add('has-selection');
  }
  function render(){
    grid.replaceChildren();
    label.textContent=view.toLocaleDateString('en-GB',{month:'long',year:'numeric'});
    const first=(new Date(view.getFullYear(),view.getMonth(),1).getDay()+6)%7,days=new Date(view.getFullYear(),view.getMonth()+1,0).getDate();
    let count=0;
    for(let i=0;i<first;i++){const b=document.createElement('button');b.type='button';b.className='calendar-day blank';b.disabled=true;grid.appendChild(b)}
    for(let n=1;n<=days;n++){
      const d=new Date(view.getFullYear(),view.getMonth(),n),val=iso(d),slot=snapshot.open.get(val);
      const b=document.createElement('button');b.type='button';b.className='calendar-day';b.textContent=n;
      const past=d<today(),booked=state==='ready'&&snapshot.booked.has(val),pending=state==='ready'&&snapshot.pending.has(val)&&!booked;
      const available=state==='ready'&&eligible(val,snapshot);
      b.disabled=!available;b.classList.add(available?'open-day':'closed-day');
      let description=past?'past date':state!=='ready'?'availability not checked':booked?'booked and unavailable':pending?'booking pending confirmation':available?'available':'unavailable';
      b.classList.add(past?'sb-calendar-past':booked?'sb-public-booked':pending?'sb-calendar-pending':available?'sb-calendar-available':'sb-calendar-unavailable');
      if(available)count++;
      if(available&&dateInput.value===val){b.classList.add('selected');b.setAttribute('aria-pressed','true');description='selected preferred date'}else b.setAttribute('aria-pressed','false');
      b.setAttribute('aria-label',n+', '+description);
      b.title=available&&slot?[slot.start_time?.slice(0,5),slot.end_time?.slice(0,5)].filter(Boolean).join('–')||'Open for booking request':description;
      b.addEventListener('click',()=>{if(b.disabled)return;checkedDate=val;dateInput.value=val;dateInput.dispatchEvent(new Event('change',{bubbles:true}));render()});
      grid.appendChild(b);
    }
    updateSelection();grid.setAttribute('aria-busy',String(state==='loading'));
    status.textContent=state==='loading'?'Checking available dates…':state==='error'?'We couldn’t check availability. Please try again or ask about a date.':count?count+' available date'+(count===1?'':'s')+' this month.':'No available dates this month. Try the next month or ask about a date.';
    retry.hidden=state!=='error';retry.style.display=retry.hidden?'none':'inline-flex';contact.hidden=!(state==='error'||(state==='ready'&&!count));contact.style.display=contact.hidden?'none':'inline-block';
    const prev=document.getElementById('calendarPrev');if(prev)prev.disabled=view<=new Date(today().getFullYear(),today().getMonth(),1);
  }
  async function loadAvailability(){
    const id=++requestId;active?.abort();active=new AbortController();const controller=active;
    const start=iso(new Date(view.getFullYear(),view.getMonth(),1)),end=iso(new Date(view.getFullYear(),view.getMonth()+1,0));
    state='loading';snapshot=empty();render();
    try{
      const next=await bounded(start,end,controller);
      if(id!==requestId)return;
      snapshot=next;state='ready';
      if(dateInput.value&&monthOf(dateInput.value)===monthOf(start)&&!eligible(dateInput.value,snapshot)){
        dateInput.value='';checkedDate='';
      }
    }catch(error){if(id!==requestId)return;state='error';snapshot=empty()}
    render();
  }
  async function validateSelected(){
    const val=dateInput.value;
    if(!val||val<iso(today()))return {ok:false,message:'Please choose an available preferred date.'};
    try{
      const current=await bounded(val,val,new AbortController());
      if(dateInput.value!==val||!eligible(val,current)){
        if(dateInput.value===val){dateInput.value='';checkedDate=''}
        void loadAvailability();
        return {ok:false,message:'That date is no longer available. Return to your visit details and choose another date.'};
      }
      checkedDate=val;return {ok:true};
    }catch{return {ok:false,message:'We couldn’t confirm your preferred date. Please try again or contact STANCEBOUND before sending your request.'}}
  }
  window.sbValidateCalendarBeforeSubmit=validateSelected;
  retry.addEventListener('click',loadAvailability);
  document.getElementById('calendarPrev')?.addEventListener('click',()=>{const p=new Date(view.getFullYear(),view.getMonth()-1,1);if(p>=new Date(today().getFullYear(),today().getMonth(),1)){view=p;void loadAvailability()}});
  document.getElementById('calendarNext')?.addEventListener('click',()=>{view=new Date(view.getFullYear(),view.getMonth()+1,1);void loadAvailability()});
  dateInput.addEventListener('change',()=>{
    const val=dateInput.value;
    if(!val){checkedDate='';render();return}
    if(val===checkedDate){render();return}
    if(monthOf(val)===iso(view).slice(0,7)&&state==='ready'&&eligible(val,snapshot)){checkedDate=val;render();return}
    if(val>=iso(today())&&/^\d{4}-\d{2}-\d{2}$/.test(val)&&monthOf(val)!==iso(view).slice(0,7)){const [y,m]=val.split('-').map(Number);view=new Date(y,m-1,1);checkedDate='';void loadAvailability();return;}
    dateInput.value='';checkedDate='';dateInput.setCustomValidity('Choose an available date from the calendar.');dateInput.reportValidity();setTimeout(()=>dateInput.setCustomValidity(''),1200);render();
  });
  let scheduled;
  function scheduleLoad(){clearTimeout(scheduled);scheduled=setTimeout(loadAvailability,100)}
  const oldShow=window.showPage;
  if(oldShow)window.showPage=function(page,...rest){const out=oldShow(page,...rest);if(page==='booking')scheduleLoad();return out};
  window.sbReloadBookingAvailability=loadAvailability;
  document.addEventListener('click',e=>{if(e.target.closest('[data-page="booking"]'))scheduleLoad()});
  const booking=document.getElementById('booking');
  if(booking&&typeof MutationObserver!=='undefined'){let wasActive=booking.classList.contains('active');new MutationObserver(()=>{const active=booking.classList.contains('active');if(active&&!wasActive)scheduleLoad();wasActive=active}).observe(booking,{attributes:true,attributeFilter:['class']})}
  // Avoid an unnecessary calendar network request on the first homepage visit.
  if(document.getElementById('booking')?.classList.contains('active')||location.hash==='#booking')void loadAvailability();else render();
})();
