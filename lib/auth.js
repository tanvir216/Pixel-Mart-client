import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { getDb } from "./mongodb";

let authInstance = null;
let authPromise = null;

async function buildAuth() {
  const db = await getDb();
  const baseURL = (
    process.env.BETTER_AUTH_URL || "http://localhost:3000"
  ).replace(/\/$/, "");

  const socialProviders = {};
  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    socialProviders.google = {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    };
  }

  return betterAuth({
    appName: "PixelMart",
    baseURL,
    secret: process.env.BETTER_AUTH_SECRET,
    database: mongodbAdapter(db),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 6,
      // No email verification / forgot password (per assignment instructions).
      requireEmailVerification: false,
    },
    socialProviders,
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        const passwordPaths = [
          "/sign-up/email",
          "/change-password",
          "/reset-password",
          "/set-password",
        ];
        if (!passwordPaths.includes(ctx.path)) return;
        const password = String(
          ctx.body?.password || ctx.body?.newPassword || "",
        );
        if (
          password.length < 6 ||
          !/[A-Z]/.test(password) ||
          !/[a-z]/.test(password)
        ) {
          throw new APIError("BAD_REQUEST", {
            message:
              "Password must be at least 6 characters and include one uppercase and one lowercase letter.",
          });
        }
      }),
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
        bio: {
          type: "string",
          required: false,
          defaultValue: "",
          input: false,
        },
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
    session: {
      expiresIn: 60 * 60 * 24 * 7, // 7 days
      updateAge: 60 * 60 * 24,
    },

    rateLimit: {
      window: 60,
      max: 100,
      customRules: {
        "/sign-in/email": { window: 60, max: 30 },
        "/sign-up/email": { window: 60, max: 30 },
      },
    },
    trustedOrigins: [baseURL],
    plugins: [
      jwt({
        jwt: {
          issuer: baseURL,
          audience: baseURL,
          expirationTime: "15m",
          definePayload: ({ user }) => ({
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role || "buyer",
          }),
        },
      }),
    ],
  });
}

export async function getAuth() {
  if (authInstance) return authInstance;
  if (!authPromise) {
    authPromise = buildAuth().then((instance) => {
      authInstance = instance;
      return instance;
    });
  }
  return authPromise;
}
