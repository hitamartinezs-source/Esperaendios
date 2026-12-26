/* Espacio personal de David · Ornitorrinco. Escenario propio de ribera australiana. */
(()=>{"use strict";
const NS="http://www.w3.org/2000/svg";
const state={personId:null,stage:null,decor:[],next:1,root:null};
const $=(sel,root=state.root)=>root?.querySelector(sel);
const node=(tag,attrs={})=>{const el=document.createElementNS(NS,tag);Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,String(v)));return el};
const html=(tag,cls,txt)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(txt!==undefined)el.textContent=txt;return el};
const key=()=> "espera-habitat-"+state.personId+"-ornitorrinco";
function load(){state.decor=[];try{const x=JSON.parse(localStorage.getItem(key())||"[]");if(Array.isArray(x))state.decor=x.slice(0,16).filter(d=>["reed","lily","stone"].includes(d.type)&&Number.isFinite(d.x)&&Number.isFinite(d.y))}catch(_){}state.next=state.decor.reduce((m,x)=>Math.max(m,Number(x.id)||0),0)+1}
function save(){try{localStorage.setItem(key(),JSON.stringify(state.decor))}catch(e){console.warn("No se pudo guardar el hábitat",e)}}
function character(stage){
 if(stage==="huevo")return `<g class="platypus-egg" transform="translate(310 254)"><ellipse rx="87" ry="104" fill="#d9e8dd" stroke="#fff5df" stroke-width="5"/><path d="M-42-55Q-8-92 32-62" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".8"/><path d="M-25 16q25-24 50 0" fill="none" stroke="#b48b60" stroke-width="4" stroke-linecap="round"/></g>`;
 return `<g id="platypus-avatar" class="platypus-avatar" transform="translate(310 255)">
 <ellipse cx="-4" cy="68" rx="118" ry="19" fill="#183d43" opacity=".24"/>
 <path d="M-69 36Q-132 61-151 34Q-126 8-83 13" fill="#73503e" stroke="#493a34" stroke-width="5"/>
 <ellipse cx="-8" cy="27" rx="103" ry="72" fill="url(#pFur)" stroke="#624b40" stroke-width="4"/>
 <ellipse cx="-3" cy="54" rx="68" ry="39" fill="#d8c1a1" opacity=".95"/>
 <path d="M-70-9Q-117-39-95-80Q-47-91-30-42Z" fill="#765443" stroke="#4e3b35" stroke-width="4"/>
 <path d="M-24-36Q-9-112 57-95Q113-87 119-35Q117 18 58 31Q-3 27-24-36Z" fill="#8a654d" stroke="#513e37" stroke-width="4"/>
 <path d="M-9-73Q34-111 82-79Q103-63 106-39Q53-50 13-27Z" fill="#a77e60" opacity=".8"/>
 <ellipse cx="93" cy="-19" rx="59" ry="24" transform="rotate(8 93 -19)" fill="#d8a85e" stroke="#9d713e" stroke-width="4"/>
 <ellipse cx="126" cy="-19" rx="10" ry="6" fill="#5b4535"/>
 <circle cx="66" cy="-53" r="7" fill="#251e1b"/><circle cx="68" cy="-56" r="2.2" fill="#fff"/>
 <path d="M-44 76Q-60 105-88 103M45 79Q59 107 83 103" fill="none" stroke="#624a3d" stroke-width="12" stroke-linecap="round"/>
 <path d="M-107 96l-17 8m28-8-10 12m178-11 13 9m-24-9 8 12" stroke="#4a3b34" stroke-width="4" stroke-linecap="round"/>
 <path d="M-78-90Q-109-118-129-93Q-117-61-87-60Z" fill="#ad8264" stroke="#624a3d" stroke-width="4"/>
 <path d="M-86-87Q-104-103-116-91Q-106-75-91-73Z" fill="#d8a59a"/>
 </g>`;
}
const SCENE=(stage)=>`<section class="mascot-virtual-scene platypus-scene" data-mood="idle">
<svg class="mascot-virtual-svg platypus-svg" viewBox="0 0 620 430" role="img" aria-labelledby="platypusTitle platypusDesc">
<title id="platypusTitle">El rincón del ornitorrinco</title><desc id="platypusDesc">Un hábitat de ribera australiana con agua, juncos, nenúfares y un ornitorrinco interactivo.</desc>
<defs>
<linearGradient id="pSky" x2="0" y2="1"><stop stop-color="#9bc5bd"/><stop offset="1" stop-color="#d5d9b8"/></linearGradient>
<linearGradient id="pWater" x2="0" y2="1"><stop stop-color="#6daeb0"/><stop offset="1" stop-color="#315f69"/></linearGradient>
<linearGradient id="pFur" x2=".8" y2="1"><stop stop-color="#b38a68"/><stop offset="1" stop-color="#62483d"/></linearGradient>
<radialGradient id="pSun"><stop stop-color="#fff5c7"/><stop offset="1" stop-color="#fff5c7" stop-opacity="0"/></radialGradient>
</defs>
<rect width="620" height="430" rx="24" fill="url(#pSky)"/>
<circle cx="500" cy="82" r="72" fill="url(#pSun)"/><circle cx="500" cy="82" r="27" fill="#fff0b5" opacity=".85"/>
<path d="M0 215Q95 160 185 206T370 194T620 180V430H0Z" fill="#789c75"/>
<path d="M0 280Q140 235 270 278T620 253V430H0Z" fill="#456f5e"/>
<path d="M0 286Q145 256 300 290T620 272V430H0Z" fill="url(#pWater)"/>
<g fill="none" stroke="#b9e2d3" stroke-width="3" opacity=".7"><path d="M20 326q45-9 90 0t90 0m65 24q50-10 100 0t100 0m-50-47q40-8 80 0t80 0"/></g>
<g fill="#416c55"><path d="M40 265q-20-80 8-132q30 76 8 134m12 0q-8-58 24-105q14 64-14 112M565 257q-12-72 18-118q24 69-2 124"/></g>
<g fill="none" stroke="#567d5b" stroke-width="7" stroke-linecap="round"><path d="M67 276q-5-88-32-115m48 117q13-83 47-105m430 85q-8-82 24-112"/></g>
<g fill="#e9e1b4"><circle cx="33" cy="158" r="5"/><circle cx="105" cy="166" r="4"/><circle cx="587" cy="142" r="5"/></g>
<g class="platypus-character" style="cursor:pointer" tabindex="0" role="button" aria-label="Acariciar al ornitorrinco">${character(stage)}</g>
<g id="platypus-decor-layer"></g>
</svg>
<div class="mascot-virtual-caption"><strong>La ribera de David</strong><span>Un refugio tranquilo entre el agua y los juncos.</span><span class="mascot-virtual-stage-label">${stage==="huevo"?"Huevo":"Etapa "+stage} · hábitat del ornitorrinco</span></div>
<div class="platypus-mood" id="platypusMood" aria-live="polite">David descansa junto al agua.</div>
</section>`;
function mood(message,kind="happy"){const root=state.root;if(!root)return;const s=$("#platypusMood",root),scene=$(".platypus-scene",root);if(s)s.textContent=message;if(scene)scene.dataset.mood=kind}
function draw(){const layer=$("#platypus-decor-layer");if(!layer)return;layer.replaceChildren();state.decor.forEach(d=>{const g=node("g",{transform:`translate(${d.x} ${d.y})`,class:"platypus-decor",tabindex:0,role:"button","aria-label":"Elemento decorativo: toca para retirar"});if(d.type==="reed")g.append(node("path",{d:"M0 18Q-7-30-2-58M0 18Q18-24 24-45",stroke:"#477a60","stroke-width":7,fill:"none","stroke-linecap":"round"}),node("path",{d:"M-3-39q-27-20-25-37q24 4 25 37m16 7q24-28 37-24q-6 24-37 24",fill:"#78a77a"}));else if(d.type==="lily")g.append(node("ellipse",{cx:0,cy:0,rx:28,ry:9,fill:"#78a978"}),node("path",{d:"M0 0L0-21m0 7q-20-22-27-5q13 13 27 5m0-4q18-24 28-8q-8 16-28 8",fill:"#e8d8a5",stroke:"#fff0c8","stroke-width":2}));else g.append(node("ellipse",{cx:0,cy:0,rx:25,ry:8,fill:"#7c8b80"}),node("path",{d:"M-18-5Q-12-35 8-30Q26-22 17-5Z",fill:"#b4b8a1",stroke:"#e3e3c9","stroke-width":2}));g.addEventListener("click",()=>{state.decor=state.decor.filter(x=>x.id!==d.id);save();draw();mood("Has retirado un elemento del hábitat.","idle")});layer.append(g)})}
function controls(){const root=state.root,p=html("div","platypus-habitat-panel");p.append(html("strong","","Cuida su pequeño refugio"),html("p","","Acaricia a David, juega con él o añade detalles a la ribera."));const actions=html("div","platypus-actions");[["Acariciar","🤎","David disfruta de tus caricias."],["Jugar","🫧","¡David chapotea feliz en el agua!"],["Explorar","🌿","David sale a descubrir los juncos de la orilla."],["Descansar","🌙","David se acurruca y descansa junto al agua."]].forEach(([label,icon,msg])=>{const b=html("button","platypus-action",icon+" "+label);b.type="button";b.addEventListener("click",()=>mood(msg,label==="Descansar"?"rest":"happy"));actions.append(b)});p.append(actions);const deco=html("div","platypus-decor-tools");deco.append(html("span","","Decorar la ribera"));[["reed","🌾","Juncos"],["lily","🌸","Nenúfar"],["stone","🪨","Piedra lisa"]].forEach(([type,icon,label])=>{const b=html("button","platypus-decor-button",icon+" "+label);b.type="button";b.addEventListener("click",()=>{if(state.decor.length>=16){mood("El rincón está lleno. Retira algún detalle antes de añadir otro.","idle");return}state.decor.push({id:String(state.next++),type,x:90+Math.round(Math.random()*440),y:300+Math.round(Math.random()*90)});save();draw();mood("Has añadido "+label.toLowerCase()+" a la ribera.","happy")});deco.append(b)});p.append(deco);root.append(p)}
function mount(host,data){const changed=state.personId!==data.personId||state.stage!==data.stageId;if(changed){state.personId=data.personId||"local";state.stage=data.stageId;load()}state.root=host;host.replaceChildren();host.hidden=false;host.innerHTML=SCENE(data.stageId||"nino");$(".platypus-character",host)?.addEventListener("click",()=>mood("David mueve su pico y te mira con curiosidad. ¡Le encanta que vengas a visitarlo!"));$(".platypus-character",host)?.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();mood("David mueve su pico y te mira con curiosidad.")}});const svg=$(".platypus-svg",host);svg?.addEventListener("click",e=>{if(e.target.closest(".platypus-decor"))return;const g=$("#platypus-avatar",host);if(g){const rect=svg.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width*620,y=(e.clientY-rect.top)/rect.height*430;g.style.transition="transform .55s ease";g.setAttribute("transform",`translate(${Math.max(150,Math.min(450,x))} ${Math.max(185,Math.min(310,y))})`);mood("David se acerca al lugar que has señalado.")}});draw();controls()}
function clear(){if(state.root)state.root.replaceChildren();state.root=null;state.personId=null;state.stage=null;state.decor=[]}
window.ESPERA_ORNITORRINCO=Object.freeze({mount,clear});
})();