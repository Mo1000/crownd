import { Entity, ManyToOne, Property, type Rel } from "@mikro-orm/core";
import { AppBaseEntity } from "./base.entity";
import { Category } from "./category.entity";
import { Event } from "./event.entity";
import { Nominee } from "./nominee.entity";
import { VoteTransaction } from "./vote-transaction.entity";

@Entity({ tableName: "votes" })
export class Vote extends AppBaseEntity {
  @ManyToOne(() => Nominee, { fieldName: "nominee_id" })
  nominee!: Rel<Nominee>;

  @ManyToOne(() => Category, { fieldName: "category_id" })
  category!: Rel<Category>;

  @ManyToOne(() => Event, { fieldName: "event_id" })
  event!: Rel<Event>;

  @Property({ type: "string", nullable: true })
  voterEmail?: string;

  @Property({ type: "string", nullable: true })
  voterPhone?: string;

  @Property({ type: "number", default: 1 })
  voteCount: number = 1;

  @Property({ type: "boolean", default: false })
  isPaid: boolean = false;

  @ManyToOne(() => VoteTransaction, {
    fieldName: "transaction_id",
    nullable: true,
  })
  transaction?: Rel<VoteTransaction>;

  @Property({ type: "string", nullable: true })
  ipAddress?: string;

  @Property({ type: "string", nullable: true })
  userAgent?: string;
}
