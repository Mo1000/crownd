import { Migration } from '@mikro-orm/migrations';

export class Migration20260307100658 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create table "platform_settings" ("id" uuid not null default gen_random_uuid(), "version" int null default 1, "created_at" timestamptz not null, "updated_at" timestamptz null, "key" varchar(255) not null, "value" text not null, "label" varchar(255) null, "description" text null, "value_type" varchar(255) not null default 'string', constraint "platform_settings_pkey" primary key ("id"));`);
    this.addSql(`alter table "platform_settings" add constraint "platform_settings_key_unique" unique ("key");`);
  }

}
