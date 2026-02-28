import { Entity, ManyToOne, Property, type Rel } from "@mikro-orm/core";
import { AppBaseEntity } from "./base.entity";
import { Event } from "./event.entity";

@Entity({ tableName: "jury_members" })
export class JuryMember extends AppBaseEntity {
	@ManyToOne(() => Event)
	event!: Rel<Event>;

	@Property()
	email!: string;

	@Property()
	token!: string;

	@Property({ default: false })
	hasVoted: boolean = false;
}
