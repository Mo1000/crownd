import { Entity, Property } from "@mikro-orm/core";
import { AppBaseEntity } from "./base.entity";

@Entity({ tableName: "jwks" })
export class Jwks extends AppBaseEntity {
  @Property({ type: "text" })
  privateKey!: string;

  @Property({ type: "text" })
  publicKey!: string;

  @Property({ type: "datetime", nullable: true })
  expiresAt: Date | null = null;
}
