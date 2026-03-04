/**
 * Organizer Module Types
 *
 * Type definitions for organizer-specific features including
 * events, categories, nominees, votes, and statistics.
 */

import type { EventData, CategoryData, NomineeData } from "./entities";

// ===========================
// Event Status & Types
// ===========================

export type EventStatus = "draft" | "live" | "closed";
export type VoteType = "free" | "paid";
export type BannerGradient = "music" | "culture" | "fashion";
export type IdentificationMethod = "email" | "phone" | "both";

// ===========================
// Event List Types
// ===========================

/**
 * Event card data for list view
 * Extends base EventData with computed/aggregated fields
 */
export interface EventListItem {
	id: number;
	name: string;
	emoji: string;
	status: EventStatus;
	slug: string;
	location: string;
	categories: number; // Count
	nominees: number; // Count
	votes: number; // Total count
	revenue: number; // Total in FCFA
	daysRemaining: number;
	progress: number; // 0-100%
	closingDate: string | null;
	bannerGradient: BannerGradient;
}

/**
 * Filters for event list
 */
export interface EventListFilters {
	status?: EventStatus | "all";
	search?: string;
}

// ===========================
// Event Detail Types
// ===========================

/**
 * Complete event details with all related data
 */
export interface EventDetail {
	id: number;
	name: string;
	description?: string;
	emoji: string;
	status: EventStatus;
	slug: string;
	location: string;
	nominees: number; // Total count
	closingDate: string;
	categories: number; // Total count
	daysRemaining: number;
	votingOpenAt: Date;
	votingCloseAt: Date;
	ceremonyAt?: Date;
	votes: EventVoteStats;
	revenue: EventRevenueStats;
	categoriesActive: number;
	categoriesTotal: number;
	settings: EventSettings;
}

/**
 * Vote statistics for an event
 */
export interface EventVoteStats {
	total: number;
	todayIncrease: number;
	trend?: "up" | "down" | "neutral";
}

/**
 * Revenue statistics for an event
 */
export interface EventRevenueStats {
	net: number; // Net amount after commission
	gross?: number; // Gross before commission
	commission?: number;
	trend: "up" | "down" | "neutral";
}

/**
 * Event settings configuration
 */
export interface EventSettings {
	paidVotes: boolean;
	pricePerVote?: number;
	requireAccount: boolean;
	identificationMethod: IdentificationMethod;
	juryEnabled: boolean;
	juryWeight?: number; // 0-100%
	publicResults: boolean;
}

// ===========================
// Leaderboard Types
// ===========================

/**
 * Leaderboard item showing nominee ranking
 */
export interface LeaderboardItem {
	rank: number;
	emoji: string;
	name: string;
	category: string;
	categoryId: number;
	votes: number;
	percentage: number; // 0-100
}

// ===========================
// Category Types
// ===========================

/**
 * Category with voting statistics
 */
export interface CategoryWithStats {
	id: number;
	icon: string; // Emoji
	name: string;
	description?: string;
	nominees: number; // Count
	type: VoteType;
	votes: number;
	active: boolean;
	order: number;
}

// ===========================
// Wizard / Form Types
// ===========================

/**
 * Form data for event creation wizard
 */
export interface EventFormData {
	// Step 1: General info
	name: string;
	description: string;
	slug: string;
	emoji: string;
	location: string;
	votingOpenAt: string; // ISO date string
	votingCloseAt: string; // ISO date string
	ceremonyAt: string; // ISO date string

	// Step 2: Categories
	categories: CategoryFormData[];

	// Step 3: Nominees
	nominees: NomineeFormData[];

	// Step 4: Vote settings
	voteType: VoteType;
	pricePerVote: number;
	requireAccount: boolean;
	identificationMethod: IdentificationMethod;
	juryEnabled: boolean;
	juryWeight: number; // 0-100
	publicResults: boolean;

	// Computed
	totalCost: number; // Cost in credits
}

/**
 * Category form data
 */
export interface CategoryFormData {
	id: string; // Temp ID for form (UUID)
	name: string;
	description: string;
	emoji: string;
	active: boolean;
	order?: number;
}

/**
 * Nominee form data
 */
export interface NomineeFormData {
	id: string; // Temp ID for form (UUID)
	categoryId: string; // Temp category ID
	name: string;
	bio?: string;
	photoUrl?: string;
	active: boolean;
}

/**
 * Wizard step props interface
 */
export interface WizardStepProps<T = EventFormData> {
	data: T;
	onUpdate: (data: Partial<T>) => void;
	onNext: () => void;
	onBack: () => void;
	isFirstStep: boolean;
	isLastStep: boolean;
}

// ===========================
// Cost Calculation Types
// ===========================

/**
 * Event creation cost breakdown
 */
export interface EventCostBreakdown {
	base: number;
	paidVotes: number;
	jury: number;
	customPage: number;
	exportResults: number;
	total: number;
}

/**
 * Cost calculation input
 */
export interface CostCalculationInput {
	paidVotes: boolean;
	juryEnabled: boolean;
	customPage?: boolean;
	exportResults?: boolean;
}

// ===========================
// API Request/Response Types
// ===========================

/**
 * Request to create a new event
 */
export interface CreateEventRequest {
	name: string;
	description?: string;
	slug: string;
	emoji: string;
	location?: string;
	votingOpenAt: Date;
	votingCloseAt: Date;
	ceremonyAt?: Date;
	settings: EventSettings;
	categories: CreateCategoryRequest[];
}

/**
 * Request to create a category
 */
export interface CreateCategoryRequest {
	name: string;
	description?: string;
	emoji: string;
	order: number;
	voteType: VoteType;
	pricePerVote?: number;
}

/**
 * Response with event list
 */
export interface EventListResponse {
	events: EventListItem[];
	total: number;
	liveCount: number;
	draftCount: number;
	closedCount: number;
}

// ===========================
// Utility Types
// ===========================

/**
 * Pick specific fields from EventData for display
 */
export type EventSummary = Pick<
	EventData,
	"id" | "name" | "slug" | "status" | "votingCloseAt"
>;

/**
 * Category with related nominee count
 */
export type CategorySummary = Pick<
	CategoryData,
	"id" | "name" | "emoji" | "isActive"
> & {
	nomineeCount: number;
	voteCount: number;
};

/**
 * Type guard to check if event is live
 */
export function isLiveEvent(
	event: EventListItem | EventDetail,
): event is EventListItem & { status: "live" } {
	return event.status === "live" && event.daysRemaining > 0;
}

/**
 * Type guard to check if event has paid votes
 */
export function hasPaidVotes(
	settings: EventSettings,
): settings is EventSettings & { paidVotes: true; pricePerVote: number } {
	return settings.paidVotes === true && !!settings.pricePerVote;
}
