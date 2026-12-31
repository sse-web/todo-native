const mongoose = require('mongoose');
const { connectDB } = require('../lib/db');
const { handlePreflight } = require('../lib/http');

module.exports = async function handler(req, res) {
  if (handlePreflight(req, res)) return;

  let dbState = 'unconfigured';
  if (process.env.MONGODB_URI) {
    try {
      await connectDB();
      dbState = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
    } catch {
      dbState = 'error';
    }
  }

  return res.status(200).json({
    ok: true,
    runtime: 'vercel-serverless',
    service: 'sse-todo-backend',
    dbState,
    timestamp: new Date().toISOString(),
  });
};
