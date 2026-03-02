import {
  Collection,
  Entity,
  Enum,
  OneToMany,
  Property,
  Unique,
} from "@mikro-orm/core";
import { AppBaseEntity } from "./base.entity";
import { UserRole } from "#/enums/user.enum";

@Entity({ tableName: "users" })
export class User extends AppBaseEntity {
  @Property({ type: "string" })
  @Unique()
  email!: string;

  @Property({ type: "string", hidden: true })
  passwordHash!: string;

  @Property({ type: "string" })
  name!: string;

  @Enum({ items: () => UserRole, type: "string" })
  role: UserRole = UserRole.ORGANIZER;

  @Property({ type: "number", default: 0 })
  creditBalance: number = 0;

  @Property({ type: "boolean", default: true })
  isActive: boolean = true;

  @OneToMany("Event", "organizer")
  events = new Collection<import("./event.entity").Event>(this);

  @OneToMany("CreditTransaction", "organizer")
  creditTransactions = new Collection<
    import("./credit-transaction.entity").CreditTransaction
  >(this);
}
