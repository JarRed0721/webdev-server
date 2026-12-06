import type { Express, Request, Response } from "express";
import CoursesDao from "./dao";
import EnrollmentsDao from "../Enrollments/dao";

export default function CourseRoutes(app: Express) {
  const dao = CoursesDao();
  const enrollmentsDao = EnrollmentsDao();

  const findAllCourses = async (req: Request, res: Response) => {
    const courses = await dao.findAllCourses();
    res.send(courses);
  };
  const findCourseById = async (req: Request, res: Response) => {
    const { courseId } = req.params as Record<string, string>;
    const course = await dao.findCourseById(courseId);
    if (!course) {
      res.status(404).json({ message: `Course ${courseId} not found` });
      return;
    }
    res.json(course);
  };
  const createCourse = async (req: Request, res: Response) => {
    const { userId, ...course } = req.body ?? {};
    const newCourse = await dao.createCourse(course);
    const currentUser = req.session["currentUser"];
    const enrollee = currentUser?._id ?? userId;
    if (enrollee) {
      await enrollmentsDao.enrollUserInCourse(enrollee, newCourse._id);
    }
    res.json(newCourse);
  };
  const deleteCourse = async (req: Request, res: Response) => {
    const { courseId } = req.params as Record<string, string>;
    await enrollmentsDao.unenrollAllUsersFromCourse(courseId);
    const status = await dao.deleteCourse(courseId);
    res.send(status);
  };
  const updateCourse = async (req: Request, res: Response) => {
    const { courseId } = req.params as Record<string, string>;
    const { _id, ...courseUpdates } = req.body ?? {};
    await dao.updateCourse(courseId, courseUpdates);
    const course = await dao.findCourseById(courseId);
    if (!course) {
      res.status(404).json({ message: `Unable to update course ${courseId}` });
      return;
    }
    res.json(course);
  };
  const findUsersForCourse = async (req: Request, res: Response) => {
    const { cid } = req.params as Record<string, string>;
    const users = await enrollmentsDao.findUsersForCourse(cid);
    res.json(users);
  };

  app.get("/api/courses", findAllCourses);
  app.get("/api/courses/:courseId", findCourseById);
  app.post("/api/courses", createCourse);
  app.delete("/api/courses/:courseId", deleteCourse);
  app.put("/api/courses/:courseId", updateCourse);
  app.get("/api/courses/:cid/users", findUsersForCourse);
}
