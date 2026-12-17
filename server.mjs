import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { mkdir, readFile } from 'node:fs/promises';
import { dirname, extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ApiError, requireThat, telegramIdentity, createLedger } from './ledger.mjs';
export { telegramIdentity };

export function createStore(filename) {
  const db = new DatabaseSync(filename);
  db.exec('PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;');
  const ledger = createLedger(db, operation => {
    db.exec('BEGIN IMMEDIATE');
    try {
      const result = operation();
      db.exec('COMMIT');
      return result;
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  });
  return { ...ledger, close: () => db.close() };
}

const root = fileURLToPath(new URL('./', import.meta.url));
const types = { '.svg':'image/svg+xml', '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.png':'image/png', '.webp':'image/webp', '.gif':'image/gif' };
function json(response, status, object) {
  response.writeHead(status, { 'Content-Type':'application/json; charset=utf-8', 'Cache-Control':'no-store' });
  response.end(JSON.stringify(object));
}
async function readBody(request) {
  requireThat((request.headers['content-type'] ?? '').split(';')[0] === 'application/json', 'Требуется JSON.', 415);
  let text = '';
  for await (const chunk of request) {
    text += chunk.toString();
    requireThat(text.length <= 16000, 'Запрос слишком большой.', 413);
  }
  try { return JSON.parse(text); } catch { throw new ApiError(400, 'Некорректный запрос.'); }
}

export function createGameServer(store, token) {
  return createServer(async (request, response) => {
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Referrer-Policy', 'no-referrer');
    try {
      const { pathname } = new URL(request.url, 'http://localhost');
      if (pathname === '/api/game') {
        requireThat(request.method === 'POST', 'Метод недоступен.', 405);
        const auth = request.headers.authorization ?? '';
        requireThat(auth.startsWith('Telegram ') && auth.length < 8000, 'Открой игру из Telegram.', 401);
        const id = telegramIdentity(auth.slice(9), token);
        return json(response, 200, store.act(id, await readBody(request)));
      }
      requireThat(request.method === 'GET' || request.method === 'HEAD', 'Метод недоступен.', 405);
      const filepath = resolve(root, '.' + (pathname === '/' ? '/index.html' : decodeURIComponent(pathname)));
      const clientFiles = ['index.html','style.css','game.js','online.js','rules.js','outfit.js','closet2.js','locale44.js','home41.js','loft40.js','studio38.js','furniture-meta4917.js','furniture-meta4918.js','aura4921.js','combo-fx4939.js','mine4925.js','mine-ui4925.js','mine-avatar4926.js','mine-life4930.js','pets4935.js','pet-art4935.js'];
      requireThat(clientFiles.some(name=>filepath===resolve(root,name)) || filepath.startsWith(resolve(root,'assets')+sep), 'Страница не найдена.',404);
      const contentType = types[extname(filepath)];
      requireThat(filepath.startsWith(root.endsWith(sep) ? root : root + sep) && contentType, 'Страница не найдена.', 404);
      const body = await readFile(filepath);
      response.writeHead(200, { 'Content-Type':contentType, 'Cache-Control':'no-cache' });
      response.end(request.method === 'HEAD' ? undefined : body);
    } catch (error) {
      if (error instanceof ApiError) return json(response, error.status, { error: error.message });
      if (error.code === 'ENOENT') return json(response, 404, { error: 'Страница не найдена.' });
      if (error instanceof URIError) return json(response, 400, { error: 'Некорректный адрес.' });
      console.error(error.name, error.code || '');
      return json(response, 500, { error: 'Сервер временно недоступен.' });
    }
  });
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) throw new Error('Задайте TELEGRAM_BOT_TOKEN в секретах сервера.');
  const filename = resolve(process.env.DB_PATH || './data/game.sqlite');
  await mkdir(dirname(filename), { recursive: true });
  createGameServer(createStore(filename), token).listen(Number(process.env.PORT || 3000), process.env.HOST || '0.0.0.0');
}
