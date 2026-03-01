# Guide du système de Query Keys

Ce guide explique comment utiliser le système centralisé de query keys pour React Query (TanStack Query) dans Crownd.

## 📋 Table des matières

1. [Pourquoi un système centralisé ?](#pourquoi)
2. [Structure des query keys](#structure)
3. [Utilisation dans les queries](#queries)
4. [Utilisation dans les mutations](#mutations)
5. [Invalidation des queries](#invalidation)
6. [Exemples complets](#exemples)

---

## <a name="pourquoi"></a>🎯 Pourquoi un système centralisé ?

### Problèmes sans centralisation :

```typescript
// ❌ MAL - Keys éparpillées partout
useQuery({ queryKey: ['events'] })
useQuery({ queryKey: ['event', id] })
useQuery({ queryKey: ['events-list'] })

// Impossible de savoir quelles queries invalider
queryClient.invalidateQueries({ queryKey: ['events'] }) // ⚠️ Manque certaines queries !
```

### Avantages de la centralisation :

```typescript
// ✅ BIEN - Keys centralisées et type-safe
useQuery({ queryKey: queryKeys.events.all })
useQuery({ queryKey: queryKeys.events.detail(id) })
useQuery({ queryKey: queryKeys.events.list({ status: 'active' }) })

// Invalidation complète et sûre
queryClient.invalidateQueries({ queryKey: queryKeys.events.all })
```

**Bénéfices :**
- ✅ Type-safe (autocomplete dans VS Code)
- ✅ Pas de duplication de keys
- ✅ Invalidation fiable et prévisible
- ✅ Refactoring facile
- ✅ Documentation centralisée

---

## <a name="structure"></a>📐 Structure des query keys

Les query keys sont **hiérarchiques** :

```typescript
queryKeys.events.all                    // ['events']
  └─ queryKeys.events.lists()           // ['events', 'list']
       └─ queryKeys.events.list(filters) // ['events', 'list', { status: 'active' }]
  └─ queryKeys.events.details()         // ['events', 'detail']
       └─ queryKeys.events.detail(id)    // ['events', 'detail', 123]
```

### Invalidation hiérarchique :

```typescript
// Invalide TOUTES les queries d'events (listes + détails + stats)
queryClient.invalidateQueries({ queryKey: queryKeys.events.all })

// Invalide SEULEMENT les listes d'events (pas les détails)
queryClient.invalidateQueries({ queryKey: queryKeys.events.lists() })

// Invalide SEULEMENT un event spécifique
queryClient.invalidateQueries({ queryKey: queryKeys.events.detail(123) })
```

---

## <a name="queries"></a>📖 Utilisation dans les queries

### Query simple

```typescript
import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "#/lib/query-keys";

export const useEvent = (id: number) => {
	return useQuery({
		queryKey: queryKeys.events.detail(id),
		queryFn: async () => {
			const response = await fetch(`/api/events/${id}`);
			return response.json();
		},
	});
};
```

### Query avec filtres

```typescript
export const useEvents = (filters?: { status?: string; organizerId?: number }) => {
	return useQuery({
		queryKey: queryKeys.events.list(filters),
		queryFn: async () => {
			const params = new URLSearchParams(filters as Record<string, string>);
			const response = await fetch(`/api/events?${params}`);
			return response.json();
		},
	});
};
```

### Query avec dépendance

```typescript
export const useEventStats = (eventId: number) => {
	return useQuery({
		queryKey: queryKeys.events.stats(eventId),
		queryFn: async () => {
			const response = await fetch(`/api/events/${eventId}/stats`);
			return response.json();
		},
		// Ne fetch que si eventId existe
		enabled: !!eventId,
	});
};
```

---

## <a name="mutations"></a>✏️ Utilisation dans les mutations

### Pattern standard de mutation

```typescript
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "#/lib/query-keys";

export const useCreateEvent = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (data: CreateEventInput) => {
			const response = await fetch("/api/events", {
				method: "POST",
				body: JSON.stringify(data),
			});
			return response.json();
		},
		onSuccess: () => {
			// Invalider toutes les listes d'events
			queryClient.invalidateQueries({ queryKey: queryKeys.events.lists() });
		},
	});
};
```

### Mutation avec navigation

```typescript
export const useUpdateEvent = () => {
	const queryClient = useQueryClient();
	const navigate = useNavigate();

	return useMutation({
		mutationFn: async ({ id, data }: { id: number; data: UpdateEventInput }) => {
			const response = await fetch(`/api/events/${id}`, {
				method: "PATCH",
				body: JSON.stringify(data),
			});
			return response.json();
		},
		onSuccess: (_, { id }) => {
			// Invalider l'event spécifique
			queryClient.invalidateQueries({ queryKey: queryKeys.events.detail(id) });
			// Invalider les listes aussi (ordre, filtres peuvent changer)
			queryClient.invalidateQueries({ queryKey: queryKeys.events.lists() });

			navigate({ to: `/events/${id}` });
		},
	});
};
```

### Mutation avec optimistic update

```typescript
export const useVote = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (voteData: VoteInput) => {
			const response = await fetch("/api/votes", {
				method: "POST",
				body: JSON.stringify(voteData),
			});
			return response.json();
		},
		// Optimistic update : mettre à jour le cache immédiatement
		onMutate: async (voteData) => {
			// Annuler les fetches en cours
			await queryClient.cancelQueries({
				queryKey: queryKeys.votes.stats(voteData.eventId),
			});

			// Sauvegarder l'état précédent
			const previousStats = queryClient.getQueryData(
				queryKeys.votes.stats(voteData.eventId),
			);

			// Mettre à jour optimistiquement
			queryClient.setQueryData(
				queryKeys.votes.stats(voteData.eventId),
				(old: any) => ({
					...old,
					totalVotes: old.totalVotes + voteData.voteCount,
				}),
			);

			return { previousStats };
		},
		// Si erreur, rollback
		onError: (_err, voteData, context) => {
			if (context?.previousStats) {
				queryClient.setQueryData(
					queryKeys.votes.stats(voteData.eventId),
					context.previousStats,
				);
			}
		},
		// Toujours refetch après
		onSettled: (_data, _error, voteData) => {
			queryClient.invalidateQueries({
				queryKey: queryKeys.votes.stats(voteData.eventId),
			});
		},
	});
};
```

---

## <a name="invalidation"></a>🔄 Invalidation des queries

### Invalidation ciblée

```typescript
// ✅ Invalider seulement les listes
queryClient.invalidateQueries({ queryKey: queryKeys.events.lists() });

// ✅ Invalider un event spécifique
queryClient.invalidateQueries({ queryKey: queryKeys.events.detail(123) });

// ✅ Invalider toutes les queries d'events
queryClient.invalidateQueries({ queryKey: queryKeys.events.all });
```

### Invalidation multiple domaines

```typescript
// Après création d'un event, invalider plusieurs domaines
onSuccess: () => {
	queryClient.invalidateQueries({ queryKey: queryKeys.events.lists() });
	queryClient.invalidateQueries({ queryKey: queryKeys.credits.balance() });
};
```

### Clear complet (logout)

```typescript
onSuccess: () => {
	// Effacer TOUTES les queries
	queryClient.clear();
	navigate({ to: "/auth/login" });
};
```

---

## <a name="exemples"></a>📚 Exemples complets

### Exemple 1 : Service auth complet

```typescript
// src/services/hook/mutates/auth.service.ts
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { authClient } from "#/lib/auth-client";
import { queryKeys } from "#/lib/query-keys";
import { useNavigate } from "@tanstack/react-router";

export const useLogin = () => {
	const queryClient = useQueryClient();
	const navigate = useNavigate();

	return useMutation({
		mutationFn: async (data: { email: string; password: string }) => {
			const result = await authClient.signIn.email(data);
			if (result.error) throw result.error;
			return result.data;
		},
		onSuccess: () => {
			// Invalider les queries auth
			queryClient.invalidateQueries({ queryKey: queryKeys.auth.all });
			navigate({ to: "/dashboard" });
		},
	});
};

export const useLogout = () => {
	const queryClient = useQueryClient();
	const navigate = useNavigate();

	return useMutation({
		mutationFn: async () => {
			await authClient.signOut();
		},
		onSuccess: () => {
			// Clear TOUT
			queryClient.clear();
			navigate({ to: "/auth/login" });
		},
	});
};
```

### Exemple 2 : Service events complet

```typescript
// src/services/hook/queries/events.service.ts
import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "#/lib/query-keys";

export const useEvents = (filters?: { status?: string }) => {
	return useQuery({
		queryKey: queryKeys.events.list(filters),
		queryFn: async () => {
			// Fetch logic...
		},
	});
};

export const useEvent = (id: number) => {
	return useQuery({
		queryKey: queryKeys.events.detail(id),
		queryFn: async () => {
			// Fetch logic...
		},
		enabled: !!id,
	});
};

// src/services/hook/mutates/events.service.ts
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "#/lib/query-keys";

export const useCreateEvent = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (data: CreateEventInput) => {
			// Create logic...
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: queryKeys.events.lists() });
			queryClient.invalidateQueries({ queryKey: queryKeys.credits.balance() });
		},
	});
};

export const useDeleteEvent = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (id: number) => {
			// Delete logic...
		},
		onSuccess: (_, id) => {
			// Invalider l'event supprimé
			queryClient.invalidateQueries({ queryKey: queryKeys.events.detail(id) });
			// Invalider les listes
			queryClient.invalidateQueries({ queryKey: queryKeys.events.lists() });
		},
	});
};
```

---

## 🎯 Checklist avant commit

- [ ] Pas de query keys en dur (`['events']`, etc.)
- [ ] Toutes les queries utilisent `queryKeys`
- [ ] Toutes les mutations invalident les bonnes queries
- [ ] Les invalidations sont hiérarchiques (`.all`, `.lists()`, `.detail(id)`)
- [ ] Logout utilise `queryClient.clear()`

---

## 🔗 Ressources

- [TanStack Query Docs](https://tanstack.com/query/latest)
- [Query Keys Best Practices](https://tkdodo.eu/blog/effective-react-query-keys)
- [Fichier source : src/lib/query-keys.ts](./query-keys.ts)
