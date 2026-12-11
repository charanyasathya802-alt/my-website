const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
$("#year").textContent=new Date().getFullYear();
const toast=(m)=>{const t=$("#toast");t.textContent=m;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),3200)};

// Original, softly synthesized instrumental ambience. Playback is always opt-in.
(()=>{
  const player=$("#musicPlayer"),toggle=$("#musicToggle"),volume=$("#musicVolume"),state=$("#musicState"),icon=$("#musicPlayIcon");
  if(!player||!toggle||!volume)return;
  const AudioContextClass=window.AudioContext||window.webkitAudioContext;
  let audio=null,master=null,playing=false,step=0,timer=null;
  const chords=[[261.63,329.63,392.00,493.88],[220.00,261.63,329.63,392.00],[174.61,220.00,261.63,329.63],[196.00,246.94,293.66,392.00]];
  const melody=[[523.25,392.00,329.63,392.00],[440.00,392.00,329.63,261.63],[392.00,329.63,261.63,329.63],[392.00,329.63,293.66,246.94]];
  function tone(freq,when,duration,level,type="sine"){
    const osc=audio.createOscillator(),gain=audio.createGain(),filter=audio.createBiquadFilter();
    osc.type=type;osc.frequency.setValueAtTime(freq,when);filter.type="lowpass";filter.frequency.setValueAtTime(1500,when);
    gain.gain.setValueAtTime(.0001,when);gain.gain.exponentialRampToValueAtTime(Math.max(.0002,level),when+.35);gain.gain.setValueAtTime(Math.max(.0002,level),when+duration-.55);gain.gain.exponentialRampToValueAtTime(.0001,when+duration);
    osc.connect(filter);filter.connect(gain);gain.connect(master);osc.start(when);osc.stop(when+duration+.03);
  }
  function phrase(){
    if(!playing||!audio)return;
    const now=audio.currentTime+.08,chord=chords[step%4],notes=melody[step%4];
    chord.forEach((n,i)=>tone(n,now,3.75,.012+(i===0?.004:0),"sine"));
    notes.forEach((n,i)=>tone(n,now+i*.82,1.05,.025,"triangle"));
    step++;timer=window.setTimeout(phrase,3900);
  }
  async function start(){
    if(!AudioContextClass){state.textContent="Audio is not supported in this browser";return;}
    if(!audio){audio=new AudioContextClass();master=audio.createGain();master.gain.value=0;master.connect(audio.destination);}
    await audio.resume();master.gain.cancelScheduledValues(audio.currentTime);master.gain.setTargetAtTime(Number(volume.value)/100*.72,audio.currentTime,.45);
    playing=true;player.classList.add("is-playing");toggle.setAttribute("aria-pressed","true");toggle.setAttribute("aria-label","Pause background music");icon.textContent="Ⅱ";state.textContent="Soft original instrumental · Playing";phrase();
  }
  function pause(){
    playing=false;if(timer)clearTimeout(timer);timer=null;
    if(audio&&master){master.gain.cancelScheduledValues(audio.currentTime);master.gain.setTargetAtTime(0,audio.currentTime,.12);}
    player.classList.remove("is-playing");toggle.setAttribute("aria-pressed","false");toggle.setAttribute("aria-label","Play background music");icon.textContent="▶";state.textContent="Soft original instrumental · Paused";
  }
  toggle.addEventListener("click",()=>{if(playing)pause();else start().catch(()=>{state.textContent="Tap play to enable audio";});});
  volume.addEventListener("input",()=>{if(audio&&master&&playing)master.gain.setTargetAtTime(Number(volume.value)/100*.72,audio.currentTime,.08);});
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&playing)pause();});
})();
$("#mobileMenu").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
$$(".side-nav a").forEach(a=>a.addEventListener("click",()=>$("#sidebar").classList.remove("open")));
const navLinks=$$(".side-nav a[href^=\"#\"]");
const setActiveNav=()=>{const id=[...document.querySelectorAll("main section[id]")].filter(s=>s.getBoundingClientRect().top<180).pop()?.id||"home";navLinks.forEach(a=>a.classList.toggle("active",a.getAttribute("href")==="#"+id));};
window.addEventListener("scroll",setActiveNav,{passive:true});setActiveNav();
$("#authOpen").addEventListener("click",()=>$("#authModal").classList.remove("hidden"));
$("#authClose").addEventListener("click",()=>$("#authModal").classList.add("hidden"));
let authMode="login";
$$(".auth-tabs button").forEach(b=>b.addEventListener("click",()=>{authMode=b.dataset.tab;$$(".auth-tabs button").forEach(x=>x.classList.toggle("selected",x===b));$(".register-only").classList.toggle("hidden",authMode!=="register");$("#authForm button").textContent=authMode==="login"?"Sign in ↗":"Create account ↗";$("#authStatus").textContent=""}));
$("#authForm").addEventListener("submit",async e=>{e.preventDefault();const f=new FormData(e.currentTarget);const payload=Object.fromEntries(f.entries());try{const r=await fetch(`/api/auth/${authMode}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});const d=await r.json();$("#authStatus").textContent=d.message||d.error||"Please try again.";if(r.ok){toast(d.message||"Check your email.");if(authMode==="login"){ $("#authModal").classList.add("hidden");$("#authOpen").textContent=(d.user?.name||"U").slice(0,1).toUpperCase();loadPosts();}}}catch{ $("#authStatus").textContent="Server unavailable. Start the app server and try again."; }});
$("#newPost").addEventListener("click",()=>{$("#postCompose").classList.toggle("hidden");if(!$("#postCompose").classList.contains("hidden"))$("#postText").focus()});
$("#publishPost").addEventListener("click",async()=>{const content=$("#postText").value.trim();if(!content)return toast("Add a little context before publishing.");if(content.length>3000)return toast("Please keep your post under 3,000 characters.");$("#publishPost").disabled=true;try{const r=await fetch("/api/posts",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({content})});const d=await r.json();if(!r.ok){toast(d.error||"Sign in to publish.");$("#authModal").classList.remove("hidden");return;}$("#postText").value="";$("#postCompose").classList.add("hidden");toast("Your discussion is live.");loadPosts();}catch{toast("The server is not connected yet.");}finally{$("#publishPost").disabled=false;}});
async function loadPosts(){try{const r=await fetch("/api/posts");const d=await r.json();if(!d.posts?.length)return;$("#postList").innerHTML=d.posts.map(p=>`<article class="post-item"><div class="post-author"><b>${escapeHtml(p.author_name)}</b><small>${new Date(p.created_at).toLocaleString()}</small></div><p>${escapeHtml(p.content)}</p></article>`).join("")}catch{}}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
$("#contactForm").addEventListener("submit",async e=>{e.preventDefault();const form=e.currentTarget,button=form.querySelector('button[type="submit"]'),status=$("#contactStatus");if(!form.reportValidity())return;const payload=Object.fromEntries(new FormData(form).entries());button.disabled=true;button.textContent="Sending your message…";status.textContent="Sending securely. Please keep this page open.";try{const r=await fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});const d=await r.json();status.textContent=r.ok?(d.message||"Thank you — your message has been received. I’ll be in touch."):(d.error||"Your message could not be sent. Please review the details and try again.");status.dataset.state=r.ok?"success":"error";if(r.ok){form.reset();toast("Message sent successfully.");}}catch{status.textContent="We couldn’t reach the server. Please try again in a moment.";status.dataset.state="error";}finally{button.disabled=false;button.innerHTML='Send a message <span>↗</span>';}});
window.addEventListener("pagehide",()=>{const body=JSON.stringify({path:location.pathname,at:new Date().toISOString()});if(navigator.sendBeacon)navigator.sendBeacon("/api/visit/leave",new Blob([body],{type:"application/json"}));});
loadPosts();
