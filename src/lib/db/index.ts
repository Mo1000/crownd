import { type EntityManager, MikroORM } from "@mikro-orm/core";
import type { PostgreSqlDriver } from "@mikro-orm/postgresql";
import config from "./mikro-orm.config";

let orm: MikroORM<PostgreSqlDriver> | null = null;

export async function getOrm(): Promise<MikroORM<PostgreSqlDriver>> {
  if (!orm) {
    orm = await MikroORM.init<PostgreSqlDriver>(config);

    const generator = orm.schema;
    await generator.ensureDatabase();
    await generator.updateSchema({ wrap: true, safe: true });
  }
  return orm;
}

export async function getEm(): Promise<EntityManager> {
  const orm = await getOrm();
  return orm.em.fork();
}

export async function closeConnection(): Promise<void> {
  if (orm) {
    await orm.close();
    orm = null;
  }
}

// Re-export all entities
export * from "./entities";
