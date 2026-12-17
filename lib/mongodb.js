import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;

let client;
let clientPromise;

if (!uri) {
  // Throw only when actually used, so `next build` works before .env.local exists.
  clientPromise = Promise.reject(
    new Error("MONGODB_URI is missing. Copy .env.example to .env.local and fill it in.")
  );
  clientPromise.catch(() => {});
} else if (process.env.NODE_ENV === "development") {
  if (!global._pixelmartMongoClient) {
    client = new MongoClient(uri);
    global._pixelmartMongoClient = client.connect();
  }
  clientPromise = global._pixelmartMongoClient;
} else {
  client = new MongoClient(uri);
  clientPromise = client.connect();
}

export async function getDb() {
  const connected = await clientPromise;
  return connected.db(process.env.DB_NAME || "pixelmart");
}

export default clientPromise;
