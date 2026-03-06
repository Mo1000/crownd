import {
  Collection,
  DateTimeType,
  Entity,
  Enum,
  OneToMany,
  Property,
  Unique,
} from "@mikro-orm/core";
import { AppBaseEntity } from "./base.entity";
import { OrganizerStatusEnum, UserRoleEnum } from "#/enums/user.enum";
import { Session } from "./session.entity";
import { Account } from "./account.entity";

@Entity({ tableName: "users" })
export class User extends AppBaseEntity {
  @Property({ type: "string" })
  @Unique()
  email!: string;

  @Property({ type: "string" })
  name!: string;

  @Enum({ items: () => UserRoleEnum, type: "string" })
  role: UserRoleEnum = UserRoleEnum.ORGANIZER;

  @Property({ type: "number", default: 0 })
  creditBalance: number = 0;

  @OneToMany("Event", "organizer")
  events = new Collection<import("./event.entity").Event>(this);

  @OneToMany("CreditTransaction", "organizer")
  creditTransactions = new Collection<
    import("./credit-transaction.entity").CreditTransaction
  >(this);

  @Property({ type: "boolean", default: false })
  emailVerified: boolean = false;

  @Enum({
    items: () => [
      Object.values(OrganizerStatusEnum).filter(
        (v) => v !== OrganizerStatusEnum.ALL,
      ),
    ],
    default: OrganizerStatusEnum.ACTIVE,
    type: "string",
  })
  status: OrganizerStatusEnum = OrganizerStatusEnum.ACTIVE;

  @Property({ type: "boolean", default: false })
  banned: boolean = false;

  @Property({ nullable: true, type: "string" })
  banReason?: string;

  @Property({ type: DateTimeType, nullable: true })
  banExpires?: Date;

  @OneToMany(() => Session, (s) => s.user)
  sessions = new Collection<Session>(this);

  @OneToMany(() => Account, (a) => a.user)
  accounts = new Collection<Account>(this);
}
