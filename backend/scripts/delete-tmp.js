require("dotenv").config();
const mongoose = require("mongoose");
require("../models/Document");
require("../models/Flashcard");
require("../models/Quiz");
require("../models/ConceptCard");

(async () => {
  await mongoose.connect(process.env.MONGO_URI || process.env.MONGODB_URI);
  const ids = ["6a998cd25e3d9e97ce12d4f6", "6a998eaab6354323f8172ec5"].map(
    (id) => new mongoose.Types.ObjectId(id)
  );

  // Delete related study content rows first
  const db = mongoose.connection.db;
  let childDel = 0;
  const listed = await db.listCollections().toArray();
  for (const c of listed) {
    if (/summary|flash|quiz|concept|card|review/i.test(c.name) && c.name !== "documents") {
      const r = await db.collection(c.name).deleteMany({ document: { $in: ids } });
      childDel += r.deletedCount;
      console.log(`  ${c.name}: ${r.deletedCount}`);
    }
  }

  const r = await db.collection("documents").deleteMany({ _id: { $in: ids } });
  console.log("deleted documents:", r.deletedCount, "| related content rows:", childDel);
  await mongoose.disconnect();
})().catch((e) => { console.error("ERR", e.message); process.exit(1); });