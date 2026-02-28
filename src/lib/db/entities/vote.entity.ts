import { Entity, ManyToOne, Property, type Rel } from "@mikro-orm/core";
import { AppBaseEntity } from "./base.entity";
import { Category } from "./category.entity";
import { Event } from "./event.entity";
import { Nominee } from "./nominee.entity";
import { VoteTransaction } from "./vote-transaction.entity";

@Entity({ tableName: "votes" })
export class Vote extends AppBaseEntity {
	@ManyToOne(() => Nominee)
	nominee!: Rel<Nominee>;

	@ManyToOne(() => Category)
	category!: Rel<Category>;

	@ManyToOne(() => Event)
	event!: Rel<Event>;

	@Property({ nullable: true })
	voterEmail?: string;

	@Property({ nullable: true })
	voterPhone?: string;

	@Property({ default: 1 })
	voteCount: number = 1;

	@Property({ default: false })
	isPaid: boolean = false;

	@ManyToOne(() => VoteTransaction, { nullable: true })
	transaction?: Rel<VoteTransaction>;

	@Property({ nullable: true })
	ipAddress?: string;

	@Property({ nullable: true })
	userAgent?: string;
}
