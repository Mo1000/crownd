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
import { EventStatusEnum } from "#/enums/event.enum";

@Entity({ tableName: "events" })
export class Event extends AppBaseEntity {
  @ManyToOne(() => User, { fieldName: "organizer_id" })
  organizer!: Rel<User>;

  @Property({ type: "string" })
  name!: string;

  @Property({ type: "text", nullable: true })
  description?: string;

  @Property({ type: "string" })
  @Unique()
  slug!: string;

  @Property({ type: "string", default: "🎉" })
  emoji: string = "🎉";

  @Property({ type: "string", nullable: true })
  location?: string;

  @Property({ nullable: true, type: "string" })
  logoUrl?: string;

  @Property({ nullable: true, type: "string" })
  bannerUrl?: string;

  @Property({ type: "json", nullable: true })
  customColors?: Record<string, string>;

  @Property({ type: "datetime" })
  votingOpenAt!: Date;

  @Property({ type: "datetime" })
  votingCloseAt!: Date;

  @Property({ type: "datetime", nullable: true })
  ceremonyAt?: Date;

  @Enum({
    type: "string",
    items: () =>
      Object.values(EventStatusEnum).filter((v) => v !== EventStatusEnum.All),
  })
  status: EventStatusEnum = EventStatusEnum.DRAFT;

  @Property({ type: "boolean", default: false })
  allowPublicResults: boolean = false;

  @Property({ type: "boolean", default: false })
  requireAccount: boolean = false;

  @Property({ type: "boolean", default: false })
  juryEnabled: boolean = false;

  @Property({ type: "number", default: 50 })
  juryWeight: number = 50;

  @Property({ type: "number" })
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
