import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "./supabase-config.js";

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
const $ = id => document.getElementById(id);
const gate = $("accessGate");
const form = $("inviteForm");
const status = $("accessStatus");
const submit = $("inviteSubmit");
let user = null, profile = null, members = [], entries = [], helpRequests = [];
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
  window.ESPERA_APPLY_GROUP_OVERVIEW?.(approved.map(m=>({
    id:m.id, displayName:m.display_name,
    statuses:Object.fromEntries(entries.filter(e=>e.user_id===m.id).map(e=>[dateKey(e.entry_date),e.had_fall?"fall":"clear"]))
  })));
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
  const panel=$("adminInvitePanel"), list=$("pendingRequestsList");
  const isAdmin=profile?.role==="admin" && profile?.status==="approved";
  panel.hidden=!isAdmin;
  if(!isAdmin)return;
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
async function reviewRequest(id,nextState,button){
  button.disabled=true;
  try{
    const {error}=await supabase.from("profiles").update({status:nextState}).eq("id",id);
    if(error)throw error;
    $("inviteAdminStatus").textContent=nextState==="approved"?"Miembro aprobado.":"Solicitud rechazada.";
    await loadGroup();
  }catch(e){$("inviteAdminStatus").textContent="No se pudo actualizar la solicitud: "+e.message;button.disabled=false;}
}
async function loadGroup(){
  const p=await supabase.from("profiles").select("id,display_name,status,role,created_at");
  if(p.error)throw p.error;
  members=p.data||[];
  profile=members.find(m=>m.id===user.id)||null;
  if(!profile)throw new Error("No se encontró tu solicitud de acceso.");
  refreshAdmin();
  if(profile.status!=="approved"){
    showGate(profile.status==="rejected"?"Tu solicitud no ha sido aprobada. Contacta con el administrador.":"Solicitud enviada. Espera a que el administrador apruebe tu acceso. Identificador: "+user.id);
    return;
  }
  const [e,h]=await Promise.all([
    supabase.from("calendar_entries").select("id,user_id,entry_date,had_fall,note,created_at"),
    supabase.from("help_requests").select("id,user_id,status,created_at").eq("status","open")
  ]);
  if(e.error)throw e.error;if(h.error)throw h.error;
  entries=e.data||[];helpRequests=h.data||[];
  showApp();
  refreshCalendar();refreshHelp();
}
async function startRealtime(){
  if(channel)await supabase.removeChannel(channel);
  channel=supabase.channel("espera-en-dios-live")
    .on("postgres_changes",{event:"*",schema:"public",table:"profiles"},()=>loadGroup().catch(console.error))
    .on("postgres_changes",{event:"*",schema:"public",table:"calendar_entries"},()=>loadGroup().catch(console.error))
    .on("postgres_changes",{event:"*",schema:"public",table:"help_requests"},()=>loadGroup().catch(console.error))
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
  const {error}=await supabase.from("help_requests").insert({user_id:user.id});
  if(error){$("helpStatus").textContent="No se pudo enviar la solicitud: "+error.message;$("requestHelpBtn").disabled=false;}
  else $("helpStatus").textContent="Solicitud enviada. Tus hermanos podrán verla cuando abran la aplicación.";
});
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
window.ESPERA_REMOTE_SET_STATUS=async(day,state)=>{
  if(selectedMemberId!==user.id)return false;
  const payload={user_id:user.id,entry_date:day,had_fall:state==="fall"};
  const result=state===null
    ? await supabase.from("calendar_entries").delete().eq("user_id",user.id).eq("entry_date",day)
    : await supabase.from("calendar_entries").upsert(payload,{onConflict:"user_id,entry_date"});
  if(result.error){window.ESPERA_REMOTE_ERROR?.("No se pudo guardar el registro: "+result.error.message);return false;}
  await loadGroup();return true;
};
boot().catch(e=>showGate("No se pudo iniciar la aplicación: "+e.message));
