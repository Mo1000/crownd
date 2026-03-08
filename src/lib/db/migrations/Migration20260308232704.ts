import { Migration } from '@mikro-orm/migrations';

export class Migration20260308232704 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table "events" alter column "voting_open_at" type timestamptz using ("voting_open_at"::timestamptz);`);
    this.addSql(`alter table "events" alter column "voting_close_at" type timestamptz using ("voting_close_at"::timestamptz);`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table "events" alter column "voting_open_at" type date using ("voting_open_at"::date);`);
    this.addSql(`alter table "events" alter column "voting_close_at" type date using ("voting_close_at"::date);`);
  }

}
