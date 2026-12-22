import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, BriefcaseBusiness, CalendarClock, CheckCircle2, ChevronDown, CircleAlert, ClipboardList, ExternalLink, Inbox, Plus, RefreshCw, Search, Pencil, Trash2, X, ListChecks, Clock, LayoutDashboard, Database, SlidersHorizontal } from 'lucide-react';
import ApplicationForm, { STATUSES } from './ApplicationForm';
import { api } from './api';
import { daysUntil, deadlineLabel, formatDate, isActive } from './dates';

const icons = [BriefcaseBusiness, ClipboardList, CalendarClock, CheckCircle2];
const colors = ['blue', 'violet', 'amber', 'green'];
function Status({ status }) { return <span className={'status status-' + status.toLowerCase()}><span className="status-dot"/>{status}</span>; }
function Deadline({ item }) { const result = deadlineLabel(item); return <span className={'deadline ' + result.type}>{result.type !== 'neutral' && <Clock size={13}/>} {result.text}</span>; }

function DeleteDialog({ item, onClose, onConfirm, busy, error }) {
  const dialog = useRef(null);
  useEffect(() => { dialog.current.showModal(); return () => { if(dialog.current?.open) dialog.current.close(); }; }, []);
  return <dialog ref={dialog} className="modal delete-modal" onCancel={e => {e.preventDefault(); if(!busy) onClose();}}><div className="modal-heading"><div><h2>Delete application?</h2><p>{item.role} at {item.company}</p></div><button className="icon-button" onClick={onClose} disabled={busy} aria-label="Close"><X size={18}/></button></div><p className="delete-description">This will permanently remove the application and its notes from your tracker.</p>{error && <div className="alert error" role="alert">{error}</div>}<div className="modal-footer"><button className="button secondary" disabled={busy} onClick={onClose}>Cancel</button><button className="button destructive" disabled={busy} onClick={onConfirm}><Trash2 size={16}/>{busy?'Deleting...':'Delete application'}</button></div></dialog>;
}

export default function App() {
  const [items,setItems]=useState([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  const [notice,setNotice]=useState('');
  const [query,setQuery]=useState('');
  const [status,setStatus]=useState('All');
  const [sort,setSort]=useState('Newest');
  const [dueOnly,setDueOnly]=useState(false);
  const [showForm,setShowForm]=useState(false);
  const [editing,setEditing]=useState(null);
  const [deleting,setDeleting]=useState(null);
  const [deletingBusy,setDeletingBusy]=useState(false);
  const [deleteError,setDeleteError]=useState('');
  const requestVersion=useRef(0);

  async function refresh() {
    const request=++requestVersion.current;
    setLoading(true); setError('');
    try { const data=await api(); if(request===requestVersion.current)setItems(data.applications); }
    catch (e) { if(request===requestVersion.current)setError(e.message || 'Unable to connect to the server.'); }
    finally { if(request===requestVersion.current)setLoading(false); }
  }
  useEffect(() => {refresh(); return () => {requestVersion.current++;};},[]);
  useEffect(() => {if(!notice)return;const timer=setTimeout(()=>setNotice(''),3500);return()=>clearTimeout(timer);},[notice]);
  const due = useMemo(() => items.filter(i=>isActive(i) && i.deadline && daysUntil(i.deadline)<=7).sort((a,b)=>a.deadline.localeCompare(b.deadline)),[items]);
  const stats = [
    {label:'Total applications',value:items.length},
    {label:'In progress',value:items.filter(i=>['Assessment','Interview'].includes(i.status)).length},
    {label:'Due soon / overdue',value:due.length},
    {label:'Offers received',value:items.filter(i=>i.status==='Offer').length}
  ];
  const filtered = useMemo(() => {
    const q=query.trim().toLowerCase();
    let result=items.filter(i=>(status==='All'||i.status===status) && (!q||[i.company,i.role,i.notes].some(v=>v?.toLowerCase().includes(q))) && (!dueOnly||(isActive(i)&&i.deadline&&daysUntil(i.deadline)<=7)));
    if(sort==='Deadline')result.sort((a,b)=>(a.deadline || '9999-12-31').localeCompare(b.deadline || '9999-12-31'));
    else if(sort==='Company')result.sort((a,b)=>a.company.localeCompare(b.company));
    else result.sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
    return result;
  },[items,query,status,sort,dueOnly]);
  const openNew=()=>{setEditing(null);setShowForm(true);};
  const edit=item=>{setEditing(item);setShowForm(true);};
  async function save(form) {
    const data=await api(editing?'/'+editing._id:'',{method:editing?'PATCH':'POST',body:JSON.stringify(form)});
    setItems(previous=>editing?previous.map(i=>i._id===editing._id?data.application:i):[data.application,...previous]);
    setShowForm(false);setNotice(editing?'Application updated.':'Application added.');setEditing(null);
  }
  async function remove() {
    setDeletingBusy(true);setDeleteError('');
    try {await api('/'+deleting._id,{method:'DELETE'});setItems(previous=>previous.filter(i=>i._id!==deleting._id));setDeleting(null);setNotice('Application deleted.');}
    catch(e){setDeleteError(e.message);}
    finally{setDeletingBusy(false);}
  }
  const clear=()=>{setQuery('');setStatus('All');setDueOnly(false);setSort('Newest');};
  const activeFilters=query||status!=='All'||dueOnly;
  return <div className="shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-icon"><ListChecks size={23} strokeWidth={2.4}/></div><div>ApplyFlow<small>CAREER WORKSPACE</small></div></div>
      <div className="sidebar-menu"><span className="sidebar-caption">WORKSPACE</span><a href="#overview" aria-label="Overview" className="nav-link active"><LayoutDashboard size={18}/>Overview</a><a href="#applications" aria-label="Applications" className="nav-link"><BriefcaseBusiness size={18}/>Applications</a><a href="#deadlines" aria-label="Deadlines" className="nav-link"><CalendarClock size={18}/>Deadlines{due.length>0&&<span className="nav-count">{due.length}</span>}</a></div>
      <div className="sidebar-bottom"><div className="profile"><div className="avatar">AF</div><div><strong>Personal workspace</strong><small>Application tracker</small></div></div></div>
    </aside>
    <main className="main" id="overview">
      <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> Overview</div><div className={'connection '+(!loading&&!error?'connected':'')}><Database size={15}/>{loading?'Connecting':error?'Disconnected':'Database connected'}</div></header>
      <div className="content">
        <section className="intro"><div><h1>Your opportunities,<br className="mobile-break"/> organized.</h1><p>Manage applications, upcoming assessments and interviews in one place.</p></div><button className="button primary add-button" onClick={openNew} disabled={loading||!!error}><Plus size={19}/>New application</button></section>
        {error&&<div className="alert error" role="alert"><CircleAlert size={18}/><span>{error} Check that the API and MongoDB are running.</span><button className="button secondary small" onClick={refresh}><RefreshCw size={14}/>Retry</button></div>}
        <div className="metrics">{stats.map((s,i)=>{const Icon=icons[i];return <article className="metric" key={s.label}><div className={'metric-icon '+colors[i]}><Icon size={21}/></div><div><div className="metric-value">{loading?'—':s.value}</div><div className="metric-label">{s.label}</div></div></article>;})}</div>
        <section className="deadline-panel" id="deadlines"><div className="section-heading"><div><h2><CalendarClock size={20}/>Needs attention</h2><p>Active applications due in the next seven days or already overdue.</p></div><button className="text-button" onClick={()=>{setDueOnly(true);setStatus('All');setQuery('');document.getElementById('applications').scrollIntoView({behavior:'smooth'});}} disabled={!due.length}>View deadlines <ArrowUpRight size={16}/></button></div>
          {loading?<p className="empty-inline">Loading deadlines...</p>:due.length?<div className="deadline-cards">{due.slice(0,3).map(i=><button key={i._id} className="due-card" onClick={()=>edit(i)}><div className={'due-mark '+(daysUntil(i.deadline)<=0?'urgent':'')}><Clock size={19}/></div><div className="due-info"><strong>{i.company}</strong><span>{i.role}</span></div><Deadline item={i}/></button>)}</div>:<div className="empty-inline"><CheckCircle2 size={17}/>No urgent deadlines. You're all caught up.</div>}
        </section>
        <section className="table-panel" id="applications">
          <div className="section-heading list-heading"><div><h2>All applications <span className="count">{items.length}</span></h2><p>Track your applications from first contact to final outcome.</p></div><button className="icon-button" onClick={refresh} disabled={loading} aria-label="Refresh applications" title="Refresh applications"><RefreshCw size={18}/></button></div>
          <div className="toolbar"><label className="search"><Search size={18}/><input aria-label="Search applications" placeholder="Search company or role..." value={query} onChange={e=>setQuery(e.target.value)}/>{query&&<button aria-label="Clear search" onClick={()=>setQuery('')}><X size={15}/></button>}</label><div className="filter-group"><label className="select-wrap"><SlidersHorizontal size={15}/><select aria-label="Filter status" value={status} onChange={e=>setStatus(e.target.value)}><option value="All">All statuses</option>{STATUSES.map(s=><option key={s}>{s}</option>)}</select><ChevronDown size={14}/></label><label className="select-wrap"><select aria-label="Sort applications" value={sort} onChange={e=>setSort(e.target.value)}><option value="Newest">Newest first</option><option value="Deadline">Deadline first</option><option value="Company">Company A–Z</option></select><ChevronDown size={14}/></label></div><button className={'filter-chip '+(dueOnly?'selected':'')} aria-pressed={dueOnly} onClick={()=>setDueOnly(v=>!v)}><Clock size={15}/>Due soon</button>{activeFilters&&<button className="text-button clear" onClick={clear}>Clear filters</button>}</div>
          <div className="table-wrap">
            <table><thead><tr><th>Company / role</th><th>Status</th><th>Applied on</th><th>Deadline</th><th className="right">Actions</th></tr></thead>
              <tbody>{filtered.map(i=><tr key={i._id}><td><div className="company-cell"><div className="company-avatar" style={{backgroundColor:['#e2e8ff','#ede8ff','#e2f3ee','#fdecd9'][i.company.charCodeAt(0)%4]}}>{i.company.slice(0,2).toUpperCase()}</div><div><strong>{i.company}</strong><span>{i.role}</span></div></div></td><td><Status status={i.status}/></td><td className="date-cell">{formatDate(i.appliedDate)}</td><td><Deadline item={i}/></td><td><div className="actions">{i.link&&<a className="icon-button" href={i.link} target="_blank" rel="noreferrer" aria-label={'Open link for '+i.company} title="Open link"><ExternalLink size={16}/></a>}<button className="icon-button" aria-label={'Edit '+i.company} title="Edit application" onClick={()=>edit(i)}><Pencil size={16}/></button><button className="icon-button delete" aria-label={'Delete '+i.company} title="Delete application" onClick={()=>{setDeleteError('');setDeleting(i);}}><Trash2 size={16}/></button></div></td></tr>)}</tbody>
            </table>
            {loading&&<div className="empty"><RefreshCw size={28} className="spin"/><h3>Loading applications</h3></div>}
            {!loading&&!filtered.length&&<div className="empty"><Inbox size={36}/><h3>{items.length?'No matching applications':'Start tracking your opportunities'}</h3><p>{items.length?'Try another search or clear your filters.':'Add your first application to keep deadlines and status in one place.'}</p>{items.length?<button className="button secondary" onClick={clear}>Clear filters</button>:<button className="button primary" disabled={!!error} onClick={openNew}><Plus size={17}/>Add application</button>}</div>}
          </div>
          <div className="table-footer">Showing {filtered.length} of {items.length} applications</div>
        </section>

      </div>
    </main>
    {showForm&&<ApplicationForm item={editing} onSave={save} onClose={()=>{setShowForm(false);setEditing(null);}}/>}
    {deleting&&<DeleteDialog item={deleting} error={deleteError} busy={deletingBusy} onClose={()=>setDeleting(null)} onConfirm={remove}/>}
    {notice&&<div className="toast" role="status"><CheckCircle2 size={19}/>{notice}<button onClick={()=>setNotice('')} aria-label="Dismiss notification"><X size={16}/></button></div>}
  </div>;
}
