import {Entity, Enum, Property} from "@mikro-orm/core";
import { AppBaseEntity } from "./base.entity";
import {PlatformSettingsEnum} from "#/enums/settings.enum.ts";

/**
 * Platform Setting Entity
 * Key-value store for Super Admin configurable settings
 */
@Entity({ tableName: "platform_settings" })
export class PlatformSetting extends AppBaseEntity {
  @Enum({items:()=>PlatformSettingsEnum,type: "string", unique: true })
	key!: PlatformSettingsEnum;

	@Property({ type: "text" })
	value!: string;

	@Property({ type: "string", nullable: true })
	label?: string;

	@Property({ type: "text", nullable: true })
	description?: string;

	@Property({ type: "string", default: "string" })
	valueType: "string" | "number" | "boolean" = "string";


  @Property({ type: "boolean", default: false, nullable: true })
  isDisabled?: boolean = false;

}
