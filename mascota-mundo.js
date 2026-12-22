/* Espera en Dios · pequeño mundo interactivo de Esperín.
   Movimiento, puntos de interés y decoración local; no escribe en Supabase. */
(() => {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const TYPES = ["flower", "mushroom", "lamp"];
  const state = {
    personId: null, key: "", position: { x: 310, y: 220 },
    moving: 0, placement: null, removing: false,
    decorations: [], nextId: 1, boundSvg: null
  };

  function node(name, attrs = {}) {
    const element = document.createElementNS(NS, name);
    Object.entries(attrs).forEach(([key, value]) => element.setAttribute(key, String(value)));
    return element;
  }
  function html(name, className, text) {
    const element = document.createElement(name);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }
  function storeKey(personId) {
    return "espera-virtual-room-" + String(personId || "guest") + "-esperin";
  }
  function load(personId) {
    state.key = storeKey(personId);
    state.decorations = [];
    try {
      const raw = JSON.parse(localStorage.getItem(state.key) || "[]");
      if (Array.isArray(raw)) {
        state.decorations = raw.slice(0, 18).filter(item =>
          item && TYPES.includes(item.type) && Number.isFinite(item.x) && Number.isFinite(item.y)
        ).map(item => ({
          id: String(item.id).slice(0, 32),
          type: item.type,
          x: Math.max(38, Math.min(582, item.x)),
          y: Math.max(300, Math.min(382, item.y))
        }));
      }
    } catch (_) { state.decorations = []; }
    state.nextId = state.decorations.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1;
  }
  function save() {
    try { if (state.key) localStorage.setItem(state.key, JSON.stringify(state.decorations)); }
    catch (error) { console.warn("El jardín no se pudo guardar en este dispositivo:", error); }
  }
  function hint(root, message) {
    const status = root.querySelector("#esperinRoomHint");
    if (status) status.textContent = message;
  }
  function setModes(root) {
    root.querySelectorAll("[data-room-decor]").forEach(button => {
      const active = button.dataset.roomDecor === state.placement;
      button.setAttribute("aria-pressed", String(active));
      button.classList.toggle("is-selected", active);
    });
    const remove = root.querySelector("#esperinRoomRemove");
    if (remove) {
      remove.setAttribute("aria-pressed", String(state.removing));
      remove.classList.toggle("is-selected", state.removing);
    }
    root.classList.toggle("is-room-placing", Boolean(state.placement));
    root.classList.toggle("is-room-removing", state.removing);
  }
  function makeControls(root) {
    if (root.querySelector(".esperin-room-panel")) return;
    const panel = html("section", "esperin-room-panel");
    panel.setAttribute("aria-label", "Decoración del jardín de Esperín");
    const header = html("div", "esperin-room-heading");
    const copy = html("div", "esperin-room-copy");
    copy.append(html("strong", "", "El jardín de Esperín"), html("small", "", "Toca el suelo para volar. Puedes colocar detalles en tu jardín."));
    header.append(copy, html("span", "esperin-room-chip", "Mi pequeño mundo"));
    const tools = html("div", "esperin-room-tools");
    const choices = [
      { id: "flower", icon: "✿", label: "Flor lunar" },
      { id: "mushroom", icon: "✦", label: "Seta brillante" },
      { id: "lamp", icon: "♧", label: "Farolito" }
    ];
    choices.forEach(item => {
      const button = html("button", "esperin-room-tool");
      button.type = "button";
      button.dataset.roomDecor = item.id;
      button.setAttribute("aria-pressed", "false");
      button.append(html("span", "esperin-room-tool-icon", item.icon), html("strong", "", item.label));
      tools.append(button);
    });
    const remove = html("button", "esperin-room-tool is-remove", "Retirar");
    remove.type = "button";
    remove.id = "esperinRoomRemove";
    remove.setAttribute("aria-pressed", "false");
    tools.append(remove);
    const status = html("p", "esperin-room-hint", "Toca un punto libre del jardín para que Esperín vuele hasta allí.");
    status.id = "esperinRoomHint";
    panel.append(header, tools, status);
    const scene = root.querySelector(".mascot-virtual-scene");
    if (scene) scene.insertAdjacentElement("afterend", panel);
    choices.forEach(item => {
      const button = panel.querySelector('[data-room-decor="' + item.id + '"]');
      button.addEventListener("click", () => {
        state.placement = state.placement === item.id ? null : item.id;
        state.removing = false;
        setModes(root);
        hint(root, state.placement
          ? "Toca un lugar del suelo para colocar " + item.label.toLowerCase() + "."
          : "Modo de colocación desactivado.");
      });
    });
    remove.addEventListener("click", () => {
      state.removing = !state.removing;
      state.placement = null;
      setModes(root);
      hint(root, state.removing ? "Toca una decoración tuya para retirarla." : "Modo de retirada desactivado.");
    });
  }
  function svgPoint(svg, event) {
    const matrix = svg.getScreenCTM();
    if (matrix && svg.createSVGPoint) {
      const point = svg.createSVGPoint();
      point.x = event.clientX; point.y = event.clientY;
      const local = point.matrixTransform(matrix.inverse());
      return { x: local.x, y: local.y };
    }
    const rect = svg.getBoundingClientRect();
    return { x: (event.clientX - rect.left) * 620 / rect.width, y: (event.clientY - rect.top) * 430 / rect.height };
  }
  function updateAvatar(root) {
    const avatar = root.querySelector("#esperin-world-avatar");
    if (!avatar) return;
    avatar.setAttribute("transform", "translate(" + state.position.x.toFixed(1) + " " + state.position.y.toFixed(1) + ") scale(1 1)");
  }
  function move(root, x, y, message, done) {
    const avatar = root.querySelector("#esperin-world-avatar");
    if (!avatar) return;
    if (state.moving) cancelAnimationFrame(state.moving);
    const start = { ...state.position };
    const end = { x: Math.max(170, Math.min(450, x)), y: Math.max(175, Math.min(255, y)) };
    const distance = Math.hypot(end.x - start.x, end.y - start.y);
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    const duration = reduced ? 0 : Math.max(420, Math.min(1500, distance * 3.4));
    const direction = end.x < start.x ? -1 : 1;
    const set = (px, py) => avatar.setAttribute("transform",
      "translate(" + px.toFixed(1) + " " + py.toFixed(1) + ") scale(" + direction + " 1)");
    const mood = root.querySelector(".mascot-virtual-scene");
    const status = root.querySelector("#mascotVirtualMood");
    if (mood) mood.dataset.mood = "move";
    if (status) status.textContent = message || "Esperín vuela hacia allí.";
    if (!duration) {
      state.position = end; set(end.x, end.y);
      if (done) done();
      else {
        if (mood) mood.dataset.mood = "idle";
        if (status) status.textContent = "Esperín ha llegado y observa el jardín.";
      }
      return;
    }
    const started = performance.now();
    const tick = now => {
      const t = Math.min(1, (now - started) / duration);
      const eased = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const px = start.x + (end.x - start.x) * eased;
      const py = start.y + (end.y - start.y) * eased;
      state.position = { x: px, y: py };
      set(px, py);
      if (t < 1) state.moving = requestAnimationFrame(tick);
      else {
        state.moving = 0; state.position = end;
        if (done) done();
        else {
          if (mood) mood.dataset.mood = "idle";
          if (status) status.textContent = "Esperín ha llegado y observa el jardín.";
        }
      }
    };
    state.moving = requestAnimationFrame(tick);
  }
  function addLandmarks(svg, avatar) {
    if (svg.querySelector(".ev-world-landmarks")) return;
    const layer = node("g", { class: "ev-world-landmarks" });
    const flower = node("g", { class: "ev-world-item", "data-world-item": "moonflower", "data-x": 155, "data-y": 220, tabindex: 0, role: "button", "aria-label": "Visitar la flor de luna" });
    flower.append(
      node("path", { d: "M155 356Q143 326 155 300", fill: "none", stroke: "#71977d", "stroke-width": 8, "stroke-linecap": "round" }),
      node("path", { d: "M152 339Q124 331 127 316Q145 316 154 333M157 328Q178 315 184 327Q177 343 157 342", fill: "#6c9a7e", stroke: "#a4c4a0", "stroke-width": 2 }),
      node("circle", { cx: 155, cy: 296, r: 13, fill: "#f3d37d" })
    );
    for (let i=0;i<5;i++) {
      const angle=Math.PI*2*i/5;
      flower.append(node("ellipse",{cx:155+Math.cos(angle)*15,cy:296+Math.sin(angle)*15,rx:8,ry:13,fill:"#d9c3ed",transform:"rotate("+(i*72)+" 155 296)"}));
    }
    const lamp=node("g",{class:"ev-world-item","data-world-item":"lantern","data-x":485,"data-y":225,tabindex:0,role:"button","aria-label":"Visitar el farol del jardín"});
    lamp.append(
      node("path",{d:"M485 369V309",stroke:"#9c8764","stroke-width":8,"stroke-linecap":"round"}),
      node("path",{d:"M471 313V283Q485 270 499 283V313Z",fill:"#556f74",stroke:"#d4c49b","stroke-width":3}),
      node("path",{d:"M466 283H504M485 267V258",stroke:"#d4c49b","stroke-width":4,"stroke-linecap":"round"}),
      node("path",{d:"M477 307Q485 286 493 307",fill:"none",stroke:"#fff1b7","stroke-width":3,"stroke-linecap":"round"}),
      node("circle",{cx:485,cy:298,r:31,fill:"#f2d879",opacity:.13})
    );
    const stone=node("g",{class:"ev-world-item","data-world-item":"stone","data-x":380,"data-y":238,tabindex:0,role:"button","aria-label":"Visitar la piedra luminosa"});
    stone.append(
      node("ellipse",{cx:380,cy:350,rx:32,ry:17,fill:"#718a8b",stroke:"#a8b8aa","stroke-width":2}),
      node("path",{d:"M361 346Q380 320 399 346Q382 359 361 346Z",fill:"#93a8a0"}),
      node("circle",{cx:380,cy:342,r:6,fill:"#f2e4a5",opacity:.8})
    );
    layer.append(flower,lamp,stone);
    if (avatar) svg.insertBefore(layer, avatar);
    else svg.append(layer);
  }
  function decorate(root, point) {
    if (!state.placement) return false;
    if (state.decorations.length >= 18) {
      hint(root, "El jardín está lleno por ahora. Retira algún objeto para hacer sitio.");
      return true;
    }
    const item = {
      id: String(state.nextId++), type: state.placement,
      x: Math.round(Math.max(38, Math.min(582, point.x))),
      y: Math.round(Math.max(300, Math.min(382, point.y)))
    };
    state.decorations.push(item); save(); drawDecorations(root);
    const label = { flower: "flor lunar", mushroom: "seta brillante", lamp: "farolito" }[item.type];
    state.placement = null; state.removing = false; setModes(root);
    hint(root, "Has colocado " + label + ". Tócala para que Esperín se acerque.");
    const mood=root.querySelector(".mascot-virtual-scene"), status=root.querySelector("#mascotVirtualMood");
    if(mood)mood.dataset.mood="happy"; if(status)status.textContent="¡El jardín de Esperín tiene un nuevo detalle!";
    return true;
  }
  function drawDecorations(root) {
    const svg=root.querySelector(".mascot-virtual-svg");
    let layer=svg?.querySelector("#ev-decor-layer");
    if(!svg)return;
    if(!layer){layer=node("g",{id:"ev-decor-layer"});svg.append(layer);}
    layer.replaceChildren();
    state.decorations.forEach(item=>{
      const group=node("g",{class:"ev-decor-item",transform:"translate("+item.x+" "+item.y+")",tabindex:0,role:"button","data-decor-id":item.id,"aria-label":({flower:"Flor lunar",mushroom:"Seta brillante",lamp:"Farolito"})[item.type]+". Toca para visitar o retirar."});
      if(item.type==="flower"){
        group.append(node("path",{d:"M0 25Q-8 3 0-17",fill:"none",stroke:"#7ca889","stroke-width":5,"stroke-linecap":"round"}),node("path",{d:"M0 8Q-21-1-20-13Q-4-12 0 4M0 1Q17-17 25-5Q19 8 0 8",fill:"#5f987d",stroke:"#b3d0a6","stroke-width":1.5}),node("circle",{cx:0,cy:-23,r:8,fill:"#f1d77c"}));
        for(let i=0;i<5;i++){const a=Math.PI*2*i/5;group.append(node("ellipse",{cx:Math.cos(a)*11,cy:-23+Math.sin(a)*11,rx:5.5,ry:9,fill:"#d7c6ea",transform:"rotate("+(i*72)+" 0 -23)"}));}
      } else if(item.type==="mushroom"){
        group.append(node("path",{d:"M-7 18Q-12 2-7-1H7Q12 2 7 18Z",fill:"#ead8b8",stroke:"#fff2d6","stroke-width":1.5}),node("path",{d:"M-26 0Q-25-24 0-25Q25-24 26 0Q13 8 0 5Q-13 8-26 0Z",fill:"#c8786c",stroke:"#f5d3b5","stroke-width":2}),node("circle",{cx:-10,cy:-10,r:3,fill:"#fff1df"}),node("circle",{cx:8,cy:-15,r:3.5,fill:"#fff1df"}),node("circle",{cx:14,cy:-3,r:2.5,fill:"#fff1df"}));
      } else {
        group.append(node("path",{d:"M0 22V-23",stroke:"#9b8866","stroke-width":5,"stroke-linecap":"round"}),node("path",{d:"M-16-22V-52Q0-66 16-52V-22Z",fill:"#657e82",stroke:"#e3d2a9","stroke-width":2.5}),node("path",{d:"M-20-52H20M0-68V-74",stroke:"#e3d2a9","stroke-width":3,"stroke-linecap":"round"}),node("path",{d:"M-7-25Q0-48 7-25",stroke:"#fff0aa","stroke-width":3,fill:"none","stroke-linecap":"round"}),node("circle",{cx:0,cy:-38,r:25,fill:"#f3dc80",opacity:.13}));
      }
      group.append(node("ellipse",{cx:0,cy:23,rx:30,ry:7,fill:"#081b23",opacity:.25}));
      layer.append(group);
    });
  }
  function onDecoration(root, target) {
    const id=target.dataset.decorId, item=state.decorations.find(entry=>entry.id===id);
    if(!item)return;
    if(state.removing){
      state.decorations=state.decorations.filter(entry=>entry.id!==id);save();drawDecorations(root);
      hint(root,"Decoración retirada. Puedes colocarla de nuevo cuando quieras.");return;
    }
    move(root,item.x,Math.max(175,item.y-65),"Esperín se acerca a tu decoración.",()=>{
      const mood=root.querySelector(".mascot-virtual-scene"),status=root.querySelector("#mascotVirtualMood");
      if(mood)mood.dataset.mood="happy";if(status)status.textContent="¡Esperín disfruta de este rincón que has preparado!";
    });
  }
  function bindWorld(root, personId) {
    const svg=root.querySelector(".mascot-virtual-svg");
    const avatar=root.querySelector("#esperin-character")?.parentElement;
    if(!svg)return;
    if(avatar && !avatar.id)avatar.id="esperin-world-avatar";
    addLandmarks(svg,avatar);
    drawDecorations(root);
    makeControls(root);
    setModes(root);
    updateAvatar(root);
    if(svg===state.boundSvg)return;
    state.boundSvg=svg;
    svg.addEventListener("click",event=>{
      const world=event.target.closest(".ev-world-item");
      if(world){
        move(root,Number(world.dataset.x),Number(world.dataset.y),"Esperín ha descubierto un rincón del jardín.",()=>{
          const mood=root.querySelector(".mascot-virtual-scene"),status=root.querySelector("#mascotVirtualMood");
          if(mood)mood.dataset.mood="happy";
          if(status)status.textContent=world.dataset.worldItem==="moonflower"?"Esperín se acerca a la flor de luna y observa sus pétalos.":world.dataset.worldItem==="lantern"?"Esperín visita el farol y juega con su luz.":"Esperín se posa un momento junto a la piedra luminosa.";
        });
        return;
      }
      const decoration=event.target.closest(".ev-decor-item");
      if(decoration){onDecoration(root,decoration);return;}
      if(event.target.closest("#esperin-character,#esperin-play-orb,.ev-stage-egg"))return;
      if(state.removing)return;
      const point=svgPoint(svg,event);
      if(state.placement){decorate(root,point);return;}
      move(root,point.x,point.y,"Esperín vuela hacia donde has tocado.");
    });
    svg.addEventListener("keydown",event=>{
      const item=event.target.closest(".ev-world-item,.ev-decor-item");
      if(item&&(event.key==="Enter"||event.key===" ")){
        event.preventDefault();
        if(item.classList.contains("ev-decor-item"))onDecoration(root,item);
        else item.dispatchEvent(new MouseEvent("click",{bubbles:true}));
      }
    });
  }
  function mount(root, data={}) {
    const changed = state.personId !== data.personId;
    if(changed){
      if(state.moving)cancelAnimationFrame(state.moving);
      state.moving=0;
      state.personId=data.personId||null;
      state.position={x:310,y:220};state.placement=null;state.removing=false;
      load(state.personId);
    }
    bindWorld(root,state.personId);
  }
  function clear(){
    if(state.moving)cancelAnimationFrame(state.moving);
    state.moving=0;state.boundSvg=null;state.personId=null;state.key="";
    state.position={x:310,y:220};state.placement=null;state.removing=false;state.decorations=[];
  }
  window.ESPERA_VIRTUAL_WORLD=Object.freeze({mount,clear});
})();