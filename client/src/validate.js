// Checks the form before sending (the server checks again).
export const SPECIES = ['Cat', 'Dog', 'Rabbit', 'Bird'];

export function checkForm(f) {
  if (!f.name.trim()) return 'Name is required';
  if (!SPECIES.includes(f.species)) return 'Please choose a species';
  if (f.age !== '') {
    const n = Number(f.age);
    if (!Number.isInteger(n) || n < 0 || n > 30) return 'Age must be a whole number from 0 to 30';
  }
  if (f.arrivalDate !== '' && f.arrivalDate > new Date().toISOString().slice(0, 10)) {
    return 'Arrival date cannot be in the future';
  }
  return null;
}

// form strings -> what the API wants
export function toPayload(f) {
  return {
    name: f.name.trim(),
    species: f.species,
    age: f.age === '' ? null : Number(f.age),
    arrivalDate: f.arrivalDate === '' ? null : f.arrivalDate,
    notes: f.notes,
  };
}
