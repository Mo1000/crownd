import { Entity, ManyToOne, Property, type Rel } from "@mikro-orm/core";
import { AppBaseEntity } from "./base.entity";
import { Event } from "./event.entity";

@Entity({ tableName: "jury_members" })
export class JuryMember extends AppBaseEntity {
  @ManyToOne(() => Event, { fieldName: "event_id" })
  event!: Rel<Event>;

  @Property({ type: "string" })
  email!: string;

  @Property({ type: "string" })
  token!: string;

  @Property({ type: "boolean", default: false })
  hasVoted: boolean = false;
}
