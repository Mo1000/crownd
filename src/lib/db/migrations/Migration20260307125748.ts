import { Migration } from '@mikro-orm/migrations';

export class Migration20260307125748 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create table "credit_packs" ("id" uuid not null default gen_random_uuid(), "version" int null default 1, "created_at" timestamptz not null, "updated_at" timestamptz null, "name" varchar(255) not null, "credit_count" int not null, "price" int not null, "is_active" boolean not null default true, "order" int not null default 0, constraint "credit_packs_pkey" primary key ("id"));`);
  }

}
