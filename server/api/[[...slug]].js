// Vercel serverless entry. The catch-all file name makes Vercel send EVERY /api/... request
// here with the original URL intact, so Express can match /api/pets, /api/pets/stats, etc.
module.exports = require('../app');
