import { Migration } from '@mikro-orm/migrations';

export class Migration20260304131229 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table "session" drop constraint "session_user_id_foreign";`);

    this.addSql(`alter table "events" drop constraint "events_organizer_id_foreign";`);

    this.addSql(`alter table "jury_members" drop constraint "jury_members_event_id_foreign";`);

    this.addSql(`alter table "categories" drop constraint "categories_event_id_foreign";`);

    this.addSql(`alter table "nominees" drop constraint "nominees_category_id_foreign";`);
    this.addSql(`alter table "nominees" drop constraint "nominees_event_id_foreign";`);

    this.addSql(`alter table "credit_transactions" drop constraint "credit_transactions_organizer_id_foreign";`);

    this.addSql(`alter table "account" drop constraint "account_user_id_foreign";`);

    this.addSql(`alter table "vote_transactions" drop constraint "vote_transactions_category_id_foreign";`);
    this.addSql(`alter table "vote_transactions" drop constraint "vote_transactions_event_id_foreign";`);
    this.addSql(`alter table "vote_transactions" drop constraint "vote_transactions_nominee_id_foreign";`);

    this.addSql(`alter table "votes" drop constraint "votes_category_id_foreign";`);
    this.addSql(`alter table "votes" drop constraint "votes_event_id_foreign";`);
    this.addSql(`alter table "votes" drop constraint "votes_nominee_id_foreign";`);
    this.addSql(`alter table "votes" drop constraint "votes_transaction_id_foreign";`);

    this.addSql(`alter table "jwks" alter column "id" drop default;`);
    this.addSql(`alter table "jwks" alter column "id" type uuid using ("id"::text::uuid);`);
    this.addSql(`alter table "jwks" alter column "id" set default gen_random_uuid();`);

    this.addSql(`alter table "users" alter column "id" drop default;`);
    this.addSql(`alter table "users" alter column "id" type uuid using ("id"::text::uuid);`);
    this.addSql(`alter table "users" alter column "id" set default gen_random_uuid();`);

    this.addSql(`alter table "session" alter column "id" drop default;`);
    this.addSql(`alter table "session" alter column "id" type uuid using ("id"::text::uuid);`);
    this.addSql(`alter table "session" alter column "id" set default gen_random_uuid();`);
    this.addSql(`alter table "session" alter column "user_id" drop default;`);
    this.addSql(`alter table "session" alter column "user_id" type uuid using ("user_id"::text::uuid);`);
    this.addSql(`alter table "session" add constraint "session_user_id_foreign" foreign key ("user_id") references "users" ("id") on update cascade;`);

    this.addSql(`alter table "events" alter column "id" drop default;`);
    this.addSql(`alter table "events" alter column "id" type uuid using ("id"::text::uuid);`);
    this.addSql(`alter table "events" alter column "id" set default gen_random_uuid();`);
    this.addSql(`alter table "events" alter column "organizer_id" drop default;`);
    this.addSql(`alter table "events" alter column "organizer_id" type uuid using ("organizer_id"::text::uuid);`);
    this.addSql(`alter table "events" add constraint "events_organizer_id_foreign" foreign key ("organizer_id") references "users" ("id") on update cascade;`);

    this.addSql(`alter table "jury_members" alter column "id" drop default;`);
    this.addSql(`alter table "jury_members" alter column "id" type uuid using ("id"::text::uuid);`);
    this.addSql(`alter table "jury_members" alter column "id" set default gen_random_uuid();`);
    this.addSql(`alter table "jury_members" alter column "event_id" drop default;`);
    this.addSql(`alter table "jury_members" alter column "event_id" type uuid using ("event_id"::text::uuid);`);
    this.addSql(`alter table "jury_members" add constraint "jury_members_event_id_foreign" foreign key ("event_id") references "events" ("id") on update cascade;`);

    this.addSql(`alter table "categories" alter column "id" drop default;`);
    this.addSql(`alter table "categories" alter column "id" type uuid using ("id"::text::uuid);`);
    this.addSql(`alter table "categories" alter column "id" set default gen_random_uuid();`);
    this.addSql(`alter table "categories" alter column "event_id" drop default;`);
    this.addSql(`alter table "categories" alter column "event_id" type uuid using ("event_id"::text::uuid);`);
    this.addSql(`alter table "categories" add constraint "categories_event_id_foreign" foreign key ("event_id") references "events" ("id") on update cascade;`);

    this.addSql(`alter table "nominees" alter column "id" drop default;`);
    this.addSql(`alter table "nominees" alter column "id" type uuid using ("id"::text::uuid);`);
    this.addSql(`alter table "nominees" alter column "id" set default gen_random_uuid();`);
    this.addSql(`alter table "nominees" alter column "category_id" drop default;`);
    this.addSql(`alter table "nominees" alter column "category_id" type uuid using ("category_id"::text::uuid);`);
    this.addSql(`alter table "nominees" alter column "event_id" drop default;`);
    this.addSql(`alter table "nominees" alter column "event_id" type uuid using ("event_id"::text::uuid);`);
    this.addSql(`alter table "nominees" add constraint "nominees_category_id_foreign" foreign key ("category_id") references "categories" ("id") on update cascade;`);
    this.addSql(`alter table "nominees" add constraint "nominees_event_id_foreign" foreign key ("event_id") references "events" ("id") on update cascade;`);

    this.addSql(`alter table "credit_transactions" alter column "id" drop default;`);
    this.addSql(`alter table "credit_transactions" alter column "id" type uuid using ("id"::text::uuid);`);
    this.addSql(`alter table "credit_transactions" alter column "id" set default gen_random_uuid();`);
    this.addSql(`alter table "credit_transactions" alter column "organizer_id" drop default;`);
    this.addSql(`alter table "credit_transactions" alter column "organizer_id" type uuid using ("organizer_id"::text::uuid);`);
    this.addSql(`alter table "credit_transactions" add constraint "credit_transactions_organizer_id_foreign" foreign key ("organizer_id") references "users" ("id") on update cascade;`);

    this.addSql(`alter table "account" alter column "id" drop default;`);
    this.addSql(`alter table "account" alter column "id" type uuid using ("id"::text::uuid);`);
    this.addSql(`alter table "account" alter column "id" set default gen_random_uuid();`);
    this.addSql(`alter table "account" alter column "user_id" drop default;`);
    this.addSql(`alter table "account" alter column "user_id" type uuid using ("user_id"::text::uuid);`);
    this.addSql(`alter table "account" add constraint "account_user_id_foreign" foreign key ("user_id") references "users" ("id") on update cascade;`);

    this.addSql(`alter table "vote_transactions" alter column "id" drop default;`);
    this.addSql(`alter table "vote_transactions" alter column "id" type uuid using ("id"::text::uuid);`);
    this.addSql(`alter table "vote_transactions" alter column "id" set default gen_random_uuid();`);
    this.addSql(`alter table "vote_transactions" alter column "event_id" drop default;`);
    this.addSql(`alter table "vote_transactions" alter column "event_id" type uuid using ("event_id"::text::uuid);`);
    this.addSql(`alter table "vote_transactions" alter column "nominee_id" drop default;`);
    this.addSql(`alter table "vote_transactions" alter column "nominee_id" type uuid using ("nominee_id"::text::uuid);`);
    this.addSql(`alter table "vote_transactions" alter column "category_id" drop default;`);
    this.addSql(`alter table "vote_transactions" alter column "category_id" type uuid using ("category_id"::text::uuid);`);
    this.addSql(`alter table "vote_transactions" add constraint "vote_transactions_category_id_foreign" foreign key ("category_id") references "categories" ("id") on update cascade;`);
    this.addSql(`alter table "vote_transactions" add constraint "vote_transactions_event_id_foreign" foreign key ("event_id") references "events" ("id") on update cascade;`);
    this.addSql(`alter table "vote_transactions" add constraint "vote_transactions_nominee_id_foreign" foreign key ("nominee_id") references "nominees" ("id") on update cascade;`);

    this.addSql(`alter table "votes" alter column "id" drop default;`);
    this.addSql(`alter table "votes" alter column "id" type uuid using ("id"::text::uuid);`);
    this.addSql(`alter table "votes" alter column "id" set default gen_random_uuid();`);
    this.addSql(`alter table "votes" alter column "nominee_id" drop default;`);
    this.addSql(`alter table "votes" alter column "nominee_id" type uuid using ("nominee_id"::text::uuid);`);
    this.addSql(`alter table "votes" alter column "category_id" drop default;`);
    this.addSql(`alter table "votes" alter column "category_id" type uuid using ("category_id"::text::uuid);`);
    this.addSql(`alter table "votes" alter column "event_id" drop default;`);
    this.addSql(`alter table "votes" alter column "event_id" type uuid using ("event_id"::text::uuid);`);
    this.addSql(`alter table "votes" alter column "transaction_id" drop default;`);
    this.addSql(`alter table "votes" alter column "transaction_id" type uuid using ("transaction_id"::text::uuid);`);
    this.addSql(`alter table "votes" add constraint "votes_category_id_foreign" foreign key ("category_id") references "categories" ("id") on update cascade;`);
    this.addSql(`alter table "votes" add constraint "votes_event_id_foreign" foreign key ("event_id") references "events" ("id") on update cascade;`);
    this.addSql(`alter table "votes" add constraint "votes_nominee_id_foreign" foreign key ("nominee_id") references "nominees" ("id") on update cascade;`);
    this.addSql(`alter table "votes" add constraint "votes_transaction_id_foreign" foreign key ("transaction_id") references "vote_transactions" ("id") on update cascade on delete set null;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table "account" alter column "id" type text using ("id"::text);`);
    this.addSql(`alter table "account" alter column "user_id" type text using ("user_id"::text);`);

    this.addSql(`alter table "account" drop constraint "account_user_id_foreign";`);

    this.addSql(`alter table "categories" alter column "id" type text using ("id"::text);`);
    this.addSql(`alter table "categories" alter column "event_id" type text using ("event_id"::text);`);

    this.addSql(`alter table "categories" drop constraint "categories_event_id_foreign";`);

    this.addSql(`alter table "credit_transactions" alter column "id" type text using ("id"::text);`);
    this.addSql(`alter table "credit_transactions" alter column "organizer_id" type text using ("organizer_id"::text);`);

    this.addSql(`alter table "credit_transactions" drop constraint "credit_transactions_organizer_id_foreign";`);

    this.addSql(`alter table "events" alter column "id" type text using ("id"::text);`);
    this.addSql(`alter table "events" alter column "organizer_id" type text using ("organizer_id"::text);`);

    this.addSql(`alter table "events" drop constraint "events_organizer_id_foreign";`);

    this.addSql(`alter table "jury_members" alter column "id" type text using ("id"::text);`);
    this.addSql(`alter table "jury_members" alter column "event_id" type text using ("event_id"::text);`);

    this.addSql(`alter table "jury_members" drop constraint "jury_members_event_id_foreign";`);

    this.addSql(`alter table "jwks" alter column "id" type text using ("id"::text);`);

    this.addSql(`alter table "nominees" alter column "id" type text using ("id"::text);`);
    this.addSql(`alter table "nominees" alter column "category_id" type text using ("category_id"::text);`);
    this.addSql(`alter table "nominees" alter column "event_id" type text using ("event_id"::text);`);

    this.addSql(`alter table "nominees" drop constraint "nominees_category_id_foreign";`);
    this.addSql(`alter table "nominees" drop constraint "nominees_event_id_foreign";`);

    this.addSql(`alter table "session" alter column "id" type text using ("id"::text);`);
    this.addSql(`alter table "session" alter column "user_id" type text using ("user_id"::text);`);

    this.addSql(`alter table "session" drop constraint "session_user_id_foreign";`);

    this.addSql(`alter table "users" alter column "id" type text using ("id"::text);`);

    this.addSql(`alter table "vote_transactions" alter column "id" type text using ("id"::text);`);
    this.addSql(`alter table "vote_transactions" alter column "event_id" type text using ("event_id"::text);`);
    this.addSql(`alter table "vote_transactions" alter column "nominee_id" type text using ("nominee_id"::text);`);
    this.addSql(`alter table "vote_transactions" alter column "category_id" type text using ("category_id"::text);`);

    this.addSql(`alter table "vote_transactions" drop constraint "vote_transactions_event_id_foreign";`);
    this.addSql(`alter table "vote_transactions" drop constraint "vote_transactions_nominee_id_foreign";`);
    this.addSql(`alter table "vote_transactions" drop constraint "vote_transactions_category_id_foreign";`);

    this.addSql(`alter table "votes" alter column "id" type text using ("id"::text);`);
    this.addSql(`alter table "votes" alter column "nominee_id" type text using ("nominee_id"::text);`);
    this.addSql(`alter table "votes" alter column "category_id" type text using ("category_id"::text);`);
    this.addSql(`alter table "votes" alter column "event_id" type text using ("event_id"::text);`);
    this.addSql(`alter table "votes" alter column "transaction_id" type text using ("transaction_id"::text);`);

    this.addSql(`alter table "votes" drop constraint "votes_nominee_id_foreign";`);
    this.addSql(`alter table "votes" drop constraint "votes_category_id_foreign";`);
    this.addSql(`alter table "votes" drop constraint "votes_event_id_foreign";`);
    this.addSql(`alter table "votes" drop constraint "votes_transaction_id_foreign";`);

    this.addSql(`alter table "account" alter column "id" drop default;`);
    this.addSql(`alter table "account" alter column "id" type int4 using ("id"::int4);`);
    this.addSql(`alter table "account" alter column "user_id" type int4 using ("user_id"::int4);`);
    this.addSql(`create sequence if not exists "account_id_seq";`);
    this.addSql(`select setval('account_id_seq', (select max("id") from "account"));`);
    this.addSql(`alter table "account" alter column "id" set default nextval('account_id_seq');`);
    this.addSql(`alter table "account" add constraint "account_user_id_foreign" foreign key ("user_id") references "users" ("id") on update cascade on delete no action;`);

    this.addSql(`alter table "categories" alter column "id" drop default;`);
    this.addSql(`alter table "categories" alter column "id" type int4 using ("id"::int4);`);
    this.addSql(`alter table "categories" alter column "event_id" type int4 using ("event_id"::int4);`);
    this.addSql(`create sequence if not exists "categories_id_seq";`);
    this.addSql(`select setval('categories_id_seq', (select max("id") from "categories"));`);
    this.addSql(`alter table "categories" alter column "id" set default nextval('categories_id_seq');`);
    this.addSql(`alter table "categories" add constraint "categories_event_id_foreign" foreign key ("event_id") references "events" ("id") on update cascade on delete no action;`);

    this.addSql(`alter table "credit_transactions" alter column "id" drop default;`);
    this.addSql(`alter table "credit_transactions" alter column "id" type int4 using ("id"::int4);`);
    this.addSql(`alter table "credit_transactions" alter column "organizer_id" type int4 using ("organizer_id"::int4);`);
    this.addSql(`create sequence if not exists "credit_transactions_id_seq";`);
    this.addSql(`select setval('credit_transactions_id_seq', (select max("id") from "credit_transactions"));`);
    this.addSql(`alter table "credit_transactions" alter column "id" set default nextval('credit_transactions_id_seq');`);
    this.addSql(`alter table "credit_transactions" add constraint "credit_transactions_organizer_id_foreign" foreign key ("organizer_id") references "users" ("id") on update cascade on delete no action;`);

    this.addSql(`alter table "events" alter column "id" drop default;`);
    this.addSql(`alter table "events" alter column "id" type int4 using ("id"::int4);`);
    this.addSql(`alter table "events" alter column "organizer_id" type int4 using ("organizer_id"::int4);`);
    this.addSql(`create sequence if not exists "events_id_seq";`);
    this.addSql(`select setval('events_id_seq', (select max("id") from "events"));`);
    this.addSql(`alter table "events" alter column "id" set default nextval('events_id_seq');`);
    this.addSql(`alter table "events" add constraint "events_organizer_id_foreign" foreign key ("organizer_id") references "users" ("id") on update cascade on delete no action;`);

    this.addSql(`alter table "jury_members" alter column "id" drop default;`);
    this.addSql(`alter table "jury_members" alter column "id" type int4 using ("id"::int4);`);
    this.addSql(`alter table "jury_members" alter column "event_id" type int4 using ("event_id"::int4);`);
    this.addSql(`create sequence if not exists "jury_members_id_seq";`);
    this.addSql(`select setval('jury_members_id_seq', (select max("id") from "jury_members"));`);
    this.addSql(`alter table "jury_members" alter column "id" set default nextval('jury_members_id_seq');`);
    this.addSql(`alter table "jury_members" add constraint "jury_members_event_id_foreign" foreign key ("event_id") references "events" ("id") on update cascade on delete no action;`);

    this.addSql(`alter table "jwks" alter column "id" drop default;`);
    this.addSql(`alter table "jwks" alter column "id" type int4 using ("id"::int4);`);
    this.addSql(`create sequence if not exists "jwks_id_seq";`);
    this.addSql(`select setval('jwks_id_seq', (select max("id") from "jwks"));`);
    this.addSql(`alter table "jwks" alter column "id" set default nextval('jwks_id_seq');`);

    this.addSql(`alter table "nominees" alter column "id" drop default;`);
    this.addSql(`alter table "nominees" alter column "id" type int4 using ("id"::int4);`);
    this.addSql(`alter table "nominees" alter column "category_id" type int4 using ("category_id"::int4);`);
    this.addSql(`alter table "nominees" alter column "event_id" type int4 using ("event_id"::int4);`);
    this.addSql(`create sequence if not exists "nominees_id_seq";`);
    this.addSql(`select setval('nominees_id_seq', (select max("id") from "nominees"));`);
    this.addSql(`alter table "nominees" alter column "id" set default nextval('nominees_id_seq');`);
    this.addSql(`alter table "nominees" add constraint "nominees_category_id_foreign" foreign key ("category_id") references "categories" ("id") on update cascade on delete no action;`);
    this.addSql(`alter table "nominees" add constraint "nominees_event_id_foreign" foreign key ("event_id") references "events" ("id") on update cascade on delete no action;`);

    this.addSql(`alter table "session" alter column "id" drop default;`);
    this.addSql(`alter table "session" alter column "id" type int4 using ("id"::int4);`);
    this.addSql(`alter table "session" alter column "user_id" type int4 using ("user_id"::int4);`);
    this.addSql(`create sequence if not exists "session_id_seq";`);
    this.addSql(`select setval('session_id_seq', (select max("id") from "session"));`);
    this.addSql(`alter table "session" alter column "id" set default nextval('session_id_seq');`);
    this.addSql(`alter table "session" add constraint "session_user_id_foreign" foreign key ("user_id") references "users" ("id") on update cascade on delete no action;`);

    this.addSql(`alter table "users" alter column "id" drop default;`);
    this.addSql(`alter table "users" alter column "id" type int4 using ("id"::int4);`);
    this.addSql(`create sequence if not exists "users_id_seq";`);
    this.addSql(`select setval('users_id_seq', (select max("id") from "users"));`);
    this.addSql(`alter table "users" alter column "id" set default nextval('users_id_seq');`);

    this.addSql(`alter table "vote_transactions" alter column "id" drop default;`);
    this.addSql(`alter table "vote_transactions" alter column "id" type int4 using ("id"::int4);`);
    this.addSql(`alter table "vote_transactions" alter column "event_id" type int4 using ("event_id"::int4);`);
    this.addSql(`alter table "vote_transactions" alter column "nominee_id" type int4 using ("nominee_id"::int4);`);
    this.addSql(`alter table "vote_transactions" alter column "category_id" type int4 using ("category_id"::int4);`);
    this.addSql(`create sequence if not exists "vote_transactions_id_seq";`);
    this.addSql(`select setval('vote_transactions_id_seq', (select max("id") from "vote_transactions"));`);
    this.addSql(`alter table "vote_transactions" alter column "id" set default nextval('vote_transactions_id_seq');`);
    this.addSql(`alter table "vote_transactions" add constraint "vote_transactions_event_id_foreign" foreign key ("event_id") references "events" ("id") on update cascade on delete no action;`);
    this.addSql(`alter table "vote_transactions" add constraint "vote_transactions_nominee_id_foreign" foreign key ("nominee_id") references "nominees" ("id") on update cascade on delete no action;`);
    this.addSql(`alter table "vote_transactions" add constraint "vote_transactions_category_id_foreign" foreign key ("category_id") references "categories" ("id") on update cascade on delete no action;`);

    this.addSql(`alter table "votes" alter column "id" drop default;`);
    this.addSql(`alter table "votes" alter column "id" type int4 using ("id"::int4);`);
    this.addSql(`alter table "votes" alter column "nominee_id" type int4 using ("nominee_id"::int4);`);
    this.addSql(`alter table "votes" alter column "category_id" type int4 using ("category_id"::int4);`);
    this.addSql(`alter table "votes" alter column "event_id" type int4 using ("event_id"::int4);`);
    this.addSql(`alter table "votes" alter column "transaction_id" type int4 using ("transaction_id"::int4);`);
    this.addSql(`create sequence if not exists "votes_id_seq";`);
    this.addSql(`select setval('votes_id_seq', (select max("id") from "votes"));`);
    this.addSql(`alter table "votes" alter column "id" set default nextval('votes_id_seq');`);
    this.addSql(`alter table "votes" add constraint "votes_nominee_id_foreign" foreign key ("nominee_id") references "nominees" ("id") on update cascade on delete no action;`);
    this.addSql(`alter table "votes" add constraint "votes_category_id_foreign" foreign key ("category_id") references "categories" ("id") on update cascade on delete no action;`);
    this.addSql(`alter table "votes" add constraint "votes_event_id_foreign" foreign key ("event_id") references "events" ("id") on update cascade on delete no action;`);
    this.addSql(`alter table "votes" add constraint "votes_transaction_id_foreign" foreign key ("transaction_id") references "vote_transactions" ("id") on update cascade on delete set null;`);
  }

}
