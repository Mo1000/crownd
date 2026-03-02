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
import type { Organization, Team } from "better-auth/plugins";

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

  @Property({ nullable: true })
  ipAddress?: string | null;

  @Property({ nullable: true })
  userAgent?: string | null;

  // @Property({ type: JsonType, fieldName: "metadata" })
  // metadata!: Record<string, any>

  @ManyToOne(() => Organization, { fieldName: "active_organization_id" })
  activeOrganization?: Organization;

  @ManyToOne(() => Team, { fieldName: "active_team_id" })
  activeTeam?: Team;
}
