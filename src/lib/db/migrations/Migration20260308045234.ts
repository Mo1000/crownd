import { Migration } from '@mikro-orm/migrations';

export class Migration20260308045234 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create table "verification" ("id" uuid not null default gen_random_uuid(), "version" int null default 1, "created_at" timestamptz not null, "updated_at" timestamptz null, "identifier" text not null, "value" text not null, "expires_at" timestamptz not null, constraint "verification_pkey" primary key ("id"));`);

    this.addSql(`alter table "users" drop constraint if exists "users_status_check";`);

    this.addSql(`alter table "users" alter column "status" type text using ("status"::text);`);
    this.addSql(`alter table "users" alter column "status" set default 'new';`);
    this.addSql(`alter table "users" add constraint "users_status_check" check("status" in ('active', 'new', 'suspended', 'low_credit'));`);

    this.addSql(`alter table "account" alter column "is_active" type boolean using ("is_active"::boolean);`);
    this.addSql(`alter table "account" alter column "is_active" set default false;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table "users" drop constraint if exists "users_status_check";`);

    this.addSql(`alter table "account" alter column "is_active" type bool using ("is_active"::bool);`);
    this.addSql(`alter table "account" alter column "is_active" set default true;`);

    this.addSql(`alter table "users" alter column "status" type text using ("status"::text);`);
    this.addSql(`alter table "users" alter column "status" set default 'active';`);
    this.addSql(`alter table "users" add constraint "users_status_check" check("status" in ('active', 'new', 'suspended'));`);
  }

}
