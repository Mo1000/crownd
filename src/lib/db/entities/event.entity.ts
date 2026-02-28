import {
	Collection,
	Entity,
	Enum,
	ManyToOne,
	OneToMany,
	Property,
	type Rel,
	Unique,
} from "@mikro-orm/core";
import { AppBaseEntity } from "./base.entity";
import { User } from "./user.entity";

export enum EventStatus {
	DRAFT = "draft",
	ACTIVE = "active",
	CLOSED = "closed",
}

@Entity({ tableName: "events" })
export class Event extends AppBaseEntity {
	@ManyToOne(() => User)
	organizer!: Rel<User>;

	@Property()
	name!: string;

	@Property({ type: "text", nullable: true })
	description?: string;

	@Property()
	@Unique()
	slug!: string;

	@Property({ nullable: true })
	logoUrl?: string;

	@Property({ nullable: true })
	bannerUrl?: string;

	@Property({ type: "json", nullable: true })
	customColors?: Record<string, string>;

	@Property()
	votingOpenAt!: Date;

	@Property()
	votingCloseAt!: Date;

	@Property({ nullable: true })
	ceremonyAt?: Date;

	@Enum(() => EventStatus)
	status: EventStatus = EventStatus.DRAFT;

	@Property({ default: false })
	allowPublicResults: boolean = false;

	@Property({ default: false })
	requireAccount: boolean = false;

	@Property({ default: false })
	juryEnabled: boolean = false;

	@Property({ default: 50 })
	juryWeight: number = 50;

	@Property()
	creditsCost!: number;

	@OneToMany("Category", "event")
	categories = new Collection<import("./category.entity").Category>(this);

	@OneToMany("Nominee", "event")
	nominees = new Collection<import("./nominee.entity").Nominee>(this);

	@OneToMany("Vote", "event")
	votes = new Collection<import("./vote.entity").Vote>(this);

	@OneToMany("VoteTransaction", "event")
	voteTransactions = new Collection<
		import("./vote-transaction.entity").VoteTransaction
	>(this);

	@OneToMany("JuryMember", "event")
	juryMembers = new Collection<import("./jury-member.entity").JuryMember>(this);
}
