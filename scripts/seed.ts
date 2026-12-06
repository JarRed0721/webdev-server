import "dotenv/config";
import mongoose from "mongoose";
import courses from "../Kambaz/Database/courses.json";
import modules from "../Kambaz/Database/modules.json";
import assignments from "../Kambaz/Database/assignments.json";
import enrollments from "../Kambaz/Database/enrollments.json";
import users from "../Kambaz/Database/users.json";

const CONNECTION_STRING =
  process.env.DATABASE_CONNECTION_STRING || "mongodb://127.0.0.1:27017/kambaz";

const collections = { users, courses, modules, assignments, enrollments };

await mongoose.connect(CONNECTION_STRING);
const db = mongoose.connection.db;
console.log(`Seeding database ${mongoose.connection.name}`);
for (const [name, documents] of Object.entries(collections)) {
  const collection = db.collection(name);
  const count = await collection.countDocuments();
  if (count > 0) {
    console.log(`${name}: skipped, already has ${count} documents`);
    continue;
  }
  await collection.insertMany(documents as never[]);
  console.log(`${name}: inserted ${documents.length} documents`);
}
await mongoose.disconnect();
