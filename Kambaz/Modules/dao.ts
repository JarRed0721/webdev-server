import { randomUUID } from "node:crypto";

export default function ModulesDao(db) {
  function findModulesForCourse(courseId: string) {
    const { modules } = db;
    return modules.filter((module) => module.course === courseId);
  }
  function createModule(module) {
    const newModule = { ...module, _id: randomUUID() };
    db.modules = [...db.modules, newModule];
    return newModule;
  }
  function deleteModule(moduleId: string) {
    const { modules } = db;
    db.modules = modules.filter((module) => module._id !== moduleId);
  }
  function updateModule(moduleId: string, moduleUpdates) {
    const { modules } = db;
    const module = modules.find((module) => module._id === moduleId);
    if (!module) {
      return null;
    }
    Object.assign(module, moduleUpdates);
    return module;
  }
  return { findModulesForCourse, createModule, deleteModule, updateModule };
}
