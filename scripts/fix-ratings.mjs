
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error(
    "MONGODB_URI is missing. Run this from the client folder where .env.local exists.",
  );
  process.exit(1);
}

const client = new MongoClient(uri);
await client.connect();
const db = client.db(process.env.DB_NAME || "pixelmart");
const users = db.collection("user");
const products = db.collection("products");
const reviews = db.collection("reviews");
const sellerApplications = db.collection("sellerApplications");

// Diagnostics (prints no secrets): confirm this is the live database.
// Live site currently has 11 users, 20 products (16 approved).
console.log(`Database name: ${db.databaseName}`);
console.log(
  `Before: users=${await users.countDocuments()} products=${await products.countDocuments()} ` +
    `approved=${await products.countDocuments({ status: "approved" })} reviews=${await reviews.countDocuments()}`,
);
const findashBefore = await products.findOne({ name: /FinDash/ });
if (findashBefore) {
  console.log(
    `Before: ${findashBefore.name} header=${findashBefore.ratingAvg} (${findashBefore.ratingCount} reviews)`,
  );
} else {
  console.error(
    "WARNING: FinDash product not found — this may not be the live database.",
  );
}

const daysAgo = (days) => new Date(Date.now() - days * 24 * 60 * 60 * 1000);

// 1. Rename the demo buyer so review cards show a real-looking name.
await users.updateOne(
  { email: "buyer@pixelmart.test", name: "Demo Buyer" },
  { $set: { name: "Rakibul Hasan", updatedAt: new Date() } },
);
await reviews.updateMany(
  { reviewerName: "Demo Buyer" },
  { $set: { reviewerName: "Rakibul Hasan" } },
);

// Replace placeholder portfolio links in seller applications.
await sellerApplications.updateMany(
  { portfolio: /example\.com/ },
  { $set: { portfolio: "https://www.behance.net/" } },
);

// 2. Reviewer pool: the three seeded buyer accounts (fall back to any buyers).
const preferredEmails = [
  "buyer@pixelmart.test",
  "farhan@pixelmart.test",
  "sadia@pixelmart.test",
];
let buyers = await users.find({ email: { $in: preferredEmails } }).toArray();
if (buyers.length < 3) {
  buyers = await users
    .find({ role: "buyer", status: { $ne: "blocked" } })
    .limit(3)
    .toArray();
}
if (!buyers.length) {
  console.error("No buyer accounts found. Run the seed first.");
  await client.close();
  process.exit(1);
}
buyers = preferredEmails
  .map((email) => buyers.find((b) => b.email === email))
  .filter(Boolean)
  .concat(buyers.filter((b) => !preferredEmails.includes(b.email)))
  .slice(0, 3);

const REVIEW_TEXTS = [
  [
    5,
    "Exactly as described. Setup took less than an hour and the documentation is genuinely helpful.",
  ],
  [
    5,
    "Clean structure, easy to customise, and the design quality is well above similar products at this price.",
  ],
  [
    4,
    "Very good value. I would love a few more colour variants, but everything works perfectly.",
  ],
  [
    5,
    "Used it in a client project — saved me at least two weeks of work. Highly recommended.",
  ],
  [
    4,
    "Solid quality and fast download. The seller replied to my question within a day.",
  ],
  [
    5,
    "Beautifully organised files. This is how digital products should be packaged.",
  ],
  [
    5,
    "Bought it for a startup MVP and it covered everything we needed out of the box.",
  ],
  [
    4,
    "Great product overall. Minor tweaks needed for my use case, but the code is easy to follow.",
  ],
  [
    5,
    "The preview images matched the real files exactly. No surprises after download.",
  ],
  [
    5,
    "Well documented and thoughtfully structured. Customising it for my brand was quick.",
  ],
  [
    4,
    "Good quality for the price. A few extra examples would make it perfect.",
  ],
  [
    5,
    "Instant download, clean files, and it worked first try. Very happy with this purchase.",
  ],
];

const approved = await products.find({ status: "approved" }).toArray();
let added = 0;

for (const [productIndex, product] of approved.entries()) {
  const productId = String(product._id);
  const existing = await reviews
    .find({ productId, status: "active" })
    .toArray();
  const reviewedBy = new Set(existing.map((r) => String(r.buyerId)));
  let count = existing.length;

  for (const [buyerIndex, buyer] of buyers.entries()) {
    if (count >= 3) break;
    const buyerId = String(buyer._id);
    if (reviewedBy.has(buyerId)) continue;
    if (String(product.sellerId) === buyerId) continue;

    const [rating, comment] =
      REVIEW_TEXTS[
        (productIndex * buyers.length + buyerIndex) % REVIEW_TEXTS.length
      ];
    const result = await reviews.updateOne(
      { buyerId, productId },
      {
        $setOnInsert: {
          productId,
          productName: product.name,
          productThumbnail: product.thumbnail,
          buyerId,
          reviewerName: buyer.name,
          reviewerImage: buyer.image || "",
          rating,
          comment,
          status: "active",
          moderationReason: "",
          createdAt: daysAgo(8 + ((productIndex * 3 + buyerIndex) % 60)),
          updatedAt: daysAgo(5 + ((productIndex * 3 + buyerIndex) % 40)),
        },
      },
      { upsert: true },
    );
    if (result.upsertedCount) {
      added++;
      count++;
    }
  }
}
console.log(`Approved products checked: ${approved.length}`);
console.log(`New reviews added: ${added}`);

// 3. Recompute rating aggregates for every product from actual reviews.
const allProducts = await products.find({}).toArray();
for (const product of allProducts) {
  const productId = String(product._id);
  const [agg] = await reviews
    .aggregate([
      { $match: { productId, status: "active" } },
      { $group: { _id: null, avg: { $avg: "$rating" }, count: { $sum: 1 } } },
    ])
    .toArray();
  const ratingAvg = agg ? Math.round(agg.avg * 10) / 10 : 0;
  const ratingCount = agg ? agg.count : 0;
  await products.updateOne(
    { _id: product._id },
    { $set: { ratingAvg, ratingCount } },
  );
  if (product.status === "approved") {
    console.log(`  ${product.name}: ${ratingAvg} (${ratingCount} reviews)`);
  }
}

// Read-back verification: header count must equal listed active reviews.
const findashAfter = await products.findOne({ name: /FinDash/ });
if (findashAfter) {
  const listed = await reviews.countDocuments({
    productId: String(findashAfter._id),
    status: "active",
  });
  console.log(
    `After: ${findashAfter.name} header=${findashAfter.ratingAvg} (${findashAfter.ratingCount} reviews), listed=${listed} -> ` +
      (findashAfter.ratingCount === listed ? "MATCH" : "MISMATCH"),
  );
}
console.log(
  `Demo Buyer reviews remaining: ${await reviews.countDocuments({ reviewerName: "Demo Buyer" })}`,
);
console.log("\nRating fix complete. Refresh the live site to see the change.");
await client.close();
