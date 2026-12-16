import { DurableObject } from 'cloudflare:workers';
import { ApiError, requireThat, telegramIdentity, createLedger } from './ledger.mjs';

import {createVoice} from './voice.mjs';
export class GameLedger extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    const sql = ctx.storage.sql;
    const testName='gold-rush-private-36';
    this.sandbox=ctx.id.toString()===env.GAME_LEDGER.idFromName(testName).toString();
    this.testRoom=()=>env.GAME_LEDGER.getByName(testName);
    this.voice = {};
    this.refreshVoice = () => {
      if (!env.AI) return;
      const day = Math.floor(Date.now()/86400000);
      if (this.day === day) return;
      this.day = day;
      sql.exec('CREATE TABLE IF NOT EXISTS iiwiilines(id INTEGER PRIMARY KEY, day INTEGER, data TEXT)');
      const row = [...sql.exec('SELECT day,data FROM iiwiilines WHERE id=1')][0];
      this.voice = row ? JSON.parse(row.data) : {};
      if (row?.day >= day) return;
      // Reserve one generation attempt per UTC day for the entire shared ledger.
      sql.exec('INSERT OR REPLACE INTO iiwiilines VALUES(1,?,?)',day,JSON.stringify(this.voice));
      ctx.waitUntil(createVoice(env.AI).then(lines=>{
        if (day !== this.day) return;
        this.voice = {...this.voice,...lines};
        sql.exec('UPDATE iiwiilines SET data=? WHERE id=1 AND day=?',JSON.stringify(this.voice),day);
      }).catch(()=>console.warn('IIWII: using local reactions')));
    };
    this.ledger = createLedger({
      exec: source => {
        for (const statement of source.split(';')) {
          if (statement.trim()) sql.exec(statement);
        }
      },
      prepare: statement => ({
        all: (...params) => [...sql.exec(statement, ...params)],
        get: (...params) => [...sql.exec(statement, ...params)][0],
        run: (...params) => { const cursor=sql.exec(statement,...params); for(const _ of cursor){} return {changes:cursor.rowsWritten}; }
      })
    }, operation => ctx.storage.transactionSync(operation),this.sandbox);
    if(!this.sandbox)ctx.blockConcurrencyWhile(()=>this.alarm());
  }
  async alarm(){
    const next=this.ledger.expire411();
    if(next!=null)await this.ctx.storage.setAlarm(next);
  }
  async fetch(request) {
    const { identity, input } = await request.json();
    try {
      if(!this.sandbox&&['test36','developer4920'].includes(input.type)){
        this.ledger.authorizeTest(identity);
        if(['support47','issue471','moderation4915'].includes(input.action?.type)){
          const response=this.ledger.act(identity,input);
          if(input.action.type==='support47'&&input.action.mode==='broadcast')await this.alarm();
          return Response.json(response);
        }
        requireThat(false,'Тестовый режим закрыт. Открой новую версию игры.',409);
      }
      requireThat(this.sandbox===(new URL(request.url).pathname==='/test'),'Неверный профиль.',403);
      const data = this.ledger.act(identity, input);
      if(this.sandbox)return Response.json(data);
      if (input.type === 'sync' || input.type === 'tapMinute') {
        try { this.refreshVoice(); } catch { console.warn('IIWII: local mode'); }
        if (input.voiceDay !== this.day) data.voice = {day:this.day, lines:this.voice};
      }
      return Response.json(data);
    } catch (error) {
      if (!(error instanceof ApiError)) throw error;
      return Response.json({ error: error.message }, { status: error.status });
    }
  }
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin');
    const headers = new Headers({ 'Cache-Control':'no-store', 'Vary':'Origin', 'X-Content-Type-Options':'nosniff' });
    function json(object, status = 200) {
      return Response.json(object, { status, headers });
    }
    const path = new URL(request.url).pathname;
    if (path === '/' && request.method === 'GET') return json({ service:'GOLD RUSH API',version:4924, ready:Boolean(env.TELEGRAM_BOT_TOKEN) });
    if (path !== '/api/game') return json({ error:'Страница не найдена.' }, 404);
    if (origin !== env.PAGES_ORIGIN) return json({ error:'Открой игру через кнопку бота Telegram.' }, 403);
    headers.set('Access-Control-Allow-Origin', origin);
    headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
    headers.set('Access-Control-Allow-Headers', 'Authorization, Content-Type');
    if (request.method === 'OPTIONS') {
      headers.set('Access-Control-Max-Age', '600');
      return new Response(null, { status: 204, headers });
    }
    try {
      requireThat(request.method === 'POST', 'Метод недоступен.', 405);
      requireThat(Boolean(env.TELEGRAM_BOT_TOKEN), 'Сервер ещё не подключён к боту Telegram.', 503);
      const auth = request.headers.get('Authorization') || '';
      requireThat(auth.startsWith('Telegram ') && auth.length < 8000, 'Открой игру из Telegram.', 401);
      const identity = telegramIdentity(auth.slice(9), env.TELEGRAM_BOT_TOKEN);
      requireThat(request.headers.get('Content-Type')?.split(';')[0] === 'application/json', 'Требуется JSON.', 415);
      const reader = request.body?.getReader();
      const decoder = new TextDecoder();
      let bytes = 0, text = '';
      if (reader) {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          bytes += value.byteLength;
          if (bytes > 16000) {
            await reader.cancel();
            throw new ApiError(413, 'Запрос слишком большой.');
          }
          text += decoder.decode(value, { stream:true });
        }
        text += decoder.decode();
      }
      let input;
      try { input = JSON.parse(text); } catch { throw new ApiError(400,'Некорректный запрос.'); }
      requireThat(input?.economy===29 && [4915,4916,4917,4918,4919,4920].includes(input?.client),'Игра обновлена. Закрой и заново открой Gold Rush.',409);
      if(['openCases','openSkinChest','openRoyalChest','openBatch4923'].includes(input.type))requireThat(Number.isSafeInteger(input.openRevision4920),'Игра обновлена. Закрой и заново открой Gold Rush.',409);
      if(input?.economy===29)delete input.economy;
      delete input.client;
      const response = await env.GAME_LEDGER.getByName('gold-rush-ledger-v1').fetch('https://ledger.internal/action', {
        method:'POST', body:JSON.stringify({ identity, input })
      });
      return json(await response.json(), response.status);
    } catch (error) {
      if (error instanceof ApiError) return json({ error:error.message }, error.status);
      console.error(error.name, error.code || '');
      return json({ error:'Сервер временно недоступен.' }, 500);
    }
  }
};
