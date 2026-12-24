"use strict";
const $=id=>document.getElementById(id);
const intro=$("intro-song"), song=$("song"), music=$("music");
const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const hint=$("intro-hint"), audioStatus=$("audio-status");
intro.volume=.8; song.volume=.8;
let activeVideo=null, introWanted=false, fragmentWanted=false;
let introRequest=0, fragmentRequest=0;
// Autoplay is only retried on a genuine user gesture until it succeeds or is deliberately stopped.
let welcomeNeedsGesture=true;
function syncMusic(){
 const welcomePlaying=!intro.paused&&!intro.ended;
 const fragmentPlaying=!song.paused&&!song.ended;
 music.setAttribute("aria-pressed",String(welcomePlaying));
 music.setAttribute("aria-label",welcomePlaying?"Pausar música de bienvenida":"Reproducir música de bienvenida");
 $("music-icon").textContent=welcomePlaying?"⏸":"♫";
 $("music-label").textContent=welcomePlaying?"Pausar música":hint.hidden?"Música de bienvenida":"Activar música";
 $("song-play").setAttribute("aria-pressed",String(fragmentPlaying));
 $("song-button-icon").textContent=fragmentPlaying?"⏸":"▶";
 $("song-button-label").textContent=fragmentPlaying?"Pausar nuestro fragmento":"Escuchar nuestro fragmento";
 document.body.classList.toggle("playing",fragmentPlaying);
}
function stopIntro(reset=true){
 introWanted=false; welcomeNeedsGesture=false; ++introRequest;
 intro.pause(); if(reset)intro.currentTime=0;
 hint.hidden=true; syncMusic();
}
function stopFragment(reset=true){
 fragmentWanted=false; ++fragmentRequest;
 song.pause(); if(reset)song.currentTime=0;
 audioStatus.textContent=""; syncMusic();
}
function pauseVideos(){document.querySelectorAll("video").forEach(v=>{if(!v.paused)v.pause()}); activeVideo=null;}
async function playIntro(){
 stopFragment(); pauseVideos();
 introWanted=true; const request=++introRequest;
 try{
   await intro.play();
   if(request!==introRequest)return;
   welcomeNeedsGesture=false; hint.hidden=true;
 }catch(e){
   if(request!==introRequest)return;
   introWanted=false; welcomeNeedsGesture=true; hint.hidden=false;
 }
 syncMusic();
}
async function playFragment(){
 stopIntro();pauseVideos();fragmentWanted=true;const request=++fragmentRequest;
 try{
   await song.play();
   if(request!==fragmentRequest)return;
   audioStatus.textContent="";
 }catch(e){
   if(request!==fragmentRequest)return;
   fragmentWanted=false;audioStatus.textContent="Toca de nuevo para escuchar el fragmento.";
 }
 syncMusic();
}
music.addEventListener("click",()=>{if(!welcomeNeedsGesture&&(introWanted||!intro.paused))stopIntro(false);else playIntro();});
$("intro-enable").addEventListener("click",playIntro);
$("song-play").addEventListener("click",()=>{
 if(fragmentWanted||!song.paused){stopFragment(false);return;}
 // A completed excerpt always starts from the beginning on the next tap.
 if(song.ended)song.currentTime=0;
 playFragment();
});
intro.addEventListener("play",()=>{if(!introWanted){intro.pause();return;}hint.hidden=true;syncMusic();});
intro.addEventListener("pause",syncMusic);
intro.addEventListener("ended",()=>{stopIntro();});
intro.addEventListener("error",()=>{if(introWanted){introWanted=false;hint.hidden=false;syncMusic();}});
song.addEventListener("play",()=>{if(!fragmentWanted){song.pause();return;}syncMusic();});
song.addEventListener("pause",syncMusic);
song.addEventListener("ended",()=>{stopFragment();});
song.addEventListener("error",()=>{if(fragmentWanted){fragmentWanted=false;audioStatus.textContent="El audio no pudo cargarse. Puedes volver a intentarlo.";syncMusic();}});
function startWelcomeOnGesture(){
 // Call play() synchronously within the gesture; iOS does not allow delayed audible autoplay.
 // Do not restart after the visitor deliberately paused or changed to the excerpt/videos.
 if(welcomeNeedsGesture)playIntro();
}
$("open-letter").addEventListener("click",()=>{
 startWelcomeOnGesture(); $("carta").scrollIntoView({behavior:reduced?"instant":"smooth"});
 $("letter").classList.remove("reveal");requestAnimationFrame(()=>$("letter").classList.add("reveal"));
 hearts(innerWidth/2,innerHeight/2);
});
// Any first ordinary tap can unlock the welcome track. Dedicated media controls
// keep their own behavior, and the gift button unlocks playback itself.
document.addEventListener("click",e=>{
 if(e.target.closest("#open-letter, #music, #intro-enable, #song-play, video, .videos"))return;
 startWelcomeOnGesture();
}, {capture:true});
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
// Browsers that allow audible autoplay start immediately; others show a single-tap fallback.
playIntro();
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
