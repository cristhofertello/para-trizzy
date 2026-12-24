"use strict";
const $=id=>document.getElementById(id);
const intro=$("intro-song"), song=$("song"), music=$("music");
const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const hint=$("intro-hint"), audioStatus=$("audio-status");
let activeVideo=null, welcomeNeedsGesture=true;
let introRequest=0, fragmentRequest=0;
const mediaControls="#music, #intro-song, #welcome-player, #song-play, video, .videos";
function syncMusic(){
 const welcomePlaying=!intro.paused&&!intro.ended;
 const fragmentPlaying=!song.paused&&!song.ended;
 music.setAttribute("aria-pressed",String(welcomePlaying));
 music.setAttribute("aria-label",welcomePlaying?"Pausar música de bienvenida":"Reproducir música de bienvenida");
 $("music-icon").textContent=welcomePlaying?"⏸":"♫";
 $("music-label").textContent=welcomePlaying?"Pausar música":"Música de bienvenida";
 $("song-play").setAttribute("aria-pressed",String(fragmentPlaying));
 $("song-button-icon").textContent=fragmentPlaying?"⏸":"▶";
 $("song-button-label").textContent=fragmentPlaying?"Pausar nuestro fragmento":"Escuchar nuestro fragmento";
 document.body.classList.toggle("playing",fragmentPlaying);
}
function resetMedia(a){try{if(a.readyState>0)a.currentTime=0;}catch(e){}}
function stopIntro(reset=true){
 welcomeNeedsGesture=false; ++introRequest;
 intro.pause(); if(reset)resetMedia(intro);
 hint.hidden=true; syncMusic();
}
function stopFragment(reset=true){
 ++fragmentRequest; song.pause(); if(reset)resetMedia(song);
 audioStatus.textContent=""; syncMusic();
}
function pauseVideos(){document.querySelectorAll("video").forEach(v=>{if(!v.paused)v.pause()});activeVideo=null;}
function welcomeStarted(){
 welcomeNeedsGesture=false; hint.hidden=true; syncMusic();
}
function welcomeFailed(e,request){
 if(request!==introRequest)return;
 hint.textContent=e&&e.name==="NotAllowedError"?"♫ Toca el play o abre tu regalo para escuchar.":"♫ Toca el play del reproductor para volver a intentar.";
 hint.hidden=false; syncMusic();
}
function playIntro(){
 // Keep this direct native play() call at the very beginning of a touch/click handler.
 // It must not wait for another event, fetch, timer, or any other media operation on iOS.
 const request=++introRequest;
 try{
   const result=intro.play();
   if(result&&typeof result.then==="function"){
     result.then(()=>{if(request===introRequest)welcomeStarted();},
                 e=>welcomeFailed(e,request));
   }
 }catch(e){welcomeFailed(e,request);}
}
function playFragment(){
 stopIntro(); pauseVideos();
 const request=++fragmentRequest;
 try{
   const result=song.play();
   if(result&&typeof result.then==="function"){
     result.then(()=>{if(request===fragmentRequest){audioStatus.textContent="";syncMusic();}},
                 e=>{if(request===fragmentRequest){audioStatus.textContent="Toca de nuevo para escuchar el fragmento.";syncMusic();}});
   }
 }catch(e){audioStatus.textContent="Toca de nuevo para escuchar el fragmento.";syncMusic();}
}
music.addEventListener("click",()=>{if(!intro.paused&&!welcomeNeedsGesture)stopIntro(false);else playIntro();});
$("song-play").addEventListener("click",()=>{
 if(!song.paused&&!song.ended){stopFragment(false);return;}
 if(song.ended)resetMedia(song);
 playFragment();
});
// Native controls (including Safari's Play button) are accepted without depending on JS intent flags.
intro.addEventListener("play",()=>{stopFragment();pauseVideos();syncMusic();});
intro.addEventListener("playing",welcomeStarted);
intro.addEventListener("pause",syncMusic);
intro.addEventListener("ended",()=>{stopIntro();});
intro.addEventListener("error",()=>{
 hint.textContent="No se pudo cargar la música. Vuelve a tocar el play o recarga la página.";
 hint.hidden=false; syncMusic();
});
song.addEventListener("play",syncMusic);
song.addEventListener("pause",syncMusic);
song.addEventListener("ended",()=>{stopFragment();});
song.addEventListener("error",()=>{audioStatus.textContent="El audio no pudo cargarse. Puedes volver a intentarlo.";syncMusic();});
function startWelcomeOnGesture(){if(welcomeNeedsGesture)playIntro();}
$("open-letter").addEventListener("click",()=>{
 startWelcomeOnGesture(); $("carta").scrollIntoView({behavior:reduced?"instant":"smooth"});
 $("letter").classList.remove("reveal");requestAnimationFrame(()=>$("letter").classList.add("reveal"));
 hearts(innerWidth/2,innerHeight/2);
});
// Use touchend as well as click: Safari may require a touch gesture before scrolling.
// A single finger tap, not a swipe, is used; dedicated controls keep their own behavior.
let touchStart=null;
document.addEventListener("touchstart",e=>{
 const t=e.changedTouches[0];touchStart=t&&e.touches.length===1?{x:t.clientX,y:t.clientY}:null;
},{passive:true,capture:true});
document.addEventListener("touchend",e=>{
 const t=e.changedTouches[0],start=touchStart;touchStart=null;
 if(!start||!t||Math.hypot(t.clientX-start.x,t.clientY-start.y)>16)return;
 if(e.target.closest&&e.target.closest(mediaControls))return;
 startWelcomeOnGesture();
},{passive:true,capture:true});
document.addEventListener("click",e=>{
 if(e.target.closest&&e.target.closest(mediaControls+", #open-letter"))return;
 startWelcomeOnGesture();
},{capture:true});
document.querySelectorAll("video").forEach(v=>{
 v.addEventListener("play",()=>{
   stopIntro();stopFragment();
   if(activeVideo&&activeVideo!==v)activeVideo.pause();
   activeVideo=v;
 });
 const done=()=>{if(activeVideo===v)activeVideo=null;};
 v.addEventListener("pause",done);v.addEventListener("ended",done);
});
syncMusic();
// HTML autoplay and an immediate attempt cover browsers that permit it.
// If blocked, the native player and the first trusted tap remain available.
if(intro.paused)playIntro();else if(intro.currentTime>0)welcomeStarted();
const photos=window.TRIZZY_PHOTOS;
const gallery=$("gallery"), showAll=$("more-photos"), dlg=$("lightbox");
let expanded=false,index=0,lastFocus=null;
photos.forEach((p,i)=>{
 const button=document.createElement("button");button.type="button";button.hidden=i>=8;
 button.setAttribute("aria-label","Abrir recuerdo "+(i+1));
 const img=document.createElement("img");img.src=p.src;img.alt="Fotografía de un recuerdo compartido";img.loading="lazy";img.decoding="async";
 if(p.original==="A5BA581F-6EC2-4987-9FEB-48819392799D.jpeg")img.style.objectFit="contain";
 button.append(img);button.addEventListener("click",()=>openPhoto(i));gallery.append(button);
});
showAll.addEventListener("click",()=>{
 expanded=!expanded;[...gallery.children].forEach((b,i)=>b.hidden=!expanded&&i>=8);
 showAll.textContent=expanded?"Ver menos recuerdos ↑":"Ver todos los recuerdos ↓";
 if(!expanded)$("recuerdos").scrollIntoView({behavior:reduced?"instant":"smooth"});
});
function setPhoto(i){
 index=(i+photos.length)%photos.length;
 $("lightbox-img").src=photos[index].src;$("lightbox-img").alt="Recuerdo "+(index+1);
 $("lightbox-count").textContent=(index+1)+" de "+photos.length;
}
function openPhoto(i){lastFocus=document.activeElement;setPhoto(i);dlg.showModal();$("close-lightbox").focus();}
$("close-lightbox").addEventListener("click",()=>dlg.close());$("prev").addEventListener("click",()=>setPhoto(index-1));$("next").addEventListener("click",()=>setPhoto(index+1));
dlg.addEventListener("close",()=>{if(lastFocus)lastFocus.focus()});
dlg.addEventListener("click",e=>{if(e.target===dlg)dlg.close()});
dlg.addEventListener("keydown",e=>{if(e.key==="ArrowLeft")setPhoto(index-1);if(e.key==="ArrowRight")setPhoto(index+1)});
let startX=0;dlg.addEventListener("touchstart",e=>{startX=e.changedTouches[0].clientX},{passive:true});dlg.addEventListener("touchend",e=>{let d=e.changedTouches[0].clientX-startX;if(Math.abs(d)>65)setPhoto(index+(d>0?-1:1))},{passive:true});
const featured=[...document.querySelectorAll(".featured img")];featured.forEach(im=>{im.closest("figure").tabIndex=0;im.closest("figure").role="button";im.closest("figure").setAttribute("aria-label","Ver fotografía");const go=()=>openPhoto(photos.findIndex(p=>p.src===im.getAttribute("src")));im.closest("figure").addEventListener("click",go);im.closest("figure").addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();go();}})});
const lilyNotes=[
 "Por esa sonrisa que me hace sonreír sin darme cuenta.",
 "Por tus miradas, que dicen mucho sin decir nada.",
 "Por las risas y las ocurrencias que hacen especial cualquier momento.",
 "Por la ternura que encuentro en tus pequeños detalles.",
 "Por lo bonito que es seguir descubriendo quién eres.",
 "Por todos los recuerdos que todavía nos quedan por crear."
];
const flowerArea=$("flowers");
lilyNotes.forEach((message,i)=>{
 const b=document.createElement("button");b.type="button";b.className="flower-btn";b.setAttribute("aria-pressed","false");b.setAttribute("aria-label","Abrir mensaje del lirio "+(i+1));
 const f=document.createElement("span");f.className="flower-shape";f.setAttribute("aria-hidden","true");for(let j=0;j<6;j++)f.append(document.createElement("i"));f.append(document.createElement("b"));b.append(f);flowerArea.append(b);
 b.addEventListener("click",()=>{[...flowerArea.children].forEach(el=>el.setAttribute("aria-pressed",String(el===b)));$("flower-message").textContent=message;const r=b.getBoundingClientRect();hearts(r.x+r.width/2,r.y+r.height/2,8)});
});
function hearts(x,y,count=18){if(reduced)return;for(let i=0;i<count;i++){const s=document.createElement("span");s.className="heart-particle";s.textContent=i%3?"♡":"♥";s.style.left=x+"px";s.style.top=y+"px";s.style.setProperty("--dx",(Math.random()*220-110)+"px");s.style.setProperty("--spin",(Math.random()*110-55)+"deg");s.style.animationDelay=(i*.025)+"s";$("petals").append(s);setTimeout(()=>s.remove(),2600)}}
function petal(){if(reduced||document.hidden)return;const p=document.createElement("i");p.className="petal";p.style.left=Math.random()*100+"%";p.style.animationDuration=9+Math.random()*8+"s";p.style.scale=.5+Math.random()*.7;$("petals").append(p);p.addEventListener("animationend",()=>p.remove(),{once:true});}
if(!reduced){for(let i=0;i<6;i++)setTimeout(petal,i*400);setInterval(petal,3000);}
$("surprise").addEventListener("click",e=>{const message=$("last-message");message.hidden=false;const r=e.currentTarget.getBoundingClientRect();hearts(r.x+r.width/2,r.y+r.height/2,35);e.currentTarget.textContent="Feliz Navidad ♡";message.scrollIntoView({behavior:reduced?"instant":"smooth",block:"center"});});
