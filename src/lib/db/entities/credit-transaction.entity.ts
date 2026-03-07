import { Entity, Enum, ManyToOne, Property, type Rel } from "@mikro-orm/core";
import { AppBaseEntity } from "./base.entity";
import { User } from "./user.entity";
import { CreditTransactionTypeEnum } from "#/enums/credit.enum";

@Entity({ tableName: "credit_transactions" })
export class CreditTransaction extends AppBaseEntity {
  @ManyToOne(() => User, { fieldName: "organizer_id" })
  organizer!: Rel<User>;

  @Property({ type: "number" })
  amount!: number;

  @Property({ type: "number" })
  creditCount!: number;

  @Enum({
    type: "string",
    items: () =>
      Object.values(CreditTransactionTypeEnum).filter(
        (v) => v !== CreditTransactionTypeEnum.ALL
      ),
  })
  type!: CreditTransactionTypeEnum;

  @Property({ type: "text", nullable: true })
  description?: string;

  @Property({ type: "string", nullable: true })
  paymentRef?: string;
}
