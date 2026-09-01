// db.json lives in the data directory. Version 1 is the current format, see docs/DATA.md.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const fileOf = dataDir => path.join(dataDir, 'db.json');
export const emptyDb = () => ({ version: 1, harbor: {}, berths: [], boats: [], bookings: [], logbook: [] });

export async function load(dataDir) {
  try {
    return JSON.parse(await readFile(fileOf(dataDir), 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return emptyDb();
    throw error;
  }
}

export async function save(dataDir, db) {
  await mkdir(dataDir, { recursive: true });
  await writeFile(fileOf(dataDir), JSON.stringify(db, null, 2));
}
