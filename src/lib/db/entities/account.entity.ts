import { Entity, ManyToOne, Property, TextType, Unique } from "@mikro-orm/core";
import { AppBaseEntity } from "./base.entity";
import { User } from "./user.entity";

@Entity({ tableName: "account" })
@Unique({ properties: ["providerId", "accountId"] })
export class Account extends AppBaseEntity {
  @ManyToOne(() => User, { fieldName: "user_id" })
  user!: User;

  @Property({ fieldName: "account_id", type: "string" })
  accountId!: string;

  @Property({ fieldName: "provider_id", type: "string" })
  providerId!: string;

  @Property({ nullable: true, type: TextType })
  accessToken?: string | null;

  @Property({ nullable: true, type: TextType })
  refreshToken?: string | null;

  @Property({ type: "timestamp", nullable: true })
  accessTokenExpiresAt?: Date | null;

  @Property({ type: "timestamp", nullable: true })
  refreshTokenExpiresAt?: Date | null;

  @Property({ nullable: true, type: "string" })
  scope?: string | null;

  @Property({ nullable: true, type: TextType })
  idToken?: string | null;

  @Property({ nullable: true, type: "string" })
  password?: string | null;

  @Property({ type: "boolean", default: true })
  isActive: boolean = true;
}
