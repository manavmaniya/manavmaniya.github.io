const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { ZipArchive } = require('archiver');

const app = express();
const PORT = Number(process.env.PORT) || 3001;
const WORK = path.join(__dirname, 'work', 'anonymous');
const PUBLIC_DIR = path.join(__dirname, 'public');
fs.mkdirSync(WORK, { recursive: true });

for (const entry of fs.readdirSync(WORK, { withFileTypes: true })) {
  if (/^[a-f0-9]{64}_(clips|exports)$/.test(entry.name) ||
      /^[a-f0-9]{32}$/.test(entry.name)) {
    try {
      fs.rmSync(path.join(WORK, entry.name), {
        recursive: true,
        force: true
      });
    } catch (err) {
      console.error('Restart cleanup:', err.message);
    }
  }
}

app.disable('x-powered-by');
// Allow the VYRO UI served by the Project Hub (localhost:3000) to call this API.
app.use((req, res, next) => {
  const origin = req.headers.origin || '';
  if (origin === 'http://localhost:3000' || origin === 'http://127.0.0.1:3000' || origin === 'http://localhost:3001' || origin === 'http://127.0.0.1:3001') {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-VYRO-Session');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  }
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});
app.use(express.json({ limit: '2mb' }));
app.use(express.static(PUBLIC_DIR));
app.get('/', (req, res) => {
  const indexFile = path.join(PUBLIC_DIR, 'index.html');
  if (!fs.existsSync(indexFile)) return res.status(500).send('VYRO UI missing: public/index.html not found.');
  res.sendFile(indexFile, err => { if (err && !res.headersSent) res.status(500).send('VYRO failed to load its homepage. Check server terminal.'); });
});
// API routes must never fall through to the HTML page: return JSON errors instead.
app.use('/api', (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});

const crypto = require('crypto');
const jobs = new Map();
const jobExpiry = new Map();
const activeJobs = new Set();
const TTL = 60 * 60 * 1000;

function cleanupJob(job) {
  if (activeJobs.has(job)) return;
  try {
    fs.rmSync(path.join(WORK, job + '_clips'), { recursive: true, force: true });
    fs.rmSync(path.join(WORK, job + '_exports'), { recursive: true, force: true });
    jobs.delete(job);
    jobExpiry.delete(job);
  } catch (err) {
    console.error('Cleanup error:', err.message);
  }
}

setInterval(() => {
  for (const [job, expiry] of jobExpiry) {
    if (Date.now() >= expiry) cleanupJob(job);
  }
}, 30000).unref();

function privateSession(req, res, next) {
  const token = req.headers['x-vyro-session'];
  if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token)) {
    return res.status(400).json({ error: 'Invalid session.' });
  }
  if (req.params.job && jobs.get(req.params.job) !== token) {
    return res.status(404).json({ error: 'Job not found.' });
  }
  if (req.params.job) {
    const job = req.params.job;

    if (activeJobs.has(job)) {
      return res.status(429).json({ error: 'Video is busy. Please try again.' });
    }

    activeJobs.add(job);

    let released = false;
    const release = () => {
      if (released) return;
      released = true;
      activeJobs.delete(job);
      jobExpiry.set(job, Date.now() + TTL);
    };

    res.once('finish', release);
    res.once('close', release);
  }

  req.sessionToken = token;
  next();
}

app.get('/api/health', (req, res) => res.json({
  ok: true, server: 'VYRO', port: PORT
}));
let activeRequests = 0;
const MAX_ACTIVE_REQUESTS = 2;

function protectServer(req, res, next) {
  if (activeRequests >= MAX_ACTIVE_REQUESTS) {
    return res.status(503).json({
      error: 'Server is busy. Please try again shortly.'
    });
  }

  try {
    const disk = fs.statfsSync(WORK);
    if (disk.bavail * disk.bsize < 512 * 1024 * 1024) {
      return res.status(507).json({
        error: 'Insufficient server storage.'
      });
    }
  } catch (err) {
    return res.status(503).json({
      error: 'Storage check failed.'
    });
  }

  activeRequests++;
  let released = false;

  const release = () => {
    if (released) return;
    released = true;
    activeRequests--;
  };

  res.once('finish', release);
  res.once('close', release);
  next();
}

const upload = multer({ dest: WORK, limits: { fileSize: Number.MAX_SAFE_INTEGER } });
function monitorUpload(req, res, next) {
  const timer = setInterval(() => {
    try {
      const disk = fs.statfsSync(WORK);
      if (disk.bavail * disk.bsize < 512 * 1024 * 1024) {
        req.destroy();
      }
    } catch {
      req.destroy();
    }
  }, 1000);

  timer.unref();

  const stop = () => clearInterval(timer);

  req.once('end', stop);
  req.once('aborted', stop);
  req.once('close', stop);
  res.once('finish', stop);
  res.once('close', stop);

  next();
}

function run(cmd, args, res) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { windowsHide: true });
    let err = '';

    const cancel = () => {
      if (!res.writableFinished) p.kill('SIGKILL');
    };

    res.once('close', cancel);
    p.once('close', () => res.removeListener('close', cancel));
    p.once('error', () => res.removeListener('close', cancel));

    if (res.destroyed) cancel();
    let storageLow = false;

    const diskMonitor = setInterval(() => {
      try {
        const disk = fs.statfsSync(WORK);
        if (disk.bavail * disk.bsize < 512 * 1024 * 1024) {
          storageLow = true;
          p.kill('SIGKILL');
        }
      } catch {
        storageLow = true;
        p.kill('SIGKILL');
      }
    }, 1000);

    diskMonitor.unref();

    p.once('error', () => clearInterval(diskMonitor));
    p.once('close', () => clearInterval(diskMonitor));
    p.stderr.on('data', d => { err = (err + d.toString()).slice(-16000); });
    p.on('error', e => reject(new Error(`FFmpeg launch failed (${cmd}): ${e.message}`)));
    p.on('close', code => {
      if (storageLow) return reject(new Error('Insufficient server storage.')); if (code === 0) return resolve();
      const lines = err.trim().split(/\r?\n/).filter(Boolean);
      const cleanErr = lines.slice(-12).join('\n') || `${cmd} exited with code ${code}`;
      reject(new Error(cleanErr));
    });
  });
}
function ffmpegPath() { return process.env.FFMPEG_PATH || 'ffmpeg'; }
app.post('/api/split', protectServer, privateSession, monitorUpload, upload.single('video'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Select a video first.' });
  const job = crypto.randomBytes(32).toString("hex"); jobs.set(job, req.sessionToken); const folder = path.join(WORK, job + '_clips'); fs.mkdirSync(folder, { recursive: true });
  try { const sec = Math.max(1, Math.min(3600, parseInt(req.body.seconds || '60', 10) || 60)); await run(ffmpegPath(), ['-y', '-loglevel', 'error', '-i', req.file.path, '-map', '0:v:0', '-map', '0:a?', '-sn', '-c', 'copy', '-f', 'segment', '-segment_time', String(sec), '-reset_timestamps', '1', path.join(folder, 'clip_%03d.mp4')], res); try { fs.unlinkSync(req.file.path); } catch {} const clips = fs.readdirSync(folder).filter(f => f.endsWith('.mp4')).sort(); jobExpiry.set(job, Date.now() + TTL); res.json({ job, folder: job + '_clips', clips: clips.map((name, i) => ({ name, index: i + 1 })) }); }
  catch (err) { try { fs.unlinkSync(req.file.path); } catch {} cleanupJob(job); console.error('Split error:', err.message); res.status(500).json({ error: err.message, help: 'Check FFmpeg installation and video format.' }); }
});
app.post('/api/export/:job/:clip', protectServer, privateSession, async (req, res) => {
  const folder = path.join(WORK, req.params.job + '_clips');
  if (!/^clip_\d{3,}\.mp4$/.test(req.params.clip)) {
    return res.status(400).json({ error: 'Invalid clip name.' });
  }

  const input = path.join(folder, req.params.clip);
  if (!fs.existsSync(input)) return res.status(404).json({ error: 'Clip not found.' });
  const fps = [24, 30, 60].includes(Number(req.body.fps)) ? Number(req.body.fps) : 30;
  const quality = [480, 720, 1080, 1440, 2160].includes(Number(req.body.quality)) ? Number(req.body.quality) : 1080;
  const exportDir = path.join(WORK, req.params.job + '_exports');
  fs.mkdirSync(exportDir, { recursive: true });
  const baseName = path.basename(input, path.extname(input));
  const out = path.join(exportDir, `${baseName}_${quality}p_${fps}fps.mp4`);
  try {
    // Apply the selected output height while preserving aspect ratio; never crop or stretch.
    await run(ffmpegPath(), [
      '-y',
      '-loglevel', 'error',
      '-threads', '1',
      '-filter_threads', '1',
      '-i', input,
      '-map', '0:v:0',
      '-map', '0:a?',
      '-sn',
      '-vf', `scale=-2:${quality}:flags=fast_bilinear,fps=${fps}`,
      '-c:v', 'libx264',
      '-preset', 'ultrafast',
      '-tune', 'zerolatency',
      '-threads', '1',
      '-crf', '23',
      '-c:a', 'aac',
      '-b:a', '128k',
      out
    ], res);
    res.download(out);
  } catch (err) { res.status(500).json({ error: err.message }); }
});
app.get('/api/download-zip/:job', protectServer, privateSession, async (req, res) => { const folder = path.join(WORK, req.params.job + '_clips'); if (!fs.existsSync(folder)) return res.status(404).json({ error: 'Job not found.' }); res.setHeader('Content-Type', 'application/zip'); res.setHeader('Content-Disposition', `attachment; filename="${req.params.job}-clips.zip"`); const archive = new ZipArchive({ zlib: { level: 5 } }); archive.on('error', err => { if (!res.headersSent) res.status(500).json({ error: err.message }); else res.end(); }); archive.pipe(res); archive.directory(folder, false); archive.finalize(); });
app.use('/api', (req, res) => res.status(404).json({ error: `API endpoint not found: ${req.method} ${req.path}` }));
app.use((err, req, res, next) => { console.error('Express error:', err.message); if (req.path.startsWith('/api')) return res.status(500).json({ error: 'Server error. Check the VYRO terminal.' }); next(err); });

const server = app.listen(PORT, process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1', () => console.log(`\nVYRO is running: http://localhost:${PORT}\nHealth check: http://localhost:${PORT}/api/health\nKeep this terminal open while using VYRO.\n`));
server.on('error', err => { console.error('VYRO server start failed:', err.message); if (err.code === 'EADDRINUSE') console.error(`Port ${PORT} is already occupied. Stop that app or set another PORT.`); process.exit(1); });










