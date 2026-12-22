// server.js - starts the server locally / on Render
const app = require('./app');
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Pet Shelter API listening on port ' + PORT));
