import { Entity, Enum, ManyToOne, Property, type Rel } from "@mikro-orm/core";
import { AppBaseEntity } from "./base.entity";
import { User } from "./user.entity";
import { AuditActionEnum, AuditEntityEnum } from "#/enums/audit.enum";

/**
 * Audit Log Entity
 * Tracks all significant actions performed in the system
 */
@Entity({ tableName: "audit_logs" })
export class AuditLog extends AppBaseEntity {
  @ManyToOne(() => User, { fieldName: "user_id", nullable: true })
  user?: Rel<User>;

  @Enum({ type: "string", items: () => AuditActionEnum })
  action: AuditActionEnum = AuditActionEnum.OTHER;

  @Enum({ type: "string", items: () => AuditEntityEnum })
  entityType: AuditEntityEnum = AuditEntityEnum.SYSTEM;

  @Property({ type: "uuid", nullable: true })
  entityId?: string;

  @Property({ type: "string" })
  description!: string;

  @Property({ type: "text", nullable: true })
  oldValues?: string;

  @Property({ type: "text", nullable: true })
  newValues?: string;

  @Property({ type: "string", nullable: true })
  ipAddress?: string;

  @Property({ type: "string", nullable: true })
  userAgent?: string;
}
