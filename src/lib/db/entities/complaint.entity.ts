import { Entity, Enum, ManyToOne, Property, type Rel } from "@mikro-orm/core";
import { AppBaseEntity } from "./base.entity";
import { Event } from "./event.entity";
import {
	ComplaintEntityTypeEnum,
	ComplaintStatusEnum,
	ComplaintTypeEnum,
} from "#/enums/complaint.enum";

@Entity({ tableName: "complaints" })
export class Complaint extends AppBaseEntity {
	@Property({ type: "string" })
	reporterEmail!: string;

	@Property({ type: "string", nullable: true })
	reporterName?: string;

	@Enum({ type: "string", items: () => ComplaintTypeEnum })
	type: ComplaintTypeEnum = ComplaintTypeEnum.OTHER;

	@Enum({ type: "string", items: () => ComplaintStatusEnum })
	status: ComplaintStatusEnum = ComplaintStatusEnum.PENDING;

	@Enum({ type: "string", items: () => ComplaintEntityTypeEnum })
	entityType: ComplaintEntityTypeEnum = ComplaintEntityTypeEnum.OTHER;

	@Property({ type: "string", nullable: true })
	entityId?: string;

	@ManyToOne(() => Event, { nullable: true, fieldName: "event_id" })
	event?: Rel<Event>;

	@Property({ type: "text" })
	description!: string;

	@Property({ type: "text", nullable: true })
	adminNote?: string;

	@Property({ nullable: true, type: "datetime" })
	resolvedAt?: Date;

	@Property({ type: "string", nullable: true })
	ipAddress?: string;
}
