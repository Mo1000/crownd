import {
	Collection,
	Entity,
	Enum,
	ManyToOne,
	OneToMany,
	Property,
	type Rel,
} from "@mikro-orm/core";
import { AppBaseEntity } from "./base.entity";
import { Event } from "./event.entity";

export enum VoteType {
	FREE = "free",
	PAID = "paid",
}

@Entity({ tableName: "categories" })
export class Category extends AppBaseEntity {
	@ManyToOne(() => Event)
	event!: Rel<Event>;

	@Property()
	name!: string;

	@Property({ type: "text", nullable: true })
	description?: string;

	@Property({ nullable: true })
	emoji?: string;

	@Property({ default: true })
	isActive: boolean = true;

	@Property({ default: 0 })
	order: number = 0;

	@Enum(() => VoteType)
	voteType: VoteType = VoteType.FREE;

	@Property({ nullable: true })
	pricePerVote?: number;

	@OneToMany("Nominee", "category")
	nominees = new Collection<import("./nominee.entity").Nominee>(this);

	@OneToMany("Vote", "category")
	votes = new Collection<import("./vote.entity").Vote>(this);

	@OneToMany("VoteTransaction", "category")
	voteTransactions = new Collection<
		import("./vote-transaction.entity").VoteTransaction
	>(this);
}
