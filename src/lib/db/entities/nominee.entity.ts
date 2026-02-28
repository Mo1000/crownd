import {
	Collection,
	Entity,
	ManyToOne,
	OneToMany,
	Property,
	type Rel,
} from "@mikro-orm/core";
import { AppBaseEntity } from "./base.entity";
import { Category } from "./category.entity";
import { Event } from "./event.entity";

@Entity({ tableName: "nominees" })
export class Nominee extends AppBaseEntity {
	@ManyToOne(() => Category)
	category!: Rel<Category>;

	@ManyToOne(() => Event)
	event!: Rel<Event>;

	@Property()
	name!: string;

	@Property({ type: "text", nullable: true })
	bio?: string;

	@Property({ nullable: true })
	photoUrl?: string;

	@Property({ default: true })
	isActive: boolean = true;

	@OneToMany("Vote", "nominee")
	votes = new Collection<import("./vote.entity").Vote>(this);

	@OneToMany("VoteTransaction", "nominee")
	voteTransactions = new Collection<
		import("./vote-transaction.entity").VoteTransaction
	>(this);
}
