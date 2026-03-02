import { type EntityManager, MikroORM } from "@mikro-orm/core";
import type { PostgreSqlDriver } from "@mikro-orm/postgresql";
import config from "./mikro-orm.config";
import { createServerOnlyFn } from "@tanstack/react-start";

let orm: MikroORM<PostgreSqlDriver> | null = null;

const getOrm = createServerOnlyFn(async function (): Promise<
  MikroORM<PostgreSqlDriver>
> {
  if (!orm) {
    orm = await MikroORM.init<PostgreSqlDriver>(config);

    const generator = orm.schema;
    await generator.ensureDatabase();
    await generator.updateSchema({ wrap: true, safe: true });
  }
  return orm;
});

export const getEm = createServerOnlyFn(
  async function (): Promise<EntityManager> {
    const orm = await getOrm();
    return orm.em.fork();
  },
);

export const closeConnection = createServerOnlyFn(
  async function (): Promise<void> {
    if (orm) {
      await orm.close();
      orm = null;
    }
  },
);

// Re-export all entities
export * from "./entities";
