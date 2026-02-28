import {
	Collection,
	Entity,
	Enum,
	OneToMany,
	Property,
	Unique,
} from "@mikro-orm/core";
import { AppBaseEntity } from "./base.entity";

export enum UserRole {
	ORGANIZER = "organizer",
	ADMIN = "admin",
}

@Entity({ tableName: "users" })
export class User extends AppBaseEntity {
	@Property()
	@Unique()
	email!: string;

	@Property({ hidden: true })
	passwordHash!: string;

	@Property()
	name!: string;

	@Enum(() => UserRole)
	role: UserRole = UserRole.ORGANIZER;

	@Property({ default: 0 })
	creditBalance: number = 0;

	@Property({ default: true })
	isActive: boolean = true;

	@OneToMany("Event", "organizer")
	events = new Collection<import("./event.entity").Event>(this);

	@OneToMany("CreditTransaction", "organizer")
	creditTransactions = new Collection<
		import("./credit-transaction.entity").CreditTransaction
	>(this);
}
