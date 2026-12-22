// server.js - starts the server locally / on Render, and exports the app for Vercel
const app = require('./app');

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log('Pet Shelter API listening on port ' + PORT));
}

module.exports = app;
