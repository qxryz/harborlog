import test from 'node:test';
import assert from 'node:assert/strict';
import { boatsFromCsv, boatsToCsv } from '../packages/cli/csv.mjs';

test('reads a simple file', () => {
  const boats = boatsFromCsv('name,registration,lengthM,draftM,owner\n海燕号,PT-1043-L,8.4,1.2,周宁\n北风,PT-2210-F,11.8,1.9,\n');
  assert.equal(boats.length, 2);
  assert.deepEqual(boats[0], { name: '海燕号', registration: 'PT-1043-L', lengthM: 8.4, draftM: 1.2, owner: '周宁' });
  assert.equal(boats[1].owner, undefined);
});
test('writes a simple file', () => {
  const csv = boatsToCsv([{ name: '海燕号', registration: 'PT-1043-L', lengthM: 8.4, draftM: 1.2, owner: '周宁' }]);
  assert.equal(csv, 'name,registration,lengthM,draftM,owner\n海燕号,PT-1043-L,8.4,1.2,周宁\n');
});
