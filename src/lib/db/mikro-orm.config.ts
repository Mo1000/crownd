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
import { Account } from "./entities/account.entity";
import { Session } from "./entities/session.entity";
import { Jwks } from "./entities/jwks.entity";
import { SeedManager } from "@mikro-orm/seeder";
import {AuditLog, Complaint, CreditPack, PlatformSetting, Verification} from "./entities";

dotenv.config();

const mikroOrmConfig = defineConfig({
  allowGlobalContext: true,
  preferReadReplicas: true,
  driver: PostgreSqlDriver,
  ensureDatabase: true,
  clientUrl: process.env.DATABASE_URL,
  // Connection pool configuration to prevent "too many clients" error
  pool: {
    min: 2,
    max: 10,
    acquireTimeoutMillis: 30000,
    idleTimeoutMillis: 600000,
  },
  entities: [
    Account,
    Session,
    Jwks,
    User,
    Event,
    Category,
    Nominee,
    Vote,
    VoteTransaction,
    CreditTransaction,
    JuryMember,
    AuditLog,
    Complaint,
    PlatformSetting,
    CreditPack,
    Verification,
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
  seeder: {
    path: "./dist/seeders",
    pathTs: "./src/lib/db/seeders",
    defaultSeeder: "DatabaseSeeder",
    glob: "!(*.d).{js,ts}",
    emit: "ts",
  },
  extensions: [Migrator, SeedManager],
});

export default mikroOrmConfig;
