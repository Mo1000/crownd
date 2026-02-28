import {
  BaseEntity,
  PrimaryKey,
  Property
} from "@mikro-orm/core";
export abstract class AppBaseEntity extends BaseEntity {
  @PrimaryKey()
  id!: number;

  @Property({ version: true, nullable: true, type: Number })
  version?: number;

  @Property({
    type: Date,
    onCreate: () => new Date(),
  })
  createdAt: Date = new Date();

  @Property({
    type: Date,
    nullable: true,
    onUpdate: () => new Date(),
  })
  updatedAt?: Date;
}
