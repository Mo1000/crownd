import { defineConfig } from "@mikro-orm/postgresql";
import { Migrator } from "@mikro-orm/migrations";
import { PostgreSqlDriver } from "@mikro-orm/postgresql";
import dotenv from "dotenv";
import { Category } from "./entities/category.entity";
import { CreditTransaction } from "./entities/credit-transaction.entity";
import { Event } from "./entities/event.entity";
import { JuryMember } from "./entities/jury-member.entity";
import { Nominee } from "./entities/nominee.entity";
import { User } from "./entities/user.entity";
import { Vote } from "./entities/vote.entity";
import { VoteTransaction } from "./entities/vote-transaction.entity";

dotenv.config();

export default defineConfig({
  allowGlobalContext: true,
  preferReadReplicas: true,
  driver: PostgreSqlDriver,
  ensureDatabase: true,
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
    pathTs: "./src/lib/db/migrations",
    tableName: "mikro_orm_migrations",
    transactional: true,
    path: "./dist/migrations",
    glob: "!(*.d).{js,ts}",
    disableForeignKeys: false,
    allOrNothing: true,
    dropTables: false,
    safe: false,
    emit: "ts",
  },
  extensions: [Migrator],
});
