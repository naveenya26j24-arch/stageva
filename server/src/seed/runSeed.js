import { connectDB, disconnectDB } from '../config/db.js';
import { ensureSeedData } from './seedData.js';

async function run() {
  const force = process.argv.includes('--force');
  await connectDB();
  await ensureSeedData({ force });
  console.log(`Stageva database seeded${force ? ' (forced reset)' : ''}.`);
  await disconnectDB();
}

run().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
