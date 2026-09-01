// CSV for boats: name,registration,lengthM,draftM,owner
const COLUMNS = ['name', 'registration', 'lengthM', 'draftM', 'owner'];

export function boatsFromCsv(text) {
  const [head, ...lines] = text.split('\n').filter(Boolean);
  const columns = head.split(',');
  return lines.map(line => {
    const cells = line.split(',');
    const row = Object.fromEntries(columns.map((column, index) => [column, cells[index]]));
    return { name: row.name, registration: row.registration, lengthM: Number(row.lengthM), draftM: Number(row.draftM), owner: row.owner || undefined };
  });
}

export function boatsToCsv(boats) {
  return [COLUMNS.join(','), ...boats.map(boat => COLUMNS.map(column => boat[column] ?? '').join(','))].join('\n') + '\n';
}
