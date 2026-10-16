// HTTP JSON API of the harbour. startServer({ dataDir, env }) is what the tests and `npm run dev` use; see docs/API.md.
import http from 'node:http';
import { randomUUID } from 'node:crypto';
import { copyFile, mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { load, save } from '../core/storage.mjs';
import { validateBooking, validateBoat, validateWaitlist, ValidationError } from '../core/validate.mjs';
import { findConflict, fits, quote, cancellationFeeCents } from '../core/bookings.mjs';
import { availableBerths } from '../core/availability.mjs';
import { paginate } from '../core/paging.mjs';
import { mergeLogs } from '../core/logbook.mjs';
import { normalizeRegistration } from '../core/boats.mjs';
import { convert } from '../core/units.mjs';
import { todayString } from '../core/dates.mjs';
import { revenueReport } from '../core/reports.mjs';
import { enqueue, withPositions } from '../core/waitlist.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const WEB = path.join(here, '..', '..', 'web');
const STATIC = { '/': 'index.html', '/index.html': 'index.html', '/app.mjs': 'app.mjs', '/styles.css': 'styles.css' };
const TYPES = { '.html': 'text/html; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.json': 'application/json', '.pdf': 'application/pdf', '.png': 'image/png', '.jpg': 'image/jpeg' };

class HttpError extends Error {
  constructor(status, code, message) { super(message); this.status = status; this.code = code; }
}

export async function startServer({ dataDir, env = process.env, port = 0 } = {}) {
  async function route(req, url, body) {
    const parts = url.pathname.split('/').filter(Boolean);
    const method = req.method;

    if (method === 'GET' && url.pathname === '/api/health') return [200, { ok: true }];

    if (method === 'GET' && url.pathname === '/api/berths') {
      const db = await load(dataDir);
      const pier = url.searchParams.get('pier');
      return [200, db.berths.filter(berth => !pier || berth.pier === pier)];
    }
    if (method === 'GET' && parts[1] === 'berths' && parts[2]) {
      const db = await load(dataDir);
      const berth = db.berths.find(entry => entry.id === parts[2]);
      if (!berth) throw new HttpError(404, 'not_found', '没有这个泊位');
      return [200, berth];
    }

    if (method === 'GET' && url.pathname === '/api/availability') {
      const db = await load(dataDir);
      const unit = url.searchParams.get('unit') ?? 'm';
      const query = {
        from: url.searchParams.get('from'),
        to: url.searchParams.get('to'),
        minLengthM: convert(Number(url.searchParams.get('length') ?? 0), unit, 'm'),
        draftM: convert(Number(url.searchParams.get('draft') ?? 0), unit, 'm'),
      };
      return [200, availableBerths(db.berths, db.bookings, query)];
    }

    if (method === 'GET' && url.pathname === '/api/boats') {
      const db = await load(dataDir);
      return [200, db.boats];
    }
    if (method === 'POST' && url.pathname === '/api/boats') {
      const input = validateBoat(body);
      const db = await load(dataDir);
      if (db.boats.some(boat => normalizeRegistration(boat.registration) === normalizeRegistration(input.registration))) {
        throw new HttpError(409, 'duplicate', '这个注册号已经有船了');
      }
      const boat = { id: `boat-${randomUUID().slice(0, 8)}`, ...input };
      db.boats.push(boat);
      await save(dataDir, db);
      return [201, boat];
    }
    if (method === 'GET' && parts[1] === 'boats' && parts[2]) {
      const db = await load(dataDir);
      const boat = db.boats.find(entry => entry.id === parts[2]);
      if (!boat) throw new HttpError(404, 'not_found', '没有这条船');
      return [200, boat];
    }

    if (method === 'GET' && url.pathname === '/api/bookings') {
      const db = await load(dataDir);
      const { searchParams } = url;
      let rows = db.bookings.filter(booking => (!searchParams.get('status') || booking.status === searchParams.get('status')) && (!searchParams.get('berthId') || booking.berthId === searchParams.get('berthId')) && (!searchParams.get('boatId') || booking.boatId === searchParams.get('boatId')));
      rows = [...rows].sort((a, b) => (a.from < b.from ? -1 : a.from > b.from ? 1 : a.id < b.id ? -1 : 1));
      return [200, paginate(rows, { page: Number(searchParams.get('page') ?? 1), perPage: Number(searchParams.get('perPage') ?? 20) })];
    }
    if (method === 'POST' && url.pathname === '/api/bookings') {
      const input = validateBooking(body);
      const db = await load(dataDir);
      const berth = db.berths.find(entry => entry.id === input.berthId);
      const boat = db.boats.find(entry => entry.id === input.boatId);
      if (!fits(boat, berth)) throw new HttpError(422, 'does_not_fit', '这条船放不进这个泊位（太长或吃水太深）');
      if (findConflict(db.bookings, input.berthId, input.from, input.to)) throw new HttpError(409, 'conflict', '这段日期泊位已经被订了');
      const priced = quote(berth, input.from, input.to, db.harbor?.taxBp ?? 0);
      const booking = { id: `bk-${randomUUID().slice(0, 8)}`, ...input, status: 'confirmed', nights: priced.nights, total: priced.totalCents / 100, createdAt: new Date().toISOString() };
      db.bookings.push(booking);
      await save(dataDir, db);
      return [201, booking];
    }
    if (method === 'GET' && parts[1] === 'bookings' && parts[2] && !parts[3]) {
      const db = await load(dataDir);
      const booking = db.bookings.find(entry => entry.id === parts[2]);
      if (!booking) throw new HttpError(404, 'not_found', '没有这个预订');
      return [200, booking];
    }
    if (method === 'POST' && parts[1] === 'bookings' && parts[3] === 'cancel') {
      const db = await load(dataDir);
      const booking = db.bookings.find(entry => entry.id === parts[2]);
      if (!booking) throw new HttpError(404, 'not_found', '没有这个预订');
      if (booking.status === 'cancelled') throw new HttpError(409, 'already_cancelled', '已经取消过了');
      const today = url.searchParams.get('today') ?? todayString();
      booking.status = 'cancelled';
      booking.cancelledAt = today;
      booking.cancellationFee = cancellationFeeCents(Math.round(booking.total * 100), booking.from, today) / 100;
      await save(dataDir, db);
      return [200, booking];
    }
    if (method === 'GET' && url.pathname === '/api/reports/revenue') {
      const db = await load(dataDir);
      return [200, revenueReport(db.bookings, url.searchParams.get('month'))];
    }

    if (method === 'POST' && url.pathname === '/api/waitlist') {
      const input = validateWaitlist(body);
      const db = await load(dataDir);
      const entry = enqueue(db, input);
      await save(dataDir, db);
      return [201, withPositions(db.waitlist).find(item => item.id === entry.id)];
    }
    if (method === 'GET' && url.pathname === '/api/waitlist') {
      const db = await load(dataDir);
      return [200, withPositions(db.waitlist ?? [])];
    }

    if (method === 'GET' && url.pathname === '/api/logbook') {
      const db = await load(dataDir);
      const boatId = url.searchParams.get('boatId');
      return [200, db.logbook.filter(entry => !boatId || entry.boatId === boatId)];
    }
    if (method === 'POST' && url.pathname === '/api/logbook/import') {
      const db = await load(dataDir);
      const merged = mergeLogs(db.logbook, body.entries);
      db.logbook = merged.entries;
      await save(dataDir, db);
      return [200, { added: merged.added, skipped: merged.skipped }];
    }

    if (method === 'GET' && parts[1] === 'attachments' && parts[2]) {
      const dir = path.join(dataDir, 'attachments');
      const file = path.resolve(dir, decodeURIComponent(parts[2]));
      if (!file.startsWith(dir)) throw new HttpError(403, 'forbidden', '不能访问这个文件');
      try {
        return [200, await readFile(file), TYPES[path.extname(file)] ?? 'application/octet-stream'];
      } catch (error) {
        if (error.code === 'ENOENT') throw new HttpError(404, 'not_found', '没有这个附件');
        throw error;
      }
    }

    if (method === 'POST' && url.pathname === '/api/admin/backup') {
      if (!env.HARBOR_ADMIN_TOKEN) throw new HttpError(403, 'disabled', '没有配置管理员令牌');
      if (req.headers['x-admin-token'] !== env.HARBOR_ADMIN_TOKEN) throw new HttpError(401, 'unauthorized', '令牌不对');
      const name = `db-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
      await mkdir(path.join(dataDir, 'backups'), { recursive: true });
      await copyFile(path.join(dataDir, 'db.json'), path.join(dataDir, 'backups', name));
      return [201, { name }];
    }

    if (method === 'GET' && STATIC[url.pathname]) {
      const file = STATIC[url.pathname];
      return [200, await readFile(path.join(WEB, file)), TYPES[path.extname(file)]];
    }
    throw new HttpError(404, 'not_found', '没有这个接口');
  }

  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      const text = Buffer.concat(chunks).toString('utf8');
      const body = text ? JSON.parse(text) : undefined;
      const [status, payload, type] = await route(req, url, body);
      if (payload === undefined) { res.writeHead(status).end(); return; }
      res.writeHead(status, { 'content-type': type ?? 'application/json; charset=utf-8' });
      res.end(type ? payload : JSON.stringify(payload));
    } catch (error) {
      const status = error instanceof ValidationError ? 400 : error.status ?? 500;
      const code = error instanceof ValidationError ? 'invalid' : error.code ?? 'internal';
      if (status === 500) console.error(error);
      res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: { code, message: status === 500 ? '服务器出错了' : error.message } }));
    }
  });
  await new Promise(resolve => server.listen(port, '127.0.0.1', resolve));
  const actual = server.address().port;
  return { server, port: actual, url: `http://127.0.0.1:${actual}`, close: () => new Promise(resolve => { server.closeAllConnections?.(); server.close(resolve); }) };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const app = await startServer({ dataDir: path.resolve(process.env.HARBOR_DATA ?? '.data'), port: Number(process.env.PORT ?? 8080) });
  console.log(`harborlog listening on ${app.url}`);
}
