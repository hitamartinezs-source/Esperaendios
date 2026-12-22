/* Cofre de recompensas por hitos. Inventario local inicial, pendiente de sincronización segura. */
(()=>{"use strict";
const ITEMS=[
{day:6,id:"chupete",name:"Chupete de bebé",icon:"🍼",kind:"Recuerdo",description:"Un pequeño recuerdo de los primeros días de vida."},
{day:15,id:"aureola",name:"Aureola de humildad",icon:"✨",kind:"Accesorio",slot:"halo",description:"Una aureola luminosa para recordar que la humildad nos acerca a Dios."},
{day:18,id:"pan uelo",name:"Pañuelo de paciencia",icon:"🧣",kind:"Accesorio",slot:"scarf",description:"Un pañuelo para acompañar a tu compañero en los días de espera."},
{day:21,id:"farol",name:"Luces del jardín",icon:"🏮",kind:"Decoración",description:"Un detalle luminoso para el pequeño mundo."},
{day:32,id:"biblia-pequena",name:"Biblia pequeña",icon:"📖",kind:"Objeto especial",description:"Un símbolo de la Palabra que ilumina el camino."},
{day:35,id:"emblema-fortaleza",name:"Emblema de fortaleza",icon:"🛡️",kind:"Recuerdo",description:"Un recuerdo de la firmeza para elegir el bien."},
{day:41,id:"biblia-grande",name:"Biblia grande",icon:"📚",kind:"Objeto especial",description:"Un símbolo de una escucha más profunda de la Palabra."},
{day:44,id:"instrumento",name:"Instrumento musical",icon:"🎵",kind:"Objeto especial",description:"Un don para convertir la alegría en alabanza."}
];
const state={owner:null,record:0,opened:null,claimed:[],equipped:[],root:null};
const $=id=>document.getElementById(id);
const key=()=> "espera-rewards-v1-"+state.owner;
function load(){try{const x=JSON.parse(localStorage.getItem(key())||"{}");state.claimed=Array.isArray(x.claimed)?x.claimed:[];state.equipped=Array.isArray(x.equipped)?x.equipped:[]}catch(_){state.claimed=[];state.equipped=[]}}
function save(){try{localStorage.setItem(key(),JSON.stringify({claimed:state.claimed,equipped:state.equipped}))}catch(e){console.warn("No se pudo guardar el inventario local",e)}}
function pending(){return ITEMS.filter(x=>x.day<=state.record&&!state.claimed.includes(x.id))}
function make(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n}
function button(txt,cls,action){const b=make("button",cls,txt);b.type="button";b.addEventListener("click",action);return b}
function apply(item,on){if(!item.slot)return;window.ESPERA_VIRTUAL_MASCOT?.equip?.(item.slot,on)}
function render(){const root=state.root;if(!root)return;root.replaceChildren();const pendingItems=pending(),inventory=ITEMS.filter(x=>state.claimed.includes(x.id));
const top=make("div","reward-summary");const copy=make("div","");copy.append(make("span","reward-kicker","PEQUEÑOS REGALOS DEL CAMINO"),make("h3","","Tus recompensas"),make("p","","Cada hito alcanzado guarda un regalo. Ábrelos uno a uno y conserva los que ya has ganado."));const count=make("div","reward-pending-count",String(pendingItems.length));count.append(make("small","","pendientes"));top.append(copy,count);root.append(top);
const actions=make("div","reward-main-actions");if(pendingItems.length){actions.append(button("🎁 Abrir el siguiente regalo · "+pendingItems.length+" pendiente"+(pendingItems.length===1?"":"s"),"reward-open-button",()=>{state.opened=pendingItems[0].id;render()}))}else{actions.append(make("p","reward-all-claimed","No tienes regalos pendientes. ¡Sigue caminando!"))}root.append(actions);
if(state.opened){const item=ITEMS.find(x=>x.id===state.opened);if(item&&pendingItems.some(x=>x.id===item.id)){const overlay=make("div","reward-overlay");overlay.setAttribute("role","dialog");overlay.setAttribute("aria-modal","true");overlay.setAttribute("aria-label","Regalo del día "+item.day);const modal=make("div","reward-modal");modal.append(make("span","reward-modal-kicker","UN REGALO TE ESTABA ESPERANDO"),make("span","reward-big-icon",item.icon),make("h3","",item.name),make("span","reward-day","HITO DEL DÍA "+item.day),make("p","",item.description));modal.append(button("Reclamar regalo","reward-claim-button",()=>{state.claimed.push(item.id);state.opened=null;save();render()}),button("Dejarlo para después","reward-later-button",()=>{state.opened=null;render()}));overlay.append(modal);root.append(overlay)}}
const inv=make("section","reward-inventory");inv.append(make("h4","","Tu inventario · "+inventory.length));if(inventory.length){const grid=make("div","reward-inventory-grid");inventory.forEach(item=>{const card=make("article","reward-item-card");card.append(make("span","reward-item-icon",item.icon),make("strong","",item.name),make("small","","Día "+item.day+" · "+item.kind));if(item.slot){const on=state.equipped.includes(item.id);card.append(button(on?"Retirar":"Equipar", "reward-equip-button"+(on?" is-equipped":""),()=>{const enabled=!state.equipped.includes(item.id);state.equipped=state.equipped.filter(x=>x!==item.id);if(enabled)state.equipped.push(item.id);apply(item,enabled);save();render()}))}else card.append(make("span","reward-kept-label","Guardado en tu colección"));grid.append(card)});inv.append(grid)}else inv.append(make("p","reward-empty","Todavía no has reclamado regalos. Tu primer cofre te espera al llegar al día 6."));root.append(inv);
root.append(make("p","reward-storage-note","Tus regalos se conservan en este dispositivo. La sincronización entre dispositivos y el inventario compartido se incorporarán con la siguiente fase segura de Supabase."));
}
function renderFor(person,record){if(!person?.id)return;const root=$("mascotRewardExperience");if(!root)return;const changed=state.owner!==person.id;state.owner=person.id;state.record=Number(record)||0;state.root=root;if(changed){state.opened=null;load()}render()}
window.ESPERA_REWARDS=Object.freeze({render:renderFor});
})();