// Run this ONCE to fix existing users with double-hashed passwords
// node backend/scripts/fixUsers.js

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

async function fixUsers() {
  try {
    await mongoose.connect("mongodb://localhost:27017/agenttube");
    console.log("Connected to MongoDB");

    const db = mongoose.connection.db;
    const usersCollection = db.collection("users");

    const users = await usersCollection.find({}).toArray();
    console.log(`Found ${users.length} users`);

    if (users.length === 0) {
      console.log("No users to fix.");
      process.exit(0);
    }

    // Delete all existing users - they were created with the buggy double-hash code
    const result = await usersCollection.deleteMany({});
    console.log(
      `Deleted ${result.deletedCount} users. They can now re-register with the fixed code.`,
    );

    await mongoose.disconnect();
    console.log("Done. Restart your backend and register a new user.");
    process.exit(0);
  } catch (err) {
    console.error("Error:", err.message);
    process.exit(1);
  }
}

fixUsers();
