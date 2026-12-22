import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "./supabase-config.js";

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
const VAPID_PUBLIC_KEY = "BMZ1v6r9raLiQ3vIUT681rX6jOVhVzacANduAqOnkD76sRr7HQF2c_RMF0mf2393BSjYAPXOflPsaChWIJZG2Nk";
const $ = id => document.getElementById(id);
const gate = $("accessGate");
const form = $("inviteForm");
const status = $("accessStatus");
const submit = $("inviteSubmit");
let user = null, profile = null, members = [], entries = [], helpRequests = [], intentions = [], companionChoices = [];
let selectedMemberId = null, channel = null;

function showGate(message = "") {
  document.body.classList.add("auth-required");
  gate.hidden = false;
  status.textContent = message;
}
function showApp() {
  document.body.classList.remove("auth-required");
  gate.hidden = true;
  $("storageNotice").hidden = false;

}
function dateKey(value) {
  const d = new Date(value + "T00:00:00");
  return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
}
function refreshCalendar() {
  const approved = members.filter(m => m.status === "approved");
  const select = $("calendarMemberSelect");
  select.replaceChildren();
  approved.forEach(m => {
    const option = document.createElement("option");
    option.value = m.id;
    option.textContent = m.display_name + (m.id === user.id ? " (tú)" : "");
    select.append(option);
  });
  $("calendarMemberWrap").hidden = approved.length < 2;
  selectedMemberId = selectedMemberId && approved.some(m=>m.id===selectedMemberId) ? selectedMemberId : user.id;
  select.value = selectedMemberId;
  const selected = members.find(m=>m.id===selectedMemberId);
  const ownEntries = entries.filter(e=>e.user_id===selectedMemberId);
  const marks = Object.fromEntries(ownEntries.map(e=>[dateKey(e.entry_date),e.had_fall?"fall":"clear"]));
  window.ESPERA_APPLY_REMOTE_MARKS?.(marks, selectedMemberId, user.id, selected?.display_name || "");
  const choicesByUser = new Map(companionChoices.map(choice=>[choice.user_id,choice]));
  const groupSummaries = approved.map(m=>{
    const choice=choicesByUser.get(m.id);
    return {
      id:m.id,
      displayName:m.display_name,
      companionChoice:choice?.companion_id||null,
      companionSelectedAt:choice?.selected_at||null,
      statuses:Object.fromEntries(entries.filter(e=>e.user_id===m.id).map(e=>[dateKey(e.entry_date),e.had_fall?"fall":"clear"]))
    };
  });
  window.ESPERA_APPLY_GROUP_OVERVIEW?.(groupSummaries);
  window.ESPERA_APPLY_MASCOT_DATA?.(groupSummaries,user.id);
}
function refreshHelp() {
  const active = helpRequests.map(r=>({
    id:r.user_id,
    displayName:members.find(m=>m.id===r.user_id)?.display_name || "Un hermano",
    createdAt:r.created_at
  }));
  window.ESPERA_APPLY_HELP_REQUESTS?.(active,user.id);
}
function refreshAdmin() {
  const panel=$("adminInvitePanel"), list=$("pendingRequestsList"), pushPanel=$("adminPushPanel");
  const isAdmin=profile?.role==="admin" && profile?.status==="approved";
  if(panel){panel.hidden=!isAdmin;panel.style.display=isAdmin?"block":"none";}
  if(pushPanel){pushPanel.hidden=!isAdmin;pushPanel.style.display=isAdmin?"block":"none";}
  if(!panel||!list||!pushPanel){console.error("Faltan elementos del panel de administración en index.html.");return;}
  if(!isAdmin)return;
  renderAdminNotificationRecipients();
  loadAdminPushStatus();
  loadNotificationHistory();
  list.replaceChildren();
  const pending=members.filter(m=>m.status==="pending");
  if(!pending.length){list.textContent="No hay solicitudes pendientes.";return;}
  pending.forEach(m=>{
    const row=document.createElement("div");row.className="device-admin-row";
    const label=document.createElement("div");
    const name=document.createElement("strong");name.textContent=m.display_name;
    const date=document.createElement("p");date.textContent="Solicitud recibida";
    label.append(name,date);
    const actions=document.createElement("div");
    const approve=document.createElement("button");approve.className="btn";approve.textContent="Aprobar";
    approve.addEventListener("click",()=>reviewRequest(m.id,"approved",approve));
    const reject=document.createElement("button");reject.className="btn soft";reject.textContent="Rechazar";
    reject.addEventListener("click",()=>reviewRequest(m.id,"rejected",reject));
    actions.append(approve,reject);row.append(label,actions);list.append(row);
  });
}

async function loadAdminPushStatus(){
  const list=$("adminPushList"), status=$("adminPushStatus");
  if(!list||profile?.role!=="admin"||profile?.status!=="approved")return;
  list.textContent="Consultando suscripciones…";
  try{
    const {data,error}=await supabase.from("push_subscriptions")
      .select("user_id,updated_at,created_at").order("updated_at",{ascending:false});
    if(error)throw error;
    const subscriptions=data||[];
    const counts=new Map();
    subscriptions.forEach(item=>{
      if(!counts.has(item.user_id))counts.set(item.user_id,[]);
      counts.get(item.user_id).push(item);
    });
    const approved=members.filter(m=>m.status==="approved");
    const active=approved.filter(m=>(counts.get(m.id)||[]).length>0).length;
    $("pushMembersActive").textContent=String(active);
    $("pushDevicesActive").textContent=String(subscriptions.length);
    list.replaceChildren();
    approved.forEach(member=>{
      const devices=counts.get(member.id)||[];
      const row=document.createElement("div");row.className="device-admin-row";
      const label=document.createElement("div");
      const name=document.createElement("strong");name.textContent=member.display_name;
      const detail=document.createElement("p");
      detail.textContent=devices.length
        ? devices.length+" dispositivo(s) · última actualización "+new Intl.DateTimeFormat("es-ES",{dateStyle:"medium",timeStyle:"short"}).format(new Date(devices[0].updated_at||devices[0].created_at))
        : "Sin suscripciones registradas";
      label.append(name,detail);
      const state=document.createElement("span");state.className="pill";state.textContent=devices.length?"Registradas":"Sin registro";
      row.append(label,state);list.append(row);
    });
    status.textContent="Actualizado. Una suscripción registrada no garantiza que el dispositivo esté conectado ni que cada aviso llegue.";
  }catch(error){
    list.textContent="No se pudo consultar el estado: "+(error.message||"Error desconocido.");
    status.textContent="Comprueba los permisos de administración e inténtalo de nuevo.";
  }
}
function renderAdminNotificationRecipients(){
  const select=$("adminPushTarget");
  if(!select)return;
  const previous=select.value||"all";
  select.replaceChildren();
  const everyone=document.createElement("option");
  everyone.value="all";everyone.textContent="Todos los hermanos";
  select.append(everyone);
  members.filter(member=>member.status==="approved"&&member.id!==user?.id).forEach(member=>{
    const option=document.createElement("option");
    option.value=member.id;option.textContent=member.display_name;
    select.append(option);
  });
  select.value=members.some(member=>member.id===previous&&member.status==="approved")?previous:"all";
}

async function loadNotificationHistory(){
  const list=$("notificationHistoryList");
  if(!list||profile?.role!=="admin"||profile?.status!=="approved")return;
  try{
    const {data,error}=await supabase.from("notification_history")
      .select("id,kind,title,body,recipient_user_id,status,sent_count,failed_count,created_at")
      .order("created_at",{ascending:false}).limit(8);
    if(error)throw error;
    list.replaceChildren();
    if(!data?.length){
      const empty=document.createElement("p");empty.className="muted";
      empty.textContent="Todavía no se ha enviado ninguna notificación desde este panel.";
      list.append(empty);return;
    }
    for(const notice of data){
      const item=document.createElement("article");item.className="notification-history-item";
      const title=document.createElement("strong");title.textContent=notice.title||"Notificación";
      const message=document.createElement("p");message.textContent=notice.body||"";
      const recipient=notice.recipient_user_id
        ? (members.find(member=>member.id===notice.recipient_user_id)?.display_name||"Un hermano")
        : "Todos los hermanos";
      const state=notice.status==="sent"?"Enviado"
        :notice.status==="partial"?"Envío parcial"
        :notice.status==="no_subscribers"?"Sin dispositivos activados"
        :notice.status==="failed"?"No enviado"
        :notice.status==="sending"?"Enviando":"Pendiente";
      const date=notice.created_at?new Intl.DateTimeFormat("es-ES",{dateStyle:"medium",timeStyle:"short"}).format(new Date(notice.created_at)):"";
      const detail=document.createElement("p");
      detail.textContent=recipient+" · "+state+" · "+(notice.sent_count||0)+" recibido(s) · "+(notice.failed_count||0)+" fallido(s)"+(date?" · "+date:"");
      item.append(title,message,detail);list.append(item);
    }
  }catch(error){
    list.textContent="No se ha podido cargar el historial: "+(error.message||"Error desconocido.");
  }
}

async function sendAdminPush(){
  const button=$("sendAdminPushBtn"),status=$("adminPushSendStatus");
  const title=$("adminPushTitle").value.trim();
  const body=$("adminPushBody").value.trim();
  const targetUserId=$("adminPushTarget").value||"all";
  if(!title||title.length>80||!body||body.length>180){
    status.textContent="Escribe un título y un mensaje. El máximo es 80 caracteres para el título y 180 para el mensaje.";
    return;
  }
  button.disabled=true;status.textContent="Enviando la notificación…";
  try{
    const {data,error}=await supabase.functions.invoke("manage-community-notifications",{
      body:{action:"custom",title,body,targetUserId}
    });
    if(error)throw error;
    $("adminPushTitle").value="";
    $("adminPushBody").value="";
    $("adminPushTarget").value="all";
    if(data?.sent>0){
      status.textContent="Notificación enviada a "+data.sent+" dispositivo(s)."+(data.failed?" "+data.failed+" no se pudieron alcanzar.":"");
    }else{
      status.textContent="El mensaje se ha procesado, pero no hay dispositivos activados para ese destinatario.";
    }
    await Promise.all([loadNotificationHistory(),loadAdminPushStatus()]);
  }catch(error){
    status.textContent="No se pudo enviar la notificación: "+(error.message||"Comprueba la conexión e inténtalo de nuevo.");
  }finally{button.disabled=false;}
}

async function reviewRequest(id,nextState,button){
  button.disabled=true;
  try{
    const {error}=await supabase.from("profiles").update({status:nextState}).eq("id",id);
    if(error)throw error;
    $("inviteAdminStatus").textContent=nextState==="approved"?"Miembro aprobado.":"Solicitud rechazada.";
    await loadGroup();
  }catch(e){$("inviteAdminStatus").textContent="No se pudo actualizar la solicitud: "+e.message;button.disabled=false;}
}

function urlBase64ToUint8Array(value) {
  const padding = "=".repeat((4 - value.length % 4) % 4);
  const base64 = (value + padding).replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(base64), c => c.charCodeAt(0));
}
async function updatePushButton() {
  const button=$("togglePushBtn"), label=$("pushStatus");
  if(!button||!label)return;
  if(!("serviceWorker" in navigator)||!("PushManager" in window)||!("Notification" in window)){
    button.disabled=true;button.textContent="Notificaciones no disponibles";
    label.textContent="Este navegador no permite notificaciones push. Prueba con Chrome o instala la PWA en un navegador compatible.";
    return;
  }
  button.disabled=false;
  button.textContent="Activar / comprobar notificaciones";
  try{
    const registration=await navigator.serviceWorker.ready;
    const subscription=await registration.pushManager.getSubscription();
    if(Notification.permission==="denied"){
      label.textContent="Chrome tiene bloqueadas las notificaciones. Permítelas en los ajustes del sitio y vuelve a pulsar aquí.";
      return;
    }
    if(subscription){
      const json=subscription.toJSON();
      const {error}=await supabase.from("push_subscriptions").upsert({
        user_id:user.id,endpoint:subscription.endpoint,
        p256dh:json.keys?.p256dh,auth:json.keys?.auth
      },{onConflict:"endpoint"});
      if(error)throw error;
      label.textContent="Notificaciones activadas y registradas para este dispositivo.";
    }else{
      label.textContent=Notification.permission==="granted"
        ?"Permiso concedido. Pulsa el botón para activar las notificaciones."
        :"Primero permite las notificaciones en Chrome y después pulsa aquí.";
    }
  }catch(error){
    label.textContent="No se pudo comprobar el registro: "+(error.message||"Error desconocido.");
  }
}
async function togglePushNotifications(){
  const button=$("togglePushBtn"), label=$("pushStatus");
  if(button.disabled)return;
  button.disabled=true;
  button.textContent="Activando…";
  label.textContent="Comprobando permisos y registrando este dispositivo…";
  try{
    if(!user?.id)throw new Error("No se ha podido identificar tu sesión. Recarga la página e inténtalo de nuevo.");
    if(!("serviceWorker" in navigator)||!("PushManager" in window)||!("Notification" in window))throw new Error("Este navegador no admite notificaciones push.");
    const registration=await navigator.serviceWorker.ready;
    let permission=Notification.permission;
    if(permission==="default")permission=await Notification.requestPermission();
    if(permission!=="granted")throw new Error("Chrome no ha concedido el permiso. Permite las notificaciones en los ajustes de este sitio y vuelve a intentarlo.");
    let subscription=await registration.pushManager.getSubscription();
    if(!subscription){
      subscription=await registration.pushManager.subscribe({
        userVisibleOnly:true,
        applicationServerKey:urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
      });
    }
    const json=subscription.toJSON();
    if(!json.keys?.p256dh||!json.keys?.auth)throw new Error("El navegador creó una suscripción incompleta. Vuelve a pulsar para reintentar.");
    const {error}=await supabase.from("push_subscriptions").upsert({
      user_id:user.id,endpoint:subscription.endpoint,
      p256dh:json.keys.p256dh,auth:json.keys.auth
    },{onConflict:"endpoint"});
    if(error)throw error;
    label.textContent="¡Listo! Las notificaciones están activadas y registradas en este dispositivo.";
    if(profile?.role==="admin")await loadAdminPushStatus();
  }catch(error){
    label.textContent=error.message||"No se pudieron activar las notificaciones. Vuelve a intentarlo.";
  }finally{
    button.disabled=false;
    button.textContent="Activar / comprobar notificaciones";
  }
}

async function loadMural(){
  const {data,error}=await supabase.from("mural_posts")
    .select("id,user_id,content,image_path,status,created_at,reviewed_at")
    .order("created_at",{ascending:false});
  if(error)throw error;
  renderMural(data||[]);
}
async function renderMural(posts){
  const list=$("muralPosts"), queue=$("muralAdminQueue"), pendingList=$("muralPendingList");
  const isAdmin=profile?.role==="admin" && profile?.status==="approved";
  const approved=posts.filter(p=>p.status==="approved");
  const pending=isAdmin?posts.filter(p=>p.status==="pending"):[];
  queue.hidden=!isAdmin;
  pendingList.replaceChildren();
  if(isAdmin){
    if(!pending.length){pendingList.textContent="No hay publicaciones pendientes."; }
    for(const post of pending){
      const card=await buildMuralCard(post,true);
      pendingList.append(card);
    }
  }
  list.replaceChildren();
  if(!approved.length){
    const empty=document.createElement("p");empty.className="muted";
    empty.textContent="Todavía no hay publicaciones aprobadas. Puedes ser el primero en compartir algo.";
    list.append(empty);return;
  }
  for(const post of approved) list.append(await buildMuralCard(post,false));
}
async function buildMuralCard(post,review){
  const card=document.createElement("article");card.className="mural-post";
  const head=document.createElement("div");head.className="mural-post-head";
  const author=document.createElement("span");author.className="mural-author";
  author.textContent=members.find(m=>m.id===post.user_id)?.display_name||"Un miembro";
  const date=document.createElement("time");date.className="mural-date";
  date.dateTime=post.created_at;
  date.textContent=new Intl.DateTimeFormat("es-ES",{dateStyle:"medium",timeStyle:"short"}).format(new Date(post.created_at));
  head.append(author,date);card.append(head);
  if(post.content){const body=document.createElement("p");body.className="mural-content";body.textContent=post.content;card.append(body);}
  if(post.image_path){
    const {data,error}=await supabase.storage.from("mural-images").createSignedUrl(post.image_path,3600);
    if(!error&&data?.signedUrl){const img=document.createElement("img");img.className="mural-photo";img.src=data.signedUrl;img.alt="Fotografía compartida en el mural";img.loading="lazy";card.append(img);}
  }
  if(review){
    const actions=document.createElement("div");actions.className="mural-actions";
    const approve=document.createElement("button");approve.type="button";approve.className="btn";approve.textContent="Aprobar publicación";
    approve.addEventListener("click",()=>reviewMuralPost(post,"approved",approve));
    const reject=document.createElement("button");reject.type="button";reject.className="btn soft";reject.textContent="Rechazar";
    reject.addEventListener("click",()=>reviewMuralPost(post,"rejected",reject));
    actions.append(approve,reject);card.append(actions);
  }
  return card;
}
async function reviewMuralPost(post,nextStatus,button){
  button.disabled=true;
  try{
    const {error}=await supabase.from("mural_posts").update({status:nextStatus,reviewed_at:new Date().toISOString()}).eq("id",post.id);
    if(error)throw error;
    $("muralFormStatus").textContent=nextStatus==="approved"?"Publicación aprobada y visible para el grupo.":"Publicación rechazada.";
    await loadMural();
  }catch(error){$("muralFormStatus").textContent="No se pudo revisar la publicación: "+error.message;button.disabled=false;}
}
async function prepareMuralImage(file){
  // Reduce fotos grandes del móvil antes de subirlas para evitar saturar la conexión.
  if(!file)return null;
  if(!file.type.startsWith("image/"))throw new Error("El archivo seleccionado no es una imagen.");
  if(!("createImageBitmap" in window))return file;
  let bitmap;
  try{bitmap=await createImageBitmap(file);}
  catch(_){return file;}
  try{
    const maxSide=1600, scale=Math.min(1,maxSide/Math.max(bitmap.width,bitmap.height));
    const canvas=document.createElement("canvas");
    canvas.width=Math.max(1,Math.round(bitmap.width*scale));
    canvas.height=Math.max(1,Math.round(bitmap.height*scale));
    const context=canvas.getContext("2d");
    if(!context)throw new Error("No se pudo preparar la fotografía en este dispositivo.");
    context.drawImage(bitmap,0,0,canvas.width,canvas.height);
    const blob=await new Promise((resolve,reject)=>{
      canvas.toBlob(value=>value?resolve(value):reject(new Error("No se pudo comprimir la fotografía.")),"image/jpeg",0.82);
    });
    return new File([blob],"mural-"+Date.now()+".jpg",{type:"image/jpeg",lastModified:Date.now()});
  }finally{bitmap.close?.();}
}
async function submitMuralPost(event){
  event.preventDefault();
  const button=$("muralSubmit"), status=$("muralFormStatus");
  const content=$("muralContent").value.trim(), originalFile=$("muralImage").files[0];
  if(!content&&!originalFile){status.textContent="Escribe algo o adjunta una fotografía.";return;}
  if(content.length>2000){status.textContent="El texto no puede superar los 2.000 caracteres.";return;}
  if(originalFile&&(!originalFile.type.startsWith("image/")||originalFile.size>15*1024*1024)){
    status.textContent="Elige una imagen válida de máximo 15 MB.";return;
  }
  button.disabled=true;
  let imagePath=null, uploaded=false, saved=false;
  try{
    let file=null;
    if(originalFile){
      status.textContent="Preparando la fotografía…";
      file=await prepareMuralImage(originalFile);
      if(file.size>5*1024*1024)throw new Error("La fotografía sigue siendo demasiado grande. Prueba con otra imagen.");
      status.textContent="Subiendo la fotografía…";
      imagePath=user.id+"/"+crypto.randomUUID()+".jpg";
      const {error:uploadError}=await supabase.storage.from("mural-images").upload(imagePath,file,{contentType:file.type,upsert:false});
      if(uploadError)throw uploadError;
      uploaded=true;
    }
    status.textContent="Guardando el texto y la fotografía en una sola publicación…";
    const {data,error}=await supabase.from("mural_posts")
      .insert({user_id:user.id,content,image_path:imagePath,status:"pending"})
      .select("id").single();
    if(error)throw error;
    saved=true;
    $("muralForm").reset();
    status.textContent="¡Publicación recibida! Está pendiente de tu aprobación.";
    try{await loadMural();}
    catch(refreshError){status.textContent="La publicación sí se guardó y está pendiente de aprobación. No se pudo actualizar la vista: "+refreshError.message;}
  }catch(error){
    if(uploaded&&!saved&&imagePath){
      const {error:cleanupError}=await supabase.storage.from("mural-images").remove([imagePath]);
      if(cleanupError)console.warn("No se pudo limpiar la imagen temporal:",cleanupError.message);
    }
    status.textContent="No se pudo completar la publicación: "+(error.message||"Error desconocido. Inténtalo de nuevo.");
  }finally{button.disabled=false;}
}


let lastDailyContentDate=null;
async function loadSpiritualContent(slot){
  const {data,error}=await supabase.rpc("next_spiritual_content",{p_slot:slot});
  if(error)throw error;
  const reading=data?.reading;
  const {data:quote,error:quoteError}=await supabase.rpc("next_spiritual_quote",{
    p_slot:slot,
    p_exclude_book:reading?.book_code||null,
    p_exclude_chapter:reading?.chapter||null,
    p_exclude_start:reading?.start_verse||null,
    p_exclude_end:reading?.end_verse||null
  });
  if(quoteError)console.warn("No se pudo cargar la cita bíblica adicional:",quoteError.message);
  else data.quote=quote;
  if(slot==="daily"){
    lastDailyContentDate=data?.local_date||null;
    window.ESPERA_APPLY_DAILY_CONTENT?.(data);
  }else if(slot==="help"){
    window.ESPERA_APPLY_HELP_CONTENT?.(data);
  }else if(slot==="fall"){
    window.ESPERA_APPLY_FALL_CONTENT?.(data);
  }
  return data;
}
window.ESPERA_NEXT_FALL_CONTENT=()=>loadSpiritualContent("fall");
function refreshDailyContentIfNewDay(){
  const localDate=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Madrid",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
  if(user?.id&&profile?.status==="approved"&&lastDailyContentDate!==localDate){
    loadSpiritualContent("daily").catch(error=>console.error("No se pudo actualizar la lectura diaria:",error));
  }
}
document.addEventListener("visibilitychange",()=>{
  if(document.visibilityState==="visible")refreshDailyContentIfNewDay();
});
window.addEventListener("focus",refreshDailyContentIfNewDay);

window.ESPERA_SAVE_COMPANION = async (companionId) => {
  if (!user?.id || profile?.status !== "approved") throw new Error("Debes tener la sesión iniciada y estar aprobado.");
  const allowed = ["leon","cordero","paloma","ciervo","zorro","osito","buho","erizo","conejo","tortuga","potro","pinguino","pequeno-pastor","burrito-jerusalen","animal-arca","pez-jonas","oveja-rebano","mensajero-dios","pequeno-peregrino","cordero-alianza","lucero","guardian-camino","esperin","dragon","caballerito","nube","habitante-jardin","semillita","estrellita-guardiana","caminante","ornitorrinco"];
  if (!allowed.includes(companionId)) throw new Error("La mascota seleccionada no es válida.");
  if (companionChoices.some(choice => choice.user_id === user.id)) throw new Error("Ya tienes una mascota asignada; la elección es definitiva.");
  if (companionChoices.some(choice => choice.companion_id === companionId)) throw new Error("Otro hermano acaba de elegir esa mascota. Escoge otra disponible.");
  const {data,error}=await supabase.from("companion_choices").insert({user_id:user.id,companion_id:companionId}).select("user_id,companion_id,selected_at").single();
  if(error) throw new Error(error.code === "23505" ? "Esa mascota ya ha sido elegida. Escoge otra disponible." : error.message);
  companionChoices=[...companionChoices,data];
  refreshCalendar();
};
async function loadGroup(){
  const p=await supabase.from("profiles").select("id,display_name,status,role,created_at");
  if(p.error)throw p.error;
  members=p.data||[];
  profile=members.find(m=>m.id===user.id)||null;
  if(!profile)throw new Error("No se encontró tu solicitud de acceso.");
  if(profile.status!=="approved"){
    refreshAdmin();
    showGate(profile.status==="rejected"?"Tu solicitud no ha sido aprobada. Contacta con el administrador.":"Solicitud enviada. Espera a que el administrador apruebe tu acceso. Identificador: "+user.id);
    return;
  }

  // La administración y el contenido principal no deben depender de que carguen
  // primero todos los módulos secundarios (reflexiones, calendario o mural).
  showApp();
  refreshAdmin();
  refreshCalendar();
  refreshHelp();
  loadSpiritualContent("daily").catch(error=>console.error("No se pudo cargar la lectura y el santo del día:",error));

  const [entriesResult,helpResult,choicesResult]=await Promise.all([
    supabase.from("calendar_entries").select("id,user_id,entry_date,had_fall,note,created_at"),
    supabase.from("help_requests").select("id,user_id,status,created_at").eq("status","open"),
    supabase.from("companion_choices").select("user_id,companion_id,selected_at")
  ]);
  if(!entriesResult.error){entries=entriesResult.data||[];}
  else console.error("No se pudieron cargar las marcas del calendario:",entriesResult.error);

  if(!helpResult.error){helpRequests=helpResult.data||[];refreshHelp();}
  else console.error("No se pudieron cargar las peticiones de ayuda:",helpResult.error);

  if(!choicesResult.error){companionChoices=choicesResult.data||[];}
  else {
    companionChoices=[];
    console.error("No se pudieron cargar las elecciones de compañero:",choicesResult.error);
  }
  refreshCalendar();

  const reflectionsResult=await supabase.from("calendar_reflections").select("user_id,entry_date,content,updated_at").order("updated_at",{ascending:false});
  if(!reflectionsResult.error)window.ESPERA_APPLY_REFLECTIONS?.(reflectionsResult.data||[],members,user.id,profile.display_name);
  else console.error("No se pudieron cargar las reflexiones:",reflectionsResult.error);

  await loadIntentions();
  try{await loadMural();}catch(error){console.error("No se pudo cargar el mural:",error);}
  await updatePushButton();
  refreshAdmin();
}
async function startRealtime(){
  if(channel)await supabase.removeChannel(channel);
  channel=supabase.channel("espera-en-dios-live")
    .on("postgres_changes",{event:"*",schema:"public",table:"profiles"},()=>loadGroup().catch(console.error))
    .on("postgres_changes",{event:"*",schema:"public",table:"calendar_entries"},()=>loadGroup().catch(console.error))
    .on("postgres_changes",{event:"*",schema:"public",table:"companion_choices"},()=>loadGroup().catch(console.error))
    .on("postgres_changes",{event:"*",schema:"public",table:"calendar_reflections"},()=>loadGroup().catch(console.error))
    .on("postgres_changes",{event:"*",schema:"public",table:"help_requests"},()=>loadGroup().catch(console.error))
    .on("postgres_changes",{event:"*",schema:"public",table:"prayer_intentions"},()=>loadIntentions().catch(console.error))
    .on("postgres_changes",{event:"*",schema:"public",table:"mural_posts"},()=>loadMural().catch(console.error))
    .on("postgres_changes",{event:"*",schema:"public",table:"push_subscriptions"},()=>{if(profile?.role==="admin")loadAdminPushStatus().catch(console.error);})
    .subscribe();
}
async function boot(){
  const {data:{session},error:sessionError}=await supabase.auth.getSession();
  if(sessionError)throw sessionError;
  if(session?.user){
    user=session.user;
    const {data:existing,error}=await supabase.from("profiles").select("*").eq("id",user.id).maybeSingle();
    if(error)throw error;
    if(existing){await loadGroup();await startRealtime();return;}
  }
  showGate("Escribe tu nombre para solicitar acceso.");
}
$("muralForm").addEventListener("submit",submitMuralPost);
form.addEventListener("submit",async event=>{
  event.preventDefault();
  const name=$("displayName").value.trim();
  if(name.length<2||name.length>40){status.textContent="El nombre debe tener entre 2 y 40 caracteres.";return;}
  if(!$("sharingConsent").checked){status.textContent="Debes aceptar la visibilidad de los registros del grupo.";return;}
  submit.disabled=true;status.textContent="Comprobando tu acceso…";
  try{
    // Reutiliza siempre la sesión existente. Nunca crea otra cuenta al volver a pulsar.
    const {data:sessionData,error:sessionError}=await supabase.auth.getSession();
    if(sessionError)throw sessionError;
    if(sessionData.session?.user){
      user=sessionData.session.user;
      const {data:existing,error:lookupError}=await supabase.from("profiles").select("*").eq("id",user.id).maybeSingle();
      if(lookupError)throw lookupError;
      if(existing){
        await loadGroup();
        await startRealtime();
        return;
      }
    }else{
      const {data:{user:created},error:authError}=await supabase.auth.signInAnonymously();
      if(authError)throw authError;
      user=created;
    }
    status.textContent="Enviando solicitud…";
    const {error}=await supabase.from("profiles").insert({id:user.id,display_name:name});
    if(error)throw error;
    await loadGroup();
    await startRealtime();
  }catch(e){
    status.textContent=e.message?.includes("anonymous")||e.message?.includes("Anonymous")
      ?"El acceso anónimo todavía no está activado en Supabase. Hay que habilitarlo en Authentication."
      :"No se pudo enviar la solicitud: "+e.message;
  }finally{submit.disabled=false;}
});
$("requestHelpBtn").addEventListener("click",async()=>{
  $("requestHelpBtn").disabled=true;$("helpStatus").textContent="Enviando aviso al grupo…";
  const {data:request,error}=await supabase.from("help_requests").insert({user_id:user.id}).select("id").single();
  if(error){$("helpStatus").textContent="No se pudo enviar la solicitud: "+error.message;$("requestHelpBtn").disabled=false;return;}
  $("helpStatus").textContent="Solicitud enviada. Preparando una lectura para acompañarte…";
  try{await loadSpiritualContent("help");}
  catch(contentError){console.error("No se pudo cargar la lectura de acompañamiento:",contentError);}
  $("helpStatus").textContent="Solicitud enviada. Enviando notificaciones…";
  const {data:pushData,error:pushError}=await supabase.functions.invoke("send-help-push",{body:{helpRequestId:request.id}});
  if(pushError){$("helpStatus").textContent="Solicitud enviada, pero no se pudo enviar la notificación: "+pushError.message;}
  else if(pushData?.sent>0){$("helpStatus").textContent="Solicitud enviada. Se han enviado "+pushData.sent+" notificaciones." ;}
  else $("helpStatus").textContent="Solicitud enviada. Todavía no hay otros dispositivos con notificaciones activadas.";
});
$("togglePushBtn").addEventListener("click",togglePushNotifications);
$("refreshPushAdminBtn").addEventListener("click",loadAdminPushStatus);
$("sendAdminPushBtn").addEventListener("click",sendAdminPush);
$("resolveHelpBtn").addEventListener("click",async()=>{
  const button=$("resolveHelpBtn");
  button.disabled=true;
  $("helpStatus").textContent="Retirando tu solicitud…";
  try{
    const {error}=await supabase.from("help_requests").delete().eq("user_id",user.id);
    if(error)throw error;
    await loadGroup();
    $("helpStatus").textContent="Has retirado tu solicitud. Nos alegramos de que estés mejor.";
  }catch(e){
    $("helpStatus").textContent="No se pudo retirar la solicitud: "+e.message;
    button.disabled=false;
  }
});
$("calendarMemberSelect").addEventListener("change",event=>{
  selectedMemberId=event.target.value;refreshCalendar();
});
window.ESPERA_SELECT_MEMBER=id=>{selectedMemberId=id;refreshCalendar();};
window.ESPERA_SAVE_REFLECTION=async(day,content)=>{
  if(!user?.id)return false;
  const clean=String(content||"").trim();
  if(clean.length>4000){window.ESPERA_REFLECTION_ERROR?.("El texto no puede superar los 4.000 caracteres.");return false;}
  const result=clean
    ? await supabase.from("calendar_reflections").upsert({user_id:user.id,entry_date:day,content:clean},{onConflict:"user_id,entry_date"})
    : await supabase.from("calendar_reflections").delete().eq("user_id",user.id).eq("entry_date",day);
  if(result.error){window.ESPERA_REFLECTION_ERROR?.("No se pudo guardar tu reflexión: "+result.error.message);return false;}
  window.ESPERA_REFLECTION_SAVED?.(day,clean);
  return true;
};
window.ESPERA_REMOTE_SET_STATUS=async(day,state)=>{
  if(selectedMemberId!==user.id)return false;
  const payload={user_id:user.id,entry_date:day,had_fall:state==="fall"};
  const result=state===null
    ? await supabase.from("calendar_entries").delete().eq("user_id",user.id).eq("entry_date",day)
    : await supabase.from("calendar_entries").upsert(payload,{onConflict:"user_id,entry_date"});
  if(result.error){window.ESPERA_REMOTE_ERROR?.("No se pudo guardar el registro: "+result.error.message);return false;}
  await loadGroup();
  if(state==="fall"){
    try{await loadSpiritualContent("fall");}
    catch(contentError){window.ESPERA_REMOTE_ERROR?.("La caída quedó registrada, pero no se pudo cargar la nueva lectura: "+contentError.message);}
  }
  return true;
};

async function loadIntentions(){
  const list=$("communityIntentionList"), personal=$("personalIntentionList");
  if(list)list.textContent="Cargando las intenciones compartidas…";
  if(personal)personal.textContent="Cargando tus intenciones privadas…";
  try{
    const request=supabase.from("prayer_intentions")
      .select("id,user_id,title,intention,visibility,created_at,updated_at")
      .order("created_at",{ascending:false});
    const result=await Promise.race([
      request,
      new Promise((_,reject)=>setTimeout(()=>reject(new Error("La consulta está tardando demasiado. Comprueba tu conexión y vuelve a intentarlo.")),12000))
    ]);
    if(result.error)throw result.error;
    intentions=result.data||[];
    renderIntentions();
    return true;
  }catch(error){
    const message="No se pudieron cargar las intenciones: "+(error.message||"Error de conexión.");
    if(list){list.replaceChildren();const p=document.createElement("p");p.className="intention-empty";p.textContent=message;list.append(p);}
    if(personal){personal.replaceChildren();const p=document.createElement("p");p.className="intention-empty";p.textContent=message;personal.append(p);}
    $("intentionStatus").textContent=message;
    return false;
  }
}
function renderIntentions(){
  const sharedList=$("communityIntentionList"), privateList=$("personalIntentionList");
  if(!sharedList||!privateList)return;
  sharedList.replaceChildren();privateList.replaceChildren();
  const shared=intentions.filter(item=>item.visibility==="shared");
  const personal=intentions.filter(item=>item.user_id===user.id&&item.visibility==="private");
  const emptyShared=document.createElement("p");emptyShared.className="intention-empty";
  emptyShared.textContent="Todavía no hay intenciones compartidas. Cuando un hermano comparta una, aparecerá aquí.";
  if(!shared.length)sharedList.append(emptyShared);
  const emptyPrivate=document.createElement("p");emptyPrivate.className="intention-empty";
  emptyPrivate.textContent="No tienes intenciones privadas guardadas.";
  if(!personal.length)privateList.append(emptyPrivate);
  const addCard=(item,target)=>{
    const own=item.user_id===user.id;
    const author=members.find(m=>m.id===item.user_id)?.display_name||"Un hermano";
    const card=document.createElement("article");card.className="intention-item";
    const heading=document.createElement("h4");heading.textContent=item.title||"Intención de oración";
    const body=document.createElement("p");body.textContent=item.intention;
    const meta=document.createElement("div");meta.className="intention-meta";
    meta.textContent=(own?"Tú":author)+" · "+new Intl.DateTimeFormat("es-ES",{dateStyle:"medium"}).format(new Date(item.created_at));
    card.append(heading,body,meta);
    if(own){
      const actions=document.createElement("div");actions.className="intention-actions";
      const edit=document.createElement("button");edit.type="button";edit.className="btn soft";edit.textContent="Editar";
      edit.addEventListener("click",()=>{$("intentionId").value=item.id;$("intentionTitle").value=item.title||"";$("intentionText").value=item.intention;$("intentionVisibility") && ($("intentionVisibility").value="shared");$("cancelIntention").hidden=false;$("saveIntention").textContent="Guardar cambios";$("intentionStatus").textContent="Editando tu intención.";$("intentionForm").scrollIntoView({behavior:"smooth",block:"center"});});
      const remove=document.createElement("button");remove.type="button";remove.className="btn danger";remove.textContent="Eliminar";
      remove.addEventListener("click",async()=>{if(!confirm("¿Quieres eliminar esta intención?"))return;remove.disabled=true;try{const {error}=await supabase.from("prayer_intentions").delete().eq("id",item.id).eq("user_id",user.id);if(error)throw error;await loadIntentions();$("intentionStatus").textContent="Intención eliminada.";}catch(error){$("intentionStatus").textContent="No se pudo eliminar: "+error.message;remove.disabled=false;}});
      actions.append(edit,remove);card.append(actions);
    }
    target.append(card);
  };
  shared.forEach(item=>addCard(item,sharedList));
  personal.forEach(item=>addCard(item,privateList));
}
function resetIntentionForm(){
  $("intentionForm").reset();$("intentionId").value="";$("cancelIntention").hidden=true;$("saveIntention").textContent="Guardar intención";
}
$("intentionForm").addEventListener("submit",async event=>{
  event.preventDefault();
  const id=$("intentionId").value;
  const payload={user_id:user.id,title:$("intentionTitle").value.trim(),intention:$("intentionText").value.trim(),visibility:"shared"};
  if(payload.intention.length<5){$("intentionStatus").textContent="Escribe una intención de al menos cinco caracteres.";return;}
  const button=$("saveIntention");button.disabled=true;$("intentionStatus").textContent="Guardando intención…";
  try{
    const result=id
      ? await supabase.from("prayer_intentions").update({title:payload.title,intention:payload.intention,visibility:"shared"}).eq("id",id).eq("user_id",user.id).select("id").maybeSingle()
      : await supabase.from("prayer_intentions").insert(payload).select("id").single();
    if(result.error)throw result.error;
    if(!result.data)throw new Error("No se confirmó que la intención se guardara. Revisa los permisos y vuelve a intentarlo.");
    resetIntentionForm();
    const refreshed=await loadIntentions();
    $("intentionStatus").textContent=refreshed?"Tu intención se ha guardado y ya está colocada en su apartado.":"La intención se guardó, pero no se pudo actualizar la lista. Pulsa para reintentar.";
  }catch(error){$("intentionStatus").textContent="No se pudo guardar: "+error.message;}
  finally{button.disabled=false;}
});
$("cancelIntention").addEventListener("click",()=>{resetIntentionForm();$("intentionStatus").textContent="Edición cancelada.";});

boot().catch(e=>showGate("No se pudo iniciar la aplicación: "+e.message));
