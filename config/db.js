const { MongoClient } = require('mongodb');

let db;

async function connectDB() {
  if (db) return db;

  const client = new MongoClient(process.env.MONGO_URI);
  await client.connect();
  db = client.db(); 
  console.log('MongoDB connected');
  return db;
}

module.exports = { connectDB };
