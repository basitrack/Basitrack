// Runs BasiTrack on localhost: database, API and web app. For development only.
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { randomBytes } from 'node:crypto';
import fs from 'node:fs';

const { MongoMemoryServer } = createRequire(new URL('./backend/package.json', import.meta.url))('mongodb-memory-server');

fs.mkdirSync('.local/db', { recursive: true });
const keys = '.local/secrets.json';
if (!fs.existsSync(keys)) {
  fs.writeFileSync(keys, JSON.stringify({ JWT_SECRET: randomBytes(32).toString('hex'), ENCRYPTION_KEY: randomBytes(32).toString('hex') }));
}

const db = await MongoMemoryServer.create({ instance: { dbPath: '.local/db', port: 27018, storageEngine: 'wiredTiger' } });
const env = {
  ...process.env, ...JSON.parse(fs.readFileSync(keys, 'utf8')),
  MONGO_URI: db.getUri('basitrack'), PORT: '5000', TZ: 'Africa/Nairobi',
  NODE_ENV: 'development', DEMO_MODE: 'false', SHOW_OTP: 'true'
};
const opts = { env, shell: true, stdio: 'inherit' };

const seeded = await new Promise((done) => spawn('npm run seed-local --prefix backend', opts).on('exit', done));
if (seeded !== 0) { await db.stop({ doCleanup: false }); process.exit(1); }
const apps = ['backend', 'frontend'].map((dir) => spawn(`npm run dev --prefix ${dir}`, opts));

process.on('SIGINT', async () => {
  apps.forEach((a) => a.kill());
  await db.stop({ doCleanup: false });
  process.exit(0);
});
