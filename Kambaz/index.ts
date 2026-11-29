import type { Express } from "express";
import db from "./Database";
import CourseRoutes from "./Courses/routes";
import ModuleRoutes from "./Modules/routes";
import AssignmentRoutes from "./Assignments/routes";

export default function Kambaz(app: Express) {
  CourseRoutes(app, db);
  ModuleRoutes(app, db);
  AssignmentRoutes(app, db);
}
