
const STORE_KEY = "badep_solution_v1";

const seed = {
  tasks: [
    {id:"t1", title:"Fechar planilha financeira de agosto", priority:"alta", origin:"Criada manualmente", done:false},
    {id:"t2", title:"Responder e-mail do contador", priority:"media", origin:"Via e-mail diário", done:false},
    {id:"t3", title:"Revisar contrato do fornecedor", priority:"media", origin:"Criada manualmente", done:false},
    {id:"t4", title:"Organizar recibos do mês", priority:"baixa", origin:"Criada manualmente", done:false},
    {id:"t5", title:"Confirmar reunião de amanhã", priority:"baixa", origin:"Concluída pelo e-mail às 09:41", done:true}
  ],
  events: [
    {id:"e1", date:"2026-08-24", time:"09:00", title:"Reunião com fornecedor", desc:"Alinhamento de pedido mensal", link:""},
    {id:"e2", date:"2026-08-24", time:"13:30", title:"Envio da proposta comercial", desc:"Cliente: Studio Lima", link:""},
    {id:"e3", date:"2026-08-24", time:"17:00", title:"Corte de cabelo", desc:"Salão Bella — Centro", link:""}
  ],
  documents: [
    {id:"d1", name:"Fluxo de Caixa - Ago", date:"Criado hoje às 08:41", cat:"financeiro"},
    {id:"d2", name:"Orçamento 2027", date:"Criado 19/08", cat:"financeiro"},
    {id:"d3", name:"Notas Fiscais - Julho", date:"Criado 12/08", cat:"financeiro"},
    {id:"d4", name:"Proposta Studio Lima", date:"Criado ontem às 16:12", cat:"contratos"},
    {id:"d5", name:"Contrato Fornecedor XP", date:"Criado 15/08", cat:"contratos"},
    {id:"d6", name:"Planejamento 3º Trim.", date:"Criado 20/08", cat:"projetos"},
    {id:"d7", name:"Cronograma de obra", date:"Criado 11/08", cat:"projetos"},
    {id:"d8", name:"Lista de convidados", date:"Criado 08/08", cat:"outros"}
  ],
  settings: {daily:true, sendTime:"00:00", reminder:"09:30"}
};

function load(){
  try {
    const raw = localStorage.getItem(STORE_KEY);
    return raw ? JSON.parse(raw) : structuredClone(seed);
  } catch(e) { return structuredClone(seed); }
}
function save(data){ localStorage.setItem(STORE_KEY, JSON.stringify(data)); }
function uid(prefix){ return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2,6); }
function esc(s){ return String(s ?? "").replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c])); }
function fmtDate(d){ return new Intl.DateTimeFormat("pt-BR",{weekday:"long",day:"2-digit",month:"long"}).format(d); }
function icon(type){
  const map = {
    home:'<svg viewBox="0 0 24 24"><path d="M3 12l9-9 9 9M5 10v10h14V10"/></svg>',
    calendar:'<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M8 2v4M16 2v4M3 10h18"/></svg>',
    docs:'<svg viewBox="0 0 24 24"><path d="M3 7l3-4h6l3 4h6v12H3z"/></svg>',
    task:'<svg viewBox="0 0 24 24"><path d="M9 11l3 3L22 4M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>',
    bell:'<svg viewBox="0 0 24 24"><path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 01-3.4 0"/></svg>'
  };
  return map[type];
}
function sidebar(active){
  return `<aside class="sidebar">
    <a href="index.html" class="brand"><div class="brand-icon">B</div><div class="brand-text"><div class="name">BADEP</div><div class="sub">SOLUTION</div></div></a>
    <nav>
      <a href="index.html" class="nav-item ${active==='home'?'active':''}">${icon('home')}Hoje</a>
      <a href="agenda.html" class="nav-item ${active==='calendar'?'active':''}">${icon('calendar')}Agenda</a>
      <a href="documentos.html" class="nav-item ${active==='docs'?'active':''}">${icon('docs')}Documentos</a>
      <a href="tarefas.html" class="nav-item ${active==='task'?'active':''}">${icon('task')}Tarefas</a>
      <a href="notificacoes.html" class="nav-item ${active==='bell'?'active':''}">${icon('bell')}Notificações</a>
    </nav>
    <div class="connect-box"><b>Conecte suas contas</b>O sistema está pronto para receber integrações OAuth com e-mail, calendário e Drive.<button onclick="showInfo('Integrações externas exigem uma conta OAuth e um backend seguro. Nesta versão, os dados funcionam localmente no navegador.')">Ver detalhes</button></div>
  </aside>`;
}
function layout(active, title, subtitle, body, actions=""){
  return `${sidebar(active)}<div class="main"><div class="topbar"><div class="greeting"><h1>${title}</h1><p>${subtitle}</p></div><div class="top-actions">${actions}<div class="avatar">AN</div></div></div><div class="content">${body}</div></div>`;
}
function shell(active,title,subtitle,body,actions=""){
  document.body.innerHTML = layout(active,title,subtitle,body,actions);
}
function showInfo(msg){ alert(msg); }
function modal(title, fields, onSubmit){
  const m=document.createElement("div"); m.className="modal-backdrop";
  m.innerHTML=`<div class="modal"><div class="modal-head"><h2>${title}</h2><button class="close" aria-label="Fechar">×</button></div><form>${fields}<div class="modal-actions"><button type="button" class="ghost-btn close">Cancelar</button><button class="primary-btn" type="submit">Salvar</button></div></form></div>`;
  document.body.appendChild(m);
  m.querySelectorAll(".close").forEach(b=>b.onclick=()=>m.remove());
  m.querySelector("form").onsubmit=e=>{e.preventDefault(); onSubmit(new FormData(e.target)); m.remove();};
  m.onclick=e=>{if(e.target===m)m.remove()};
}

function renderHome(){
  const data=load(), today="2026-08-24";
  const events=data.events.filter(e=>e.date===today).sort((a,b)=>a.time.localeCompare(b.time));
  const pending=data.tasks.filter(t=>!t.done);
  const recent=data.documents.slice(-3).reverse();
  const body=`
  <div class="day-strip" id="dayStrip"></div>
  <div class="grid-2">
    <div class="card"><h2>Agenda de hoje <span class="count">${events.length} compromissos</span></h2>
      ${events.length?events.map(e=>eventHtml(e)).join(""):'<div class="empty">Nenhum compromisso para hoje.</div>'}
    </div>
    <div class="card"><h2>Tarefas de hoje <span class="count">${pending.length} pendentes</span></h2>
      ${pending.slice(0,4).map(t=>taskCompact(t)).join("")}
    </div>
  </div>
  <div class="card" style="margin-bottom:24px"><h2>Documentos recentes <span class="count">Organizados no sistema</span></h2>
    <div class="docs-row">${recent.map(d=>docCompact(d)).join("")}</div>
  </div>
  <div class="card email-preview"><div class="left"><h2 style="margin-bottom:6px">E-mail diário</h2><p>Próximo envio: ${data.settings.sendTime}, com lembrete às ${data.settings.reminder} para o que ainda estiver pendente.</p></div><a class="config-link" href="notificacoes.html">Configurar horário →</a></div>`;
  shell("home","Bom dia, Ana","Segunda-feira, 24 de agosto",body);
  renderDayStrip();
  bindCommon();
}
function renderDayStrip(){
  const el=document.getElementById("dayStrip"); if(!el)return;
  const days=[]; const d=new Date("2026-08-20T12:00:00");
  for(let i=0;i<9;i++){const x=new Date(d);x.setDate(d.getDate()+i);days.push(x);}
  el.innerHTML=days.map(x=>`<div class="day-capsule ${x.getDate()===24?'active':''}"><div class="dow">${x.toLocaleDateString("pt-BR",{weekday:"short"}).replace(".","")}</div><div class="dom">${x.getDate()}</div></div>`).join("");
  el.querySelectorAll(".day-capsule").forEach(x=>x.onclick=()=>{el.querySelectorAll(".day-capsule").forEach(y=>y.classList.remove("active"));x.classList.add("active")});
}
function eventHtml(e){return `<div class="agenda-item"><div class="agenda-time">${esc(e.time)}</div><div class="agenda-info"><div class="title">${esc(e.title)}</div><div class="desc">${esc(e.desc)}</div>${e.link?`<a class="link-pill" href="${esc(e.link)}" target="_blank">Abrir link</a>`:""}</div></div>`}
function taskCompact(t){return `<div class="task-item"><input type="checkbox" data-task="${t.id}" ${t.done?"checked":""}><div><div class="task-title">${esc(t.title)}</div><span class="tag ${t.priority}">${t.priority[0].toUpperCase()+t.priority.slice(1)}</span></div></div>`}
function docCompact(d){return `<div class="doc-card"><div class="doc-icon">▤</div><div class="doc-name">${esc(d.name)}</div><div class="doc-sub">${esc(d.date)}</div><span class="doc-chip">${catLabel(d.cat)}</span></div>`}
function catLabel(c){return ({financeiro:"Financeiro",contratos:"Contratos",projetos:"Projetos",outros:"Outros"}[c]||c)}
function bindCommon(){
  document.querySelectorAll("[data-task]").forEach(cb=>cb.onchange=()=>{const d=load();const t=d.tasks.find(x=>x.id===cb.dataset.task);if(t){t.done=cb.checked;save(d);renderHome();}});
}

function renderAgenda(year=2026,month=7,selected=24){
  const data=load(), monthName=new Intl.DateTimeFormat("pt-BR",{month:"long",year:"numeric"}).format(new Date(year,month,1));
  const first=new Date(year,month,1), last=new Date(year,month+1,0);
  const start=first.getDay(), cells=[];
  for(let i=0;i<start;i++)cells.push(`<div class="cal-day muted"></div>`);
  for(let day=1;day<=last.getDate();day++){
    const ds=`${year}-${String(month+1).padStart(2,"0")}-${String(day).padStart(2,"0")}`;
    const has=data.events.some(e=>e.date===ds);
    cells.push(`<div class="cal-day ${day===selected?'selected':''} ${day===24&&month===7?'today':''}" data-day="${day}"><span>${day}</span>${has?'<span class="cal-dot"></span>':''}</div>`);
  }
  while(cells.length%7)cells.push(`<div class="cal-day muted"></div>`);
  const ds=`${year}-${String(month+1).padStart(2,"0")}-${String(selected).padStart(2,"0")}`;
  const events=data.events.filter(e=>e.date===ds).sort((a,b)=>a.time.localeCompare(b.time));
  const body=`<div class="calendar-wrap"><div class="card"><div class="month-nav"><h2>${monthName[0].toUpperCase()+monthName.slice(1)}</h2><div class="arrows"><button class="icon-btn" id="prev">‹</button><button class="icon-btn" id="next">›</button></div></div><div class="calendar-grid"><div class="cal-dow">Dom</div><div class="cal-dow">Seg</div><div class="cal-dow">Ter</div><div class="cal-dow">Qua</div><div class="cal-dow">Qui</div><div class="cal-dow">Sex</div><div class="cal-dow">Sáb</div>${cells.join("")}</div></div><div class="card"><h2>Dia ${selected} de ${new Intl.DateTimeFormat("pt-BR",{month:"long"}).format(new Date(year,month,1))} <span class="count">${events.length} compromissos</span></h2>${events.length?events.map(eventHtml).join(""):'<div class="empty">Nenhum compromisso neste dia.</div>'}</div></div>`;
  shell("calendar","Agenda","Veja e gerencie seus compromissos",body,`<button class="primary-btn" id="newEvent">+ Novo compromisso</button>`);
  document.querySelectorAll(".cal-day[data-day]").forEach(el=>el.onclick=()=>renderAgenda(year,month,+el.dataset.day));
  document.getElementById("prev").onclick=()=>renderAgenda(month===0?year-1:year,month===0?11:month-1,1);
  document.getElementById("next").onclick=()=>renderAgenda(month===11?year+1:year,month===11?0:month+1,1);
  document.getElementById("newEvent").onclick=newEvent;
}
function newEvent(){
  modal("Novo compromisso",`<label>Data<input name="date" type="date" value="2026-08-24" required></label><label>Horário<input name="time" type="time" required></label><label>Título<input name="title" required></label><label>Descrição<input name="desc"></label><label>Link (opcional)<input name="link" type="url"></label>`,fd=>{const d=load();d.events.push({id:uid("e"),date:fd.get("date"),time:fd.get("time"),title:fd.get("title"),desc:fd.get("desc"),link:fd.get("link")});save(d);renderAgenda(2026,7,24);});
}

function renderTasks(){
  const d=load(), pending=d.tasks.filter(t=>!t.done), done=d.tasks.filter(t=>t.done);
  const body=`<div class="chip-row"><div class="chip active" data-filter="todas">Todas</div><div class="chip" data-filter="alta">Alta</div><div class="chip" data-filter="media">Média</div><div class="chip" data-filter="baixa">Baixa</div></div>
  <div class="card"><h2>Pendentes <span class="count">${pending.length}</span></h2><div id="pendingList">${pending.map(taskRow).join("")}</div></div>
  <div class="card" style="margin-top:20px"><h2>Concluídas <span class="count">${done.length}</span></h2><div id="doneList">${done.map(taskRow).join("")||'<div class="empty">Nenhuma tarefa concluída.</div>'}</div></div>`;
  shell("task","Tarefas",`${pending.length} pendentes, ${done.length} concluídas`,body,`<button class="primary-btn" id="newTask">+ Nova tarefa</button>`);
  document.querySelectorAll(".chip").forEach(c=>c.onclick=()=>{document.querySelectorAll(".chip").forEach(x=>x.classList.remove("active"));c.classList.add("active");const f=c.dataset.filter;document.querySelectorAll(".task-row").forEach(r=>r.style.display=f==="todas"||r.dataset.priority===f?"":"none")});
  document.querySelectorAll(".task-check").forEach(c=>c.onchange=()=>toggleTask(c.dataset.id,c.checked));
  document.getElementById("newTask").onclick=newTask;
}
function taskRow(t){return `<div class="task-row" data-priority="${t.priority}"><input class="task-check" data-id="${t.id}" type="checkbox" ${t.done?"checked":""}><div style="flex:1"><div class="task-title" ${t.done?'style="text-decoration:line-through;color:var(--muted)"':''}>${esc(t.title)}</div><div class="task-meta"><span class="tag ${t.priority}">${t.priority[0].toUpperCase()+t.priority.slice(1)}</span><span class="origin-tag">${esc(t.origin)}</span></div></div><button class="delete-btn" data-delete-task="${t.id}" title="Excluir">Excluir</button></div>`}
function toggleTask(id,done){const d=load(),t=d.tasks.find(x=>x.id===id);if(t)t.done=done;save(d);renderTasks();}
function newTask(){modal("Nova tarefa",`<label>Título<input name="title" required></label><label>Prioridade<select name="priority"><option value="alta">Alta</option><option value="media" selected>Média</option><option value="baixa">Baixa</option></select></label>`,fd=>{const d=load();d.tasks.push({id:uid("t"),title:fd.get("title"),priority:fd.get("priority"),origin:"Criada manualmente",done:false});save(d);renderTasks();});}

function renderDocs(){
  const d=load();
  const body=`<div class="chip-row"><div class="chip active" data-filter="todos">Todos · ${d.documents.length}</div><div class="chip" data-filter="financeiro">Financeiro</div><div class="chip" data-filter="contratos">Contratos</div><div class="chip" data-filter="projetos">Projetos</div><div class="chip" data-filter="outros">Outros</div></div>
  <div class="doc-grid">${d.documents.map(docCard).join("")}</div>`;
  shell("docs","Documentos","Organize seus documentos por categoria",body,`<button class="primary-btn" id="newDoc">+ Novo documento</button>`);
  document.querySelectorAll(".chip").forEach(c=>c.onclick=()=>{document.querySelectorAll(".chip").forEach(x=>x.classList.remove("active"));c.classList.add("active");const f=c.dataset.filter;document.querySelectorAll(".doc-card-lg").forEach(r=>r.style.display=f==="todos"||r.dataset.cat===f?"":"none")});
  document.getElementById("newDoc").onclick=newDoc;
}
function docCard(d){return `<div class="doc-card-lg" data-cat="${d.cat}"><div class="doc-icon">▤</div><div class="doc-name">${esc(d.name)}</div><div class="doc-sub">${esc(d.date)}</div><button class="doc-chip">${catLabel(d.cat)}</button><button class="doc-edit" data-del-doc="${d.id}">Excluir</button></div>`}
function newDoc(){modal("Novo documento",`<label>Nome<input name="name" required></label><label>Categoria<select name="cat"><option value="financeiro">Financeiro</option><option value="contratos">Contratos</option><option value="projetos">Projetos</option><option value="outros">Outros</option></select></label>`,fd=>{const d=load();d.documents.push({id:uid("d"),name:fd.get("name"),date:"Criado agora",cat:fd.get("cat")});save(d);renderDocs();});}

function renderNotifications(){
  const d=load();
  const body=`<div class="card" style="margin-bottom:20px"><h2>E-mail diário</h2>
    <div class="settings-row"><div><div class="label">Ativar e-mail diário</div><div class="desc">Resumo da agenda e tarefas do dia</div></div><label class="toggle"><input id="daily" type="checkbox" ${d.settings.daily?'checked':''}><span class="slider"></span></label></div>
    <div class="settings-row"><div><div class="label">Horário de envio</div><div class="desc">Escolha quando o resumo deve ser preparado</div></div><input id="sendTime" class="time-input" type="time" value="${d.settings.sendTime}"></div>
    <div class="settings-row"><div><div class="label">Lembrete de reforço</div><div class="desc">Reenvia o que ainda está pendente</div></div><input id="reminder" class="time-input" type="time" value="${d.settings.reminder}"></div>
  </div>
  <div class="card" style="margin-bottom:20px"><h2>Contas conectadas</h2>
    <div class="account-row"><div class="account-info"><div class="account-icon">G</div><div><div class="label" style="font-size:13.5px">Google</div><div class="desc">Pronto para integração com Calendário, Gmail e Drive</div></div></div><button class="ghost-btn" onclick="showInfo('A conexão real exige OAuth 2.0 e um backend. Esta versão não envia dados para serviços externos.')">Configurar</button></div>
    <div class="account-row"><div class="account-info"><div class="account-icon">M</div><div><div class="label" style="font-size:13.5px">Microsoft</div><div class="desc">Outlook, Calendário e OneDrive</div></div></div><span class="status-off">Não conectado</span></div>
  </div>
  <div class="card"><h2>Prévia do e-mail diário</h2><div class="email-mock"><div class="subject">Bom dia — suas demandas de hoje</div><div class="row"><span>Compromissos da agenda</span></div><div class="row"><span>Tarefas pendentes</span></div><div class="footer-note">Nesta versão, o e-mail é uma prévia local. O envio automático requer um serviço de backend.</div></div></div>`;
  shell("bell","Notificações","Configure o resumo diário e integrações",body);
  ["daily","sendTime","reminder"].forEach(id=>document.getElementById(id).onchange=()=>{const x=load();x.settings.daily=document.getElementById("daily").checked;x.settings.sendTime=document.getElementById("sendTime").value;x.settings.reminder=document.getElementById("reminder").value;save(x);});
}

document.addEventListener("click",e=>{
  const b=e.target.closest("[data-delete-task]"); if(b){const d=load();d.tasks=d.tasks.filter(t=>t.id!==b.dataset.deleteTask);save(d);renderTasks();}
  const q=e.target.closest("[data-del-doc]"); if(q){const d=load();d.documents=d.documents.filter(x=>x.id!==q.dataset.delDoc);save(d);renderDocs();}
});
