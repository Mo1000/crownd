import { Migration } from '@mikro-orm/migrations';

export class Migration20260307035548 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create table "audit_logs" ("id" uuid not null default gen_random_uuid(), "version" int null default 1, "created_at" timestamptz not null, "updated_at" timestamptz null, "user_id" uuid null, "action" text check ("action" in ('create', 'update', 'delete', 'login', 'logout', 'approve', 'reject', 'suspend', 'activate', 'payment', 'refund', 'export', 'other')) not null default 'other', "entity_type" text check ("entity_type" in ('user', 'event', 'category', 'nominee', 'vote', 'credit_transaction', 'vote_transaction', 'organizer', 'system')) not null default 'system', "entity_id" uuid null, "description" varchar(255) not null, "old_values" text null, "new_values" text null, "ip_address" varchar(255) null, "user_agent" varchar(255) null, constraint "audit_logs_pkey" primary key ("id"));`);

    this.addSql(`alter table "audit_logs" add constraint "audit_logs_user_id_foreign" foreign key ("user_id") references "users" ("id") on update cascade on delete set null;`);
  }

}
