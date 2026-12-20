import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';
import { createStorage } from './services/storage.service.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataFilePath =
  process.env.MOVIES_DATA_PATH || path.join(__dirname, '..', 'data', 'movies.json');

const storage = createStorage(dataFilePath);
const app = createApp(storage);

const PORT = Number(process.env.PORT) || 5000;

app.listen(PORT, () => {
  console.log(`Movie Watchlist API running on http://localhost:${PORT}`);
});
