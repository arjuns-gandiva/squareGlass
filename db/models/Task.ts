import { Model } from "@nozbe/watermelondb";
import { field, relation } from "@nozbe/watermelondb/decorators";

export default class Task extends Model {
  static table = "tasks";
  @field("name") name!: string;
  @relation("projects", "project_id") project!: any;
}
