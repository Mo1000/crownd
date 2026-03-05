# Crownd Database Seeders

Configurable database seeding system for Crownd using MikroORM and Better Auth.

## Features

- ✅ **Production Safety**: Automatic checks prevent seeding in production environments
- 🎯 **Configurable**: Adjust counts for users, events, categories, and nominees
- 🔐 **Better Auth Integration**: Uses Better Auth API for user creation
- 📊 **Batch Processing**: Memory-efficient batch operations
- 🚀 **Progress Logging**: Real-time feedback on seeding progress

## Quick Start

### Run with Default Configuration

```bash
# Run migrations first
bun run migrate

# Run seeder with default settings
bun run seed:run
```

**Default configuration:**
- 10 organizers + 1 super admin
- 20 events
- 5 categories per event
- 6 nominees per category
- **Total**: 11 users, 20 events, 100 categories, 600 nominees

### Custom Configuration

Create a custom seeder file:

```typescript
// src/lib/db/seeders/MyCustomSeeder.ts
import { CustomSeeder } from "./CustomSeeder";
import type { EntityManager } from "@mikro-orm/core";

export class MyCustomSeeder extends CustomSeeder {
  constructor() {
    super({
      userCount: 5,         // 5 organizers (+ 1 admin)
      eventCount: 10,       // 10 events
      categoriesPerEvent: 3,     // 3 categories per event
      nomineesPerCategory: 4,    // 4 nominees per category
      batchSize: 25,        // Process 25 events at a time
    });
  }
}
```

Then run it:

```bash
bunx mikro-orm seeder:run --class=MyCustomSeeder
```

## Configuration Options

| Option | Default | Description |
|--------|---------|-------------|
| `userCount` | 10 | Number of organizer users to create |
| `eventCount` | 20 | Number of events to create |
| `categoriesPerEvent` | 5 | Categories per event |
| `nomineesPerCategory` | 6 | Nominees per category |
| `batchSize` | 50 | Events to process per batch |

## Default Super Admin

The seeder creates one super admin account:

- **Email**: `admin@crownd.io`
- **Password**: `Admin123!@#`
- **Name**: Amos Ahounou
- **Role**: ADMIN
- **Credits**: 10,000

## Default Organizers

Regular organizers are created with:
- **Email**: Random Faker-generated email
- **Password**: `Password123!`
- **Name**: Random Faker-generated name
- **Role**: ORGANIZER
- **Credits**: Random between 10-100
- **Email Verified**: Randomly true/false

## Event Data

Events are seeded with:
- Random name from predefined list (e.g., "Bénin Music Awards 2026")
- Realistic voting dates (open → close → ceremony)
- Random status (draft/active/closed)
- Optional jury system
- Random number of credits cost

## Categories & Nominees

Categories include:
- Best Artist, Song of the Year, Best Newcomer, etc.
- Emojis: 🎵 🎭 👗 🎬 🏆 ⚽ 🎨 📚
- Free or paid votes
- 100-1000 FCFA per vote (if paid)

Nominees include:
- Random full names
- Short bio (2 sentences)
- Avatar image URL
- All active by default

## Production Safety

The seeder includes multiple safety checks:

```typescript
// Checks NODE_ENV
if (process.env.NODE_ENV === 'production') {
  throw new Error('Seeders disabled in production');
}

// Checks database URL
if (DATABASE_URL.includes('prod') || DATABASE_URL.includes('neon.tech')) {
  throw new Error('Production database detected');
}
```

## Available Scripts

```bash
# Run migrations and seed
bun run migration:seed

# Run only migrations
bun run migrate

# Run only seeders
bun run seed:run

# Create a new migration
bun run migration:create

# Rollback last migration
bun run migration:down

# Fresh database (drop + migrate)
bun run migration:fresh
```

## Database Structure

The seeder creates data for these entities:

```
users (via Better Auth)
├── events
    ├── categories
    │   └── nominees
    ├── jury_members
    ├── votes
    ├── vote_transactions
    └── credit_transactions
```

## Troubleshooting

### "No users found" error

Make sure Better Auth is properly configured in `src/lib/auth.ts`.

### Slow seeding

Reduce batch size or counts:

```typescript
super({
  userCount: 3,
  eventCount: 5,
  batchSize: 10,
});
```

### Unique constraint violations

If you run the seeder multiple times, it may fail on unique emails/slugs. Clear the database first:

```bash
bun run migration:fresh
bun run seed:run
```

### Production block even in development

Check your environment variables:

```bash
echo $NODE_ENV          # Should NOT be 'production'
echo $DATABASE_URL      # Should NOT contain 'prod' or 'neon.tech'
```

## Examples

### Minimal Seed (Testing)

```typescript
new CustomSeeder({
  userCount: 2,
  eventCount: 2,
  categoriesPerEvent: 2,
  nomineesPerCategory: 3,
});
```

Result: 3 users, 2 events, 4 categories, 12 nominees

### Large Seed (Staging)

```typescript
new CustomSeeder({
  userCount: 50,
  eventCount: 100,
  categoriesPerEvent: 8,
  nomineesPerCategory: 10,
});
```

Result: 51 users, 100 events, 800 categories, 8000 nominees

### Event-focused Seed

```typescript
new CustomSeeder({
  userCount: 3,
  eventCount: 50,
  categoriesPerEvent: 4,
  nomineesPerCategory: 5,
});
```

Result: 4 users, 50 events, 200 categories, 1000 nominees

## Notes

- **Users are created via Better Auth**, not MikroORM directly
- **All other entities use MikroORM**
- **Batch processing** prevents memory issues with large datasets
- **Transactional commits** ensure data consistency
- **Progress logging** shows real-time status

## Next Steps

After seeding:

1. ✅ Check the admin dashboard: `http://localhost:3000/admin`
2. ✅ Login as admin: `admin@crownd.io` / `Admin123!@#`
3. ✅ Verify events list: `http://localhost:3000/admin/events`
4. ✅ Test voting flows on public pages

---

Created by Smarttco for Crownd · February 2026
