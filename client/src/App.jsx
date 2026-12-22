import { useState, useEffect, useCallback } from 'react';
import { getPets, getStats, addPet, updatePet, deletePet } from './api.js';
import PetForm from './PetForm.jsx';
import PetCard from './PetCard.jsx';

const FILTERS = ['All', 'Cat', 'Dog', 'Rabbit', 'Bird'];

export default function App() {
  const [pets, setPets] = useState([]);
  const [stats, setStats] = useState(null);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [list, counts] = await Promise.all([getPets(filter), getStats()]);
      setPets(list);
      setStats(counts);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => { load(); }, [load]);

  async function save(payload) {
    if (editing) {
      await updatePet(editing.id, payload);
      setEditing(null);
    } else {
      await addPet({ ...payload, status: 'Available' });
    }
    await load();
  }

  async function adopt(pet) {
    try {
      await updatePet(pet.id, { status: 'Adopted' });
      await load();
    } catch (e) {
      setError(e.message);
    }
  }

  async function remove(pet) {
    if (!window.confirm('Are you sure you want to delete ' + pet.name + '?')) return;
    try {
      await deletePet(pet.id);
      if (editing && editing.id === pet.id) setEditing(null);
      await load();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div className="page">
      <header>
        <h1>🐾 Pet Shelter</h1>
        <p className="muted">Pets waiting for a loving home</p>
      </header>

      <section className="counters" aria-label="Counters">
        <div><strong>{stats ? stats.total : '–'}</strong><span>Total</span></div>
        <div><strong>{stats ? stats.available : '–'}</strong><span>Available</span></div>
        <div><strong>{stats ? stats.adopted : '–'}</strong><span>Adopted</span></div>
      </section>

      <main className="layout">
        <PetForm editing={editing} onSave={save} onCancel={() => setEditing(null)} />

        <section>
          <div className="filters" role="group" aria-label="Filter by species">
            {FILTERS.map((f) => (
              <button key={f} className={'btn' + (filter === f ? ' active' : '')} onClick={() => setFilter(f)}>{f}</button>
            ))}
          </div>

          {error && (
            <p className="alert" role="alert">
              {error} <button className="link" onClick={load}>Retry</button>
            </p>
          )}
          {loading && <p className="muted">Loading pets…</p>}
          {!loading && !error && pets.length === 0 && <p className="muted">No pets found.</p>}

          <div className="grid">
            {pets.map((p) => (
              <PetCard key={p.id} pet={p} onEdit={setEditing} onDelete={remove} onAdopt={adopt} />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
