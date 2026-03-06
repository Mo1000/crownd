import { Migration } from '@mikro-orm/migrations';

export class Migration20260306112647 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create table "jwks" ("id" uuid not null default gen_random_uuid(), "version" int null default 1, "created_at" timestamptz not null, "updated_at" timestamptz null, "private_key" text not null, "public_key" text not null, "expires_at" timestamptz null, constraint "jwks_pkey" primary key ("id"));`);

    this.addSql(`create table "users" ("id" uuid not null default gen_random_uuid(), "version" int null default 1, "created_at" timestamptz not null, "updated_at" timestamptz null, "email" varchar(255) not null, "name" varchar(255) not null, "role" text check ("role" in ('organizer', 'admin')) not null default 'organizer', "credit_balance" int not null default 0, "email_verified" boolean not null default false, "status" text check ("status" in ('active', 'new', 'suspended')) not null default 'active', "banned" boolean not null default false, "ban_reason" varchar(255) null, "ban_expires" timestamptz null, constraint "users_pkey" primary key ("id"));`);
    this.addSql(`alter table "users" add constraint "users_email_unique" unique ("email");`);

    this.addSql(`create table "session" ("id" uuid not null default gen_random_uuid(), "version" int null default 1, "created_at" timestamptz not null, "updated_at" timestamptz null, "user_id" uuid not null, "token" text not null, "expires_at" timestamptz not null, "ip_address" varchar(255) null, "user_agent" varchar(255) null, constraint "session_pkey" primary key ("id"));`);
    this.addSql(`create index "session_user_id_idx" on "session" ("user_id");`);
    this.addSql(`alter table "session" add constraint "session_token_unique" unique ("token");`);

    this.addSql(`create table "events" ("id" uuid not null default gen_random_uuid(), "version" int null default 1, "created_at" timestamptz not null, "updated_at" timestamptz null, "organizer_id" uuid not null, "name" varchar(255) not null, "description" text null, "slug" varchar(255) not null, "logo_url" varchar(255) null, "banner_url" varchar(255) null, "custom_colors" jsonb null, "voting_open_at" date not null, "voting_close_at" date not null, "ceremony_at" timestamptz null, "status" text check ("status" in ('draft', 'active', 'closed')) not null default 'draft', "allow_public_results" boolean not null default false, "require_account" boolean not null default false, "jury_enabled" boolean not null default false, "jury_weight" int not null default 50, "credits_cost" int not null, constraint "events_pkey" primary key ("id"));`);
    this.addSql(`alter table "events" add constraint "events_slug_unique" unique ("slug");`);

    this.addSql(`create table "jury_members" ("id" uuid not null default gen_random_uuid(), "version" int null default 1, "created_at" timestamptz not null, "updated_at" timestamptz null, "event_id" uuid not null, "email" varchar(255) not null, "token" varchar(255) not null, "has_voted" boolean not null default false, constraint "jury_members_pkey" primary key ("id"));`);

    this.addSql(`create table "categories" ("id" uuid not null default gen_random_uuid(), "version" int null default 1, "created_at" timestamptz not null, "updated_at" timestamptz null, "event_id" uuid not null, "name" varchar(255) not null, "description" text null, "emoji" varchar(255) null, "is_active" boolean not null default true, "order" int not null default 0, "vote_type" text check ("vote_type" in ('free', 'paid')) not null default 'free', "price_per_vote" int null, constraint "categories_pkey" primary key ("id"));`);

    this.addSql(`create table "nominees" ("id" uuid not null default gen_random_uuid(), "version" int null default 1, "created_at" timestamptz not null, "updated_at" timestamptz null, "category_id" uuid not null, "event_id" uuid not null, "name" varchar(255) not null, "bio" text null, "photo_url" varchar(255) null, "is_active" boolean not null default true, constraint "nominees_pkey" primary key ("id"));`);

    this.addSql(`create table "credit_transactions" ("id" uuid not null default gen_random_uuid(), "version" int null default 1, "created_at" timestamptz not null, "updated_at" timestamptz null, "organizer_id" uuid not null, "amount" int not null, "credit_count" int not null, "type" text check ("type" in ('purchase', 'deduction', 'manual')) not null, "description" text null, "payment_ref" varchar(255) null, constraint "credit_transactions_pkey" primary key ("id"));`);

    this.addSql(`create table "account" ("id" uuid not null default gen_random_uuid(), "version" int null default 1, "created_at" timestamptz not null, "updated_at" timestamptz null, "user_id" uuid not null, "account_id" varchar(255) not null, "provider_id" varchar(255) not null, "access_token" text null, "refresh_token" text null, "access_token_expires_at" timestamptz null, "refresh_token_expires_at" timestamptz null, "scope" varchar(255) null, "id_token" text null, "password" varchar(255) null, "is_active" boolean not null default true, constraint "account_pkey" primary key ("id"));`);
    this.addSql(`alter table "account" add constraint "account_provider_id_account_id_unique" unique ("provider_id", "account_id");`);

    this.addSql(`create table "vote_transactions" ("id" uuid not null default gen_random_uuid(), "version" int null default 1, "created_at" timestamptz not null, "updated_at" timestamptz null, "event_id" uuid not null, "nominee_id" uuid not null, "category_id" uuid not null, "voter_email" varchar(255) not null, "voter_phone" varchar(255) null, "vote_count" int not null, "unit_price" int not null, "total_amount" int not null, "crownd_commission" int not null, "net_amount" int not null, "payment_method" text check ("payment_method" in ('mtn', 'moov')) not null, "payment_status" text check ("payment_status" in ('pending', 'confirmed', 'failed')) not null default 'pending', "payment_ref" varchar(255) null, constraint "vote_transactions_pkey" primary key ("id"));`);

    this.addSql(`create table "votes" ("id" uuid not null default gen_random_uuid(), "version" int null default 1, "created_at" timestamptz not null, "updated_at" timestamptz null, "nominee_id" uuid not null, "category_id" uuid not null, "event_id" uuid not null, "voter_email" varchar(255) null, "voter_phone" varchar(255) null, "vote_count" int not null default 1, "is_paid" boolean not null default false, "transaction_id" uuid null, "ip_address" varchar(255) null, "user_agent" varchar(255) null, constraint "votes_pkey" primary key ("id"));`);

    this.addSql(`alter table "session" add constraint "session_user_id_foreign" foreign key ("user_id") references "users" ("id") on update cascade;`);

    this.addSql(`alter table "events" add constraint "events_organizer_id_foreign" foreign key ("organizer_id") references "users" ("id") on update cascade;`);

    this.addSql(`alter table "jury_members" add constraint "jury_members_event_id_foreign" foreign key ("event_id") references "events" ("id") on update cascade;`);

    this.addSql(`alter table "categories" add constraint "categories_event_id_foreign" foreign key ("event_id") references "events" ("id") on update cascade;`);

    this.addSql(`alter table "nominees" add constraint "nominees_category_id_foreign" foreign key ("category_id") references "categories" ("id") on update cascade;`);
    this.addSql(`alter table "nominees" add constraint "nominees_event_id_foreign" foreign key ("event_id") references "events" ("id") on update cascade;`);

    this.addSql(`alter table "credit_transactions" add constraint "credit_transactions_organizer_id_foreign" foreign key ("organizer_id") references "users" ("id") on update cascade;`);

    this.addSql(`alter table "account" add constraint "account_user_id_foreign" foreign key ("user_id") references "users" ("id") on update cascade;`);

    this.addSql(`alter table "vote_transactions" add constraint "vote_transactions_event_id_foreign" foreign key ("event_id") references "events" ("id") on update cascade;`);
    this.addSql(`alter table "vote_transactions" add constraint "vote_transactions_nominee_id_foreign" foreign key ("nominee_id") references "nominees" ("id") on update cascade;`);
    this.addSql(`alter table "vote_transactions" add constraint "vote_transactions_category_id_foreign" foreign key ("category_id") references "categories" ("id") on update cascade;`);

    this.addSql(`alter table "votes" add constraint "votes_nominee_id_foreign" foreign key ("nominee_id") references "nominees" ("id") on update cascade;`);
    this.addSql(`alter table "votes" add constraint "votes_category_id_foreign" foreign key ("category_id") references "categories" ("id") on update cascade;`);
    this.addSql(`alter table "votes" add constraint "votes_event_id_foreign" foreign key ("event_id") references "events" ("id") on update cascade;`);
    this.addSql(`alter table "votes" add constraint "votes_transaction_id_foreign" foreign key ("transaction_id") references "vote_transactions" ("id") on update cascade on delete set null;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table "session" drop constraint "session_user_id_foreign";`);

    this.addSql(`alter table "events" drop constraint "events_organizer_id_foreign";`);

    this.addSql(`alter table "credit_transactions" drop constraint "credit_transactions_organizer_id_foreign";`);

    this.addSql(`alter table "account" drop constraint "account_user_id_foreign";`);

    this.addSql(`alter table "jury_members" drop constraint "jury_members_event_id_foreign";`);

    this.addSql(`alter table "categories" drop constraint "categories_event_id_foreign";`);

    this.addSql(`alter table "nominees" drop constraint "nominees_event_id_foreign";`);

    this.addSql(`alter table "vote_transactions" drop constraint "vote_transactions_event_id_foreign";`);

    this.addSql(`alter table "votes" drop constraint "votes_event_id_foreign";`);

    this.addSql(`alter table "nominees" drop constraint "nominees_category_id_foreign";`);

    this.addSql(`alter table "vote_transactions" drop constraint "vote_transactions_category_id_foreign";`);

    this.addSql(`alter table "votes" drop constraint "votes_category_id_foreign";`);

    this.addSql(`alter table "vote_transactions" drop constraint "vote_transactions_nominee_id_foreign";`);

    this.addSql(`alter table "votes" drop constraint "votes_nominee_id_foreign";`);

    this.addSql(`alter table "votes" drop constraint "votes_transaction_id_foreign";`);
  }

}
