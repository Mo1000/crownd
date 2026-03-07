import { Migration } from '@mikro-orm/migrations';

export class Migration20260307095826 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create table "complaints" ("id" uuid not null default gen_random_uuid(), "version" int null default 1, "created_at" timestamptz not null, "updated_at" timestamptz null, "reporter_email" varchar(255) not null, "reporter_name" varchar(255) null, "type" text check ("type" in ('fraud', 'inappropriate', 'technical', 'other')) not null default 'other', "status" text check ("status" in ('pending', 'reviewed', 'resolved', 'dismissed')) not null default 'pending', "entity_type" text check ("entity_type" in ('event', 'nominee', 'vote', 'other')) not null default 'other', "entity_id" varchar(255) null, "event_id" uuid null, "description" text not null, "admin_note" text null, "resolved_at" timestamptz null, "ip_address" varchar(255) null, constraint "complaints_pkey" primary key ("id"));`);

    this.addSql(`alter table "complaints" add constraint "complaints_event_id_foreign" foreign key ("event_id") references "events" ("id") on update cascade on delete set null;`);
  }

}
