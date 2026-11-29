import type { Express, Request, Response } from "express";
import AssignmentsDao from "./dao";

export default function AssignmentRoutes(app: Express, db) {
  const dao = AssignmentsDao(db);
  const findAssignmentsForCourse = (req: Request, res: Response) => {
    const { courseId } = req.params as Record<string, string>;
    res.json(dao.findAssignmentsForCourse(courseId));
  };
  const createAssignmentForCourse = (req: Request, res: Response) => {
    const { courseId } = req.params as Record<string, string>;
    const assignment = { ...req.body, course: courseId };
    res.json(dao.createAssignment(assignment));
  };
  const deleteAssignment = (req: Request, res: Response) => {
    const { assignmentId } = req.params as Record<string, string>;
    dao.deleteAssignment(assignmentId);
    res.sendStatus(200);
  };
  const updateAssignment = (req: Request, res: Response) => {
    const { assignmentId } = req.params as Record<string, string>;
    const assignment = dao.updateAssignment(assignmentId, req.body);
    if (!assignment) {
      res
        .status(404)
        .json({ message: `Unable to update assignment ${assignmentId}` });
      return;
    }
    res.json(assignment);
  };
  app.get("/api/courses/:courseId/assignments", findAssignmentsForCourse);
  app.post("/api/courses/:courseId/assignments", createAssignmentForCourse);
  app.delete("/api/assignments/:assignmentId", deleteAssignment);
  app.put("/api/assignments/:assignmentId", updateAssignment);
}
