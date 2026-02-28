import { defineConfig } from "@mikro-orm/postgresql";
import dotenv from "dotenv";
dotenv.config();

const config = defineConfig({
  allowGlobalContext: true,
  entities: [],
  clientUrl: process.env.VITE_DATABASE_URL,
  debug: process.env.NODE_ENV === "development",
  preferReadReplicas: true,
});

export default config;
