import { env } from './config/env.js';
import { connectDatabase } from './config/db.js';
import { createApp } from './app.js';
import { seedIfEmpty } from './seed/seedService.js';

const app = createApp();
let server;

async function startServer() {
  try {
    await connectDatabase();
    console.log(`Connected to MongoDB at ${env.mongoUri}`);

    const seeded = await seedIfEmpty();
    if (seeded) {
      console.log(
        `Auto-seeded initial Stageva data (${seeded.folkForms} folk forms, ${seeded.stageGuides} guides, ${seeded.plans} plans).`
      );
    }

    server = app.listen(env.port, () => {
      console.log(`Stageva API listening on http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error('Unable to start Stageva API:', error.message);
    process.exit(1);
  }
}

function shutdown(signal) {
  console.log(`${signal} received, shutting down Stageva API...`);
  if (server) {
    server.close(() => {
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer();
