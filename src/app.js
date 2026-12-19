const express = require('express');

function createApp() {
  const app = express();
  app.use(express.json());

  const tasks = [];
  let nextId = 1;

  app.get('/health', (req, res) => {
    res.json({ status: 'ok', version: process.env.APP_VERSION || 'dev' });
  });

  app.get('/tasks', (req, res) => {
    res.json(tasks);
  });

  app.post('/tasks', (req, res) => {
    const { title } = req.body || {};
    if (!title || typeof title !== 'string') {
      return res.status(400).json({ error: 'title is required' });
    }
    const task = { id: nextId++, title, done: false };
    tasks.push(task);
    res.status(201).json(task);
  });

  app.patch('/tasks/:id', (req, res) => {
    const task = tasks.find((t) => t.id === Number(req.params.id));
    if (!task) return res.status(404).json({ error: 'not found' });
    if (typeof req.body.done === 'boolean') task.done = req.body.done;
    res.json(task);
  });

  app.delete('/tasks/:id', (req, res) => {
    const key = process.env.API_KEY;
    if (!key || req.get('x-api-key') !== key) {
      return res.status(401).json({ error: 'invalid api key' });
    }
    const index = tasks.findIndex((t) => t.id === Number(req.params.id));
    if (index === -1) return res.status(404).json({ error: 'not found' });
    const [task] = tasks.splice(index, 1);
    res.json(task);
  });

  return app;
}

module.exports = { createApp };
