# PixelMart — Client

PixelMart is a multi-vendor digital product marketplace where independent creators publish and sell website templates, UI kits, source-code packages, graphics, illustrations, e-books and presentation templates, and customers discover, purchase and securely download them.

This repository is the **client** (Next.js App Router). The Express API lives in the separate `pixelmart-server` repository.

- **Live URL:** _add your deployed client URL here_
- **Server repository:** _add your server GitHub URL here_

## Key Features

- Public marketplace: home (hero search, featured/trending/recent products, featured creators, reviews, AI finder), explore with backend search + category/price/rating/file-type filters + sorting + pagination, product details with gallery and verified reviews
- Better Auth (MongoDB adapter) email/password + Google login, JWT plugin; new users are Buyers by default
- Role-based dashboards for **Buyer** (purchases, secure downloads, reviews, wishlist, profile), **Seller** (add/edit products, sales, 90% earnings, charts, reviews) and **Admin** (users, seller applications, product moderation, orders, payments, review moderation)
- Become-a-Seller application flow with admin approval that automatically upgrades Buyer → Seller
- Cart, wishlist and 3-product comparison
- Stripe checkout (initiated and verified by the Express backend) with payment success/failed/cancelled pages
- AI-powered product recommendations (called through the backend so the API key stays secret)
- Framer Motion animations, responsive design, loading/error/not-found pages

## Tech Stack

Next.js (App Router) · React · Tailwind CSS · DaisyUI · Better Auth + MongoDB Adapter · Framer Motion · Recharts · React Hot Toast · SweetAlert2 · Lucide icons

## npm Packages Used

`next`, `react`, `react-dom`, `better-auth`, `mongodb`, `framer-motion`, `recharts`, `react-hot-toast`, `sweetalert2`, `lucide-react`, `daisyui`, `tailwindcss`, `@tailwindcss/postcss`

## Environment Variables

Copy `.env.example` to `.env.local` and fill in:

| Variable                                          | Purpose                                           |
| ------------------------------------------------- | ------------------------------------------------- |
| `NEXT_PUBLIC_API_URL`                             | Express server URL (e.g. `http://localhost:5000`) |
| `BETTER_AUTH_SECRET`                              | Long random secret for Better Auth                |
| `BETTER_AUTH_URL` / `NEXT_PUBLIC_BETTER_AUTH_URL` | This client's URL                                 |
| `MONGODB_URI` / `DB_NAME`                         | Same MongoDB database the server uses             |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`       | Optional Google social login                      |
| `NEXT_PUBLIC_IMGBB_API_KEY`                       | Optional imgbb image uploads                      |

## Run Locally

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run seed                  # demo admin/seller/buyer + products, orders, reviews
npm run dev                   # http://localhost:3000
```

Demo accounts after seeding:

- Admin: `admin@pixelmart.test` / `Admin123`
- Seller: `seller@pixelmart.test` / `Seller123`
- Buyer: `buyer@pixelmart.test` / `Buyer123`

## Deploy

Deploy on Vercel. Set every variable from `.env.example` in the Vercel project, with `BETTER_AUTH_URL` and `NEXT_PUBLIC_BETTER_AUTH_URL` set to the deployed client URL and `NEXT_PUBLIC_API_URL` set to the deployed server URL. Run `npm run seed` once locally against the production database so the live site has demo data and an admin account.
