import { BaseEntity, PrimaryKey, Property } from "@mikro-orm/core";

export abstract class AppBaseEntity extends BaseEntity {
  @PrimaryKey({ type: "number" })
  id!: number;

  @Property({ version: true, nullable: true, type: "number" })
  version?: number;

  @Property({
    type: "Date",
    onCreate: () => new Date(),
  })
  createdAt: Date = new Date();

  @Property({
    type: "Date",
    nullable: true,
    onUpdate: () => new Date(),
  })
  updatedAt?: Date;
}
