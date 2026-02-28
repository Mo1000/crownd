import { defineConfig } from "@mikro-orm/core";
import { PostgreSqlDriver } from "@mikro-orm/postgresql";
import { Migrator } from "@mikro-orm/migrations";
import { Category } from "./entities/category.entity";
import { CreditTransaction } from "./entities/credit-transaction.entity";
import { Event } from "./entities/event.entity";
import { JuryMember } from "./entities/jury-member.entity";
import { Nominee } from "./entities/nominee.entity";
import { User } from "./entities/user.entity";
import { Vote } from "./entities/vote.entity";
import { VoteTransaction } from "./entities/vote-transaction.entity";
import dotenv from "dotenv";

dotenv.config();

export default defineConfig({
  // allowGlobalContext: true,
  preferReadReplicas: true,
  driver: PostgreSqlDriver,
  clientUrl: process.env.DATABASE_URL,
  entities: [
    User,
    Event,
    Category,
    Nominee,
    Vote,
    VoteTransaction,
    CreditTransaction,
    JuryMember,
  ],
  debug: process.env.NODE_ENV !== "production",
  migrations: {
    path: "./migrations",
    tableName: "mikro_orm_migrations",
    transactional: true,
  },
  extensions: [Migrator],
});
