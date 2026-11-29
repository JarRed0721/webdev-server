import type { Express, Request, Response } from "express";
import CoursesDao from "./dao";
import EnrollmentsDao from "../Enrollments/dao";

export default function CourseRoutes(app: Express, db) {
  const dao = CoursesDao(db);
  const enrollmentsDao = EnrollmentsDao(db);
  const findAllCourses = (req: Request, res: Response) => {
    res.json(dao.findAllCourses());
  };
  const findCoursesForEnrolledUser = (req: Request, res: Response) => {
    const { userId } = req.params as Record<string, string>;
    res.json(dao.findCoursesForEnrolledUser(userId));
  };
  const createCourse = (req: Request, res: Response) => {
    const { userId, ...course } = req.body;
    const newCourse = dao.createCourse(course);
    if (userId) {
      enrollmentsDao.enrollUserInCourse(userId, newCourse._id);
    }
    res.json(newCourse);
  };
  const deleteCourse = (req: Request, res: Response) => {
    const { courseId } = req.params as Record<string, string>;
    dao.deleteCourse(courseId);
    res.sendStatus(200);
  };
  const updateCourse = (req: Request, res: Response) => {
    const { courseId } = req.params as Record<string, string>;
    const course = dao.updateCourse(courseId, req.body);
    if (!course) {
      res.status(404).json({ message: `Unable to update course ${courseId}` });
      return;
    }
    res.json(course);
  };
  app.get("/api/courses", findAllCourses);
  app.get("/api/users/:userId/courses", findCoursesForEnrolledUser);
  app.post("/api/courses", createCourse);
  app.delete("/api/courses/:courseId", deleteCourse);
  app.put("/api/courses/:courseId", updateCourse);
}
