import express from 'express';
import { getTasksByType, getRecentTasks, getTaskById } from './db.js';

const app = express();
app.use(express.json());

// Get recent tasks (optional limit)
app.get('/tasks', async (req, res) => {
  const type = req.query.type as string | undefined;
  const limit = req.query.limit ? Number(req.query.limit) : 50;
  try {
    if (type) {
      const rows = await getTasksByType(type, limit);
      return res.json({ ok: true, rows });
    }
    const rows = await getRecentTasks(limit);
    return res.json({ ok: true, rows });
  } catch (err) {
    return res.status(500).json({ ok: false, error: String(err) });
  }
});

app.get('/tasks/:id', async (req, res) => {
  const id = Number(req.params.id);
  const row = await getTaskById(id);
  if (!row) return res.status(404).json({ ok: false, error: 'Not found' });
  return res.json({ ok: true, row });
});

const DEFAULT_PORT = process.env.PORT ? Number(process.env.PORT) : 3000;

async function startServer(port: number, maxRetries = 10) {
  const server = app.listen(port, () => {
    console.log(`API server listening on http://localhost:${port}`);
  });

  server.on('error', (err: any) => {
    if (err && err.code === 'EADDRINUSE') {
      console.warn(`Port ${port} is in use. Trying next port...`);
      server.close?.();
      if (maxRetries > 0) {
        setTimeout(() => startServer(port + 1, maxRetries - 1), 200);
      } else {
        console.error('No available ports found; giving up.');
        process.exit(1);
      }
    } else {
      console.error('Server error:', err);
      process.exit(1);
    }
  });

  return server;
}

// Start server with retry logic
void startServer(DEFAULT_PORT, 20);
