/* Espera en Dios · motor de mascota virtual
   Prototipo 2D por capas. No escribe en Supabase ni altera el progreso espiritual. */
(() => {
  "use strict";
  const state = { companionId:null, personId:null, stageId:null, equipped:{halo:false,scarf:false}, lightsOn:true, resetTimer:null };

  const SCENE = `
  <div class="mascot-virtual-scene" data-mood="idle">
    <svg class="mascot-virtual-svg" viewBox="0 0 620 430" xmlns="http://www.w3.org/2000/svg" aria-labelledby="esperinTitle esperinDesc">
      <title id="esperinTitle">El pequeño mundo de Esperín</title>
      <desc id="esperinDesc">Una luciérnaga luminosa vuela sobre un jardín nocturno. Tócala para que reaccione.</desc>
      <defs>
        <linearGradient id="evSky" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#172946"/><stop offset=".58" stop-color="#263e59"/><stop offset="1" stop-color="#506274"/></linearGradient>
        <radialGradient id="evMoon"><stop stop-color="#fff5c9" stop-opacity=".95"/><stop offset=".5" stop-color="#e8d9a8" stop-opacity=".22"/><stop offset="1" stop-color="#e8d9a8" stop-opacity="0"/></radialGradient>
        <radialGradient id="evGlow"><stop stop-color="#fffbd0"/><stop offset=".3" stop-color="#f8e99a"/><stop offset=".72" stop-color="#e9c65e" stop-opacity=".55"/><stop offset="1" stop-color="#e9c65e" stop-opacity="0"/></radialGradient>
        <linearGradient id="evShell" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#b9d1c9"/><stop offset=".45" stop-color="#668d87"/><stop offset="1" stop-color="#304e59"/></linearGradient>
        <linearGradient id="evBelly" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff3bd"/><stop offset=".5" stop-color="#f4d978"/><stop offset="1" stop-color="#c88a3d"/></linearGradient>
        <linearGradient id="evWing" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f5fbf4" stop-opacity=".9"/><stop offset=".55" stop-color="#a8d5d2" stop-opacity=".55"/><stop offset="1" stop-color="#6da4ad" stop-opacity=".12"/></linearGradient>
        <filter id="evBlur" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="13"/></filter>
        <filter id="evShadow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter>
      </defs>
      <rect width="620" height="430" rx="26" fill="url(#evSky)"/>
      <circle cx="494" cy="91" r="95" fill="url(#evMoon)"/><circle cx="494" cy="91" r="28" fill="#f3e8c7" opacity=".8"/>
      <path d="M0 278Q90 236 173 271T340 262T620 248V430H0Z" fill="#203d3d"/>
      <path d="M0 324Q95 284 191 316T385 311T620 295V430H0Z" fill="#182f35"/>
      <g fill="#e8dcae" opacity=".72"><circle cx="75" cy="70" r="1.8"/><circle cx="155" cy="116" r="1.4"/><circle cx="255" cy="63" r="1.6"/><circle cx="370" cy="92" r="1.4"/><circle cx="568" cy="157" r="1.8"/><circle cx="430" cy="44" r="1.2"/><circle cx="48" cy="183" r="1.3"/><circle cx="322" cy="148" r="1.1"/></g>
      <g class="ev-fireflies"><circle class="ev-firefly a" cx="105" cy="226" r="4" fill="#fff1a4"/><circle class="ev-firefly b" cx="525" cy="237" r="3" fill="#ffe991"/><circle class="ev-firefly c" cx="445" cy="184" r="3.5" fill="#fff0a0"/><circle class="ev-firefly d" cx="163" cy="303" r="2.7" fill="#fff0a0"/></g>
      <g id="esperin-play-orb" class="ev-play-orb" tabindex="0" role="button" aria-label="Luz juguetona: toca para que Esperín la persiga">
        <circle class="ev-orb-halo" cx="450" cy="257" r="24" fill="#f7e28e" opacity=".22"/>
        <circle cx="450" cy="257" r="10" fill="#fff4b1"/>
        <circle cx="447" cy="253" r="3" fill="#fff"/>
        <path d="M450 237v-6m0 52v-6m-20-20h-6m52 0h-6m-34-14-4-4m36 36-4-4m0-28 4-4m-36 36 4-4" stroke="#fff0a4" stroke-width="2" stroke-linecap="round" opacity=".72"/>
      </g>
      <g class="ev-stage-egg" transform="translate(310 245)" tabindex="0" role="button" aria-label="Tocar el huevo de Esperín">
        <circle cx="0" cy="0" r="94" fill="url(#evGlow)" opacity=".55" filter="url(#evBlur)"/>
        <path d="M0-76C-50-76-65-22-58 24C-52 72-26 91 0 91S52 72 58 24C65-22 50-76 0-76Z" fill="#eadfc4" stroke="#fff6dc" stroke-width="4"/>
        <path d="M-39-45Q-12-68 17-62" fill="none" stroke="#fff" stroke-opacity=".72" stroke-width="8" stroke-linecap="round"/>
        <path d="M-15-6l12 12 12-10 10 10 11-10" fill="none" stroke="#b9955a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/>
        <path d="M-28 37Q0 57 29 36" fill="none" stroke="#d7bb83" stroke-width="3" opacity=".55"/>
        <circle cx="0" cy="0" r="5" fill="#fff5c3" opacity=".8"/>
      </g>
      <g fill="none" stroke-linecap="round" stroke-width="8" stroke="#71917b"><path d="M35 355Q45 295 27 268M39 335Q70 310 78 282M580 357Q563 300 585 264M574 333Q545 308 540 283"/></g>
      <g fill="none" stroke="#587e70" stroke-linecap="round" stroke-width="6"><path d="M94 372Q109 333 101 311M100 356Q124 341 132 323M520 376Q502 336 514 314M511 357Q487 344 478 328"/></g>
      <g class="ev-ground-lights"><ellipse cx="312" cy="355" rx="108" ry="25" fill="#f5d875" opacity=".1" filter="url(#evShadow)"/><path d="M120 374Q310 337 500 374" fill="none" stroke="#9ab29b" stroke-opacity=".28" stroke-width="2"/><g fill="#f4d87a"><circle cx="205" cy="366" r="2.5"/><circle cx="225" cy="371" r="1.8"/><circle cx="397" cy="369" r="2.3"/></g></g>
      <g transform="translate(310 220)">
      <g id="esperin-character" class="ev-character" tabindex="0" role="button" aria-label="Tocar a Esperín para acariciarlo">
        <ellipse cx="0" cy="129" rx="68" ry="12" fill="#0b1725" opacity=".42" filter="url(#evShadow)"/>
        <circle class="ev-aura" cx="0" cy="0" r="112" fill="url(#evGlow)" opacity=".34" filter="url(#evBlur)"/>
        <g class="ev-wings">
          <path class="ev-wing ev-wing-left" d="M-19-37C-95-111-154-79-125-20C-103 18-57 7-19-15Z" fill="url(#evWing)" stroke="#d3ece1" stroke-opacity=".72" stroke-width="2"/>
          <path d="M-30-30Q-85-75-119-28M-42-19Q-82-13-108-23" fill="none" stroke="#e2f4e9" stroke-opacity=".43" stroke-width="1.4"/>
          <path class="ev-wing ev-wing-right" d="M19-37C95-111 154-79 125-20C103 18 57 7 19-15Z" fill="url(#evWing)" stroke="#d3ece1" stroke-opacity=".72" stroke-width="2"/>
          <path d="M30-30Q85-75 119-28M42-19Q82-13 108-23" fill="none" stroke="#e2f4e9" stroke-opacity=".43" stroke-width="1.4"/>
        </g>
        <g fill="none" stroke="#263b43" stroke-width="7" stroke-linecap="round"><path d="M-24 34Q-48 54-52 76M-7 39Q-18 64-18 82M20 36Q43 54 48 77"/><path d="M-52 76l-8 5M-18 82l-7 3M48 77l8 4" stroke="#d2b88a" stroke-width="4"/></g>
        <g class="ev-body">
          <ellipse cx="0" cy="25" rx="43" ry="53" fill="url(#evShell)" stroke="#d0d9c4" stroke-opacity=".55" stroke-width="2"/>
          <path d="M-26 7Q0-10 26 7Q37 32 19 65Q0 83-19 65Q-37 32-26 7Z" fill="url(#evBelly)"/>
          <path d="M-23 27Q0 18 23 27M-21 43Q0 35 21 43" stroke="#ad7840" stroke-opacity=".38" stroke-width="3" fill="none"/>
          <ellipse class="ev-belly-glow" cx="0" cy="44" rx="27" ry="30" fill="#fff4b1" opacity=".32"/>
        </g>
        <g class="ev-head">
          <path d="M-28-56Q-51-116-30-120M28-56Q51-116 30-120" fill="none" stroke="#7d9d8f" stroke-width="7" stroke-linecap="round"/>
          <circle cx="-30" cy="-120" r="8" fill="#e5d7a5"/><circle cx="30" cy="-120" r="8" fill="#e5d7a5"/>
          <ellipse cx="0" cy="-49" rx="48" ry="43" fill="url(#evShell)" stroke="#d4dfd1" stroke-width="2"/>
          <path d="M-35-70Q0-102 34-70" fill="none" stroke="#eaf0d9" stroke-opacity=".36" stroke-width="5"/>
          <g class="ev-eyes"><ellipse class="ev-eye" cx="-18" cy="-50" rx="8" ry="11" fill="#172b35"/><ellipse class="ev-eye" cx="18" cy="-50" rx="8" ry="11" fill="#172b35"/><circle cx="-20" cy="-54" r="3.2" fill="#fff"/><circle cx="16" cy="-54" r="3.2" fill="#fff"/></g>
          <ellipse cx="-34" cy="-32" rx="9" ry="5" fill="#e6a99a" opacity=".62"/><ellipse cx="34" cy="-32" rx="9" ry="5" fill="#e6a99a" opacity=".62"/>
          <path d="M-8-29Q0-21 8-29" fill="none" stroke="#253b3c" stroke-width="3" stroke-linecap="round"/>
        </g>
        <g id="esperin-accessory-halo" class="ev-accessory" visibility="hidden">
          <path d="M-36-103Q0-126 36-103" fill="none" stroke="#f3d37d" stroke-width="7" stroke-linecap="round"/>
          <path d="M-36-106Q0-129 36-106" fill="none" stroke="#fff1b8" stroke-opacity=".85" stroke-width="2"/>
          <path d="M0-137l5 10 11 2-8 8 2 11-10-6-10 6 2-11-8-8 11-2Z" fill="#f8e3a0" stroke="#fff5d5" stroke-width="1.5"/>
        </g>
        <g id="esperin-accessory-scarf" class="ev-accessory" visibility="hidden">
          <path d="M-27-5Q0 10 27-5" fill="none" stroke="#8da8c8" stroke-width="11" stroke-linecap="round"/>
          <path d="M16 1l17 25-11 5-15-23" fill="#6683a8" stroke="#d7e2ee" stroke-width="2" stroke-linejoin="round"/>
          <path d="M-20-4Q0 7 20-4" fill="none" stroke="#dce8f4" stroke-opacity=".8" stroke-width="2"/>
        </g>
      </g>
      </g>
      <g><path d="M0 400Q78 372 160 402T322 400T480 402T620 390V430H0Z" fill="#142b31"/><g fill="#d9b866"><circle cx="70" cy="391" r="2.8"/><circle cx="86" cy="398" r="1.8"/><circle cx="548" cy="394" r="2.4"/></g></g>
    </svg>
    <div class="mascot-virtual-caption"><span class="mascot-virtual-live-dot" aria-hidden="true"></span><span id="mascotVirtualMood" role="status" aria-live="polite">Esperín está flotando tranquilamente.</span></div>
  </div>
  <div class="mascot-virtual-actions" aria-label="Interacciones con Esperín">
    <button type="button" class="mascot-virtual-action" data-action="pet"><span aria-hidden="true">♡</span><strong>Acariciar</strong></button>
    <button type="button" class="mascot-virtual-action" data-action="play"><span aria-hidden="true">✧</span><strong>Jugar</strong></button>
    <button type="button" class="mascot-virtual-action" data-action="sleep"><span aria-hidden="true">☾</span><strong>Descansar</strong></button>
    <button type="button" class="mascot-virtual-action" data-action="hello"><span aria-hidden="true">☀</span><strong>Saludar</strong></button>
  </div>
  <div class="mascot-virtual-customize">
    <div class="mascot-virtual-customize-copy"><strong>Un detalle para Esperín</strong><small>Accesorio de prueba · gratuito · prototipo</small></div>
    <button type="button" class="mascot-virtual-toggle" id="esperinHaloToggle" aria-pressed="false">Probar aureola</button>
    <button type="button" class="mascot-virtual-toggle" id="esperinScarfToggle" aria-pressed="false">Probar pañuelo</button>
    <button type="button" class="mascot-virtual-toggle is-secondary" id="esperinLightsToggle" aria-pressed="true">Luces del jardín: sí</button>
  </div>
  <p class="mascot-virtual-note">Las interacciones son gratuitas y no consumen tokens. El accesorio y las luces todavía no se guardan en la cuenta.</p>`;

  function byId(id, root=document) { return root.getElementById ? root.getElementById(id) : root.querySelector("#"+id); }

  function setMood(root, mood, message, duration=0) {
    if (state.resetTimer) clearTimeout(state.resetTimer);
    state.mood = mood;
    const scene = root.querySelector(".mascot-virtual-scene");
    if (scene) scene.dataset.mood = mood;
    const label = byId("mascotVirtualMood", root);
    if (label) label.textContent = message;
    const character = byId("esperin-character", root);
    character?.classList.toggle("is-sleeping", mood==="sleep");
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (!reduceMotion && character && typeof character.animate==="function" && mood!=="idle" && mood!=="sleep") {
      const frames = mood==="play"
        ? [{transform:"translate(0,0) scale(1)"},{transform:"translate(88px,-18px) scale(1.05)"},{transform:"translate(0,0) scale(1)"}]
        : mood==="happy"
          ? [{transform:"translateY(0) rotate(0deg)"},{transform:"translateY(-15px) rotate(-7deg)"},{transform:"translateY(-5px) rotate(7deg)"},{transform:"translateY(0) rotate(0deg)"}]
          : [{transform:"translateY(0)"},{transform:"translateY(-13px)"},{transform:"translateY(0)"}];
      character.animate(frames,{duration:mood==="play"?1050:720,easing:"ease-in-out"});
    }
    if (duration>0) state.resetTimer=setTimeout(()=>{if(root.isConnected)setMood(root,"idle","Esperín vuelve a flotar tranquilamente.");},duration);
  }

  function action(root, name) {
    if (name==="pet") setMood(root,"pet","Esperín se acerca a tu mano y brilla de alegría.",1500);
    else if (name==="play") setMood(root,"play","¡Esperín sale volando detrás de una lucecita!",1500);
    else if (name==="sleep") setMood(root,"sleep","Esperín cierra los ojos y descansa un ratito.");
    else if (name==="hello") setMood(root,"happy","¡Esperín te ha visto! Se ilumina para saludarte.",1500);
  }

  function bind(root) {
    root.querySelectorAll("[data-action]").forEach(button=>button.addEventListener("click",()=>action(root,button.dataset.action)));
    const character=byId("esperin-character",root);
    character?.addEventListener("click",()=>action(root,"pet"));
    character?.addEventListener("keydown",event=>{
      if(event.key==="Enter"||event.key===" "){event.preventDefault();action(root,"pet");}
    });

    const playOrb=byId("esperin-play-orb",root);
    const chase=()=>action(root,"play");
    playOrb?.addEventListener("click",chase);
    playOrb?.addEventListener("keydown",event=>{
      if(event.key==="Enter"||event.key===" "){event.preventDefault();chase();}
    });
    const egg=root.querySelector(".ev-stage-egg");
    const wobbleEgg=()=>setMood(root,"egg","El pequeño huevo se balancea suavemente. ¡Pronto llegará una sorpresa!",1200);
    egg?.addEventListener("click",wobbleEgg);
    egg?.addEventListener("keydown",event=>{
      if(event.key==="Enter"||event.key===" "){event.preventDefault();wobbleEgg();}
    });

    const haloButton=byId("esperinHaloToggle",root);
    haloButton?.addEventListener("click",()=>{
      state.equipped.halo=!state.equipped.halo;
      byId("esperin-accessory-halo",root)?.setAttribute("visibility",state.equipped.halo?"visible":"hidden");
      haloButton.setAttribute("aria-pressed",String(state.equipped.halo));
      haloButton.textContent=state.equipped.halo?"Retirar aureola":"Probar aureola";
      setMood(root,"happy",state.equipped.halo?"¡Mira qué bien le queda su aureola!":"Esperín está cómodo con su aspecto natural.",1400);
    });

    const scarfButton=byId("esperinScarfToggle",root);
    scarfButton?.addEventListener("click",()=>{
      state.equipped.scarf=!state.equipped.scarf;
      byId("esperin-accessory-scarf",root)?.setAttribute("visibility",state.equipped.scarf?"visible":"hidden");
      scarfButton.setAttribute("aria-pressed",String(state.equipped.scarf));
      scarfButton.textContent=state.equipped.scarf?"Retirar pañuelo":"Probar pañuelo";
      setMood(root,"happy",state.equipped.scarf?"¡Qué elegante está Esperín con su pañuelo!":"Esperín vuelve a su aspecto habitual.",1400);
    });

    const lightsButton=byId("esperinLightsToggle",root);
    lightsButton?.addEventListener("click",()=>{
      state.lightsOn=!state.lightsOn;
      root.classList.toggle("is-lights-off",!state.lightsOn);
      lightsButton.setAttribute("aria-pressed",String(state.lightsOn));
      lightsButton.textContent="Luces del jardín: "+(state.lightsOn?"sí":"no");
      setMood(root,"hello",state.lightsOn?"Las pequeñas luces vuelven a iluminar el jardín.":"El jardín descansa bajo la luz de la luna.",1400);
    });
  }

  function render(data) {
    const host=document.getElementById("mascotVirtualStage");
    const fallback=document.getElementById("mascotOwnArt");
    if(!host)return false;
    if(state.personId && data?.personId && state.personId!==data.personId){
      state.equipped={halo:false,scarf:false};
      state.lightsOn=true;
    }
    state.personId=data?.personId||null;
    if(!data){
      host.hidden=true;
      if(fallback)fallback.hidden=true;
      state.companionId=null;
      window.ESPERA_ORNITORRINCO?.clear();
      return false;
    }
    if(data.companionId==="ornitorrinco"){
      state.companionId=data.companionId;
      host.hidden=false;
      if(fallback){fallback.replaceChildren();fallback.hidden=true;}
      window.ESPERA_ORNITORRINCO?.mount(host,data);
      return true;
    }
    if(data.companionId!=="esperin"){
      host.hidden=true;
      if(fallback)fallback.hidden=!data?.companionId;
      state.companionId=data?.companionId||null;
      window.ESPERA_ORNITORRINCO?.clear();
      return false;
    }
    const same=state.companionId===data.companionId&&state.stageId===data.stageId&&host.childElementCount>0;
    state.companionId=data.companionId;
    state.stageId=data.stageId;
    if(!same){
      host.innerHTML=SCENE;
      host.dataset.companion=data.companionId;
      host.dataset.stage=data.stageId||"huevo";
      bind(host);
      const character=byId("esperin-character",host);
      if(character)character.setAttribute("aria-label","Tocar a Esperín, etapa "+(data.stageLabel||"actual")+", para acariciarlo");
      byId("esperin-accessory-halo",host)?.setAttribute("visibility",state.equipped.halo?"visible":"hidden");
      byId("esperin-accessory-scarf",host)?.setAttribute("visibility",state.equipped.scarf?"visible":"hidden");
      const halo=byId("esperinHaloToggle",host);
      if(halo){halo.setAttribute("aria-pressed",String(state.equipped.halo));halo.textContent=state.equipped.halo?"Retirar aureola":"Probar aureola";}
      const scarf=byId("esperinScarfToggle",host);
      if(scarf){scarf.setAttribute("aria-pressed",String(state.equipped.scarf));scarf.textContent=state.equipped.scarf?"Retirar pañuelo":"Probar pañuelo";}
      const lights=byId("esperinLightsToggle",host);
      if(lights){lights.setAttribute("aria-pressed",String(state.lightsOn));lights.textContent="Luces del jardín: "+(state.lightsOn?"sí":"no");}
      host.classList.toggle("is-lights-off",!state.lightsOn);
      const caption=host.querySelector(".mascot-virtual-scene");
      const stage=document.createElement("span");
      stage.className="mascot-virtual-stage-label";
      stage.textContent=(data.stageLabel||"Etapa inicial")+" · mundo de Esperín";
      caption?.append(stage);
    }
    host.hidden=false;
    if(fallback)fallback.hidden=true;
    window.ESPERA_VIRTUAL_WORLD?.mount(host,{personId:data.personId});
    return true;
  }

  function clear(){
    const host=document.getElementById("mascotVirtualStage");
    if(host){host.hidden=true;host.replaceChildren();}
    const fallback=document.getElementById("mascotOwnArt");
    if(fallback)fallback.hidden=true;
    state.companionId=null;
    state.personId=null;
    state.stageId=null;
    state.equipped={halo:false,scarf:false};
    state.lightsOn=true;
    window.ESPERA_VIRTUAL_WORLD?.clear();
  }

  function equip(slot,enabled){
    if(!["halo","scarf"].includes(slot))return false;
    state.equipped[slot]=Boolean(enabled);
    const host=document.getElementById("mascotVirtualStage");
    const id=slot==="halo"?"esperin-accessory-halo":"esperin-accessory-scarf";
    const toggle=slot==="halo"?"esperinHaloToggle":"esperinScarfToggle";
    byId(id,host||document)?.setAttribute("visibility",enabled?"visible":"hidden");
    const button=byId(toggle,host||document);
    if(button){button.setAttribute("aria-pressed",String(enabled));button.textContent=enabled?(slot==="halo"?"Retirar aureola":"Retirar pañuelo"):(slot==="halo"?"Probar aureola":"Probar pañuelo");}
    if(host)setMood(host,"happy",enabled?"¡Tu compañero estrena un regalo!":"Tu compañero vuelve a su aspecto habitual.",1200);
    return true;
  }
  window.ESPERA_VIRTUAL_MASCOT=Object.freeze({render,clear,equip});
})();