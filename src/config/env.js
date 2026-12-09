import "dotenv/config";

const required = ["X_CLIENT_ID", "X_CALLBACK_URL", "SESSION_SECRET"];
for (const key of required) {
  if (!process.env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
}

export const env = {
  port: Number(process.env.PORT || 5000),
  clientId: process.env.X_CLIENT_ID,
  clientSecret: process.env.X_CLIENT_SECRET || "",
  callbackUrl: process.env.X_CALLBACK_URL,
  sessionSecret: process.env.SESSION_SECRET
};
