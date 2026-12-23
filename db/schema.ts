import { sqliteTable, text, index, integer } from "drizzle-orm/sqlite-core";

export const leads=sqliteTable("leads",{
 id:text("id").primaryKey(),
 createdAt:text("created_at").notNull(),
 updatedAt:text("updated_at").notNull(),
 name:text("name").notNull(),
 email:text("email").notNull(),
 company:text("company").notNull().default(""),
 phone:text("phone").notNull().default(""),
 area:text("area").notNull(),
 industry:text("industry").notNull().default(""),
 challenge:text("challenge").notNull(),
 budget:text("budget").notNull().default(""),
 preference:text("preference").notNull(),
 consentAt:text("consent_at").notNull(),
 status:text("status").notNull().default("new"),
 notes:text("notes").notNull().default(""),
 sourceHash:text("source_hash").notNull().default(""),
 updatedBy:text("updated_by").notNull().default("")
},t=>[
 index("leads_created_idx").on(t.createdAt),
 index("leads_email_created_idx").on(t.email,t.createdAt),
 index("leads_source_created_idx").on(t.sourceHash,t.createdAt),
 index("leads_status_created_idx").on(t.status,t.createdAt)
]);

// Registered clients are tied to the verified platform identity, not an editable email.
export const clients=sqliteTable("clients",{
 id:text("id").primaryKey(),
 email:text("email").notNull(),
 name:text("name").notNull(),
 createdAt:text("created_at").notNull()
},t=>[index("clients_email_idx").on(t.email)]);
export const projects=sqliteTable("projects",{
 id:text("id").primaryKey(),
 clientId:text("client_id").notNull().references(()=>clients.id),
 title:text("title").notNull(),
 summary:text("summary").notNull().default(""),
 stage:text("stage").notNull().default("discovery"),
 progress:integer("progress").notNull().default(0),
 dueDate:text("due_date").notNull().default(""),
 createdAt:text("created_at").notNull(),
 updatedAt:text("updated_at").notNull()
},t=>[index("projects_client_idx").on(t.clientId)]);
export const projectUpdates=sqliteTable("project_updates",{
 id:text("id").primaryKey(),
 projectId:text("project_id").notNull().references(()=>projects.id),
 message:text("message").notNull(),
 stage:text("stage").notNull(),
 progress:integer("progress").notNull(),
 createdAt:text("created_at").notNull()
},t=>[index("project_updates_project_idx").on(t.projectId,t.createdAt)]);
