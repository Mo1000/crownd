import {
  Entity,
  Index,
  ManyToOne,
  Property,
  TextType,
  Unique,
} from "@mikro-orm/core";
import { AppBaseEntity } from "./base.entity";
import { User } from "./user.entity";

@Entity({ tableName: "session" })
@Unique({ properties: ["token"] })
export class Session extends AppBaseEntity {
  @Index({ name: "session_user_id_idx" })
  @ManyToOne(() => User, { fieldName: "user_id" })
  user!: User;

  @Property({ type: TextType })
  token!: string;

  @Property({ type: "timestamp" })
  expiresAt!: Date;

  @Property({ nullable: true, type: "string" })
  ipAddress?: string | null;

  @Property({ nullable: true, type: "string" })
  userAgent?: string | null;

  // @Property({ type: JsonType, fieldName: "metadata" })
  // metadata!: Record<string, any>
}
