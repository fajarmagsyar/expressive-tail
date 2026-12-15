// prepack: copy ../../templates/* into ./templates, without build output or installs.
import { cpSync, rmSync, renameSync, existsSync, copyFileSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const pkg = join(here, '..'), root = join(pkg, '../..'), out = join(pkg, 'templates');
const SKIP = new Set(['node_modules', 'dist', '.next', 'package-lock.json', 'tsconfig.tsbuildinfo', 'next-env.d.ts']);
rmSync(out, { recursive: true, force: true });
for (const t of ['vanilla', 'react', 'next']) {
  const dest = join(out, t);
  cpSync(join(root, 'templates', t), dest, { recursive: true, filter: src => !SKIP.has(basename(src)) });
  // npm strips .gitignore from tarballs, so ship it as _gitignore
  if (existsSync(join(dest, '.gitignore'))) renameSync(join(dest, '.gitignore'), join(dest, '_gitignore'));
}
copyFileSync(join(root, 'LICENSE'), join(pkg, 'LICENSE'));
console.log('bundled templates → ' + out);
