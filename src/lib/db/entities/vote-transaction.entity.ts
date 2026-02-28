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
	@ManyToOne(() => Event, { fieldName: "event_id" })
	event!: Rel<Event>;

	@ManyToOne(() => Nominee, { fieldName: "nominee_id" })
	nominee!: Rel<Nominee>;

	@ManyToOne(() => Category, { fieldName: "category_id" })
	category!: Rel<Category>;

	@Property({ type: "string" })
	voterEmail!: string;

	@Property({ type: "string", nullable: true })
	voterPhone?: string;

	@Property({ type: "number" })
	voteCount!: number;

	@Property({ type: "number" })
	unitPrice!: number;

	@Property({ type: "number" })
	totalAmount!: number;

	@Property({ type: "number" })
	crowndCommission!: number;

	@Property({ type: "number" })
	netAmount!: number;

	@Enum({ type: "string", items: () => PaymentMethod })
	paymentMethod!: PaymentMethod;

	@Enum({ type: "string", items: () => PaymentStatus })
	paymentStatus: PaymentStatus = PaymentStatus.PENDING;

	@Property({ type: "string", nullable: true })
	paymentRef?: string;

	@OneToMany("Vote", "transaction")
	votes = new Collection<import("./vote.entity").Vote>(this);
}
