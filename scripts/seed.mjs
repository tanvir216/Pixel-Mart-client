import { MongoClient } from "mongodb";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error(
    "MONGODB_URI is missing. Fill .env.local first (see .env.example).",
  );
  process.exit(1);
}

const client = new MongoClient(uri);
await client.connect();
const db = client.db(process.env.DB_NAME || "pixelmart");
const baseURL = (
  process.env.BETTER_AUTH_URL || "http://localhost:3000"
).replace(/\/$/, "");

const auth = betterAuth({
  appName: "PixelMart",
  baseURL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: mongodbAdapter(db),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    requireEmailVerification: false,
  },
  user: {
    additionalFields: {
      role: { type: "string", defaultValue: "buyer", input: false },
      status: { type: "string", defaultValue: "active", input: false },
      phone: {
        type: "string",
        required: false,
        defaultValue: "",
        input: false,
      },
      bio: { type: "string", required: false, defaultValue: "", input: false },
      storeName: {
        type: "string",
        required: false,
        defaultValue: "",
        input: false,
      },
      storeDescription: {
        type: "string",
        required: false,
        defaultValue: "",
        input: false,
      },
    },
  },
  plugins: [jwt({ jwt: { issuer: baseURL, audience: baseURL } })],
});

const users = db.collection("user");
const categories = db.collection("categories");
const products = db.collection("products");
const orders = db.collection("orders");
const payments = db.collection("payments");
const reviews = db.collection("reviews");
const sellerApplications = db.collection("sellerApplications");

const img = (seed, w = 900, h = 620) =>
  `https://picsum.photos/seed/${seed}/${w}/${h}`;
const avatar = (seed) => `https://i.pravatar.cc/200?img=${seed}`;
const SAMPLE_FILE =
  "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf";

async function ensureUser({
  name,
  email,
  password,
  image,
  role,
  storeName = "",
  storeDescription = "",
  bio = "",
}) {
  let user = await users.findOne({ email });
  if (!user) {
    const result = await auth.api.signUpEmail({
      body: { name, email, password, image },
      headers: new Headers(),
    });
    user = await users.findOne({ email });
    if (!user && result?.user?.id) {
      user = await users.findOne({ _id: result.user.id });
    }
    console.log(`Created user: ${email}`);
  } else {
    console.log(`User exists: ${email}`);
  }
  await users.updateOne(
    { email },
    {
      $set: {
        name,
        role,
        status: "active",
        storeName,
        storeDescription,
        bio,
        image,
        updatedAt: new Date(),
      },
    },
  );
  const fresh = await users.findOne({ email });
  return { ...fresh, id: String(fresh._id) };
}

const admin = await ensureUser({
  name: "PixelMart Admin",
  email: "admin@pixelmart.test",
  password: "Admin123",
  image: avatar(12),
  role: "admin",
  bio: "Marketplace administrator.",
});
const seller1 = await ensureUser({
  name: "Nusrat Jahan",
  email: "seller@pixelmart.test",
  password: "Seller123",
  image: avatar(47),
  role: "seller",
  storeName: "Nova UI Studio",
  storeDescription:
    "Premium dashboard templates and Figma UI kits for modern web apps.",
  bio: "Product designer crafting clean, developer-friendly interfaces.",
});
const seller2 = await ensureUser({
  name: "Arif Chowdhury",
  email: "codecraft@pixelmart.test",
  password: "Seller123",
  image: avatar(13),
  role: "seller",
  storeName: "CodeCraft",
  storeDescription:
    "Production-ready source code packages: Next.js, Node.js and full-stack starters.",
  bio: "Full-stack developer shipping practical starter kits.",
});
const seller3 = await ensureUser({
  name: "Maya Rahman",
  email: "pixelpress@pixelmart.test",
  password: "Seller123",
  image: avatar(44),
  role: "seller",
  storeName: "Pixel Press",
  storeDescription:
    "E-books, presentation templates and illustration packs for creators and teams.",
  bio: "Writer and illustrator helping creators publish faster.",
});
const buyer = await ensureUser({
  name: "Rakibul Hasan",
  email: "buyer@pixelmart.test",
  password: "Buyer123",
  image: avatar(32),
  role: "buyer",
  bio: "Indie maker building web products.",
});
const buyer2 = await ensureUser({
  name: "Farhan Ahmed",
  email: "farhan@pixelmart.test",
  password: "Buyer123",
  image: avatar(51),
  role: "buyer",
});
const buyer3 = await ensureUser({
  name: "Sadia Islam",
  email: "sadia@pixelmart.test",
  password: "Buyer123",
  image: avatar(45),
  role: "buyer",
});
const applicant = await ensureUser({
  name: "Tanvir Hasan",
  email: "applicant@pixelmart.test",
  password: "Buyer123",
  image: avatar(59),
  role: "buyer",
});

// Approved seller applications for the demo sellers + one pending application.
for (const seller of [seller1, seller2, seller3]) {
  await sellerApplications.updateOne(
    { userId: seller.id },
    {
      $set: {
        userId: seller.id,
        name: seller.name,
        email: seller.email,
        image: seller.image,
        storeName: seller.storeName,
        storeDescription: seller.storeDescription,
        portfolio: "https://www.behance.net/",
        experience: "3+ years",
        productTypes: "Digital products",
        status: "approved",
        adminNote: "",
        updatedAt: new Date(),
      },
      $setOnInsert: { createdAt: new Date() },
    },
    { upsert: true },
  );
}
await sellerApplications.updateOne(
  { userId: applicant.id },
  {
    $set: {
      userId: applicant.id,
      name: applicant.name,
      email: applicant.email,
      image: applicant.image,
      storeName: "Template Harbor",
      storeDescription: "Landing page templates for startups and agencies.",
      portfolio: "https://dribbble.com/",
      experience: "2 years of web design",
      productTypes: "HTML and Next.js landing pages",
      status: "pending",
      adminNote: "",
      updatedAt: new Date(),
    },
    $setOnInsert: { createdAt: new Date() },
  },
  { upsert: true },
);

const CATEGORIES = [
  [
    "Website Templates",
    "Responsive HTML, React and Next.js website templates.",
  ],
  ["UI Kits", "Figma and design-system UI kits for web and mobile apps."],
  [
    "Source Code",
    "Full-stack starter kits and production source-code packages.",
  ],
  ["Graphics & Icons", "Icon packs, social media graphics and design assets."],
  [
    "Illustrations",
    "Hand-crafted illustration packs for products and marketing.",
  ],
  ["E-Books", "Practical e-books for developers, designers and creators."],
  [
    "Presentation Templates",
    "Pitch decks and presentation templates that win rooms.",
  ],
];
for (const [name, description] of CATEGORIES) {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  await categories.updateOne(
    { slug },
    {
      $set: {
        name,
        slug,
        description,
        image: img(slug, 600, 400),
        isActive: true,
      },
      $setOnInsert: { createdAt: new Date() },
    },
    { upsert: true },
  );
}
console.log(`Categories ready: ${CATEGORIES.length}`);

const now = Date.now();
const daysAgo = (days) => new Date(now - days * 24 * 60 * 60 * 1000);

const PRODUCT_SEED = [
  // seller, name, category, price, discount, fileType, size, tags, status, sales, ageDays
  [
    seller1,
    "NovaAdmin — React Dashboard Template",
    "Website Templates",
    59,
    39,
    "ZIP",
    "48 MB",
    ["react", "dashboard", "admin", "tailwind"],
    "approved",
    142,
    150,
  ],
  [
    seller1,
    "FinDash Figma UI Kit for Finance Apps",
    "UI Kits",
    45,
    29,
    "FIG",
    "126 MB",
    ["figma", "fintech", "dashboard", "ui kit"],
    "approved",
    118,
    140,
  ],
  [
    seller1,
    "Shopfront — E-commerce Website Template",
    "Website Templates",
    69,
    49,
    "ZIP",
    "72 MB",
    ["ecommerce", "shop", "nextjs", "store"],
    "approved",
    96,
    120,
  ],
  [
    seller1,
    "Mobile Banking App UI Kit",
    "UI Kits",
    39,
    0,
    "FIG",
    "98 MB",
    ["mobile", "banking", "figma", "app"],
    "approved",
    74,
    95,
  ],
  [
    seller1,
    "Portfolio X — Photographer Portfolio Template",
    "Website Templates",
    35,
    24,
    "ZIP",
    "31 MB",
    ["portfolio", "photography", "gallery"],
    "approved",
    63,
    80,
  ],
  [
    seller1,
    "HealthTrack Dashboard UI Kit",
    "UI Kits",
    42,
    32,
    "FIG",
    "110 MB",
    ["health", "dashboard", "figma"],
    "pending",
    0,
    3,
  ],
  [
    seller2,
    "MERN Commerce — Full-Stack Source Code",
    "Source Code",
    99,
    69,
    "ZIP",
    "18 MB",
    ["mern", "ecommerce", "mongodb", "express", "react"],
    "approved",
    131,
    145,
  ],
  [
    seller2,
    "NextAuth Pro — Next.js SaaS Starter",
    "Source Code",
    79,
    59,
    "ZIP",
    "12 MB",
    ["nextjs", "saas", "auth", "stripe"],
    "approved",
    108,
    130,
  ],
  [
    seller2,
    "API Forge — Express + MongoDB Boilerplate",
    "Source Code",
    49,
    0,
    "ZIP",
    "6 MB",
    ["express", "mongodb", "api", "backend"],
    "approved",
    87,
    110,
  ],
  [
    seller2,
    "ChatWave — Realtime Chat Source Code",
    "Source Code",
    65,
    45,
    "ZIP",
    "15 MB",
    ["chat", "socket", "realtime", "react"],
    "approved",
    58,
    70,
  ],
  [
    seller2,
    "EduLearn LMS Starter Kit",
    "Source Code",
    89,
    64,
    "ZIP",
    "22 MB",
    ["lms", "education", "nextjs", "courses"],
    "approved",
    47,
    45,
  ],
  [
    seller2,
    "Old Landing Page Pack (2021)",
    "Website Templates",
    19,
    0,
    "ZIP",
    "9 MB",
    ["landing", "html"],
    "rejected",
    0,
    20,
  ],
  [
    seller3,
    "React in Practice — Developer E-Book",
    "E-Books",
    24,
    16,
    "PDF",
    "14 MB",
    ["react", "ebook", "javascript", "learning"],
    "approved",
    156,
    135,
  ],
  [
    seller3,
    "Startup Pitch Deck Template Pack",
    "Presentation Templates",
    34,
    22,
    "PPTX",
    "56 MB",
    ["pitch deck", "startup", "presentation", "slides"],
    "approved",
    92,
    105,
  ],
  [
    seller3,
    "Social Spark — 300 Social Media Graphics",
    "Graphics & Icons",
    27,
    18,
    "PSD",
    "210 MB",
    ["social media", "graphics", "instagram", "marketing"],
    "approved",
    84,
    90,
  ],
  [
    seller3,
    "Doodleverse Illustration Pack",
    "Illustrations",
    31,
    0,
    "SVG",
    "38 MB",
    ["illustrations", "svg", "doodle", "web"],
    "approved",
    66,
    75,
  ],
  [
    seller3,
    "IconForge — 2,400 Line Icons",
    "Graphics & Icons",
    22,
    15,
    "SVG",
    "11 MB",
    ["icons", "svg", "line icons", "ui"],
    "approved",
    121,
    125,
  ],
  [
    seller3,
    "Design Systems Handbook E-Book",
    "E-Books",
    29,
    19,
    "PDF",
    "19 MB",
    ["design system", "ebook", "ui", "ux"],
    "approved",
    71,
    60,
  ],
  [
    seller3,
    "Agency Proposal Presentation Kit",
    "Presentation Templates",
    38,
    0,
    "PPTX",
    "64 MB",
    ["agency", "proposal", "presentation"],
    "pending",
    0,
    2,
  ],
  [
    seller1,
    "Restaurant Website Template — Saffron",
    "Website Templates",
    44,
    33,
    "ZIP",
    "41 MB",
    ["restaurant", "food", "website"],
    "approved",
    39,
    25,
  ],
];

const seededProducts = [];
for (const [
  seller,
  name,
  category,
  price,
  discountPrice,
  fileType,
  fileSize,
  tags,
  status,
  totalSales,
  ageDays,
] of PRODUCT_SEED) {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const doc = {
    name,
    slug,
    category,
    shortDescription: `${name} — production-ready, well documented and easy to customise for your next project.`,
    description:
      `${name} is built for real projects, not demos.\n\n` +
      `What's included:\n• Complete, organised source files\n• Setup and customisation documentation\n• Free updates for this major version\n• Responsive, accessible design\n\n` +
      `Licence: use in one end product (yours or a client's). Redistribution of the raw files is not permitted.\n\n` +
      `Support: message the seller through PixelMart for setup questions.`,
    thumbnail: img(slug),
    previewImages: [img(`${slug}-a`), img(`${slug}-b`), img(`${slug}-c`)],
    fileKey: SAMPLE_FILE,
    price,
    discountPrice,
    tags,
    fileType,
    fileSize,
    sellerId: seller.id,
    sellerName: seller.storeName || seller.name,
    sellerEmail: seller.email,
    status,
    rejectionReason:
      status === "rejected"
        ? "Preview images do not show the actual product and the package uses outdated dependencies. Please update and resubmit."
        : "",
    totalSales,
    ratingAvg: 0,
    ratingCount: 0,
    updatedAt: daysAgo(Math.max(1, ageDays - 5)),
  };
  await products.updateOne(
    { slug, sellerId: seller.id },
    { $set: doc, $setOnInsert: { createdAt: daysAgo(ageDays) } },
    { upsert: true },
  );
  const saved = await products.findOne({ slug, sellerId: seller.id });
  seededProducts.push({ ...saved, _id: String(saved._id) });
}
console.log(`Products ready: ${seededProducts.length}`);

const approved = seededProducts.filter((p) => p.status === "approved");
const effective = (p) =>
  p.discountPrice > 0 && p.discountPrice < p.price ? p.discountPrice : p.price;

// Deterministic paid orders across the last 6 months for charts and reviews.
const buyers = [buyer, buyer2, buyer3];
let orderCount = 0;
const purchasedBy = new Map(); // buyerId -> Set(productId)
for (let i = 0; i < 26; i++) {
  const seedKey = `seed-order-${i + 1}`;
  const orderBuyer = buyers[i % buyers.length];
  const product = approved[(i * 5 + 2) % approved.length];
  const second = i % 4 === 0 ? approved[(i * 3 + 7) % approved.length] : null;
  const items = [
    product,
    ...(second && second._id !== product._id ? [second] : []),
  ].map((p) => ({
    productId: p._id,
    name: p.name,
    thumbnail: p.thumbnail,
    category: p.category,
    sellerId: p.sellerId,
    sellerName: p.sellerName,
    regularPrice: p.price,
    price: effective(p),
    quantity: 1,
  }));
  const subtotal = items.reduce((s, item) => s + item.regularPrice, 0);
  const total = items.reduce((s, item) => s + item.price, 0);
  const createdAt = daysAgo(165 - i * 6);
  const transactionId = `pi_seed_${String(i + 1).padStart(4, "0")}`;

  const existing = await orders.findOne({ seedKey });
  let orderId;
  if (!existing) {
    const inserted = await orders.insertOne({
      seedKey,
      buyerId: orderBuyer.id,
      buyerName: orderBuyer.name,
      buyerEmail: orderBuyer.email,
      items,
      subtotal,
      discount: subtotal - total,
      total,
      status: "paid",
      paymentStatus: "paid",
      gateway: "Stripe",
      transactionId,
      stripeSessionId: `cs_seed_${String(i + 1).padStart(4, "0")}`,
      downloads:
        i % 3 === 0
          ? [
              {
                productId: items[0].productId,
                productName: items[0].name,
                count: 2,
                lastAccessedAt: daysAgo(i % 10),
              },
            ]
          : [],
      paidAt: createdAt,
      createdAt,
      updatedAt: createdAt,
    });
    orderId = String(inserted.insertedId);
    orderCount++;
  } else {
    orderId = String(existing._id);
  }

  await payments.updateOne(
    { transactionId },
    {
      $set: {
        orderId,
        buyerId: orderBuyer.id,
        buyerName: orderBuyer.name,
        buyerEmail: orderBuyer.email,
        gateway: "Stripe",
        transactionId,
        stripeSessionId: `cs_seed_${String(i + 1).padStart(4, "0")}`,
        amount: total,
        currency: "USD",
        status: "paid",
        validation: {
          paymentStatus: "paid",
          customerEmail: orderBuyer.email,
          mode: "payment",
        },
        validatedAt: createdAt,
      },
      $setOnInsert: { createdAt },
    },
    { upsert: true },
  );

  if (!purchasedBy.has(orderBuyer.id))
    purchasedBy.set(orderBuyer.id, new Set());
  items.forEach((item) => purchasedBy.get(orderBuyer.id).add(item.productId));
}
console.log(`Paid orders ready (new: ${orderCount})`);

// Reviews for every approved product, so each product's rating average and
// review count always match the reviews shown on its details page.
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
let reviewIndex = 0;
for (const [productIndex, product] of approved.entries()) {
  for (const [buyerIndex, orderBuyer] of buyers.entries()) {
    if (product.sellerId === orderBuyer.id) continue;
    const [rating, comment] =
      REVIEW_TEXTS[
        (productIndex * buyers.length + buyerIndex) % REVIEW_TEXTS.length
      ];
    reviewIndex++;
    await reviews.updateOne(
      { buyerId: orderBuyer.id, productId: product._id },
      {
        $set: {
          productId: product._id,
          productName: product.name,
          productThumbnail: product.thumbnail,
          buyerId: orderBuyer.id,
          reviewerName: orderBuyer.name,
          reviewerImage: orderBuyer.image,
          rating,
          comment,
          status: "active",
          moderationReason: "",
          updatedAt: daysAgo(5 + (reviewIndex % 40)),
        },
        $setOnInsert: { createdAt: daysAgo(8 + (reviewIndex % 60)) },
      },
      { upsert: true },
    );
  }
}
console.log(`Reviews ready: ${reviewIndex}`);

// Refresh rating aggregates from the reviews collection only, so the
// displayed average and count always match the actual reviews.
for (const product of seededProducts) {
  const [agg] = await reviews
    .aggregate([
      { $match: { productId: product._id, status: "active" } },
      { $group: { _id: null, avg: { $avg: "$rating" }, count: { $sum: 1 } } },
    ])
    .toArray();
  await products.updateOne(
    { slug: product.slug, sellerId: product.sellerId },
    {
      $set: agg
        ? { ratingAvg: Math.round(agg.avg * 10) / 10, ratingCount: agg.count }
        : { ratingAvg: 0, ratingCount: 0 },
    },
  );
}

console.log("\nSeed complete. Demo accounts:");
console.log("  Admin:  admin@pixelmart.test  / Admin123");
console.log("  Seller: seller@pixelmart.test / Seller123");
console.log("  Buyer:  buyer@pixelmart.test  / Buyer123");
console.log(`  (admin id: ${admin.id})`);

await client.close();
