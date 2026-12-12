// 中英文对照。新增文字只需在这里加一行，界面自动支持两种语言。
window.T = {
 zh: {
  app:"订单进度系统", email:"邮箱", password:"密码", login:"登录", logout:"退出", forgot:"忘记密码？发送重置邮件",
  setpw:"设置密码", setpw_btn:"保存密码", pw_hint:"请设置一个至少 8 位的密码", sent:"已发送，请查收邮件", saved:"已保存",
  pending:"账号已创建，等待管理员分配权限。请联系管理员。",
  overview:"订单总览", neworder:"新建订单", customers:"客户", users:"用户", crm:"CRM 对接", myorders:"我的订单",
  all_customers:"全部客户", search:"搜索 PO / 合同号 / 内容", only_alert:"只看红黄", count:"个订单",
  flag:"状态灯", customer:"客户", po:"PO 号（客户）", contract:"合同号（工厂）", content:"内容", stage:"阶段",
  blocked:"卡在谁手里", next:"下一步", next_date:"下一步日期", eta_c:"预计完成", eta_d:"预计到客户", updated:"更新", owner:"负责人",
  tracking:"快递单号", detail:"订单详情", back:"返回", timeline:"时间线", internal_only:"仅内部",
  update:"更新进度", update_hint:"发布后：客户立即看到“给客户的说明”，“内部备注”只有同事和老板能看到",
  note_en:"给客户的说明（英文）", note_zh:"给客户的说明（中文，可选）", note_int:"内部备注（客户看不到）",
  event_date:"节点日期", publish:"发布更新", save:"保存", create:"创建订单", title_en:"内容（英文）", title_zh:"内容（中文）",
  need_en:"请至少填写英文说明或内部备注", need_fields:"请填写客户、合同号和英文内容", dup:"这个合同号已经存在",
  red:"红：该做的没做（没下工厂单/没交期/已过期/缺单号/暂停）", yellow:"黄：在等别人（客户水单、财务、工厂、客户提货）", green:"绿：正常", grey:"灰：已完成",
  add_customer:"添加客户", cust_name:"客户名称", crm_code:"CRM 客户编号（如 SBX020）", add:"添加",
  role:"角色", assign_cust:"所属客户", users_hint:"新账号先在 Supabase 后台邀请，再到这里分配角色。pending 表示还没分配。",
  r_admin:"管理员/老板", r_staff:"同事", r_customer:"客户", r_pending:"待分配",
  crm_title:"与 CRM（订单汇总）对接", crm_import:"导入 CRM 订单", crm_import_hint:"在 CRM 导出 CSV（含表头：合同号、客户、业务员、下单日期、客户编号），选择文件。已存在的合同号会跳过，只补缺的。",
  crm_default_stage:"导入订单的初始阶段（历史订单选“已送达”，避免出现红灯）", crm_since:"只导入下单日期不早于", choose:"选择 CSV 文件", imported:"已导入", skipped:"已跳过（已存在）",
  crm_export:"导出进度给 CRM", crm_export_hint:"导出合同号 + 阶段 + 预计日期 + 单号，可复制回 CRM 表格的进度列。", export_btn:"下载 CSV",
  nofound:"没有数据", confirm_del:"确定删除？", lang:"EN", err:"出错了：", no_cust:"请先添加客户",
  step_pi:"① PI 已发客户", step_slip:"② 收到客户水单", step_fin:"② 财务确认到账", step_fo:"③ 向工厂下单", step_fc:"③ 工厂回复交期", step_ship:"④ 发货/提货 + 单号", step_done:"送达",
  mode:"交货方式", factory_ready:"工厂完成日（工厂给的交货日期）", ship_date:"发货/提货日", carrier:"承运方", delivered_date:"送达日",
  pi_sent:"PI 发出日", slip_at:"收到水单日", fin_at:"财务确认到账日", fo_at:"向工厂下单日", fc_at:"工厂回复交期日",
  loop:"闭环检查", loop_hint:"按顺序填：缺哪一步，系统就在总览里标红并提示下一步该做什么", need:"下一步必须做",
  n_done:"已完成", n_hold:"暂停：写明原因并当天上报老板", n_slip:"等客户付款并拿水单", n_slip_chase:"PI 发出超过 3 天仍无水单，催客户", n_fin:"水单已收到，等财务确认到账",
  n_order:"付款已确认：今天就向工厂下单", n_order_late:"付款已确认超过 1 天还没下工厂单！", n_commit:"向工厂要交货日期", n_commit_late:"下单超过 2 天工厂还没回交期，催工厂！",
  n_setmode:"选择交货方式并填工厂完成日、提货/到货日", n_prod:"等工厂完成", n_prod_late:"已过工厂交期，问工厂进度", n_ready_pick:"通知客户提货日期，确认 CI/PL 已发", n_ready_ship:"安排发货，并把单号给客户", n_ship_trk:"已发货但缺 tracking number，补上并通知客户",
  n_transit:"在途，等送达", n_transit_late:"已过预计送达日，查物流", n_after:"售后跟进中", n_set_stage:"已满足条件，请把阶段更新到下一步",
  step_chip:"当前"
 },
 en: {
  app:"Order Tracker", email:"Email", password:"Password", login:"Log in", logout:"Log out", forgot:"Forgot password? Send reset email",
  setpw:"Set password", setpw_btn:"Save password", pw_hint:"Please set a password (at least 8 characters)", sent:"Sent. Please check your email.", saved:"Saved",
  pending:"Your account has been created and is waiting for an administrator to grant access.",
  overview:"Overview", neworder:"New order", customers:"Customers", users:"Users", crm:"CRM sync", myorders:"My orders",
  all_customers:"All customers", search:"Search PO / contract / item", only_alert:"Red/yellow only", count:"orders",
  flag:"Status", customer:"Customer", po:"PO No.", contract:"Contract No.", content:"Items", stage:"Stage",
  blocked:"Blocked by", next:"Next step", next_date:"Next date", eta_c:"Est. completion", eta_d:"Est. delivery", updated:"Updated", owner:"Owner",
  tracking:"Tracking No.", detail:"Order detail", back:"Back", timeline:"Timeline", internal_only:"Internal only",
  update:"Post update", update_hint:"After publishing, the customer sees the customer note immediately; the internal note is visible to staff only.",
  note_en:"Customer note (English)", note_zh:"Customer note (Chinese, optional)", note_int:"Internal note (hidden from customer)",
  event_date:"Event date", publish:"Publish update", save:"Save", create:"Create order", title_en:"Items (English)", title_zh:"Items (Chinese)",
  need_en:"Enter an English note or an internal note", need_fields:"Customer, contract no. and English items are required", dup:"This contract number already exists",
  red:"Red: a required step is missing or overdue (no factory order / date / tracking, on hold)", yellow:"Yellow: waiting on someone else (customer slip, finance, factory, customer pickup)", green:"Green: on track", grey:"Grey: completed",
  add_customer:"Add customer", cust_name:"Customer name", crm_code:"CRM customer code (e.g. SBX020)", add:"Add",
  role:"Role", assign_cust:"Customer", users_hint:"Invite new accounts in the Supabase dashboard, then assign a role here. “pending” = not assigned yet.",
  r_admin:"Admin / Boss", r_staff:"Staff", r_customer:"Customer", r_pending:"Pending",
  crm_title:"CRM (Order Summary) sync", crm_import:"Import orders from CRM", crm_import_hint:"Export a CSV from the CRM (with headers: contract no., customer, salesperson, order date, customer code) and choose the file. Existing contract numbers are skipped.",
  crm_default_stage:"Initial stage for imported orders (use “Delivered” for past orders to avoid red flags)", crm_since:"Only import orders dated on/after", choose:"Choose CSV file", imported:"Imported", skipped:"Skipped (already exist)",
  crm_export:"Export progress for CRM", crm_export_hint:"Exports contract no. + stage + ETAs + tracking, to paste back into the CRM sheet.", export_btn:"Download CSV",
  nofound:"No data", confirm_del:"Delete?", lang:"中文", err:"Error: ", no_cust:"Add a customer first",
  step_pi:"① PI sent", step_slip:"② Payment slip received", step_fin:"② Finance confirmed", step_fo:"③ Ordered from factory", step_fc:"③ Factory date confirmed", step_ship:"④ Shipped + tracking", step_done:"Delivered",
  mode:"Delivery mode", factory_ready:"Factory ready date (committed by factory)", ship_date:"Ship / pickup date", carrier:"Carrier", delivered_date:"Delivered date",
  pi_sent:"PI sent date", slip_at:"Slip received date", fin_at:"Finance confirmed date", fo_at:"Factory ordered date", fc_at:"Factory replied date",
  loop:"Closed-loop checklist", loop_hint:"Fill in order. Any missing step turns the order red in the overview and says what to do next.", need:"Next required action",
  n_done:"Completed", n_hold:"On hold: write the reason and report to the boss today", n_slip:"Waiting for customer payment and slip", n_slip_chase:"PI sent 3+ days ago and no slip yet — chase the customer", n_fin:"Slip received — waiting for finance to confirm the money",
  n_order:"Payment confirmed: place the factory order today", n_order_late:"Payment confirmed 1+ day ago and still no factory order!", n_commit:"Get the delivery date from the factory", n_commit_late:"Ordered 2+ days ago and no delivery date from the factory — chase!",
  n_setmode:"Select delivery mode and enter factory ready date and pickup/arrival date", n_prod:"Waiting for the factory to finish", n_prod_late:"Factory date has passed — ask the factory for status", n_ready_pick:"Tell the customer the pickup date; confirm CI/PL sent", n_ready_ship:"Arrange shipment and give the tracking number to the customer", n_ship_trk:"Shipped but no tracking number — add it and notify the customer",
  n_transit:"In transit, waiting for delivery", n_transit_late:"Past est. delivery date — check logistics", n_after:"After-sales in progress", n_set_stage:"Conditions met — move the stage to the next step",
  step_chip:"Current"
 }
};
window.STAGES = [
 ["Awaiting payment","① 报价已发，等待付款","① Quote sent – awaiting payment"],
 ["Payment confirmed","② 付款已确认（水单+到账）","② Payment confirmed"],
 ["Order placed with factory","③ 已向工厂下单，等交期","③ Order placed with factory"],
 ["In production","③ 工厂已确认交期，生产中","③ In production"],
 ["Ready for pickup/shipment","④ 生产完成，待提货/发货","④ Ready for pickup / shipment"],
 ["Shipped","④ 已发货/已提货","④ Shipped / picked up"],
 ["Delivered","已送达","Delivered"],
 ["After-sales in progress","售后处理中","After-sales in progress"],
 ["On hold","暂停/卡住","On hold"]
];
window.MODES = [
 ["china_pickup","中国提货（EXW）","China pickup (EXW)"],
 ["dhl","快递直送（DHL 等）","Courier (DHL etc.)"],
 ["na_warehouse","送到北美仓库","Delivery to North America warehouse"]
];
// 客户看到的日期名称，随交货方式变化
window.ETA_LABEL = {
 china_pickup:{zh:"中国提货日",en:"Pickup date (China)"},
 dhl:{zh:"预计送达日",en:"Est. delivery date"},
 na_warehouse:{zh:"到北美仓日期",en:"Arrival at North America warehouse"},
 none:{zh:"预计提货/到货日",en:"Est. pickup / delivery"}
};
