import { Model } from "@nozbe/watermelondb";
import { field, children } from "@nozbe/watermelondb/decorators";

export default class Project extends Model {
  static table = "projects";

  // Correctly type the association
  static associations = {
    tasks: { type: "has_many" as const, foreignKey: "project_id" },
  };

  @field("name") name!: string;
  @children("tasks") tasks!: any;
}
