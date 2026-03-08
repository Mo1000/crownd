import { Migration } from '@mikro-orm/migrations';

export class Migration20260308010502 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table "platform_settings" add column "is_disabled" boolean null default false;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table "platform_settings" drop column "is_disabled";`);
  }

}
