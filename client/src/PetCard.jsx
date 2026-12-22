const EMOJI = { Cat: '🐱', Dog: '🐶', Rabbit: '🐰', Bird: '🐦' };

export default function PetCard({ pet, onEdit, onDelete, onAdopt }) {
  const adopted = pet.status === 'Adopted';
  return (
    <article className={'card' + (adopted ? ' adopted' : '')}>
      <div className="emoji" aria-hidden="true">{EMOJI[pet.species]}</div>
      <div className="info">
        <h3>{pet.name}</h3>
        <span className={'badge ' + (adopted ? 'b-adopted' : 'b-available')}>{pet.status}</span>
        <p>{pet.species}{pet.age !== null && ' · ' + pet.age + (pet.age === 1 ? ' year' : ' years')}</p>
        <p className="muted">Arrived: {pet.arrivalDate || 'unknown'}</p>
        {pet.notes && <p className="notes">“{pet.notes}”</p>}
      </div>
      <div className="actions">
        {!adopted && <button className="btn primary" onClick={() => onAdopt(pet)}>Adopt</button>}
        <button className="btn" onClick={() => onEdit(pet)}>Edit</button>
        <button className="btn danger" onClick={() => onDelete(pet)}>Delete</button>
      </div>
    </article>
  );
}
