// One-command launcher: Project Hub (including TiffinBox) + VYRO API.
// Opens ONLY the Project Hub in the browser. TiffinBox is served by the hub
// and is opened from its project card when the user chooses it.
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const root = __dirname;
const vyro = path.join(root, 'Projects', 'VYRO');
const npmCli = path.join(path.dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js');
const children = [];
let shuttingDown = false;

function npmRun(dir, args, label, setup = false) {
  return new Promise((resolve, reject) => {
    if (!fs.existsSync(npmCli)) return reject(new Error(`Could not locate npm CLI at: ${npmCli}. Reinstall Node.js with npm.`));
    if (setup) console.log(`\n[Setup] Installing ${label} dependencies (first run only)...`);
    const child = spawn(process.execPath, [npmCli, ...args], { cwd: dir, stdio: 'inherit', shell: false });
    if (!setup) children.push(child);
    child.on('error', reject);
    child.on('exit', code => code === 0 ? resolve() : reject(new Error(`${label} ${args.join(' ')} failed (exit ${code})`)));
  });
}
async function ensureDeps(dir, label) {
  if (!fs.existsSync(path.join(dir, 'node_modules'))) await npmRun(dir, ['install'], label, true);
}
function launchNode(label, script, cwd) {
  console.log(`[Start] ${label}`);
  const child = spawn(process.execPath, [script], { cwd, stdio: 'inherit', shell: false });
  children.push(child);
  child.on('error', err => { if (!shuttingDown) { console.error(`[${label}] launch error: ${err.message}`); stopAll(1); } });
  child.on('exit', (code, signal) => {
    if (!shuttingDown && code !== 0) { console.error(`[${label}] stopped (code ${code}, signal ${signal || 'none'}).`); stopAll(code || 1); }
  });
}
function launchNpm(label, args, cwd) {
  console.log(`[Start] ${label}`);
  const child = spawn(process.execPath, [npmCli, ...args], { cwd, stdio: 'inherit', shell: false });
  children.push(child);
  child.on('error', err => { if (!shuttingDown) { console.error(`[${label}] launch error: ${err.message}`); stopAll(1); } });
  child.on('exit', (code, signal) => {
    if (!shuttingDown && code !== 0) { console.error(`[${label}] stopped (code ${code}, signal ${signal || 'none'}).`); stopAll(code || 1); }
  });
}
function openHubOnly() {
  const url = 'http://localhost:3000';
  try {
    if (process.platform === 'win32') spawn('cmd.exe', ['/d', '/s', '/c', 'start', '""', url], { detached: true, stdio: 'ignore' }).unref();
    else if (process.platform === 'darwin') spawn('open', [url], { detached: true, stdio: 'ignore' }).unref();
    else spawn('xdg-open', [url], { detached: true, stdio: 'ignore' }).unref();
  } catch (e) { console.log(`Please open ${url} manually.`); }
}
function stopAll(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) if (!child.killed) { try { child.kill(); } catch (_) {} }
  setTimeout(() => process.exit(code), 500);
}
process.on('SIGINT', () => stopAll(0));
process.on('SIGTERM', () => stopAll(0));

(async () => {
  await ensureDeps(root, 'Project Hub');
  await ensureDeps(vyro, 'VYRO backend');
  console.log('\nAll dependencies ready. Starting Project Hub (including TiffinBox) and VYRO.');
  launchNode('Project Hub (http://localhost:3000)', 'server.js', root);
  launchNode('VYRO backend (http://127.0.0.1:3001)', 'server.js', vyro);
  console.log('\nProject Hub and VYRO services are starting. Browser opens ONLY the Project Hub: http://localhost:3000');
  console.log('Choose TiffinBox or VYRO from the hub when you want to open those apps. Keep this terminal open; Ctrl+C stops all services.\n');
  setTimeout(openHubOnly, 1800);
})().catch(err => { console.error(err.message); stopAll(1); });
