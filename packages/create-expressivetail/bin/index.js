#!/usr/bin/env node
// npm create expressivetail@latest [dir] [--template vanilla|react|next]
import { cpSync, existsSync, readdirSync, readFileSync, writeFileSync, renameSync } from 'node:fs';
import { join, resolve, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createInterface } from 'node:readline/promises';
import { stdin, stdout, argv, exit } from 'node:process';

const TEMPLATES = {
  vanilla: 'Vanilla JS + Vite',
  react: 'React 19 + TypeScript + Vite',
  next: 'Next.js 16 App Router + TypeScript',
};
const c = (n, s) => (stdout.isTTY ? `\x1b[${n}m${s}\x1b[0m` : s);
const args = argv.slice(2);
if (args.includes('-h') || args.includes('--help')) {
  console.log(`Usage: npm create expressivetail@latest [dir] -- [--template ${Object.keys(TEMPLATES).join('|')}]`);
  exit(0);
}
let template, dir;
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--template' || a === '-t') template = args[++i];
  else if (a.startsWith('--template=')) template = a.split('=')[1];
  else if (!a.startsWith('-')) dir = a;
}

console.log(`\n  ${c('1;35', '✿ Expressive Tail')}\n`);
const rl = createInterface({ input: stdin, output: stdout });
if (!dir) dir = (await rl.question(`  Project folder ${c(2, '(my-expressive-app)')}: `)).trim() || 'my-expressive-app';
if (!TEMPLATES[template]) {
  const keys = Object.keys(TEMPLATES);
  keys.forEach((k, i) => console.log(`  ${c(35, i + 1)}. ${c(1, k.padEnd(8))} ${c(2, TEMPLATES[k])}`));
  const ans = (await rl.question(`  Template ${c(2, '(1)')}: `)).trim();
  template = keys[Number(ans) - 1] || (TEMPLATES[ans] ? ans : 'vanilla');
}
rl.close();

const target = resolve(dir);
if (existsSync(target) && readdirSync(target).length) {
  console.error(`\n  ${c(31, '✖')} ${dir} already exists and is not empty.\n`);
  exit(1);
}
const src = join(dirname(fileURLToPath(import.meta.url)), '..', 'templates', template);
cpSync(src, target, { recursive: true });
if (existsSync(join(target, '_gitignore'))) renameSync(join(target, '_gitignore'), join(target, '.gitignore'));
const pj = join(target, 'package.json');
const pkg = JSON.parse(readFileSync(pj, 'utf8'));
pkg.name = basename(target).toLowerCase().replace(/[^a-z0-9-~._]/g, '-');
writeFileSync(pj, JSON.stringify(pkg, null, 2) + '\n');

const pm = (process.env.npm_config_user_agent || 'npm').split('/')[0];
const run = pm === 'npm' ? 'npm run' : pm;
console.log(`\n  ${c(32, '✔')} Created ${c(1, dir)} from the ${c(1, template)} template.\n\n  Next:\n    cd ${dir}\n    ${pm} install\n    ${run} dev\n\n  13 pages: dashboard, analytics, orders, products, customers, chat, calendar,\n  kanban, components, settings, help, sign-in and 404.\n`);
