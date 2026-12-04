import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
const secret = randomBytes(32).toString('hex');
const child = spawn(
  process.execPath,
  [path.resolve('node_modules/next/dist/bin/next'), 'start', '--hostname', '127.0.0.1', '--port', '3002'],
  {
    cwd: path.resolve('apps/web'),
    env: { ...process.env, EDGE_ORIGIN_SECRET: secret },
    windowsHide: true,
    stdio: 'ignore',
  },
);
let exited = false;
child.on('exit', () => {
  exited = true;
});
try {
  let ready = false;
  for (let i = 0; i < 40; i++) {
    if (exited) throw new Error('Isolated origin test server could not start.');
    try {
      const res = await fetch('http://127.0.0.1:3002/');
      if (res.status === 403) {
        ready = true;
        break;
      }
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  assert(ready);
  assert.equal(
    (await fetch('http://127.0.0.1:3002/', { headers: { 'x-amal-origin': 'incorrect' } })).status,
    403,
  );
  assert.equal((await fetch('http://127.0.0.1:3002/', { headers: { 'x-amal-origin': secret } })).status, 200);
  await writeFile(
    '.preview-logs/origin-verification.json',
    JSON.stringify(
      {
        checks: [
          'Direct origin without secret rejected',
          'Incorrect origin secret rejected',
          'Correct origin secret accepted',
        ],
        scope: 'Local application guard only. AWS edge resources were not deployed.',
      },
      null,
      2,
    ),
  );
  console.log(
    'PASS private-origin header rejects missing/incorrect values and accepts the configured value.',
  );
} finally {
  child.kill();
}
