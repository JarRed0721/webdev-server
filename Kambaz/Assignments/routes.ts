import type { Express, Request, Response } from "express";
import AssignmentsDao from "./dao";

export default function AssignmentRoutes(app: Express) {
  const dao = AssignmentsDao();

  const findAssignmentsForCourse = async (req: Request, res: Response) => {
    const { courseId } = req.params as Record<string, string>;
    const assignments = await dao.findAssignmentsForCourse(courseId);
    res.json(assignments);
  };
  const findAssignmentById = async (req: Request, res: Response) => {
    const { assignmentId } = req.params as Record<string, string>;
    const assignment = await dao.findAssignmentById(assignmentId);
    if (!assignment) {
      res
        .status(404)
        .json({ message: `Assignment ${assignmentId} not found` });
      return;
    }
    res.json(assignment);
  };
  const createAssignmentForCourse = async (req: Request, res: Response) => {
    const { courseId } = req.params as Record<string, string>;
    const created = await dao.createAssignment({
      ...req.body,
      course: courseId,
    });
    res.json(created);
  };
  const deleteAssignment = async (req: Request, res: Response) => {
    const { assignmentId } = req.params as Record<string, string>;
    const status = await dao.deleteAssignment(assignmentId);
    res.send(status);
  };
  const updateAssignment = async (req: Request, res: Response) => {
    const { assignmentId } = req.params as Record<string, string>;
    const { _id, ...assignmentUpdates } = req.body ?? {};
    await dao.updateAssignment(assignmentId, assignmentUpdates);
    const assignment = await dao.findAssignmentById(assignmentId);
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
  app.get("/api/assignments/:assignmentId", findAssignmentById);
  app.delete("/api/assignments/:assignmentId", deleteAssignment);
  app.put("/api/assignments/:assignmentId", updateAssignment);
}
