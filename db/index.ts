import { Database } from "@nozbe/watermelondb";
import SQLiteAdapter from "@nozbe/watermelondb/adapters/sqlite";
import { myAppSchema } from "./schema";
import Project from "./models/Project";
import Task from "./models/Task";

const adapter = new SQLiteAdapter({
  schema: myAppSchema,
});

export const database = new Database({
  adapter,
  modelClasses: [Project, Task], // <-- Both models must be here
});
