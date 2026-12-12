// DEMO ONLY: fictional data, no real customers. 角色切换：?role=staff / admin / customer
const ROLE=(location.search.match(/role=(\w+)/)||[])[1]||"admin";
const iso=n=>new Date(Date.now()-n*864e5).toISOString().slice(0,10);
const C=[{id:"c1",name:"Demo Customer Inc.",crm_code:"DEMO01"}];
const mk=(id,po,ct,te,tz,st,mode,ec,ed,ship,trk,ne,nz,upd,i)=>({id,customer_id:"c1",contract_no:ct,po_no:po,title_en:te,title_zh:tz,stage:st,delivery_mode:mode,eta_complete:ec,eta_delivery:ed,ship_date:ship,tracking_no:trk,carrier:trk?"DHL":null,customer_note_en:ne,customer_note_zh:nz,updated_at:upd,stage_changed_at:upd,customers:{name:"Demo Customer Inc."},order_internal:i});
const O=[
 mk("o1","PO-A101","2026DEMO001A","Replacement door + gasket","替换门 + 胶条","In production","dhl",iso(-11),iso(-19),null,null,"Replacement door is in production.","替换门生产中。",iso(1),{owner:"Harry",slip_received_at:iso(30),finance_confirmed_at:iso(30),factory_ordered_at:iso(25),factory_committed_at:iso(23),blocked_by:null,next_action:"Ship on the factory date"}),
 mk("o2","PO-A102","2026DEMO002A","Door, gasket and hinges","门、胶条、合页","Payment confirmed",null,null,null,null,null,"We are sourcing the door lock.","正在采购门锁。",iso(27),{owner:"Harry",slip_received_at:iso(28),finance_confirmed_at:iso(27),blocked_by:"Factory",blocked_since:iso(4),next_action:"Place new purchase order"}),
 mk("o3","PO-A103","2026DEMO003A","SR-M with furniture","SR-M 含家具","Ready for pickup/shipment","china_pickup",iso(3),iso(-4),null,null,"Ready for pickup.","已完成，待提货。",iso(3),{owner:"Liz",slip_received_at:iso(40),finance_confirmed_at:iso(40),factory_ordered_at:iso(39),factory_committed_at:iso(37),next_action:"Confirm pickup with customer's forwarder"}),
 mk("o4","PO-A104","2026DEMO004A","Parts order","配件订单","Awaiting payment",null,null,null,null,null,"Quote sent, waiting for payment.","报价已发，等待付款。",iso(2),{owner:"Liz",pi_sent_date:iso(2)}),
 mk("o5","PO-A100","2026DEMO000A","Accessories","配件","Shipped","dhl",iso(10),iso(-2),iso(8),"1234567890","Shipped by DHL.","DHL 已发货。",iso(8),{owner:"Harry",slip_received_at:iso(50),finance_confirmed_at:iso(50),factory_ordered_at:iso(48),factory_committed_at:iso(46)})];
const EV=[{order_id:"o1",event_date:iso(30),text_en:"Payment received",text_zh:"已收到付款",status:"done"},{order_id:"o1",event_date:iso(1),text_en:"In production",text_zh:"生产中",status:"now"},{order_id:"o1",event_date:iso(-11),text_en:"Estimated completion",text_zh:"预计完成",status:"next"}];
const IE=[{order_id:"o2",event_date:iso(4),text:"内部演示：工厂回复门锁已停产，需要找替代方案"}];
const profile={id:"u1",email:"demo@example.com",full_name:ROLE==="customer"?"Demo Buyer":"Demo User",role:ROLE==="staff"?"staff":ROLE==="customer"?"customer":"admin",customer_id:ROLE==="customer"?"c1":null};
const SLA=[{stage:"_blocked",remind_days:2,escalate_days:3,note_zh:"卡在某人手里",note_en:"Blocked on someone"},{stage:"Payment confirmed",remind_days:1,escalate_days:2,note_zh:"付款已确认，必须下工厂单",note_en:"Payment confirmed — place the factory order"}];
function q(table){let rows=({orders:O,customers:C,profiles:[profile],order_events:EV,internal_events:IE,sla_rules:SLA,settings:[],alerts:[]})[table]||[];let single=false;
 const ch={select(){return ch},order(){return ch},eq(k,v){rows=rows.filter(r=>r[k]===v);return ch},single(){single=true;return ch},insert(){return ch},update(){return ch},upsert(){return ch},
 then(res){res({data:single?rows[0]:rows,error:null})}};return ch}
const STUCK=[{order_id:"o2",po_no:"PO-A102",contract_no:"2026DEMO002A",customer:"Demo Customer Inc.",stage:"Payment confirmed",owner:"Harry",blocked_by:"Factory",days_stage:27,days_blocked:4,days:27,level:"escalate",note_zh:"付款已确认，必须下工厂单",note_en:"Payment confirmed — place the factory order",snoozed_until:null},
 {order_id:"o3",po_no:"PO-A103",contract_no:"2026DEMO003A",customer:"Demo Customer Inc.",stage:"Ready for pickup/shipment",owner:"Liz",blocked_by:null,days_stage:3,days_blocked:null,days:3,level:"remind",note_zh:"生产完成后迟迟没有发货/提货",note_en:"Ready but not picked up",snoozed_until:null}];
window.supabase={createClient:()=>({auth:{onAuthStateChange(){},getSession:async()=>({data:{session:{}}}),getUser:async()=>({data:{user:{id:"u1"}}}),signOut:async()=>{}},from:q,
 rpc:async(n,a)=>{
  if(n==="stuck_orders")return {data:STUCK,error:null};
  if(n==="post_update"){const p=a.p,o=O.find(x=>x.id===a.p_order),i=o.order_internal;
   for(const k of ["stage","delivery_mode","eta_complete","eta_delivery","ship_date","carrier","delivered_date"])if(p[k])o[k]=p[k];
   if(p.tracking)o.tracking_no=p.tracking; if(p.note_en)o.customer_note_en=p.note_en;
   for(const k of ["pi_sent_date","slip_received_at","finance_confirmed_at","factory_ordered_at","factory_committed_at"])if(p[k])i[k]=p[k];
   if("blocked_by" in p)i.blocked_by=p.blocked_by||null;
   o.updated_at=new Date().toISOString();
   const bad=(o.stage==="In production"&&(!o.delivery_mode||!o.eta_complete||!o.eta_delivery))?"闸门/Gate ③: 请选交货方式并填工厂完成日 / select delivery mode and factory ready date":(o.stage==="Shipped"&&o.delivery_mode!=="china_pickup"&&!o.tracking_no)?"闸门/Gate ④: 快递需要 tracking number / courier needs a tracking number":null;
   if(bad){return {error:{message:bad}}}
   EV.push({order_id:o.id,event_date:p.event_date,text_en:p.note_en||o.stage,text_zh:p.note_en||o.stage,status:"done"});
   const s=STUCK.findIndex(x=>x.order_id===o.id); if(s>=0)STUCK.splice(s,1);
   return {error:null}}
  return {error:{message:"演示版：不会真的保存 / Demo only — nothing is saved"}}}})};
window.APP_CONFIG={SUPABASE_URL:"http://demo",SUPABASE_ANON_KEY:"demo"};
