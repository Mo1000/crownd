import {Entity, Property} from "@mikro-orm/core";
import { AppBaseEntity } from "./base.entity";

@Entity({tableName: "verification"})
export class Verification extends AppBaseEntity {
  @Property({type: "text"})
  identifier!: string;

  @Property({type: "text"})
  value!: string;

  @Property({type: "datetime"})
  expiresAt!: Date;


}
