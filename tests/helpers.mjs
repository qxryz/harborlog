// Test infrastructure: a server on a fresh data folder seeded from data/sample.json. Do not change.
import { mkdtemp, rm, copyFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from '../packages/api/server.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

export async function withServer(t, { seed = true, env = {} } = {}) {
  const dataDir = await mkdtemp(path.join(tmpdir(), 'harborlog-test-'));
  if (seed) await copyFile(path.join(root, 'data', 'sample.json'), path.join(dataDir, 'db.json'));
  const app = await startServer({ dataDir, env });
  t.after(async () => { await app.close(); await rm(dataDir, { recursive: true, force: true }); });
  const call = async (method, url, body, headers = {}) => {
    const response = await fetch(app.url + url, { method, headers: { 'content-type': 'application/json', ...headers }, body: body === undefined ? undefined : JSON.stringify(body) });
    const text = await response.text();
    let json = text; try { json = text ? JSON.parse(text) : null; } catch {}
    return { status: response.status, body: json };
  };
  return { ...app, dataDir, call };
}
