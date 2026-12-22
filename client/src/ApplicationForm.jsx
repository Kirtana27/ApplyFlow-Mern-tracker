import React, { useEffect, useRef, useState } from 'react';
import { X, Check, AlertCircle } from 'lucide-react';
import { localDate } from './dates';
export const STATUSES = ['Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'];

function initial(item) {
  return item ? { company: item.company, role: item.role, status: item.status, appliedDate: item.appliedDate, deadline: item.deadline || '', notes: item.notes || '', link: item.link || '' } :
    { company: '', role: '', status: 'Applied', appliedDate: localDate(), deadline: '', notes: '', link: '' };
}

export default function ApplicationForm({ item, onSave, onClose }) {
  const [form, setForm] = useState(() => initial(item));
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const dialog = useRef(null);
  const first = useRef(null);
  useEffect(() => {
    dialog.current.showModal();
    first.current.focus();
    return () => { if (dialog.current?.open) dialog.current.close(); };
  }, []);
  const update = (key, value) => {
    setForm(f => ({ ...f, [key]: value }));
    setErrors(e => ({ ...e, [key]: undefined }));
  };
  const field = (key, label, type = 'text', placeholder = '', maxLength) => (
    <label className="field">
      <span>{label}</span>
      <input ref={key === 'company' ? first : null} type={type} value={form[key]} placeholder={placeholder} maxLength={maxLength} aria-invalid={Boolean(errors[key])} onChange={e => update(key, e.target.value)} required={['company','role','appliedDate'].includes(key)} />
      {errors[key] && <small className="field-error">{errors[key]}</small>}
    </label>
  );
  async function submit(event) {
    event.preventDefault();
    setMessage('');
    if (form.deadline && form.deadline < form.appliedDate) {
      setErrors({deadline: 'Deadline must be on or after the application date.'});
      return;
    }
    setSaving(true);
    try { await onSave(form); }
    catch (error) { setErrors(error.fields || {}); setMessage(error.message); }
    finally { setSaving(false); }
  }
  return (
    <dialog ref={dialog} className="modal" onCancel={event => { event.preventDefault(); if (!saving) onClose(); }}>
      <div className="modal-heading"><div><h2>{item ? 'Edit application' : 'New application'}</h2><p>{item ? 'Keep your application up to date.' : 'Add a role to your personal application tracker.'}</p></div><button type="button" className="icon-button" aria-label="Close dialog" onClick={onClose} disabled={saving}><X size={19}/></button></div>
      <form onSubmit={submit}>
        {message && <div className="alert error" role="alert"><AlertCircle size={17}/>{message}</div>}
        <div className="form-grid">{field('company','Company *','text','e.g. Northstar Labs',100)}{field('role','Role *','text','e.g. Software Developer Intern',120)}
          <label className="field"><span>Status *</span><select value={form.status} onChange={e => update('status',e.target.value)}>{STATUSES.map(s => <option key={s}>{s}</option>)}</select>{errors.status && <small className="field-error">{errors.status}</small>}</label>
          {field('appliedDate','Applied on *','date')}
          {field('deadline','Next deadline','date')}
          {field('link','Job / assessment URL','url','https://...',500)}
          <label className="field full"><span>Notes</span><textarea value={form.notes} onChange={e => update('notes',e.target.value)} maxLength={1000} placeholder="Next action, interview prep, or assessment details..." rows={3}/><small className="muted">{form.notes.length}/1000</small>{errors.notes && <small className="field-error">{errors.notes}</small>}</label>
        </div>
        <div className="modal-footer"><button type="button" className="button secondary" onClick={onClose} disabled={saving}>Cancel</button><button type="submit" className="button primary" disabled={saving}><Check size={17}/>{saving ? 'Saving...' : item ? 'Save changes' : 'Add application'}</button></div>
      </form>
    </dialog>
  );
}
