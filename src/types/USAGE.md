# Entity Types Usage Guide

This guide shows how to use the auto-generated TypeScript types from MikroORM entities.

## Import Types

```typescript
// Import individual types
import type { UserData, CreateUserData, UpdateUserData } from "#/types/entities";

// Or import everything
import type * as EntityTypes from "#/types/entities";

// Or use the barrel export
import type { UserData, EventData, ApiResponse } from "#/types";
```

## Usage Examples

### 1. API Route Handlers (TanStack Start)

```typescript
import { createServerFn } from "@tanstack/react-start";
import type { CreateEventData, EventData, ApiResponse } from "#/types";
import { getEm } from "#/lib/db";
import { Event } from "#/lib/db/entities";

// Create event server function
export const createEvent = createServerFn({ method: "POST" })
  .validator((data: CreateEventData) => data)
  .handler(async ({ data }) => {
    const em = await getEm();

    const event = em.create(Event, data);
    await em.persistAndFlush(event);

    return {
      success: true,
      data: event as EventData,
      message: "Événement créé avec succès",
    } satisfies ApiResponse<EventData>;
  });
```

### 2. React Query Hooks

```typescript
import { useMutation, useQuery } from "@tanstack/react-query";
import type { UserData, UpdateUserData } from "#/types";
import { queryKeys } from "#/lib/query-keys";

// Fetch user query
export const useUser = (userId: number) => {
  return useQuery({
    queryKey: queryKeys.users.detail(userId),
    queryFn: async (): Promise<UserData> => {
      const res = await fetch(`/api/users/${userId}`);
      return res.json();
    },
  });
};

// Update user mutation
export const useUpdateUser = () => {
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: UpdateUserData }) => {
      const res = await fetch(`/api/users/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      });
      return res.json() as Promise<UserData>;
    },
  });
};
```

### 3. Form Types

```typescript
import { useForm } from "react-hook-form";
import type { CreateEventData } from "#/types";

interface EventFormProps {
  onSubmit: (data: CreateEventData) => void;
}

export function EventForm({ onSubmit }: EventFormProps) {
  const { register, handleSubmit } = useForm<CreateEventData>({
    defaultValues: {
      name: "",
      description: "",
      votingOpenAt: new Date(),
      votingCloseAt: new Date(),
      // ... other fields
    },
  });

  return <form onSubmit={handleSubmit(onSubmit)}>...</form>;
}
```

### 4. Component Props

```typescript
import type { EventData, NomineeData } from "#/types";

interface EventCardProps {
  event: EventData;
  nominees: NomineeData[];
  onVote?: (nomineeId: number) => void;
}

export function EventCard({ event, nominees, onVote }: EventCardProps) {
  return (
    <div>
      <h2>{event.name}</h2>
      {/* ... */}
    </div>
  );
}
```

### 5. Paginated Responses

```typescript
import type { PaginatedResponse, EventData } from "#/types";

export const getEvents = createServerFn({ method: "GET" })
  .handler(async ({ page = 1, limit = 10 }) => {
    const em = await getEm();

    const [events, total] = await em.findAndCount(Event, {}, {
      limit,
      offset: (page - 1) * limit,
    });

    return {
      data: events as EventData[],
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    } satisfies PaginatedResponse<EventData>;
  });
```

## Available Utility Types

### EntityData<T>
Extracts the plain object type from an entity (removes MikroORM decorators and methods).

```typescript
// User entity becomes plain object type
type UserData = EntityData<User>;
```

### CreateEntityData<T>
Type for creating new entities (excludes id, createdAt, updatedAt, version).

```typescript
// For POST /api/events body
type CreateEventData = CreateEntityData<Event>;
```

### UpdateEntityData<T>
Partial type for updating entities (excludes id, createdAt, version).

```typescript
// For PATCH /api/users/:id body
type UpdateUserData = UpdateEntityData<User>;
```

## Available Entity Types

All entities have three type variants:

- `{Entity}Data` - Full entity data
- `Create{Entity}Data` - Data for creating new entity
- `Update{Entity}Data` - Partial data for updating entity

### Available Entities:
- User (UserData, CreateUserData, UpdateUserData)
- Event (EventData, CreateEventData, UpdateEventData)
- Category (CategoryData, CreateCategoryData, UpdateCategoryData)
- Nominee (NomineeData, CreateNomineeData, UpdateNomineeData)
- Vote (VoteData, CreateVoteData, UpdateVoteData)
- VoteTransaction (VoteTransactionData, CreateVoteTransactionData, UpdateVoteTransactionData)
- CreditTransaction (CreditTransactionData, CreateCreditTransactionData, UpdateCreditTransactionData)
- JuryMember (JuryMemberData, CreateJuryMemberData, UpdateJuryMemberData)
- Account (AccountData, CreateAccountData, UpdateAccountData)
- Session (SessionData, CreateSessionData, UpdateSessionData)
- Jwks (JwksData, CreateJwksData, UpdateJwksData)

## Generic Response Types

### ApiResponse<T>
Standard API response wrapper.

```typescript
interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}
```

### PaginatedResponse<T>
For paginated list responses.

```typescript
interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
```

### ApiError
For error responses.

```typescript
interface ApiError {
  error: string;
  message: string;
  statusCode: number;
  details?: Record<string, any>;
}
```

## Best Practices

1. **Always use types from `#/types`** instead of creating duplicate interfaces
2. **Use `CreateEntityData<T>`** for form data and POST request bodies
3. **Use `UpdateEntityData<T>`** for PATCH request bodies (it's already Partial)
4. **Use `EntityData<T>`** for GET responses and component props
5. **Use generic response types** (ApiResponse, PaginatedResponse) for consistency
6. **Import from barrel export** (`#/types`) for cleaner imports

## Why This Approach?

✅ **Single Source of Truth** - Entity definitions are the only source
✅ **Auto-sync** - Types update automatically when entities change
✅ **Type Safety** - Full TypeScript intellisense and validation
✅ **No Duplication** - No need to maintain separate interfaces
✅ **Consistency** - All entity types follow the same pattern
