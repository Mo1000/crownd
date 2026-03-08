import { Migration } from '@mikro-orm/migrations';

export class Migration20260308005945 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table "platform_settings" alter column "key" type text using ("key"::text);`);
    this.addSql(`alter table "platform_settings" add constraint "platform_settings_key_check" check("key" in ('commission_rate', 'credit_price', 'min_credit_pack', 'low_credit_alert_threshold', 'support_email', 'platform_name', 'max_events_per_organizer', 'vote_rate_limit_per_minute', 'event_cost_base', 'event_cost_paid_votes', 'event_cost_jury', 'event_cost_custom_page', 'event_cost_export'));`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table "platform_settings" drop constraint if exists "platform_settings_key_check";`);

    this.addSql(`alter table "platform_settings" alter column "key" type varchar(255) using ("key"::varchar(255));`);
  }

}
