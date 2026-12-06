import type { Express } from "express";
import UserRoutes from "./Users/routes";
import CourseRoutes from "./Courses/routes";
import ModuleRoutes from "./Modules/routes";
import AssignmentRoutes from "./Assignments/routes";

export default function Kambaz(app: Express) {
  UserRoutes(app);
  CourseRoutes(app);
  ModuleRoutes(app);
  AssignmentRoutes(app);
}
