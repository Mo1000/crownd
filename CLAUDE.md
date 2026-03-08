# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

> Ce fichier est le contexte complet du projet Crownd.
> Lis-le entierement avant d'ecrire la moindre ligne de code.

---

## DEVELOPMENT COMMANDS

**Package Manager:** This project uses **Bun** as the package manager and runtime.

### Setup
```bash
bun install
bunx @better-auth/cli secret  # Generate BETTER_AUTH_SECRET
```

### Development
```bash
bun dev              # Start dev server on port 3000
bun build            # Build for production
bun preview          # Preview production build
```

### Testing & Quality
```bash
bun test             # Run tests with Vitest
bun lint             # Lint with Biome
bun format           # Format with Biome
bun check            # Run Biome checks (lint + format)
```

### Deployment
```bash
bun deploy           # Build and deploy to Cloudflare
```

### UI Components (shadcn/ui)
**IMPORTANT:** Always use shadcn/ui components when available. Install components with bunx:

```bash
bunx --bun shadcn@latest add [component]
# Examples:
bunx --bun shadcn@latest add button
bunx --bun shadcn@latest add input
bunx --bun shadcn@latest add card
bunx --bun shadcn@latest add dialog
bunx --bun shadcn@latest add dropdown-menu
bunx --bun shadcn@latest add form
bunx --bun shadcn@latest add table
```

Available shadcn components to use:
- Forms: `input`, `textarea`, `select`, `checkbox`, `radio-group`, `switch`, `slider`, `label`, `form`
- Feedback: `alert`, `toast`, `dialog`, `alert-dialog`, `popover`, `tooltip`, `progress`, `skeleton`
- Layout: `card`, `separator`, `tabs`, `accordion`, `collapsible`, `aspect-ratio`, `scroll-area`
- Navigation: `dropdown-menu`, `menubar`, `navigation-menu`, `command`, `breadcrumb`, `pagination`
- Data: `table`, `data-table`, `calendar`, `date-picker`
- Misc: `button`, `badge`, `avatar`, `sheet`, `drawer`, `hover-card`, `context-menu`

**Priority:** When building UI, check shadcn/ui first before creating custom components.

### Database (MikroORM)
```bash
bunx mikro-orm migration:create   # Create new migration
bunx mikro-orm migration:up       # Run migrations
bunx mikro-orm schema:update      # Update schema (dev only)
```

---

## PROJET STATUS

**Status actuel:** Super Admin complet - Phase organizer en cours

### Configure et fonctionnel
- TanStack Start (React 19) avec SSR
- Tailwind CSS v4
- Better Auth (configuration de base)
- Cloudflare Workers deployment
- Biome (linting/formatting)
- MikroORM avec PostgreSQL
- Theme toggle (dark/light)
- TanStack Query + Devtools
- **Interface Super Admin complete :**
  - Dashboard (Vue Globale, KPIs temps reel + export XLSX)
  - Organisateurs (liste, recherche, suspension/activation, filtre credits faibles, export XLSX)
  - Evenements (liste, filtres, stats, export XLSX)
  - Votes (liste, types free/paid, stats, export XLSX)
  - Revenus (breakdown commissions, export XLSX)
  - Credits (transactions purchase/deduction/manual)
  - Commissions (suivi par transaction)
  - Rapports & Analytics (overview + chart 7 jours, export XLSX 5 feuilles)
  - Journal d'Audit (logs actions systeme)
  - Signalements (complaints avec workflow traitement)
  - Configuration (parametres plateforme editables)
  - Taux & Tarifs (packs credits CRUD + couts evenements editables)
  - Page detail organisateur (stats, events, credit transactions, status toggle)
- **Entities DB crees :**
  - User, Event, Category, Nominee, Vote, VoteTransaction
  - CreditTransaction, JuryMember, AuditLog
  - Complaint, PlatformSetting, CreditPack
- **Enums :** user, event, vote, credit, audit, complaint
- **Seeder complet** (users, events, categories, nominees, votes, transactions, audit logs, complaints, platform settings, credit packs)
- **Infrastructure email :**
  - Nodemailer + MailDev (dev local sur port 1025/1080)
  - Templates HTML Crownd-branded (admin-credentials, verify-email)
  - Service mail type-safe (`src/services/mail/mail.service.ts`)
- **Typed env config** (`src/lib/env.ts`) — source unique pour toutes les variables d'environnement

### A implementer (MVP)
- Wizard creation evenement (5 etapes + deduction credits)
- Dashboard organisateur (KPIs + gestion events)
- Interface votant publique (4 ecrans mobile-first)
- Integration paiements Mobile Money (Fedapay/PayDunya)
- Votes gratuits + votes payants (packs)
- Notifications email (envoi verification compte organisateur)

---

## 1. QUI SOMMES-NOUS

**Smarttco** est une entreprise tech basee a Cotonou, Benin.
Tagline : *"Innover pour l'Afrique, Impacter le Monde."*

Equipe core :
- **Amos Ahounou** - CEO & Founder
- **Raymond Bocovo** - CMO
- **Juliana Otenia** - COO
- **Wylisse Santos** - CTO

---

## 2. LE PRODUIT : CROWND

**Crownd** est une plateforme SaaS multi-evenements de vote et de recompenses pour l'Afrique de l'Ouest.

- **Tagline** : *"Crown your champions"* / *"Couronnez vos champions"*
- **Domaine cible** : `crownd.io`
- **Admin** : `admin.crownd.io`
- **Marche prioritaire** : Awards musicaux/culturels - Benin, Togo, Cote d'Ivoire, Senegal

### Probleme resolu
Avant Crownd, organiser un vote en ligne pour un evenement africain = bricoler Google Forms ou des outils non adaptes, sans paiement local, sans gestion des categories, sans resultats en temps reel.

### Ce que Crownd fait
Tout organisateur peut creer un evenement de vote, configurer ses categories et nomines, activer des votes gratuits ou payants via Mobile Money, et suivre les resultats en direct - sans ligne de code.

---

## 3. LES TROIS ACTEURS

### 3.1 Super Admin (Smarttco)
- Acces : `admin.crownd.io`
- Voit TOUT : tous les organisateurs, tous les evenements, toutes les transactions
- Peut : activer/suspendre des organisateurs, attribuer des credits manuellement, configurer les taux de commission et les prix des packs de credits, exporter des rapports globaux
- Identite visuelle : badge violet `Super Admin`, avatar lightning, nom "Amos Ahounou"

### 3.2 Organisateur
- Acces : `app.crownd.io`
- S'inscrit seul (email + password, pas de validation manuelle requise)
- Peut gerer plusieurs evenements simultanes selon ses credits disponibles
- Voit uniquement ses propres donnees (isolation stricte)
- Recoit une notification quand son solde passe sous 15 credits

### 3.3 Votant (Public)
- Pas de compte requis par defaut (l'organisateur peut l'activer)
- Accede via URL publique : `crownd.io/[event-slug]`
- Experience 100% mobile-first
- Peut voter dans plusieurs categories d'un meme evenement

---

## 4. MODELE ECONOMIQUE

### Systeme de credits
Les organisateurs achetent des credits, les credits sont consommes a la creation d'evenements.

**Cout de creation d'un evenement :**
| Option | Credits |
|--------|---------|
| Base (creation evenement) | 10 |
| Votes payants actives | +5 |
| Systeme jury active | +3 |
| Page personnalisee (logo/couleurs) | +2 |
| Export resultats (Excel/CSV) | +2 |

**Pack de credits (exemple configure par le Super Admin) :**
- 50 credits = 5 000 FCFA

### Commissions sur votes payants
- Taux configurable par le Super Admin (defaut : 10%)
- Preleve automatiquement sur chaque transaction de pack de votes
- Crownd collecte -> deduit commission -> reverse le net a l'organisateur apres cloture de l'evenement

### Sources de revenus Crownd (Smarttco)
1. Vente de packs de credits (100% Crownd)
2. Commission sur votes payants (% configurable)

---

## 5. FONCTIONNALITES DETAILLEES

### 5.1 Creation d'evenement (Wizard 5 etapes)

**Etape 1 - Infos generales**
- Nom, description
- Date ouverture votes, date cloture, date ceremonie
- Logo + banniere (upload)
- URL personnalisee : `crownd.io/[slug]`

**Etape 2 - Categories**
- Creation libre (pas de liste predefinie)
- Champs : nom, description, icone/emoji, statut
- Drag & drop pour reordonner
- Activation/desactivation individuelle

**Etape 3 - Nomines**
- Par categorie : nom, photo, biographie courte
- Import CSV possible
- Modification apres lancement autorisee

**Etape 4 - Parametres de vote**
- Votes par personne : 1 / N / Illimite (packs)
- Gratuit ou payant
- Compte requis : Non / Requis / Optionnel
- Identification votant : Email / Telephone / Les deux
- Jury : Oui/Non + % ponderation jury vs public
- Resultats publics en temps reel : Oui / Non / Apres cloture seulement

**Etape 5 - Recapitulatif & validation**
- Cout total en credits detaille
- Si credits suffisants -> bouton "Creer" -> deduction immediate
- Si insuffisants -> message clair + bouton "Recharger"

### 5.2 Packs de votes (Systeme de paiement votant)

Les votants n'achetent pas des votes a l'unite, ils achetent des **packs**.

**Flux :**
1. Votant selectionne un nomine
2. Modal s'ouvre avec selecteur de packs (5 / 10 / 20 / 50 votes, ou input custom)
3. Calcul automatique affiche : `N votes x Prix unitaire = Total FCFA`
4. Choix du paiement : MTN Mobile Money ou Moov Money
5. Paiement confirme -> votes enregistres instantanement
6. Email/SMS de confirmation

**Regles :**
- Un votant peut acheter plusieurs packs pour le meme nomine (cumulatif)
- Un votant peut voter dans plusieurs categories
- L'organisateur configure le prix unitaire par vote en FCFA

### 5.3 Systeme anti-fraude
- Email obligatoire minimum (1 email = 1 vote gratuit par categorie)
- OTP SMS optionnel configurable
- Rate limiting automatique (max requetes/IP/minute)
- CAPTCHA si comportement suspect
- Logs complets (timestamp, IP, device) pour chaque vote

### 5.4 Systeme jury
- Organisateur invite des jures par email
- Ponderation configurable : ex. 40% jury / 60% public
- Resultats finaux = score pondere

---

## 6. STACK TECHNIQUE

### Configuration Actuelle
```
Frontend   : TanStack Start (React 19) - SSR/ISR
Styling    : Tailwind CSS v4
Deployment : Cloudflare Workers
Auth       : Better Auth
ORM        : MikroORM
DB         : PostgreSQL
Linting    : Biome (remplace ESLint + Prettier)
Testing    : Vitest + Testing Library
Icons      : Lucide React
UI         : shadcn/ui
```

### A Integrer (MVP)
```
Paiements  : Fedapay ou PayDunya (agregateur MTN + Moov)
Images     : Cloudinary ou AWS S3 + CDN
Cache      : Redis (stats temps reel, rate limiting)
Emails     : Resend
```

### Path Aliases
```typescript
// Deux alias disponibles:
import { x } from '#/lib/utils'   // Prefere (defini dans package.json)
import { x } from '@/lib/utils'   // Alternative
```

### Biome Configuration
- **Format:** Tabs (pas spaces)
- **Quotes:** Double quotes pour JavaScript/TypeScript
- **Import organization:** Automatique
- Fichiers exclus: `routeTree.gen.ts`, `styles.css`

### TypeScript Configuration
- `experimentalDecorators: true` (pour MikroORM)
- `emitDecoratorMetadata: true` (pour MikroORM)

### React Query (TanStack Query) - Query Keys System

**IMPORTANT:** Toujours utiliser le systeme de query keys centralise dans `src/lib/query-keys.ts`

**Regles strictes:**
1. **JAMAIS** de query keys en dur dans les composants ou hooks
2. **TOUJOURS** utiliser `queryKeys` depuis `#/lib/query-keys`
3. **TOUJOURS** invalider les queries apres mutations avec `queryClient.invalidateQueries()`

**Structure des query keys:**
```typescript
// Hierarchique et type-safe
queryKeys.auth.all                    // ['auth']
queryKeys.auth.session()              // ['auth', 'session']
queryKeys.events.list({ status: 'active' })  // ['events', 'list', { status: 'active' }]
queryKeys.events.detail(123)          // ['events', 'detail', 123]
```

**Pattern pour les mutations:**
```typescript
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "#/lib/query-keys";

export const useCreateEvent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data) => { /* ... */ },
    onSuccess: () => {
      // Invalider TOUTES les queries d'events
      queryClient.invalidateQueries({ queryKey: queryKeys.events.all });
      // OU invalider seulement les listes
      queryClient.invalidateQueries({ queryKey: queryKeys.events.lists() });
    },
  });
};
```

**Pattern pour les queries:**
```typescript
import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "#/lib/query-keys";

export const useEvent = (id: number) => {
  return useQuery({
    queryKey: queryKeys.events.detail(id),
    queryFn: async () => { /* ... */ },
  });
};
```

**Invalidation apres logout:**
```typescript
onSuccess: () => {
  // Effacer TOUTES les queries
  queryClient.clear();
  navigate({ to: "/auth/login" });
}
```

**Domaines de query keys disponibles:**
- `auth` - Session, user
- `users` - Liste utilisateurs, detail
- `events` - Liste evenements, detail, stats
- `categories` - Liste categories par event
- `nominees` - Liste nomines par event/category
- `votes` - Stats votes, resultats
- `credits` - Balance, transactions
- `jury` - Membres jury

---

## 7. STRUCTURE DU PROJET

### Structure Actuelle
```
crownd/
├── CLAUDE.md
├── src/
│   ├── routes/
│   │   ├── __root.tsx
│   │   ├── index.tsx
│   │   ├── auth/
│   │   │   ├── login.tsx
│   │   │   └── register.tsx
│   │   └── _authed/
│   │       ├── admin.tsx                    <- Layout admin (AdminSidebar)
│   │       ├── admin/
│   │       │   ├── dashboard.tsx            <- Vue Globale (KPIs)
│   │       │   ├── organizers/index.tsx     <- Liste organisateurs
│   │       │   ├── events/index.tsx         <- Liste evenements
│   │       │   ├── votes.tsx
│   │       │   ├── revenue.tsx
│   │       │   ├── credits.tsx
│   │       │   ├── commissions.tsx
│   │       │   ├── reports.tsx
│   │       │   ├── audit-logs.tsx
│   │       │   ├── complaints.tsx           <- Signalements
│   │       │   ├── settings.tsx             <- Configuration plateforme
│   │       │   └── pricing.tsx              <- Packs credits + couts evenements
│   │       ├── organizer.tsx                <- Layout organisateur (a faire)
│   │       └── organizer/
│   │           ├── dashboard.tsx            <- (scaffold)
│   │           └── events/
│   │               ├── index.tsx
│   │               ├── new.tsx              <- Wizard (a implementer)
│   │               └── details/$eventId.tsx
│   ├── components/
│   │   ├── ui/                              <- shadcn/ui components
│   │   ├── layout/sidebar/
│   │   │   ├── AdminSidebar.tsx
│   │   │   └── OrganizerSidebar.tsx
│   │   ├── states.tsx                       <- LoadingState, ErrorState
│   │   └── ThemeToggle.tsx
│   ├── enums/
│   │   ├── audit.enum.ts
│   │   ├── complaint.enum.ts
│   │   ├── credit.enum.ts
│   │   ├── event.enum.ts
│   │   ├── user.enum.ts
│   │   └── vote.enum.ts
│   ├── lib/
│   │   ├── db/
│   │   │   ├── entities/
│   │   │   │   ├── base.entity.ts
│   │   │   │   ├── user.entity.ts
│   │   │   │   ├── event.entity.ts
│   │   │   │   ├── category.entity.ts
│   │   │   │   ├── nominee.entity.ts
│   │   │   │   ├── vote.entity.ts
│   │   │   │   ├── vote-transaction.entity.ts
│   │   │   │   ├── credit-transaction.entity.ts
│   │   │   │   ├── jury-member.entity.ts
│   │   │   │   ├── audit-log.entity.ts
│   │   │   │   ├── complaint.entity.ts      <- Signalements
│   │   │   │   ├── platform-setting.entity.ts <- Config cle/valeur
│   │   │   │   └── credit-pack.entity.ts    <- Packs credits organisateurs
│   │   │   ├── seeders/
│   │   │   │   ├── CustomSeeder.ts
│   │   │   │   └── ProductionSafeSeeder.ts
│   │   │   ├── mikro-orm.config.ts
│   │   │   └── index.ts
│   │   ├── auth.ts
│   │   ├── auth-client.ts
│   │   ├── env.ts                           <- Source unique des variables d'env (typees)
│   │   ├── mailer.ts                        <- Config nodemailer + sendMail()
│   │   ├── query-keys.ts                    <- Centralise tous les query keys
│   │   └── utils.ts
│   ├── services/
│   │   ├── api/
│   │   │   └── admin/                       <- Server functions admin (1 fichier par domaine)
│   │   │       ├── admin.admin.api.ts       <- KPIs dashboard, getAdminAdmins, createAdminAccount
│   │   │       ├── organizer.admin.api.ts   <- getAdminOrganizers, detail, updateStatus, addCredits
│   │   │       ├── event.admin.api.ts       <- getAdminEvents
│   │   │       ├── vote.admin.api.ts        <- getAdminVotes
│   │   │       ├── credit.admin.api.ts      <- getAdminCredits, getAdminCommissions
│   │   │       ├── commission.admin.api.ts  <- getAdminCommissions
│   │   │       ├── report.admin.api.ts      <- getAdminReports, getAdminRevenue
│   │   │       ├── setting.admin.api.ts     <- getPlatformSettings, updatePlatformSetting, CreditPack CRUD
│   │   │       ├── complaint.admin.api.ts   <- getAdminComplaints, updateComplaintStatus
│   │   │       └── log.admin.api.ts         <- getAdminAuditLogs
│   │   ├── hook/
│   │   │   ├── queries/admin.service.ts     <- Hooks useQuery/useMutation admin
│   │   │   └── mutates/auth.service.ts
│   │   └── mail/
│   │       └── mail.service.ts              <- sendAdminCredentialsEmail, sendVerifyEmailToOrganizer
│   └── stores/
│       └── root.store.ts
├── emails/
│   ├── server/
│   │   └── smtp_dev_server.mjs              <- Serveur MailDev (dev uniquement)
│   └── templates/
│       ├── admin-credentials.html           <- Email credentials nouvel admin
│       └── verify-email.html               <- Email verification compte organisateur
├── wrangler.jsonc
├── biome.json
├── vite.config.ts
└── tsconfig.json
```

### Structure Cible (a creer)
```
src/
├── routes/
│   ├── __root.tsx
│   ├── index.tsx                <- Landing page publique
│   ├── (auth)/
│   │   ├── login.tsx
│   │   └── register.tsx
│   ├── (organizer)/             <- Dashboard organisateur
│   │   ├── dashboard.tsx
│   │   ├── events/
│   │   │   ├── index.tsx
│   │   │   ├── new.tsx          <- Wizard creation
│   │   │   └── $eventId/
│   │   │       ├── index.tsx
│   │   │       ├── categories.tsx
│   │   │       ├── nominees.tsx
│   │   │       └── settings.tsx
│   │   ├── credits.tsx
│   │   └── revenue.tsx
│   ├── (admin)/                 <- Super Admin Smarttco
│   │   ├── dashboard.tsx
│   │   ├── organizers/
│   │   │   ├── index.tsx
│   │   │   └── $organizerId.tsx
│   │   ├── events.tsx
│   │   ├── credits.tsx
│   │   └── settings.tsx
│   └── (public)/                <- Interface votant
│       └── $eventSlug/
│           ├── index.tsx        <- Page evenement
│           ├── $categoryId.tsx  <- Nomines
│           └── confirm.tsx      <- Confirmation vote
├── components/
│   ├── ui/                      <- shadcn/ui components
│   ├── layout/
│   │   ├── OrganizerSidebar.tsx
│   │   ├── AdminSidebar.tsx
│   │   └── PublicNav.tsx
│   ├── dashboard/               <- Composants dashboard organisateur
│   ├── admin/                   <- Composants super admin
│   ├── vote/                    <- Composants interface votant
│   │   ├── EventHero.tsx
│   │   ├── CategoryList.tsx
│   │   ├── NomineeGrid.tsx
│   │   └── VotePackModal.tsx
│   └── wizard/                  <- Wizard creation evenement
└── lib/
    ├── db/
    │   ├── entities/
    │   │   ├── base.entity.ts
    │   │   ├── user.entity.ts
    │   │   ├── event.entity.ts
    │   │   ├── category.entity.ts
    │   │   ├── nominee.entity.ts
    │   │   ├── vote.entity.ts
    │   │   ├── vote-transaction.entity.ts
    │   │   ├── credit-transaction.entity.ts
    │   │   └── jury-member.entity.ts
    │   ├── mikro-orm.config.ts
    │   └── index.ts
    ├── auth.ts
    ├── payments.ts              <- Fedapay/PayDunya
    └── utils.ts
```

---

## 8. SCHEMA BASE DE DONNEES (MikroORM Entities)

```typescript
// Base entity (existe deja)
@Entity()
export abstract class AppBaseEntity extends BaseEntity {
  @PrimaryKey()
  id!: number;

  @Property({ version: true, nullable: true })
  version?: number;

  @Property({ onCreate: () => new Date() })
  createdAt: Date = new Date();

  @Property({ nullable: true, onUpdate: () => new Date() })
  updatedAt?: Date;
}

// users - organisateurs et super admins
@Entity()
export class User extends AppBaseEntity {
  @Property() email!: string;
  @Property() passwordHash!: string;
  @Property() name!: string;
  @Enum(() => UserRole) role!: 'organizer' | 'admin';
  @Property({ default: 0 }) creditBalance!: number;
  @Property({ default: true }) isActive!: boolean;
}

// events
@Entity()
export class Event extends AppBaseEntity {
  @ManyToOne(() => User) organizer!: User;
  @Property() name!: string;
  @Property({ type: 'text', nullable: true }) description?: string;
  @Property({ unique: true }) slug!: string;
  @Property({ nullable: true }) logoUrl?: string;
  @Property({ nullable: true }) bannerUrl?: string;
  @Property({ type: 'json', nullable: true }) customColors?: object;
  @Property() votingOpenAt!: Date;
  @Property() votingCloseAt!: Date;
  @Property({ nullable: true }) ceremonyAt?: Date;
  @Enum(() => EventStatus) status!: 'draft' | 'active' | 'closed';
  @Property({ default: false }) allowPublicResults!: boolean;
  @Property({ default: false }) requireAccount!: boolean;
  @Property({ default: false }) juryEnabled!: boolean;
  @Property({ default: 50 }) juryWeight!: number;
  @Property() creditsCost!: number;
}

// categories
@Entity()
export class Category extends AppBaseEntity {
  @ManyToOne(() => Event) event!: Event;
  @Property() name!: string;
  @Property({ nullable: true }) description?: string;
  @Property({ nullable: true }) emoji?: string;
  @Property({ default: true }) isActive!: boolean;
  @Property({ default: 0 }) order!: number;
  @Enum(() => VoteType) voteType!: 'free' | 'paid';
  @Property({ nullable: true }) pricePerVote?: number;
}

// nominees
@Entity()
export class Nominee extends AppBaseEntity {
  @ManyToOne(() => Category) category!: Category;
  @ManyToOne(() => Event) event!: Event;
  @Property() name!: string;
  @Property({ type: 'text', nullable: true }) bio?: string;
  @Property({ nullable: true }) photoUrl?: string;
  @Property({ default: true }) isActive!: boolean;
}

// votes
@Entity()
export class Vote extends AppBaseEntity {
  @ManyToOne(() => Nominee) nominee!: Nominee;
  @ManyToOne(() => Category) category!: Category;
  @ManyToOne(() => Event) event!: Event;
  @Property({ nullable: true }) voterEmail?: string;
  @Property({ nullable: true }) voterPhone?: string;
  @Property({ default: 1 }) voteCount!: number;
  @Property({ default: false }) isPaid!: boolean;
  @ManyToOne(() => VoteTransaction, { nullable: true }) transaction?: VoteTransaction;
  @Property({ nullable: true }) ipAddress?: string;
  @Property({ nullable: true }) userAgent?: string;
}

// vote_transactions (packs de votes achetes par votants)
@Entity()
export class VoteTransaction extends AppBaseEntity {
  @ManyToOne(() => Event) event!: Event;
  @ManyToOne(() => Nominee) nominee!: Nominee;
  @ManyToOne(() => Category) category!: Category;
  @Property() voterEmail!: string;
  @Property() voteCount!: number;
  @Property() unitPrice!: number;
  @Property() totalAmount!: number;
  @Property() crowndCommission!: number;
  @Property() netAmount!: number;
  @Enum(() => PaymentMethod) paymentMethod!: 'mtn' | 'moov';
  @Enum(() => PaymentStatus) paymentStatus!: 'pending' | 'confirmed' | 'failed';
  @Property({ nullable: true }) paymentRef?: string;
}

// credit_transactions (achats credits par organisateurs)
@Entity()
export class CreditTransaction extends AppBaseEntity {
  @ManyToOne(() => User) organizer!: User;
  @Property() amount!: number;
  @Property() creditCount!: number;
  @Enum(() => CreditTransactionType) type!: 'purchase' | 'deduction' | 'manual';
  @Property({ nullable: true }) description?: string;
  @Property({ nullable: true }) paymentRef?: string;
}

// jury_members
@Entity()
export class JuryMember extends AppBaseEntity {
  @ManyToOne(() => Event) event!: Event;
  @Property() email!: string;
  @Property() token!: string;
  @Property({ default: false }) hasVoted!: boolean;
}

// complaints - signalements soumis par les votants/organisateurs
@Entity()
export class Complaint extends AppBaseEntity {
  @Property() reporterEmail!: string;
  @Property({ nullable: true }) reporterName?: string;
  @Enum() type!: 'fraud' | 'inappropriate' | 'technical' | 'other';
  @Enum() status!: 'pending' | 'reviewed' | 'resolved' | 'dismissed';
  @Enum() entityType!: 'event' | 'nominee' | 'vote' | 'other';
  @Property({ nullable: true }) entityId?: string;
  @ManyToOne(() => Event, { nullable: true }) event?: Event;
  @Property({ type: 'text' }) description!: string;
  @Property({ type: 'text', nullable: true }) adminNote?: string;
  @Property({ nullable: true }) resolvedAt?: Date;
  @Property({ nullable: true }) ipAddress?: string;
}

// platform_settings - configuration cle/valeur editable par le Super Admin
@Entity()
export class PlatformSetting extends AppBaseEntity {
  @Property({ unique: true }) key!: string;    // ex: 'commission_rate'
  @Property({ type: 'text' }) value!: string;  // ex: '10'
  @Property({ nullable: true }) label?: string;
  @Property({ nullable: true }) description?: string;
  @Property({ default: 'string' }) valueType!: 'string' | 'number' | 'boolean';
}
// Cles gerees : commission_rate, credit_price, min_credit_pack,
// low_credit_alert_threshold, support_email, platform_name,
// max_events_per_organizer, vote_rate_limit_per_minute,
// event_cost_base, event_cost_paid_votes, event_cost_jury,
// event_cost_custom_page, event_cost_export

// credit_packs - packs de credits proposes aux organisateurs
@Entity()
export class CreditPack extends AppBaseEntity {
  @Property() name!: string;          // ex: 'Starter', 'Premium'
  @Property() creditCount!: number;   // ex: 50
  @Property() price!: number;     // ex: 5000
  @Property({ default: true }) isActive!: boolean;
  @Property({ default: 0 }) order!: number;
}
// Packs par defaut : Starter (50/5k), Standard (120/10k), Premium (300/22k), Enterprise (700/45k)
```

---

## 9. DESIGN SYSTEM

### 9.1 Couleurs

```css
/* ── Couleurs de marque (immuables) ── */
--crownd-black:       #0A0A0A;
--crownd-charcoal:    #141414;
--crownd-grey-dark:   #1E1E1E;
--crownd-grey-mid:    #3A3A3A;
--crownd-grey-muted:  #6B6B6B;
--crownd-grey-light:  #B8B8B8;
--crownd-off-white:   #F2F2F0;
--crownd-white:       #FAFAFA;

/* ── Accent unique (bleu Crownd) ── */
--crownd-blue:        #1A6BFF;    /* Accent principal - actions, liens, selections */
--crownd-blue-light:  #4D8FFF;    /* Hover states */
--crownd-blue-dark:   #0047CC;    /* Active states */
--crownd-blue-dim:    rgba(26, 107, 255, 0.10);    /* Backgrounds */
--crownd-blue-border: rgba(26, 107, 255, 0.22);    /* Bordures subtiles */
--crownd-blue-glow:   rgba(26, 107, 255, 0.15);    /* Effets de glow */

/* ── Couleurs semantiques ── */
--crownd-green:       #22C55E;    /* Succes, revenus positifs */
--crownd-green-dim:   rgba(34, 197, 94, 0.10);
--crownd-amber:       #F59E0B;    /* Alertes, delais */
--crownd-amber-dim:   rgba(245, 158, 11, 0.10);
--crownd-red:         #EF4444;    /* Erreurs, suspensions, deductions */
--crownd-red-dim:     rgba(239, 68, 68, 0.10);
--crownd-purple:      #A855F7;    /* Exclusif Super Admin Smarttco */
--crownd-purple-dim:  rgba(168, 85, 247, 0.10);

/* ── Theme clair (light mode) ── */
--bg-app:       #F4F4F2;
--bg-primary:   #FFFFFF;
--bg-secondary: #F7F7F5;
--bg-tertiary:  #F0F0EE;
--text-primary:   #0A0A0A;
--text-secondary: #555555;
--text-tertiary:  #999999;
--border-primary: rgba(0, 0, 0, 0.07);

/* ── Theme sombre (dark mode) ── */
.dark {
  --bg-app:       #0A0A0A;
  --bg-primary:   #0A0A0A;
  --bg-secondary: #141414;
  --bg-tertiary:  #1E1E1E;
  --text-primary:   #FAFAFA;
  --text-secondary: #A8A8A8;
  --text-tertiary:  #6B6B6B;
  --border-primary: #1E1E1E;
}
```

### 9.2 Typographie

```css
/* Display - titres, logo, noms d'evenements */
--font-display: 'Cormorant Garamond', Georgia, serif;
/* Graisses disponibles : 300 (light), 600 (semi-bold), 700 (bold) + italiques */

/* Interface - tout le reste (UI, body text, navigation) */
--font-sans: 'Syne', ui-sans-serif, system-ui, sans-serif;
/* Graisses disponibles : 400 (regular), 500 (medium), 600 (semi-bold), 700 (bold), 800 (extra-bold) */
```

**Import Google Fonts (deja inclus dans styles.css) :**
```css
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,600;0,700;1,300;1,600&family=Syne:wght@400;500;600;700;800&display=swap');
```

**Utilisation dans Tailwind :**
```tsx
// Titres et logo
<h1 className="font-display font-light">Titre elegant</h1>

// Corps de texte
<p className="font-sans">Texte interface</p>

// Logo Crownd
<span className="font-display font-light">
  Crow<em className="font-semibold text-crownd-blue">nd</em>
</span>
```

### 9.3 Logo / Wordmark

```tsx
// Toujours ecrire le logo comme suit :
<span className="font-['Cormorant_Garamond'] font-light tracking-tight">
  Crow<em className="not-italic font-semibold text-blue">nd</em>
</span>
```

### 9.4 Conventions UI

**Boutons :**
- Primaire : `bg-blue text-white` -> actions principales (voter, creer)
- Secondaire : `border border-grey text-white bg-transparent` -> actions secondaires
- Ghost : `border border-grey/30 text-grey` -> actions tertiaires
- Border-radius : `rounded-sm` (2px) - style epure, pas arrondi

**Cards / Panels :**
- Dark : `bg-[#141414] border border-[#1E1E1E]`
- Light : `bg-white border border-black/7 shadow-sm`
- Border-radius : `rounded-lg` (10-12px)

**Badges de statut :**
```tsx
// Live
<span className="bg-green/10 text-green border border-green/20 ...">● Live</span>
// Brouillon
<span className="bg-white/5 text-grey ...">● Brouillon</span>
// Suspendu
<span className="bg-red/10 text-red ...">● Suspendu</span>
// Super Admin uniquement
<span className="bg-purple/10 text-purple border border-purple/25 ...">Super Admin</span>
```

**Spacing systeme :**
- Base unit : 4px
- Entre sections : 24px / 32px
- Padding cards : 20px / 24px
- Gap grilles : 12px / 16px

### 9.5 Layout Dashboard

```
+--------------------------------------------------+
|  Sidebar (220px fixe)  |  Topbar                 |
|  ---------------------  |  ---------------------  |
|  Logo Crownd           |  Titre page + sous-titre|
|  Navigation            |  Actions droite         |
|  ---------------------  |  ---------------------  |
|  [nav items]           |                         |
|                        |  Content area           |
|  [spacer]              |  (scroll vertical)      |
|                        |                         |
|  User info             |                         |
+--------------------------------------------------+
```

**Responsive :**
- `< 768px` : sidebar remplacee par bottom navigation bar (4 icones)
- `768px-1024px` : sidebar reduite (icones seulement, 60px)
- `> 1024px` : sidebar complete (220px)

### 9.6 Interface Votant (Mobile-first)

Structure des 4 ecrans :
1. **Page evenement** : `EventHero` + stats strip + liste categories + bottom bar CTA
2. **Nomines** : back nav + header categorie + grille 2x2 + bouton vote fixe en bas
3. **Modal pack** : bottom sheet par-dessus l'ecran nomines -> selecteur pack -> calcul -> paiement
4. **Confirmation** : icone + recap + actions suivantes

### 9.7 Animations & Transitions

Toutes les interactions doivent avoir des transitions fluides :

```css
/* Transitions standard */
transition: all 0.15s ease;

/* Hover cards */
.card:hover { transform: translateY(-2px); }

/* Boutons */
.btn:hover { transform: translateY(-1px); box-shadow: ...; }

/* Modales */
.modal-enter { animation: slideUp 0.3s ease; }

/* Sidebar collapse */
.sidebar { transition: width 0.2s ease; }
```

---

## 10. CONVENTIONS DE CODE

### Nommage
```
Components   : PascalCase         -> VotePackModal.tsx
Hooks        : camelCase + use    -> useEventVotes.ts
Utilities    : camelCase          -> formatFCFA.ts
Routes       : kebab-case         -> event-slug
Entities     : PascalCase         -> VoteTransaction
DB columns   : camelCase          -> voteCount (MikroORM convention)
```

### Structure d'un composant
```tsx
// 1. Imports (React, libs, composants, types, utils)
// 2. Types / interfaces locales
// 3. Composant (props typees)
// 4. Logique (hooks, state, handlers)
// 5. Return JSX
// 6. Export default
```

### Formatage avec Biome
- **Indentation:** TABS (configure dans biome.json)
- **Quotes:** Double quotes obligatoires
- Toujours executer `pnpm check` avant de commit
- Les imports sont organises automatiquement

### Structure des Server Functions (API)

Les server functions sont organisees par domaine metier dans `src/services/api/[domaine]/`.

**Convention de nommage :** `[domaine].[contexte].api.ts`
- `organizer.admin.api.ts` — fonctions admin pour les organisateurs
- `event.admin.api.ts` — fonctions admin pour les evenements
- Un fichier par domaine, jamais un fichier monolithique.

**Quand ajouter une fonction :** l'ajouter dans le fichier du domaine correspondant, pas dans un fichier generique.

### Dates avec moment.js

`moment` est installe. Utiliser pour le formatage et la manipulation de dates :

```typescript
import moment from "moment";

moment(date).format("DD MMM YYYY")       // "08 Mar 2026"
moment(date).fromNow()                   // "il y a 2 jours"
moment(date).locale("fr").format("LLLL") // format long localisé
```

### Gestion des erreurs
- Toujours utiliser des types `Result<T, E>` pour les operations critiques (paiements, votes)
- Les erreurs de paiement doivent etre loguees ET affichees clairement a l'utilisateur
- Ne jamais exposer des details d'erreur techniques a l'interface publique

### Formatage monetaire
```typescript
// Toujours utiliser cette fonction pour les montants FCFA
export const formatFCFA = (amount: number): string =>
  new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA'
// Ex : 1000 -> "1 000 FCFA"
```

### Variables d'environnement requises

Toutes les variables sont typees dans `src/lib/env.ts`. **Ne jamais acceder a `process.env` directement — toujours passer par `env`.**

```env
# App
NODE_ENV=development

# Better Auth
BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_SECRET=                    # bunx @better-auth/cli secret

# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/crownd

# Mailer (dev: MailDev sur port 1025 / web UI port 1080)
MAILER_SEND=true
MAILER_HOST=localhost
MAILER_PORT=1025
MAILER_AUTH_USERNAME=noreply@crownd.com
MAILER_AUTH_PASSWORD=
MAILER_EMAIL_DEFAULT_FROM=Crownd <noreply@crownd.io>
MAILER_EMAIL_DEFAULT_REPLY_TO=no-reply@crownd.io
MAILER_TEMPLATES_VIEWS_ROOT=./emails/templates

# A venir (MVP)
FEDAPAY_API_KEY=
FEDAPAY_SECRET=
CLOUDINARY_URL=
```

Pour ajouter une nouvelle variable : l'ajouter dans `.env` ET dans `src/lib/env.ts` dans le groupe correspondant.

---

## 11. PRIORITES DE DEVELOPPEMENT (MVP Phase 1)

Ordre strict d'implementation :

1. **Auth** - Inscription / Connexion organisateur + session Super Admin
2. **Schema DB** - Toutes les entities MikroORM + migrations
3. **Wizard creation evenement** - Les 5 etapes + deduction credits
4. **Interface votant** - Les 4 ecrans + votes gratuits d'abord
5. **Paiement Mobile Money** - Integration Fedapay + votes payants
6. **Dashboard organisateur** - KPIs + classement temps reel + gestion categories
7. **Super Admin** - Gestion organisateurs + vue globale + transactions credits

Ne pas commencer les fonctionnalites Phase 2 (export CSV, notifications SMS, jury, pages custom) avant que le MVP soit fonctionnel et teste.

---

## 12. POINTS D'ATTENTION CRITIQUES

### Paiements
- **Ne jamais** enregistrer les votes avant confirmation du paiement
- Utiliser des webhooks Fedapay/PayDunya pour confirmer les transactions
- Toujours afficher le montant exact avant que l'utilisateur confirme

### Anti-fraude
- Rate limiting obligatoire sur `/vote` et `/auth` des le debut
- Logguer IP + user agent sur chaque vote
- Ne pas bloquer silencieusement - informer l'utilisateur clairement

### Multi-tenant
- Chaque requete organisateur **doit** filtrer par `organizerId` extrait du JWT
- Ne jamais faire confiance a un `organizerId` venant du body de la requete
- Valider que l'evenement appartient bien a l'organisateur connecte avant toute action

### Performance
- Les stats en temps reel (votes dashboard) doivent passer par Redis, pas par des requetes SQL repetees
- Les pages votant publiques doivent etre SSR pour le SEO et la performance mobile

### SSR/ISR avec TanStack Start
- Utiliser `loader` pour les donnees server-side
- Utiliser `createServerFn` pour les mutations
- Configurer les meta tags SEO dans chaque route publique

---

## 13. INFRASTRUCTURE EMAIL

### Setup
- **Dev :** MailDev (intercepte tous les emails, web UI sur `http://localhost:1080`)
- **Prod :** Remplacer `MAILER_HOST/PORT` par le SMTP reel (Resend, Brevo, etc.)
- Demarrage dev : `bun dev` lance le serveur MailDev automatiquement (via `concurrently`)

### Utilisation

```typescript
import { sendAdminCredentialsEmail, sendVerifyEmailToOrganizer } from "#/services/mail/mail.service";

// Envoyer les credentials a un nouvel admin
await sendAdminCredentialsEmail({
  name: "Raymond Bocovo",
  email: "raymond@crownd.io",
  tempPassword: "Tmp@2026!",
  role: "Super Admin",           // optionnel, defaut: "Super Admin"
  loginUrl: "http://...",        // optionnel, defaut: BETTER_AUTH_URL/auth/login
});

// Envoyer la verification de compte a un organisateur
await sendVerifyEmailToOrganizer({
  name: "Jean Organisateur",
  email: "jean@example.com",
  verifyUrl: "https://crownd.io/verify?token=abc123",
  expiryHours: 24,               // optionnel, defaut: 24
});
```

### Ajouter un nouveau template

1. Creer `emails/templates/[nom].html` avec des placeholders `{{VARIABLE}}`
2. Ajouter une fonction dans `src/services/mail/mail.service.ts`
3. Appeler `sendMail({ template: "[nom]", variables: { VARIABLE: "valeur" } })`

### Templates disponibles

| Template | Fichier | Placeholders |
|---|---|---|
| Credentials admin | `admin-credentials.html` | `ADMIN_NAME`, `ADMIN_EMAIL`, `TEMP_PASSWORD`, `ADMIN_ROLE`, `LOGIN_URL`, `YEAR` |
| Verification email | `verify-email.html` | `ORGANIZER_NAME`, `ORGANIZER_EMAIL`, `VERIFY_URL`, `EXPIRY_HOURS`, `YEAR` |

---

## 14. CE QUE CROWND N'EST PAS

- Pas une billetterie (pas de vente de places pour la ceremonie)
- Pas un reseau social
- Pas un outil generique de sondage
- Pas limite au Benin (expansion prevue Phase 3)

---

*Derniere mise a jour : Fevrier 2026 - Smarttco / Crownd v1*
