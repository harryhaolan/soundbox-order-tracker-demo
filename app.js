(function(){
const CFG=window.APP_CONFIG, $=s=>document.querySelector(s), root=$("#root");
const esc=s=>String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
let sb, me=null, cust=null, lang=localStorage.getItem("lang")||null, tab="overview", sel=null, cache={};
const t=k=>(window.T[lang]||window.T.zh)[k]||k;
const stageLabel=s=>{const x=STAGES.find(a=>a[0]===s);return x?(lang=="zh"?x[1]:x[2]):s};
const dfmt=d=>d?String(d).slice(0,10):"—";
const tz=(zh,en)=>lang=="zh"?(zh||en||""):(en||zh||"");
function setLang(l){if(me&&me.role==="customer")l="en";lang=l;localStorage.setItem("lang",l);render()}
function langBtn(){return `<button id="lg">${t("lang")}</button>`}
function msg(m,ok){const e=$("#msg");if(e)e.innerHTML=m?`<div class="msg ${ok?"o":"e"}">${esc(m)}</div>`:""}
function fail(e){msg(t("err")+(e&&e.message||e))}

async function init(){
  if(!CFG||!CFG.SUPABASE_URL||CFG.SUPABASE_URL.startsWith("PASTE")){root.innerHTML="<div class='card'>config.js 未填写 / config.js not configured</div>";return}
  sb=supabase.createClient(CFG.SUPABASE_URL,CFG.SUPABASE_ANON_KEY);
  const h=location.hash||"";
  sb.auth.onAuthStateChange((ev,s)=>{ if(ev==="PASSWORD_RECOVERY"||/type=(invite|recovery)/.test(h)){ if(ev!=="SIGNED_OUT") showSetPw() } });
  const {data}=await sb.auth.getSession();
  if(/type=(invite|recovery)/.test(h)){ if(!lang)lang="en"; return showSetPw() }
  if(data.session) return load(); showLogin();
}
function showLogin(){ if(!lang)lang=(navigator.language||"").startsWith("zh")?"zh":"en";
  root.innerHTML=`<header><h1>Soundbox · ${t("app")}</h1>${langBtn()}</header><div class="card login"><h2>${t("login")}</h2><div id="msg"></div>
  <input id="em" type="email" placeholder="${t("email")}" autocomplete="username"><input id="pw" type="password" placeholder="${t("password")}" autocomplete="current-password">
  <button class="btn p" id="go" style="width:100%;margin-top:8px">${t("login")}</button><p><a href="#" id="fg">${t("forgot")}</a></p></div>`;
  $("#lg").onclick=()=>{setLang(lang=="zh"?"en":"zh")};
  $("#go").onclick=async()=>{const {error}=await sb.auth.signInWithPassword({email:$("#em").value.trim(),password:$("#pw").value});if(error)return msg(error.message);load()};
  $("#pw").onkeydown=e=>{if(e.key==="Enter")$("#go").click()};
  $("#fg").onclick=async e=>{e.preventDefault();const em=$("#em").value.trim();if(!em)return;const {error}=await sb.auth.resetPasswordForEmail(em,{redirectTo:location.origin+location.pathname});error?msg(error.message):msg(t("sent"),1)};
}
function showSetPw(){ if(!lang)lang="en";
  root.innerHTML=`<header><h1>Soundbox · ${t("app")}</h1>${langBtn()}</header><div class="card login"><h2>${t("setpw")}</h2><div id="msg"></div><p class="muted">${t("pw_hint")}</p>
  <input id="np" type="password" placeholder="${t("password")}"><button class="btn p" id="sv" style="width:100%;margin-top:8px">${t("setpw_btn")}</button></div>`;
  $("#lg").onclick=()=>{setLang(lang=="zh"?"en":"zh")};
  $("#sv").onclick=async()=>{const p=$("#np").value;if(p.length<8)return msg(t("pw_hint"));const {error}=await sb.auth.updateUser({password:p});if(error)return msg(error.message);history.replaceState(null,"",location.pathname);load()};
}
async function load(){
  const {data:{user}}=await sb.auth.getUser(); if(!user)return showLogin();
  const {data:p,error}=await sb.from("profiles").select("*").eq("id",user.id).single(); if(error)return root.innerHTML=`<div class="card">${esc(error.message)}</div>`;
  me=p; if(me.role==="customer")lang="en"; else if(!localStorage.getItem("lang")) lang="zh"; if(!lang)lang="en";
  if(me.role==="customer"){ if(me.customer_id){const {data:c}=await sb.from("customers").select("*").eq("id",me.customer_id).single();cust=c} }
  render();
}
function header(tabs){return `<header><h1>Soundbox · ${t("app")}</h1><span>${esc(me.full_name||me.email||"")}</span>${tabs||""}${langBtn()}<button id="lo">${t("logout")}</button></header>`}
function bind(){const l=$("#lg");if(l)l.onclick=()=>setLang(lang=="zh"?"en":"zh");const o=$("#lo");if(o)o.onclick=async()=>{await sb.auth.signOut();me=null;showLogin()};
  document.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{tab=b.dataset.tab;sel=null;render()})}
function render(){ if(!me)return showLogin();
  if(me.role==="pending")return root.innerHTML=header()+`<main><div class="card">${t("pending")}</div></main>`,bind();
  if(me.role==="customer")return renderCustomer();
  renderStaff();
}

/* ---------- 客户视图 Customer view ---------- */
async function renderCustomer(){
  root.innerHTML=header()+`<main><div id="msg"></div><h2>${esc(cust?cust.name:"")} — ${t("myorders")}</h2><div id="list"></div></main>`;bind();
  const {data:os,error}=await sb.from("orders").select("*").order("updated_at",{ascending:false}); if(error)return fail(error);
  const {data:ev}=await sb.from("order_events").select("*").order("event_date",{ascending:true});
  const by={};(ev||[]).forEach(e=>(by[e.order_id]=by[e.order_id]||[]).push(e));
  $("#list").innerHTML=(os||[]).map(o=>{const ix=SEQ.indexOf(o.stage);const chips=["Awaiting payment","Payment confirmed","Order placed with factory","In production","Ready for pickup/shipment","Shipped","Delivered"].map((x,k)=>`<span class="pill" style="margin:2px;${k<ix?"background:#e8f5e9;color:#1b5e20":k===ix?"background:#1976d2;color:#fff":"background:#eee;color:#888"}">${esc(stageLabel(x).replace(/^[①②③④] /,""))}</span>`).join("");
   return `<div class="card ocard"><h3>${esc(o.po_no||o.contract_no)} — ${esc(tz(o.title_zh,o.title_en))}</h3>
   <div class="muted">${t("contract")}: ${esc(o.contract_no)}</div><div style="margin:8px 0">${ix>=0?chips:`<span class="pill">${esc(stageLabel(o.stage))}</span>`}</div>
   <div class="eta"><div class="muted">${t("eta_c")}<b>${dfmt(o.eta_complete)}</b></div><div class="muted">${etaLbl(o.delivery_mode)}<b>${dfmt(o.eta_delivery)}</b></div>${o.ship_date?`<div class="muted">${t("ship_date")}<b>${dfmt(o.ship_date)}</b></div>`:""}${o.tracking_no?`<div class="muted">${t("tracking")}${o.carrier?" ("+esc(o.carrier)+")":""}<b>${esc(o.tracking_no)}</b></div>`:""}</div>
   <div>${esc(tz(o.customer_note_zh,o.customer_note_en))}</div><div class="ln">${(by[o.id]||[]).map(e=>`<div class="ev ${e.status}"><div class="d">${dfmt(e.event_date)}</div><div>${esc(tz(e.text_zh,e.text_en))}</div></div>`).join("")}</div></div>`}).join("")||`<div class="card">${t("nofound")}</div>`;
}

/* ---------- 同事 / 老板 Staff & admin ---------- */
const dayDiff=d=>d?Math.floor((Date.now()-new Date(d+"T00:00:00"))/864e5):null;
const SEQ=["Awaiting payment","Payment confirmed","Order placed with factory","In production","Ready for pickup/shipment","Shipped","Delivered"];
// 闭环逻辑：根据订单现状，算出“下一步该做什么”和红黄绿灯
function nextStep(o,i){ i=i||{}; const today=new Date().toISOString().slice(0,10); const st=o.stage;
  if(st==="Delivered")return {f:"n",k:"n_done"}; if(st==="On hold")return {f:"r",k:"n_hold"}; if(st==="After-sales in progress")return {f:"y",k:"n_after"};
  const paid=i.slip_received_at&&i.finance_confirmed_at;
  if(st==="Awaiting payment"){
    if(paid)return {f:"r",k:"n_order"};
    if(!i.slip_received_at)return {f:(dayDiff(i.pi_sent_date)>=3?"r":"y"),k:(dayDiff(i.pi_sent_date)>=3?"n_slip_chase":"n_slip")};
    return {f:"y",k:"n_fin"}}
  if(st==="Payment confirmed"){ const d=dayDiff(i.finance_confirmed_at||i.slip_received_at); return {f:(d!=null&&d>=1?"r":"y"),k:(d!=null&&d>=1?"n_order_late":"n_order")}}
  if(st==="Order placed with factory"){ const d=dayDiff(i.factory_ordered_at); return {f:(d!=null&&d>=2?"r":"y"),k:(d!=null&&d>=2?"n_commit_late":"n_commit")}}
  if(st==="In production"){ if(!o.eta_complete||!o.delivery_mode||!o.eta_delivery)return {f:"r",k:"n_setmode"};
    if(o.eta_complete<today)return {f:"r",k:"n_prod_late"}; return {f:"g",k:"n_prod"}}
  if(st==="Ready for pickup/shipment"){ if(o.delivery_mode==="china_pickup")return {f:"y",k:"n_ready_pick"}; return {f:(dayDiff(o.eta_complete)>=2?"r":"y"),k:"n_ready_ship"}}
  if(st==="Shipped"){ if(o.delivery_mode!=="china_pickup"&&!o.tracking_no)return {f:"r",k:"n_ship_trk"};
    if(o.eta_delivery&&o.eta_delivery<today)return {f:"r",k:"n_transit_late"}; return {f:"g",k:"n_transit"}}
  return {f:"y",k:"n_set_stage"}}
const flag=(o,i)=>nextStep(o,i).f;
function tabsHtml(){const ts=[["overview","overview"],["escalate","esc_center"],["neworder","neworder"],["crm","crm"]];if(me.role==="admin")ts.push(["customers","customers"],["users","users"],["settings","settings"]);
  return ts.map(x=>`<button data-tab="${x[0]}" class="${tab===x[0]?"on":""}">${t(x[1])}</button>`).join("")}
async function renderStaff(){ root.innerHTML=header(tabsHtml())+`<main><div id="msg"></div><div id="body"></div></main>`;bind(); sb.rpc("stuck_orders").then(({data})=>{const n=(data||[]).filter(x=>x.level==="escalate"&&!(x.snoozed_until&&x.snoozed_until>=new Date().toISOString().slice(0,10))).length;const b=document.querySelector('[data-tab="escalate"]');if(b&&n)b.innerHTML+=` <span class="badge">${n}</span>`});
  if(sel)return detail(sel); if(tab==="overview")return overview(); if(tab==="escalate")return escalatePage(); if(tab==="settings")return settingsPage(); if(tab==="neworder")return newOrder(); if(tab==="crm")return crmPage(); if(tab==="customers")return customersPage(); if(tab==="users")return usersPage()}
async function fetchOrders(){const {data,error}=await sb.from("orders").select("*, customers(name), order_internal(*)").order("updated_at",{ascending:false});if(error)throw error;return data||[]}
async function overview(){ let os; try{os=await fetchOrders()}catch(e){return fail(e)} cache.os=os; const {data:sk}=await sb.rpc("stuck_orders"); const SK={};(sk||[]).forEach(x=>SK[x.order_id]=x);
  const custs=[...new Set(os.map(o=>o.customers&&o.customers.name))].filter(Boolean).sort();
  $("#body").innerHTML=`<div class="card row"><select id="fc"><option value="">${t("all_customers")}</option>${custs.map(c=>`<option>${esc(c)}</option>`).join("")}</select>
   <input id="fs" placeholder="${t("search")}" style="min-width:240px"><label style="margin:0"><input type="checkbox" id="fa"> ${t("only_alert")}</label><span class="muted" id="cnt"></span></div>
   <div class="muted" style="margin:-6px 0 10px"><span class="h r"></span> ${t("red")} &nbsp; <span class="h y"></span> ${t("yellow")} &nbsp; <span class="h g"></span> ${t("green")} &nbsp; <span class="h n"></span> ${t("grey")}</div><div id="tb"></div>`;
  const draw=()=>{const c=$("#fc").value,q=$("#fs").value.toLowerCase(),a=$("#fa").checked;
   const rows=os.filter(o=>{const i=o.order_internal||{};const f=flag(o,i);return (!c||(o.customers&&o.customers.name)===c)&&(!q||[o.po_no,o.contract_no,o.title_en,o.title_zh].join(" ").toLowerCase().includes(q))&&(!a||f==="r"||f==="y")});
   $("#cnt").textContent=rows.length+" "+t("count");
   $("#tb").innerHTML=`<table><tr><th></th><th>${t("customer")}</th><th>${t("po")}<br>${t("contract")}</th><th>${t("content")}</th><th>${t("stage")}</th><th>${t("need")}</th><th>${t("stuck")}</th><th>${t("blocked")}</th><th>${t("eta_c")}</th><th>${t("eta_d")}</th><th>${t("updated")}</th></tr>${rows.map(o=>{const i=o.order_internal||{};return `<tr class="c" data-id="${o.id}"><td><span class="h ${flag(o,i)}"></span></td><td>${esc(o.customers&&o.customers.name)}</td><td><b>${esc(o.po_no||"")}</b><br><span class="muted">${esc(o.contract_no)}</span></td><td>${esc(tz(o.title_zh,o.title_en))}</td><td><span class="pill">${esc(stageLabel(o.stage))}</span></td><td>${esc(t(nextStep(o,i).k))}${i.next_action?`<br><span class="muted">${esc(i.next_action)}</span>`:""}</td><td>${SK[o.id]?`<span class="pill" style="${SK[o.id].level==="escalate"?"background:#e53935;color:#fff":"background:#ffb300;color:#fff"}">${SK[o.id].days} ${t("days_unit")}</span>`:""}</td><td>${esc(i.blocked_by||"")}</td><td>${dfmt(o.eta_complete)}</td><td>${dfmt(o.eta_delivery)}</td><td class="muted">${dfmt(o.updated_at)}</td></tr>`}).join("")}</table>`;
   document.querySelectorAll("tr.c").forEach(r=>r.onclick=()=>{sel=r.dataset.id;render()})};
  ["fc","fs","fa"].forEach(i=>$("#"+i).oninput=draw);draw()}
function stageOpts(cur){return STAGES.map(s=>`<option value="${s[0]}" ${s[0]===cur?"selected":""}>${esc(lang=="zh"?s[1]:s[2])}</option>`).join("")}
const modeOpts=cur=>`<option value="">—</option>`+MODES.map(m=>`<option value="${m[0]}" ${m[0]===cur?"selected":""}>${esc(lang=="zh"?m[1]:m[2])}</option>`).join("");
const etaLbl=m=>(ETA_LABEL[m||"none"]||ETA_LABEL.none)[lang];

const TODAY=()=>new Date().toISOString().slice(0,10);
function actionPanel(o,i){ const T=TODAY(), st=o.stage; let h="", fields="";
  const btn=(k)=>`<button class="btn p" id="act_go">${t(k)}</button>`;
  if(st==="Awaiting payment")h=btn("a_paid");
  else if(st==="Payment confirmed")h=btn("a_ordered");
  else if(st==="Order placed with factory"){h=`<div class="grid"><div><label>${t("mode")}</label><select id="a_mode">${modeOpts(o.delivery_mode)}</select></div><div><label>${t("factory_ready")}</label><input type="date" id="a_fr" value="${o.eta_complete||""}"></div><div id="a_arr_w" style="display:none"><label>${t("a_arrive")}</label><input type="date" id="a_arr" value="${o.eta_delivery||""}"></div></div><p>${btn("a_commit")}</p>`}
  else if(st==="In production")h=btn("a_prod_done");
  else if(st==="Ready for pickup/shipment"){h=o.delivery_mode==="china_pickup"?btn("a_picked"):`<div class="grid"><div><label>${t("carrier")}</label><input id="a_car" value="${esc(o.carrier||"DHL")}"></div><div><label>${t("tracking")}</label><input id="a_trk"></div></div><p>${btn("a_shipped")}</p>`}
  else if(st==="Shipped")h=btn("a_delivered");
  else return `<div class="muted">${t("a_none")}</div>`;
  return `<div class="card" style="border:2px solid #1976d2"><h3>${t("a_next")}</h3><p class="muted">${t("a_today")}</p>${h}
   <div class="grid"><div><label>${t("blocked")}</label><input id="a_bl" value="${esc(i.blocked_by||"")}"></div><div><label>${t("note_en")}</label><input id="a_ne"></div></div></div>`}
function bindAction(o,id){ const go=$("#act_go"); if(!go)return; const T=TODAY(), st=o.stage;
  const m=$("#a_mode"); if(m){const sync=()=>{$("#a_arr_w").style.display=(m.value&&m.value!=="china_pickup")?"":"none"};m.onchange=sync;sync()}
  go.onclick=async()=>{ let p={event_date:T,blocked_by:$("#a_bl").value.trim(),note_en:$("#a_ne").value.trim()};
   if(st==="Awaiting payment")Object.assign(p,{stage:"Payment confirmed",slip_received_at:T,finance_confirmed_at:T});
   else if(st==="Payment confirmed")Object.assign(p,{stage:"Order placed with factory",factory_ordered_at:T});
   else if(st==="Order placed with factory"){const mode=$("#a_mode").value,fr=$("#a_fr").value;const arr=mode==="china_pickup"?fr:$("#a_arr").value;Object.assign(p,{stage:"In production",factory_committed_at:T,delivery_mode:mode,eta_complete:fr,eta_delivery:arr})}
   else if(st==="In production")p.stage="Ready for pickup/shipment";
   else if(st==="Ready for pickup/shipment")Object.assign(p,{stage:"Shipped",ship_date:T},o.delivery_mode==="china_pickup"?{}:{carrier:$("#a_car").value.trim(),tracking:$("#a_trk").value.trim()});
   else if(st==="Shipped")Object.assign(p,{stage:"Delivered",delivered_date:T});
   const {error}=await sb.rpc("post_update",{p_order:id,p}); if(error)return fail(error); detail(id); msg(t("saved"),1)}}
async function detailFull(id){ let o; try{const r=await sb.from("orders").select("*, customers(name), order_internal(*)").eq("id",id).single();if(r.error)throw r.error;o=r.data}catch(e){return fail(e)}
  const i=o.order_internal||{}; const [{data:ev},{data:ie}]=await Promise.all([sb.from("order_events").select("*").eq("order_id",id),sb.from("internal_events").select("*").eq("order_id",id)]);
  const all=[...(ev||[]).map(e=>({d:e.event_date,x:tz(e.text_zh,e.text_en),s:e.status,int:0})),...(ie||[]).map(e=>({d:e.event_date,x:e.text,s:"done",int:1}))].sort((a,b)=>String(a.d).localeCompare(String(b.d)));
  const ns=nextStep(o,i); const steps=[["step_pi",i.pi_sent_date],["step_slip",i.slip_received_at],["step_fin",i.finance_confirmed_at],["step_fo",i.factory_ordered_at],["step_fc",o.eta_complete&&(i.factory_committed_at||"✓")],["step_ship",o.ship_date&&(o.tracking_no||o.ship_date)],["step_done",o.delivered_date]];
  const D=(k,v)=>`<div><label>${t(k)}</label><input type="date" id="u_${k}" value="${v||""}"></div>`;
  $("#body").innerHTML=`<p><button class="btn g" id="bk">← ${t("back")}</button></p>
  <div class="card"><h2 style="margin:0">${esc(o.po_no||"")} — ${esc(tz(o.title_zh,o.title_en))}</h2><div class="muted">${esc(o.customers&&o.customers.name)} · ${t("contract")}: ${esc(o.contract_no)}</div>
   <div class="eta"><div class="muted">${t("stage")}<b>${esc(stageLabel(o.stage))}</b></div><div class="muted">${t("eta_c")}<b>${dfmt(o.eta_complete)}</b></div><div class="muted">${etaLbl(o.delivery_mode)}<b>${dfmt(o.eta_delivery)}</b></div><div class="muted">${t("blocked")}<b>${esc(i.blocked_by||"—")}</b></div></div>
   <div class="msg ${ns.f==="r"?"e":"o"}"><span class="h ${ns.f}"></span> <b>${t("need")}：</b>${esc(t(ns.k))}</div>
   <h3>${t("loop")}</h3><div class="row">${steps.map(x=>`<span class="pill" style="${x[1]?"background:#e8f5e9;color:#1b5e20":"background:#fde7e7;color:#b71c1c"}">${x[1]?"✓":"✗"} ${t(x[0])}${x[1]&&x[1]!=="✓"?" · "+esc(dfmt(x[1])):""}</span>`).join("")}</div>
   <h3>${t("timeline")}</h3><div class="ln">${all.map(e=>`<div class="ev ${e.s}${e.int?" int":""}"><div class="d">${dfmt(e.d)}${e.int?`<span class="badge">${t("internal_only")}</span>`:""}</div><div>${esc(e.x)}</div></div>`).join("")||t("nofound")}</div></div>
  ${actionPanel(o,i)}
  <details class="card"><summary><b>${t("a_more")}</b></summary><h3>${t("update")}</h3><p class="muted">${t("loop_hint")}<br>${t("update_hint")}</p>
   <div class="grid"><div><label>${t("stage")}</label><select id="u_stage">${stageOpts(o.stage)}</select></div><div><label>${t("event_date")}</label><input type="date" id="u_event" value="${new Date().toISOString().slice(0,10)}"></div></div>
   <h4>${t("step_pi")} / ${t("step_slip")} / ${t("step_fin")}</h4><div class="grid">${D("pi_sent",i.pi_sent_date)}${D("slip_at",i.slip_received_at)}${D("fin_at",i.finance_confirmed_at)}</div>
   <h4>${t("step_fo")} / ${t("step_fc")}</h4><div class="grid">${D("fo_at",i.factory_ordered_at)}${D("fc_at",i.factory_committed_at)}
    <div><label>${t("mode")}</label><select id="u_mode">${modeOpts(o.delivery_mode)}</select></div>${D("factory_ready",o.eta_complete)}
    <div><label>${t("eta_d")} (${t("mode")})</label><input type="date" id="u_eta_d" value="${o.eta_delivery||""}"></div></div>
   <h4>${t("step_ship")} / ${t("step_done")}</h4><div class="grid">${D("ship_date",o.ship_date)}<div><label>${t("carrier")}</label><input id="u_carrier" value="${esc(o.carrier||"")}"></div><div><label>${t("tracking")}</label><input id="u_tr" value="${esc(o.tracking_no||"")}"></div>${D("delivered_date",o.delivered_date)}</div>
   <h4>${t("internal_only")}</h4><div class="grid"><div><label>${t("blocked")}</label><input id="u_bl" value="${esc(i.blocked_by||"")}"></div><div><label>${t("next")}</label><input id="u_na" value="${esc(i.next_action||"")}"></div><div><label>${t("next_date")}</label><input type="date" id="u_nd" value="${i.next_date||""}"></div></div>
   <label>${t("note_en")}</label><textarea id="u_ne"></textarea><label>${t("note_zh")}</label><textarea id="u_nz"></textarea><label>${t("note_int")}</label><textarea id="u_ni"></textarea>
   <p><button class="btn p" id="pub">${t("publish")}</button></p></details>`;
  bindAction(o,id);
  $("#bk").onclick=()=>{sel=null;render()};
  $("#pub").onclick=async()=>{const g=k=>$("#"+k).value.trim();
   const p={stage:g("u_stage"),event_date:g("u_event"),pi_sent_date:g("u_pi_sent"),slip_received_at:g("u_slip_at"),finance_confirmed_at:g("u_fin_at"),factory_ordered_at:g("u_fo_at"),factory_committed_at:g("u_fc_at"),
     delivery_mode:g("u_mode"),eta_complete:g("u_factory_ready"),eta_delivery:g("u_eta_d"),ship_date:g("u_ship_date"),carrier:g("u_carrier"),tracking:g("u_tr"),delivered_date:g("u_delivered_date"),
     blocked_by:g("u_bl"),next_action:g("u_na"),next_date:g("u_nd"),note_en:g("u_ne"),note_zh:g("u_nz"),internal:g("u_ni")};
   const {error}=await sb.rpc("post_update",{p_order:id,p});
   if(error)return fail(error);detail(id);msg(t("saved"),1)}}
async function newOrder(){ const {data:cs}=await sb.from("customers").select("*").order("name"); if(!cs||!cs.length){$("#body").innerHTML=`<div class="card">${t("no_cust")}</div>`;return}
  $("#body").innerHTML=`<div class="card"><h3>${t("neworder")}</h3><div class="grid"><div><label>${t("customer")}</label><select id="n_c">${cs.map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join("")}</select></div>
  <div><label>${t("contract")}</label><input id="n_ct"></div><div><label>${t("po")}</label><input id="n_po"></div><div><label>${t("stage")}</label><select id="n_st">${stageOpts("Awaiting payment")}</select></div>
  <div><label>${t("mode")}</label><select id="n_mode">${modeOpts("")}</select></div><div><label>${t("pi_sent")}</label><input type="date" id="n_pi" value="${new Date().toISOString().slice(0,10)}"></div><div><label>${t("owner")}</label><input id="n_ow" value="${esc(me.full_name||"")}"></div></div>
  <label>${t("title_en")}</label><input id="n_te" style="width:100%"><label>${t("title_zh")}</label><input id="n_tz" style="width:100%"><p><button class="btn p" id="mk">${t("create")}</button></p></div>`;
  $("#mk").onclick=async()=>{const v=k=>$("#"+k).value.trim()||null;if(!v("n_ct")||!v("n_te"))return msg(t("need_fields"));
   const {data:o,error}=await sb.from("orders").insert({customer_id:$("#n_c").value,contract_no:v("n_ct"),po_no:v("n_po"),title_en:v("n_te"),title_zh:v("n_tz"),stage:$("#n_st").value,delivery_mode:v("n_mode"),created_by:me.id,updated_by:me.id}).select().single();
   if(error)return msg(/duplicate|unique/i.test(error.message)?t("dup"):error.message);
   await sb.from("order_internal").insert({order_id:o.id,owner:v("n_ow"),salesperson:v("n_ow"),pi_sent_date:v("n_pi")});sel=o.id;tab="overview";render()}}
async function customersPage(){ const {data:cs}=await sb.from("customers").select("*").order("name");
  $("#body").innerHTML=`<div class="card"><h3>${t("add_customer")}</h3><div class="row"><input id="c_n" placeholder="${t("cust_name")}"><input id="c_c" placeholder="${t("crm_code")}"><button class="btn p" id="c_a">${t("add")}</button></div></div>
  <table><tr><th>${t("customer")}</th><th>CRM</th></tr>${(cs||[]).map(c=>`<tr><td>${esc(c.name)}</td><td>${esc(c.crm_code||"")}</td></tr>`).join("")}</table>`;
  $("#c_a").onclick=async()=>{const n=$("#c_n").value.trim();if(!n)return;const {error}=await sb.from("customers").insert({name:n,crm_code:$("#c_c").value.trim()||null});error?fail(error):customersPage()}}
async function usersPage(){ const [{data:ps},{data:cs}]=await Promise.all([sb.from("profiles").select("*").order("created_at",{ascending:false}),sb.from("customers").select("*").order("name")]);
  const ro=r=>["pending","customer","staff","admin"].map(x=>`<option value="${x}" ${x===r?"selected":""}>${t("r_"+x)}</option>`).join("");
  $("#body").innerHTML=`<p class="muted">${t("users_hint")}</p><table><tr><th>${t("email")}</th><th></th><th>${t("role")}</th><th>${t("assign_cust")}</th><th></th></tr>${(ps||[]).map(p=>`<tr data-id="${p.id}"><td>${esc(p.email||"")}</td><td><input class="fn" value="${esc(p.full_name||"")}" placeholder="name"></td><td><select class="rl">${ro(p.role)}</select></td><td><select class="cu"><option value="">—</option>${(cs||[]).map(c=>`<option value="${c.id}" ${c.id===p.customer_id?"selected":""}>${esc(c.name)}</option>`).join("")}</select></td><td><button class="btn p sv">${t("save")}</button></td></tr>`).join("")}</table>`;
  document.querySelectorAll(".sv").forEach(b=>b.onclick=async()=>{const tr=b.closest("tr");const role=tr.querySelector(".rl").value,cu=tr.querySelector(".cu").value||null;
   const {error}=await sb.from("profiles").update({role,full_name:tr.querySelector(".fn").value.trim()||null,customer_id:role==="customer"?cu:null}).eq("id",tr.dataset.id);error?fail(error):msg(t("saved"),1)})}

/* ---------- 催办中心 Escalations ---------- */
async function escalatePage(){ const {data,error}=await sb.rpc("stuck_orders"); if(error)return fail(error); const today=new Date().toISOString().slice(0,10);
  const snz=x=>x.snoozed_until&&x.snoozed_until>=today; const L=(data||[]); const esc=L.filter(x=>x.level==="escalate"&&!snz(x)), rem=L.filter(x=>x.level==="remind"&&!snz(x)), sn=L.filter(snz);
  const card=x=>`<div class="card"><div class="row"><span class="h ${x.level==="escalate"?"r":"y"}"></span><b>${esc_(x.po_no||x.contract_no)}</b> ${esc_(x.customer)} · <span class="pill">${esc_(stageLabel(x.stage))}</span> · <b>${t("stuck")} ${x.days} ${t("days_unit")}</b></div>
   <div class="muted" style="margin:4px 0">${t("rule_note")}: ${esc_(tz(x.note_zh,x.note_en))} · ${t("blocked")}: ${esc_(x.blocked_by||"—")} · ${t("owner")}: ${esc_(x.owner||"—")}</div>
   <div class="row"><button class="btn g" data-open="${x.order_id}">${t("open_order")}</button>${me.role==="admin"?`<button class="btn p" data-ins="${x.order_id}">${t("instruct")}</button><button class="btn g" data-snz="${x.order_id}">${t("snooze")}</button>`:""}</div></div>`;
  $("#body").innerHTML=`<h3>${t("esc_title")}</h3>${(esc.length+rem.length)?"":`<div class="card">${t("esc_none")}</div>`}${esc.length?`<h4>${t("esc_leaders")} (${esc.length})</h4>${esc.map(card).join("")}`:""}${rem.length?`<h4>${t("esc_owners")} (${rem.length})</h4>${rem.map(card).join("")}`:""}${sn.length?`<h4 class="muted">${t("esc_snoozed")} (${sn.length})</h4>${sn.map(card).join("")}`:""}`;
  document.querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>{sel=b.dataset.open;tab="overview";render()});
  document.querySelectorAll("[data-ins]").forEach(b=>b.onclick=async()=>{const tx=prompt(t("instruct_prompt"));if(!tx)return;const id=b.dataset.ins;
    const e1=await sb.from("internal_events").insert({order_id:id,text:`【${t("instruct")} ${me.full_name||me.email}】${tx}`,created_by:me.id});if(e1.error)return fail(e1.error);
    await sb.from("order_internal").update({next_action:tx}).eq("order_id",id);msg(t("instructed"),1)});
  document.querySelectorAll("[data-snz]").forEach(b=>b.onclick=async()=>{const d=new Date(Date.now()+864e5).toISOString().slice(0,10);
    const {error}=await sb.from("alerts").upsert({order_id:b.dataset.snz,snoozed_until:d,acknowledged_by:me.id,acknowledged_at:new Date().toISOString()});error?fail(error):(msg(t("snoozed_ok"),1),escalatePage())})}
const esc_=esc;

/* ---------- 通知设置 Settings（管理员） ---------- */
async function settingsPage(){ const [{data:st},{data:rl}]=await Promise.all([sb.from("settings").select("*"),sb.from("sla_rules").select("*").order("escalate_days")]);
  const S={};(st||[]).forEach(x=>S[x.key]=x.value);
  const F=(k,lbl,type)=>`<div><label>${lbl}</label><input type="${type||"text"}" id="s_${k}" value="${esc(S[k]||"")}" style="width:100%"></div>`;
  $("#body").innerHTML=`<p class="muted">${t("settings_hint")}</p><div class="card"><div class="grid">${F("feishu_webhook",t("set_hook"))}${F("resend_api_key",t("set_rk"),"password")}${F("notify_from",t("set_from"))}${F("app_url",t("set_url"))}
   <div><label>${t("set_cust")}</label><select id="s_customer_digest"><option value="on" ${S.customer_digest!=="off"?"selected":""}>${t("on")}</option><option value="off" ${S.customer_digest==="off"?"selected":""}>${t("off")}</option></select></div></div>
   <p class="row"><button class="btn p" id="s_save">${t("save")}</button><button class="btn g" id="s_t1">${t("test_int")}</button><button class="btn g" id="s_t2">${t("test_cust")}</button></p></div>
   <div class="card"><h3>${t("sla")}</h3><table><tr><th>${t("stage")}</th><th>${t("remind_days")}</th><th>${t("escalate_days")}</th></tr>${(rl||[]).map(r=>`<tr data-s="${esc(r.stage)}"><td>${esc(r.stage==="_blocked"?(lang=="zh"?"卡在某人手里（通用）":"Blocked on someone (general)"):stageLabel(r.stage))}<div class="muted">${esc(tz(r.note_zh,r.note_en))}</div></td><td><input type="number" class="rd" value="${r.remind_days}" style="width:70px"></td><td><input type="number" class="ed" value="${r.escalate_days}" style="width:70px"></td></tr>`).join("")}</table><p><button class="btn p" id="r_save">${t("save")}</button></p></div>`;
  $("#s_save").onclick=async()=>{const rows=["feishu_webhook","resend_api_key","notify_from","app_url","customer_digest"].map(k=>({key:k,value:$("#s_"+k).value.trim()||null}));const {error}=await sb.from("settings").upsert(rows);error?fail(error):msg(t("saved"),1)};
  $("#r_save").onclick=async()=>{for(const tr of document.querySelectorAll("tr[data-s]")){const {error}=await sb.from("sla_rules").update({remind_days:+tr.querySelector(".rd").value,escalate_days:+tr.querySelector(".ed").value}).eq("stage",tr.dataset.s);if(error)return fail(error)}msg(t("saved"),1)};
  $("#s_t1").onclick=async()=>{const {error}=await sb.rpc("send_digest_now",{p_audience:"internal"});error?fail(error):msg(t("test_sent"),1)};
  $("#s_t2").onclick=async()=>{const {error}=await sb.rpc("send_digest_now",{p_audience:"customers"});error?fail(error):msg(t("test_sent"),1)}}

/* ---------- CRM 对接 ---------- */
function parseCSV(txt){const rows=[];let r=[],f="",q=false;txt=txt.replace(/^﻿/,"");for(let k=0;k<txt.length;k++){const c=txt[k];
  if(q){if(c==='"'){if(txt[k+1]==='"'){f+='"';k++}else q=false}else f+=c}else if(c==='"')q=true;else if(c===","||c==="\t"){r.push(f);f=""}else if(c==="\n"||c==="\r"){if(c==="\r"&&txt[k+1]==="\n")k++;r.push(f);rows.push(r);r=[];f=""}else f+=c}
  if(f||r.length){r.push(f);rows.push(r)}return rows.filter(x=>x.some(y=>y.trim()))}
const HM={contract:["合同号","contract_no","contract","contract no"],customer:["客户","customer","company"],sales:["业务员","salesperson","sales"],date:["下单日期","order_date","order date","date"],code:["客户编号","customer_code","code"]};
const col=(h,k)=>h.findIndex(x=>HM[k].includes(x.trim().toLowerCase()));
function normDate(s){const m=String(s||"").match(/(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})/);return m?`${m[1]}-${m[2].padStart(2,"0")}-${m[3].padStart(2,"0")}`:null}
async function crmPage(){
  $("#body").innerHTML=`<div class="card"><h3>${t("crm_import")}</h3><p class="muted">${t("crm_import_hint")}</p><div class="grid"><div><label>${t("crm_default_stage")}</label><select id="i_st">${stageOpts("Delivered")}</select></div>
   <div><label>${t("crm_since")}</label><input type="date" id="i_since" value="2026-09-01"></div></div><p><input type="file" id="i_f" accept=".csv,.tsv,.txt"></p><div id="i_r"></div></div>
   <div class="card"><h3>${t("crm_export")}</h3><p class="muted">${t("crm_export_hint")}</p><button class="btn p" id="ex">${t("export_btn")}</button></div>`;
  $("#i_f").onchange=async e=>{const f=e.target.files[0];if(!f)return;const rows=parseCSV(await f.text());const h=rows[0];const ci=col(h,"contract"),cc=col(h,"customer");
   if(ci<0||cc<0)return msg("CSV 需要表头：合同号、客户 / header must include contract no. and customer");
   const si=col(h,"sales"),di=col(h,"date"),ki=col(h,"code");const since=$("#i_since").value;const {data:cs}=await sb.from("customers").select("*");const cmap={};(cs||[]).forEach(c=>cmap[c.name.toLowerCase()]=c);
   const {data:ex}=await sb.from("orders").select("contract_no");const have=new Set((ex||[]).map(x=>x.contract_no));let ok=0,sk=0;
   for(const r of rows.slice(1)){const ct=(r[ci]||"").trim(),cn=(r[cc]||"").trim();if(!ct||!cn)continue;const od=di>=0?normDate(r[di]):null;if(have.has(ct)||(since&&od&&od<since)){sk++;continue}
    let c=cmap[cn.toLowerCase()];if(!c){const {data:nc,error}=await sb.from("customers").insert({name:cn,crm_code:ki>=0?(r[ki]||"").trim()||null:null}).select().single();if(error){continue}c=nc;cmap[cn.toLowerCase()]=c}
    const {data:o,error}=await sb.from("orders").insert({customer_id:c.id,contract_no:ct,title_en:"(imported from CRM)",stage:$("#i_st").value,created_by:me.id,updated_by:me.id}).select().single();
    if(error){sk++;continue}await sb.from("order_internal").insert({order_id:o.id,salesperson:si>=0?(r[si]||"").trim()||null:null,order_date:od});have.add(ct);ok++}
   $("#i_r").innerHTML=`<div class="msg o">${t("imported")}: ${ok} · ${t("skipped")}: ${sk}</div>`};
  $("#ex").onclick=async()=>{const os=await fetchOrders();const H=["合同号 contract_no","客户 customer","PO","阶段 stage","交货方式 mode","工厂完成日 eta_complete","提货/到货日 eta_delivery","发货日 ship_date","快递单号 tracking","财务确认 finance_confirmed","向工厂下单 factory_ordered","卡在谁 blocked_by","闭环下一步 next","更新时间 updated_at"];
   const L=[H,...os.map(o=>{const i=o.order_internal||{};return [o.contract_no,o.customers&&o.customers.name,o.po_no,o.stage,o.delivery_mode,o.eta_complete,o.eta_delivery,o.ship_date,o.tracking_no,i.finance_confirmed_at,i.factory_ordered_at,i.blocked_by,t(nextStep(o,i).k),dfmt(o.updated_at)]})];
   const csv="﻿"+L.map(r=>r.map(v=>'"'+String(v==null?"":v).replace(/"/g,'""')+'"').join(",")).join("\r\n");
   const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download="order-progress-for-crm.csv";a.click()}}
/* ================= iOS 风格简化版 (v3) ================= */
const PUB=["Processing","In production","Ready","Shipped","Delivered"];
const pubIx=st=>({"Awaiting payment":0,"Payment confirmed":0,"Order placed with factory":0,"On hold":0,"In production":1,"Ready for pickup/shipment":2,"Shipped":3,"Delivered":4,"After-sales in progress":4})[st]??0;
const pubLbl=k=>t("p"+k);
function bar(ix,dark){return `<div class="bar">${PUB.map((x,k)=>`<i class="${k<ix?"d":k===ix?"c":""}"></i>`).join("")}</div><div class="barl">${PUB.map((x,k)=>`<span class="${k===ix?"c":""}">${pubLbl(k)}</span>`).join("")}</div>`}
function header(tabs){ if(me.role==="customer"||me.role==="pending")return `<header class="ios"><b>Soundbox</b><span class="sp"></span><button id="lo">${t("logout")}</button></header>`;
  return `<header class="ios"><b>Soundbox</b><span class="sp"></span><button id="mm">⋯</button></header><div id="menu" class="menu" hidden>${tabs||""}<button id="lg">${t("lang")}</button><button id="lo">${t("logout")}</button></div>`}
function bind(){const l=$("#lg");if(l)l.onclick=()=>setLang(lang=="zh"?"en":"zh");const o=$("#lo");if(o)o.onclick=async()=>{await sb.auth.signOut();me=null;showLogin()};
  const mm=$("#mm");if(mm)mm.onclick=()=>{const m=$("#menu");m.hidden=!m.hidden};
  document.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{tab=b.dataset.tab;sel=null;render()})}
const etaText=o=>{const d=o.eta_delivery||o.eta_complete;return d?`${t("est")} ${dfmt(d)}`:t("est_tbc")};

async function renderCustomer(){
  root.innerHTML=header()+`<main class="ios"><div id="msg"></div><h1 class="lt">${t("myorders")}</h1><div class="sub">${esc(cust?cust.name:"")}</div><div id="list"></div></main>`;bind();
  const {data:os,error}=await sb.from("orders").select("*").order("updated_at",{ascending:false}); if(error)return fail(error);
  const {data:ev}=await sb.from("order_events").select("*").order("event_date",{ascending:false});
  const by={};(ev||[]).forEach(e=>(by[e.order_id]=by[e.order_id]||[]).push(e));
  $("#list").innerHTML=(os||[]).map(o=>{const ix=pubIx(o.stage);
   return `<div class="oc"><div class="oh"><div><div class="ot">${esc(tz(o.title_zh,o.title_en))}</div><div class="os">${esc(o.po_no||"")} · ${esc(o.contract_no)}</div></div></div>
   <div class="big">${pubLbl(ix)}</div>${bar(ix)}
   <div class="meta">${ix<4?esc(etaText(o)):""}${o.tracking_no?` · ${esc(o.carrier||"Tracking")}: <b>${esc(o.tracking_no)}</b>`:""}</div>
   ${(o.customer_note_en||o.customer_note_zh)?`<div class="note">${esc(tz(o.customer_note_zh,o.customer_note_en))}</div>`:""}
   ${(by[o.id]||[]).length?`<details><summary>${t("updates")}</summary>${by[o.id].map(e=>`<div class="ue"><span>${dfmt(e.event_date)}</span> ${esc(tz(e.text_zh,e.text_en))}</div>`).join("")}</details>`:""}</div>`}).join("")||`<div class="oc">${t("nofound")}</div>`}

async function overview(){ let os; try{os=await fetchOrders()}catch(e){return fail(e)} cache.os=os;
  const {data:sk}=await sb.rpc("stuck_orders"); const SK={};(sk||[]).forEach(x=>SK[x.order_id]=x);
  const nEsc=(sk||[]).filter(x=>x.level==="escalate").length; const q=(cache.q||"").toLowerCase();
  const act=os.filter(o=>o.stage!=="Delivered"&&(!q||JSON.stringify([o.po_no,o.contract_no,o.title_en,o.title_zh,o.customers&&o.customers.name]).toLowerCase().includes(q)));
  const row=o=>{const ix=pubIx(o.stage),k=SK[o.id];return `<div class="row2" data-id="${o.id}"><span class="dot ${k?(k.level==="escalate"?"r":"y"):"g"}"></span>
   <div class="rm"><div class="ot">${esc(o.po_no||o.contract_no)} · ${esc(tz(o.title_zh,o.title_en))}</div><div class="os">${esc(o.customers&&o.customers.name)} · ${pubLbl(ix)}${o.stage==="Awaiting payment"?" · "+(lang=="zh"?"等付款":"awaiting payment"):""}</div>
   <div class="mini">${PUB.map((x,j)=>`<i class="${j<ix?"d":j===ix?"c":""}"></i>`).join("")}</div></div>
   <div class="rr">${k?`<span class="chip ${k.level==="escalate"?"r":"y"}">${k.days} ${t("days_unit")}</span>`:""}<span class="chev">›</span></div></div>`};
  $("#body").innerHTML=`<h1 class="lt">${t("overview")}</h1>${nEsc?`<div class="alert" data-tab="escalate">🔴 ${nEsc} ${t("need_attn")} ›</div>`:""}
   <input id="qs" class="search" placeholder="${t("search")}" value="${esc(cache.q||"")}"><div class="list">${act.map(row).join("")||`<div class="row2">${t("nofound")}</div>`}</div>`;
  $("#qs").oninput=e=>{cache.q=e.target.value;const p=e.target.selectionStart;overview().then(()=>{const n=$("#qs");n.focus();n.setSelectionRange(p,p)})};
  document.querySelectorAll(".row2[data-id]").forEach(r=>r.onclick=()=>{sel=r.dataset.id;render()});
  document.querySelectorAll(".alert[data-tab]").forEach(b=>b.onclick=()=>{tab="escalate";sel=null;render()})}

async function detail(id){ let o; try{const r=await sb.from("orders").select("*, customers(name), order_internal(*)").eq("id",id).single();if(r.error)throw r.error;o=r.data}catch(e){return fail(e)}
  const i=o.order_internal||{}; const {data:sk}=await sb.rpc("stuck_orders"); const k=(sk||[]).find(x=>x.order_id===id); const ix=pubIx(o.stage);
  $("#body").innerHTML=`<button class="back" id="bk">‹ ${t("back")}</button><h1 class="lt">${esc(o.po_no||o.contract_no)}</h1><div class="sub">${esc(tz(o.title_zh,o.title_en))} · ${esc(o.customers&&o.customers.name)}</div>
   <div class="oc"><div class="big">${pubLbl(ix)}</div>${bar(ix)}<div class="meta">${esc(etaText(o))}${o.tracking_no?` · ${esc(o.carrier||"")} <b>${esc(o.tracking_no)}</b>`:""}</div></div>
   ${k?`<div class="alert ${k.level==="escalate"?"":"y"}">${k.level==="escalate"?"🔴":"🟡"} ${t("stuck")} ${k.days} ${t("days_unit")} · ${esc(tz(k.note_zh,k.note_en))}${k.blocked_by?" · "+esc(k.blocked_by):""}</div>`:""}
   ${actionPanel(o,i)}
   <button class="link" id="more">${t("a_more")} ›</button>`;
  $("#bk").onclick=()=>{sel=null;render()}; $("#more").onclick=()=>detailFull(id); bindAction(o,id)}

init();
})();
