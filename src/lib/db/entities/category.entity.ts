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
import { VoteTypeEnum } from "#/enums/user.enum";

@Entity({ tableName: "categories" })
export class Category extends AppBaseEntity {
  @ManyToOne(() => Event, { fieldName: "event_id" })
  event!: Rel<Event>;

  @Property({ type: "string" })
  name!: string;

  @Property({ type: "text", nullable: true })
  description?: string;

  @Property({ type: "string", nullable: true })
  emoji?: string;

  @Property({ type: "boolean", default: true })
  isActive: boolean = true;

  @Property({ type: "number", default: 0 })
  order: number = 0;

  @Enum({
    type: "string",
    items: () =>
      Object.values(VoteTypeEnum).filter((v) => v !== VoteTypeEnum.ALL),
  })
  voteType: VoteTypeEnum = VoteTypeEnum.FREE;

  @Property({ type: "number", nullable: true })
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
