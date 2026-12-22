// validate.js - all validation rules in one place
const SPECIES = ['Cat', 'Dog', 'Rabbit', 'Bird'];
const STATUSES = ['Available', 'Adopted'];
const FIELDS = ['name', 'species', 'age', 'arrivalDate', 'status', 'notes'];

function isRealDate(text) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const d = new Date(text + 'T00:00:00Z');
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === text;
}

// Returns an error message string, or null when the field is fine.
function checkField(field, value) {
  switch (field) {
    case 'name':
      if (typeof value !== 'string' || value.trim() === '') return 'name is required and cannot be empty';
      return null;
    case 'species':
      if (!SPECIES.includes(value)) return 'species must be one of: ' + SPECIES.join(', ');
      return null;
    case 'age':
      if (typeof value !== 'number' || !Number.isInteger(value) || value < 0 || value > 30) {
        return 'age must be a whole number from 0 to 30';
      }
      return null;
    case 'arrivalDate': {
      if (typeof value !== 'string' || !isRealDate(value)) return 'arrivalDate must look like YYYY-MM-DD';
      const today = new Date().toISOString().slice(0, 10);
      if (value > today) return 'arrivalDate cannot be in the future';
      return null;
    }
    case 'status':
      if (!STATUSES.includes(value)) return 'status must be Available or Adopted';
      return null;
    case 'notes':
      if (typeof value !== 'string') return 'notes must be text';
      return null;
    default:
      return null;
  }
}

// Optional fields may be sent as null / "" to mean "no value".
function isBlank(field, value) {
  return (field === 'age' || field === 'arrivalDate') && (value === null || value === '');
}

// mode "create": name + species required. mode "update": only the fields sent.
// Returns { error } or { data } where data holds only clean, known fields.
function validatePet(body, mode) {
  const input = body && typeof body === 'object' ? body : {};
  const data = {};

  if (mode === 'create') {
    for (const required of ['name', 'species']) {
      const err = checkField(required, input[required]);
      if (err) return { error: err };
    }
  }

  for (const field of FIELDS) {
    if (input[field] === undefined) continue;
    if (isBlank(field, input[field])) {
      data[field] = null;
      continue;
    }
    const err = checkField(field, input[field]);
    if (err) return { error: err };
    data[field] = field === 'name' ? input[field].trim() : input[field];
  }

  if (mode === 'update' && Object.keys(data).length === 0) return { error: 'Nothing to update' };
  return { data };
}

// ids must be whole positive numbers
function parseId(text) {
  return /^\d+$/.test(text) ? Number(text) : null;
}

module.exports = { SPECIES, STATUSES, validatePet, parseId, checkField };
