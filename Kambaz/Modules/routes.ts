import type { Express, Request, Response } from "express";
import ModulesDao from "./dao";

export default function ModuleRoutes(app: Express) {
  const dao = ModulesDao();

  const findModulesForCourse = async (req: Request, res: Response) => {
    const { courseId } = req.params as Record<string, string>;
    const modules = await dao.findModulesForCourse(courseId);
    res.json(modules);
  };
  const createModuleForCourse = async (req: Request, res: Response) => {
    const { courseId } = req.params as Record<string, string>;
    const created = await dao.createModule({
      ...req.body,
      course: courseId,
    });
    res.json(created);
  };
  const deleteModule = async (req: Request, res: Response) => {
    const { moduleId } = req.params as Record<string, string>;
    const status = await dao.deleteModule(moduleId);
    res.send(status);
  };
  const updateModule = async (req: Request, res: Response) => {
    const { moduleId } = req.params as Record<string, string>;
    const { _id, editing, ...moduleUpdates } = req.body ?? {};
    await dao.updateModule(moduleId, moduleUpdates);
    const module = await dao.findModuleById(moduleId);
    if (!module) {
      res.status(404).json({ message: `Unable to update module ${moduleId}` });
      return;
    }
    res.json(module);
  };

  app.get("/api/courses/:courseId/modules", findModulesForCourse);
  app.post("/api/courses/:courseId/modules", createModuleForCourse);
  app.delete("/api/modules/:moduleId", deleteModule);
  app.put("/api/modules/:moduleId", updateModule);
}
