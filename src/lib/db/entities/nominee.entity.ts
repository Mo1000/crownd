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
  @ManyToOne(() => Category, { fieldName: "category_id" })
  category!: Rel<Category>;

  @ManyToOne(() => Event, { fieldName: "event_id" })
  event!: Rel<Event>;

  @Property({ type: "string" })
  name!: string;

  @Property({ type: "text", nullable: true })
  bio?: string;

  @Property({ type: "string", nullable: true })
  photoUrl?: string;

  @Property({ type: "boolean", default: true })
  isActive: boolean = true;

  @OneToMany("Vote", "nominee")
  votes = new Collection<import("./vote.entity").Vote>(this);

  @OneToMany("VoteTransaction", "nominee")
  voteTransactions = new Collection<
    import("./vote-transaction.entity").VoteTransaction
  >(this);
}
