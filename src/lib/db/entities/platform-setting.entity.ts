import { Entity, Property } from "@mikro-orm/core";
import { AppBaseEntity } from "./base.entity";

/**
 * Platform Setting Entity
 * Key-value store for Super Admin configurable settings
 */
@Entity({ tableName: "platform_settings" })
export class PlatformSetting extends AppBaseEntity {
	@Property({ type: "string", unique: true })
	key!: string;

	@Property({ type: "text" })
	value!: string;

	@Property({ type: "string", nullable: true })
	label?: string;

	@Property({ type: "text", nullable: true })
	description?: string;

	@Property({ type: "string", default: "string" })
	valueType: "string" | "number" | "boolean" = "string";
}
