import { Entity, Enum, ManyToOne, Property, type Rel } from "@mikro-orm/core";
import { AppBaseEntity } from "./base.entity";
import { User } from "./user.entity";

export enum CreditTransactionType {
	PURCHASE = "purchase",
	DEDUCTION = "deduction",
	MANUAL = "manual",
}

@Entity({ tableName: "credit_transactions" })
export class CreditTransaction extends AppBaseEntity {
	@ManyToOne(() => User)
	organizer!: Rel<User>;

	@Property()
	amount!: number;

	@Property()
	creditCount!: number;

	@Enum(() => CreditTransactionType)
	type!: CreditTransactionType;

	@Property({ type: "text", nullable: true })
	description?: string;

	@Property({ nullable: true })
	paymentRef?: string;
}
