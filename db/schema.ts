import { appSchema, tableSchema } from "@nozbe/watermelondb";

export const myAppSchema = appSchema({
  version: 1,
  tables: [
    tableSchema({
      name: "projects",
      columns: [{ name: "name", type: "string" }],
    }),
    tableSchema({
      name: "tasks",
      columns: [
        { name: "name", type: "string" },
        { name: "project_id", type: "string", isIndexed: true },
      ],
    }),
  ],
});
