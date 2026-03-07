import { Entity, Property } from "@mikro-orm/core";
import { AppBaseEntity } from "./base.entity";

/**
 * Credit Pack Entity
 * Predefined credit bundles that organizers can purchase
 */
@Entity({ tableName: "credit_packs" })
export class CreditPack extends AppBaseEntity {
	@Property({ type: "string" })
	name!: string;

	@Property({ type: "number" })
	creditCount!: number;

	@Property({ type: "number" })
	priceFcfa!: number;

	@Property({ type: "boolean", default: true })
	isActive: boolean = true;

	@Property({ type: "number", default: 0 })
	order: number = 0;
}
