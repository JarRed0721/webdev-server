import type { Express, Request, Response } from "express";
import UsersDao from "./dao";
import CoursesDao from "../Courses/dao";
import EnrollmentsDao from "../Enrollments/dao";

const withoutPassword = (user) => {
  if (!user) return user;
  const { password, ...rest } = user.toObject ? user.toObject() : user;
  return rest;
};

export default function UserRoutes(app: Express) {
  const dao = UsersDao();
  const coursesDao = CoursesDao();
  const enrollmentsDao = EnrollmentsDao();

  const createUser = async (req: Request, res: Response) => {
    const user = await dao.createUser(req.body);
    res.json(withoutPassword(user));
  };
  const deleteUser = async (req: Request, res: Response) => {
    const { userId } = req.params as Record<string, string>;
    await enrollmentsDao.unenrollUserFromAllCourses(userId);
    const status = await dao.deleteUser(userId);
    res.json(status);
  };
  const findAllUsers = async (req: Request, res: Response) => {
    const { role, name } = req.query;
    if (role) {
      const users = await dao.findUsersByRole(role);
      res.json(users);
      return;
    }
    if (name) {
      const users = await dao.findUsersByPartialName(name);
      res.json(users);
      return;
    }
    const users = await dao.findAllUsers();
    res.json(users);
  };
  const findUserById = async (req: Request, res: Response) => {
    const { userId } = req.params as Record<string, string>;
    const user = await dao.findUserById(userId);
    if (!user) {
      res.status(404).json({ message: `User ${userId} not found` });
      return;
    }
    res.json(user);
  };
  const updateUser = async (req: Request, res: Response) => {
    const { userId } = req.params as Record<string, string>;
    const userUpdates = req.body;
    await dao.updateUser(userId, userUpdates);
    const currentUser = req.session["currentUser"];
    if (currentUser && currentUser._id === userId) {
      req.session["currentUser"] = { ...currentUser, ...userUpdates };
    }
    const updatedUser = await dao.findUserById(userId);
    res.json(updatedUser);
  };
  const signup = async (req: Request, res: Response) => {
    const existing = await dao.findUserByUsername(req.body.username);
    if (existing) {
      res.status(400).json({ message: "Username already taken" });
      return;
    }
    const currentUser = withoutPassword(await dao.createUser(req.body));
    req.session["currentUser"] = currentUser;
    res.json(currentUser);
  };
  const signin = async (req: Request, res: Response) => {
    const { username, password } = req.body;
    const currentUser = await dao.findUserByCredentials(username, password);
    if (!currentUser) {
      res.status(401).json({ message: "Unable to login. Try again later." });
      return;
    }
    req.session["currentUser"] = currentUser;
    res.json(currentUser);
  };
  const signout = async (req: Request, res: Response) => {
    req.session.destroy(() => {
      res.sendStatus(200);
    });
  };
  const profile = async (req: Request, res: Response) => {
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.sendStatus(401);
      return;
    }
    res.json(currentUser);
  };
  const findCoursesForEnrolledUser = async (req: Request, res: Response) => {
    let { userId } = req.params as Record<string, string>;
    if (userId === "current") {
      const currentUser = req.session["currentUser"];
      if (!currentUser) {
        res.sendStatus(401);
        return;
      }
      userId = currentUser._id;
    }
    const courses = await enrollmentsDao.findCoursesForUser(userId);
    res.json(courses);
  };
  const resolveUserId = (req: Request, uid: string) => {
    if (uid === "current") {
      return req.session["currentUser"]?._id;
    }
    return uid;
  };
  const enrollUserInCourse = async (req: Request, res: Response) => {
    const { cid } = req.params as Record<string, string>;
    const uid = resolveUserId(req, (req.params as Record<string, string>).uid);
    if (!uid) {
      res.sendStatus(401);
      return;
    }
    const status = await enrollmentsDao.enrollUserInCourse(uid, cid);
    res.send(status);
  };
  const unenrollUserFromCourse = async (req: Request, res: Response) => {
    const { cid } = req.params as Record<string, string>;
    const uid = resolveUserId(req, (req.params as Record<string, string>).uid);
    if (!uid) {
      res.sendStatus(401);
      return;
    }
    const status = await enrollmentsDao.unenrollUserFromCourse(uid, cid);
    res.send(status);
  };
  const createCourseForUser = async (req: Request, res: Response) => {
    const uid = resolveUserId(req, (req.params as Record<string, string>).uid);
    const newCourse = await coursesDao.createCourse(req.body);
    if (uid) {
      await enrollmentsDao.enrollUserInCourse(uid, newCourse._id);
    }
    res.json(newCourse);
  };

  app.post("/api/users/signup", signup);
  app.post("/api/users/signin", signin);
  app.post("/api/users/signout", signout);
  app.post("/api/users/profile", profile);
  app.get("/api/users/profile", profile);
  app.post("/api/users", createUser);
  app.get("/api/users", findAllUsers);
  app.get("/api/users/:userId", findUserById);
  app.put("/api/users/:userId", updateUser);
  app.delete("/api/users/:userId", deleteUser);
  app.get("/api/users/:userId/courses", findCoursesForEnrolledUser);
  app.post("/api/users/:uid/courses", createCourseForUser);
  app.post("/api/users/:uid/courses/:cid", enrollUserInCourse);
  app.delete("/api/users/:uid/courses/:cid", unenrollUserFromCourse);
}
