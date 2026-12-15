import process from 'node:process';
import mongoose from 'mongoose';

export async function connectToDatabase() {
  const uri = process.env.MONGODB_URI || process.env.MONGO_URL;
  if (!uri) {
    throw new Error('MONGODB_URI (or MONGO_URL) is required');
  }

  await mongoose.connect(uri);
  console.log('Connected to MongoDB');
}
