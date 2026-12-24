"use strict";
const $=id=>document.getElementById(id);
const intro=$("intro-song"), song=$("song"), music=$("music");
const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const hint=$("intro-hint"), audioStatus=$("audio-status");
let activeVideo=null, introWanted=false, fragmentWanted=false, resumeIntro=false;
let introRequest=0, fragmentRequest=0;
function syncMusic(){
 const welcomePlaying=!intro.paused&&!intro.ended;
 const fragmentPlaying=!song.paused&&!song.ended;
 music.setAttribute("aria-pressed",String(welcomePlaying));
 music.setAttribute("aria-label",welcomePlaying?"Pausar música de bienvenida":"Reproducir música de bienvenida");
 $("music-icon").textContent=welcomePlaying?"⏸":"♫";
 $("music-label").textContent=welcomePlaying?"Pausar música":"Música de bienvenida";
 $("song-play").setAttribute("aria-pressed",String(fragmentPlaying));
 $("song-button-icon").textContent=fragmentPlaying?"⏸":"▶";
 $("song-button-label").textContent=fragmentPlaying?"Detener nuestro fragmento":"Escuchar nuestro fragmento";
 document.body.classList.toggle("playing",fragmentPlaying);
}
function resetMedia(a){try{if(a.readyState>0)a.currentTime=0;}catch(e){}}
function pauseIntro(){
 introWanted=false; ++introRequest;
 if(!intro.paused)intro.pause();
 syncMusic();
}
function cancelFragment(){
 fragmentWanted=false; ++fragmentRequest;
 if(!song.paused)song.pause();
 resetMedia(song);
 syncMusic();
}
function pauseVideos(){
 document.querySelectorAll("video").forEach(v=>{if(!v.paused)v.pause()});
 activeVideo=null;
}
function introFailed(request,fromFragment){
 if(request!==introRequest)return;
 introWanted=false;
 hint.textContent="♫ Toca el botón de música para escuchar.";
 hint.hidden=false;
 if(fromFragment)audioStatus.textContent="Toca ♫ para continuar la canción de bienvenida.";
 syncMusic();
}
function playIntro(fromFragment=false){
 if(fragmentWanted||!song.paused){resumeIntro=false;cancelFragment();}
 if(activeVideo)pauseVideos();
 if(introWanted&&!intro.paused&&!intro.ended)return;
 if(intro.ended)resetMedia(intro);
 introWanted=true; const request=++introRequest;
 // Direct call within the gift/music click; no timer or fetch before play().
 try{
   const result=intro.play();
   if(result&&typeof result.then==="function"){
     result.then(()=>{if(request===introRequest){hint.hidden=true;audioStatus.textContent="";syncMusic();}},
       ()=>introFailed(request,fromFragment));
   }
 }catch(e){introFailed(request,fromFragment);}
}
function finishFragment(message=""){
 // Keep the welcome track at the saved position: only pause() was called.
 if(!fragmentWanted)return;
 const shouldResume=resumeIntro;
 resumeIntro=false;cancelFragment();
 audioStatus.textContent=message;
 if(shouldResume)playIntro(true);
}
function playFragment(){
 resumeIntro=introWanted||(!intro.paused&&!intro.ended);
 pauseIntro(); if(activeVideo)pauseVideos();
 resetMedia(song);fragmentWanted=true;
 const request=++fragmentRequest;
 audioStatus.textContent="";
 try{
   const result=song.play();
   if(result&&typeof result.then==="function"){
     result.then(()=>{if(request===fragmentRequest)syncMusic();},
       ()=>{if(request===fragmentRequest)finishFragment("Toca de nuevo para escuchar el fragmento.");});
   }
 }catch(e){finishFragment("Toca de nuevo para escuchar el fragmento.");}
}
music.addEventListener("click",()=>{
 if(introWanted||!intro.paused){pauseIntro();hint.hidden=true;}
 else playIntro();
});
$("song-play").addEventListener("click",()=>{
 if(fragmentWanted||(!song.paused&&!song.ended))finishFragment();
 else playFragment();
});
intro.addEventListener("play",()=>{
 if(!introWanted){intro.pause();return;}
 hint.hidden=true;syncMusic();
});
intro.addEventListener("playing",()=>{if(introWanted){hint.hidden=true;syncMusic();}});
intro.addEventListener("pause",()=>{if(intro.paused)introWanted=false;syncMusic();});
intro.addEventListener("ended",()=>{introWanted=false;resetMedia(intro);syncMusic();});
intro.addEventListener("error",()=>{if(introWanted)introFailed(introRequest,false);});
song.addEventListener("play",()=>{if(!fragmentWanted){song.pause();return;}syncMusic();});
song.addEventListener("pause",()=>{if(fragmentWanted&&song.paused)finishFragment();else syncMusic();});
song.addEventListener("ended",()=>finishFragment());
song.addEventListener("error",()=>{if(fragmentWanted)finishFragment("El audio no pudo cargarse. Puedes volver a intentarlo.");});
$("open-letter").addEventListener("click",()=>{
 playIntro(); $("carta").scrollIntoView({behavior:reduced?"instant":"smooth"});
 $("letter").classList.remove("reveal");requestAnimationFrame(()=>$( "letter").classList.add("reveal"));
 hearts(innerWidth/2,innerHeight/2);
});
// A genuine touch on the gift also unlocks audio in iOS before the click scrolls the page.
// A swipe over the button does not start audio.
let giftTouch=null;
$("open-letter").addEventListener("touchstart",e=>{
 const t=e.changedTouches[0];giftTouch=t&&e.touches.length===1?{x:t.clientX,y:t.clientY}:null;
},{passive:true});
$("open-letter").addEventListener("touchend",e=>{
 const t=e.changedTouches[0],start=giftTouch;giftTouch=null;
 if(start&&t&&Math.hypot(t.clientX-start.x,t.clientY-start.y)<=16)playIntro();
},{passive:true});
document.querySelectorAll("video").forEach(v=>{
 v.addEventListener("play",()=>{
   resumeIntro=false;pauseIntro();cancelFragment();
   if(activeVideo&&activeVideo!==v)activeVideo.pause();
   activeVideo=v;
 });
 const done=()=>{if(activeVideo===v)activeVideo=null;};
 v.addEventListener("pause",done);v.addEventListener("ended",done);
});
syncMusic();
// Silence on load. The welcome track starts only upon the gift or music button.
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
