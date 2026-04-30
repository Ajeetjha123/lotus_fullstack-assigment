require('dotenv').config();
const app = require('./src/app');
const { initDb } = require('./src/config/initDb');

const PORT = process.env.PORT || 5000;

async function start() {
  await initDb();
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

start();
