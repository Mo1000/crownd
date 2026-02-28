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
import { Category } from "./category.entity";
import { Event } from "./event.entity";
import { Nominee } from "./nominee.entity";

export enum PaymentMethod {
	MTN = "mtn",
	MOOV = "moov",
}

export enum PaymentStatus {
	PENDING = "pending",
	CONFIRMED = "confirmed",
	FAILED = "failed",
}

@Entity({ tableName: "vote_transactions" })
export class VoteTransaction extends AppBaseEntity {
	@ManyToOne(() => Event)
	event!: Rel<Event>;

	@ManyToOne(() => Nominee)
	nominee!: Rel<Nominee>;

	@ManyToOne(() => Category)
	category!: Rel<Category>;

	@Property()
	voterEmail!: string;

	@Property({ nullable: true })
	voterPhone?: string;

	@Property()
	voteCount!: number;

	@Property()
	unitPrice!: number;

	@Property()
	totalAmount!: number;

	@Property()
	crowndCommission!: number;

	@Property()
	netAmount!: number;

	@Enum(() => PaymentMethod)
	paymentMethod!: PaymentMethod;

	@Enum(() => PaymentStatus)
	paymentStatus: PaymentStatus = PaymentStatus.PENDING;

	@Property({ nullable: true })
	paymentRef?: string;

	@OneToMany("Vote", "transaction")
	votes = new Collection<import("./vote.entity").Vote>(this);
}
