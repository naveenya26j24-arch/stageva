import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import { seedDatabase } from './seedService.js';

const reset = process.argv.includes('--reset');

async function main() {
  try {
    await connectDatabase();
    const summary = await seedDatabase({ reset });
    console.log(
      `Stageva seed complete (${reset ? 'reset' : 'upsert'}): ${summary.folkForms} folk forms, ${summary.stageGuides} stage guides, ${summary.plans} sample plans.`
    );
  } catch (error) {
    console.error('Failed to seed Stageva database:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

main();
