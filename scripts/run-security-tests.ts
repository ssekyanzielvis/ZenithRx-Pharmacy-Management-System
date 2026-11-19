// Isolate filesystem persistence and configuration from developer/production data.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
process.chdir(fs.mkdtempSync(path.join(os.tmpdir(),'zenithrx-security-')));
process.env.AUTH_SECRET=crypto.randomBytes(32).toString('hex');
delete process.env.BASE;
await import('./security.test');
