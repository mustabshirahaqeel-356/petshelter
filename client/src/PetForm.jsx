import { useState, useEffect } from 'react';
import { SPECIES, checkForm, toPayload } from './validate.js';

const empty = { name: '', species: '', age: '', arrivalDate: '', notes: '' };

export default function PetForm({ editing, onSave, onCancel }) {
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // fill the form when a pet is picked for editing
  useEffect(() => {
    setError('');
    setForm(
      editing
        ? {
            name: editing.name,
            species: editing.species,
            age: editing.age ?? '',
            arrivalDate: editing.arrivalDate ?? '',
            notes: editing.notes ?? '',
          }
        : empty
    );
  }, [editing]);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    const problem = checkForm(form);
    if (problem) return setError(problem);
    setSaving(true);
    setError('');
    try {
      await onSave(toPayload(form));
      setForm(empty);
    } catch (err) {
      setError(err.message); // e.g. the server's 400 message
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="panel form" onSubmit={submit} noValidate>
      <h2>{editing ? 'Edit ' + editing.name : 'Add a pet'}</h2>
      {error && <p className="alert" role="alert">{error}</p>}
      <label>Name<input name="name" value={form.name} onChange={change} /></label>
      <label>
        Species
        <select name="species" value={form.species} onChange={change}>
          <option value="">Choose…</option>
          {SPECIES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>
      <div className="row">
        <label>Age (years)<input name="age" type="number" value={form.age} onChange={change} /></label>
        <label>Arrival date<input name="arrivalDate" type="date" value={form.arrivalDate} onChange={change} /></label>
      </div>
      <label>Notes<textarea name="notes" rows="2" value={form.notes} onChange={change} /></label>
      <div className="actions">
        <button className="btn primary" disabled={saving}>{saving ? 'Saving…' : editing ? 'Save changes' : 'Add pet'}</button>
        {editing && <button type="button" className="btn" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
