// Command line for the harbour office. Usage: node packages/cli/cli.mjs <command> [--data <dir>] ...  (see docs/README.md)
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { load, save } from '../core/storage.mjs';
import { boatsFromCsv, boatsToCsv } from './csv.mjs';
import { mergeLogs } from '../core/logbook.mjs';
import { normalizeRegistration } from '../core/boats.mjs';
import { quote } from '../core/bookings.mjs';

export async function run(argv, { out = text => process.stdout.write(`${text}\n`) } = {}) {
  const args = [...argv];
  const flag = name => { const index = args.indexOf(name); if (index < 0) return undefined; return args.splice(index, 2)[1]; };
  const dataDir = path.resolve(flag('--data') ?? process.env.HARBOR_DATA ?? '.data');
  const [command, ...rest] = args;
  const db = await load(dataDir);

  if (command === 'boats-export') {
    const csv = boatsToCsv(db.boats);
    if (rest[0]) await writeFile(rest[0], csv); else out(csv.trimEnd());
    return 0;
  }
  if (command === 'boats-import') {
    const known = new Set(db.boats.map(boat => normalizeRegistration(boat.registration)));
    let added = 0;
    for (const boat of boatsFromCsv(await readFile(rest[0], 'utf8'))) {
      if (known.has(normalizeRegistration(boat.registration))) continue;
      known.add(normalizeRegistration(boat.registration));
      db.boats.push({ id: `boat-${db.boats.length + 1}`, ...boat });
      added += 1;
    }
    await save(dataDir, db);
    out(`导入 ${added} 条船`);
    return 0;
  }
  if (command === 'log-import') {
    const merged = mergeLogs(db.logbook, JSON.parse(await readFile(rest[0], 'utf8')));
    db.logbook = merged.entries;
    await save(dataDir, db);
    out(`新增 ${merged.added} 条，跳过 ${merged.skipped} 条`);
    return 0;
  }
  if (command === 'quote') {
    const [berthId, from, to] = rest;
    const berth = db.berths.find(entry => entry.id === berthId);
    const priced = quote(berth, from, to, db.harbor?.taxBp ?? 0);
    out(`${priced.nights} 晚，合计 ${(priced.totalCents / 100).toFixed(2)} 欧元`);
    return 0;
  }
  out('用法：boats-export [文件] | boats-import <文件> | log-import <文件> | quote <泊位> <入住> <离开>  （--data <目录>）');
  return 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = await run(process.argv.slice(2));
}
