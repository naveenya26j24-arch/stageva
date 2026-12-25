import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { createApp } from './app.js';
import { ensureSeedData } from './seed/seedData.js';

async function startServer() {
  try {
    await connectDB();
    console.log(`MongoDB connected: ${env.mongoUri}`);

    await ensureSeedData();
    console.log('Stageva seed data verified.');

    const app = createApp();
    app.listen(env.port, () => {
      console.log(`Stageva server running on http://localhost:${env.port}`);
    });
  } catch (err) {
    console.error('Failed to start Stageva server:', err.message);
    process.exit(1);
  }
}

startServer();
