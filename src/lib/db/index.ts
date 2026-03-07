import { type EntityManager, MikroORM } from "@mikro-orm/core";
import type { PostgreSqlDriver } from "@mikro-orm/postgresql";
import config from "./mikro-orm.config";
import { createServerOnlyFn } from "@tanstack/react-start";

// Singleton ORM instance shared across the app
let orm: MikroORM<PostgreSqlDriver> | null = null;

// Initialize ORM (async) - used by both auth and server functions
export const initOrm = async (): Promise<MikroORM<PostgreSqlDriver>> => {
  if (!orm) {
    orm = await MikroORM.init<PostgreSqlDriver>(config);

    const generator = orm.schema;
    await generator.ensureDatabase();
    await generator.updateSchema({ wrap: true, safe: true });
  }
  return orm;
};

// Get existing ORM instance (synchronous) - for auth adapter
export const getOrmSync = (): MikroORM<PostgreSqlDriver> | null => orm;

const getOrm = createServerOnlyFn(async function (): Promise<
  MikroORM<PostgreSqlDriver>
> {
  return initOrm();
});

export const getEm = createServerOnlyFn(
  async function (): Promise<EntityManager> {
    const orm = await getOrm();
    return orm.em.fork();
  }
);

export const closeConnection = createServerOnlyFn(
  async function (): Promise<void> {
    if (orm) {
      await orm.close();
      orm = null;
    }
  }
);

// Re-export all entities
export * from "./entities";
