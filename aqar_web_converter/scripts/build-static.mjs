import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const root = process.cwd();
const backupDir = path.join(root, '.static-export-backup');
const targets = [
  { src: path.join(root, 'src/app/api'), dest: path.join(backupDir, 'api') },
  { src: path.join(root, 'src/middleware.ts'), dest: path.join(backupDir, 'middleware.ts') },
];

fs.mkdirSync(backupDir, { recursive: true });

const moved = [];
try {
  for (const t of targets) {
    if (fs.existsSync(t.src)) {
      fs.renameSync(t.src, t.dest);
      moved.push(t);
    }
  }

  fs.rmSync(path.join(root, '.next/types'), { recursive: true, force: true });
  fs.rmSync(path.join(root, '.next/dev'), { recursive: true, force: true });

  execSync('npx next build', {
    stdio: 'inherit',
    env: { ...process.env, STATIC_EXPORT: 'true' },
  });
} finally {
  for (const t of moved.reverse()) {
    if (fs.existsSync(t.dest)) {
      fs.renameSync(t.dest, t.src);
    }
  }
  fs.rmSync(backupDir, { recursive: true, force: true });
}
