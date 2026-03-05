import { BaseEntity, Opt, PrimaryKey, Property } from "@mikro-orm/core";

export abstract class AppBaseEntity extends BaseEntity {
  @PrimaryKey({ type: "uuid", defaultRaw: "gen_random_uuid()" })
  id!: string;

  @Property({ version: true, nullable: true, type: "number" })
  version?: number;

  @Property({
    type: "Date",
    onCreate: () => new Date(),
  })
  createdAt: Date & Opt = new Date();

  @Property({
    type: "Date",
    nullable: true,
    onUpdate: () => new Date(),
  })
  updatedAt?: Date & Opt;
}
