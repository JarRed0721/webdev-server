import type { Express, Request, Response } from "express";
import mongoose from "mongoose";
import TodosDao from "./dao";

const STATES = ["disconnected", "connected", "connecting", "disconnecting"];

export default function Lab6(app: Express) {
  const dao = TodosDao();

  const status = (req: Request, res: Response) => {
    const readyState = mongoose.connection.readyState;
    const configured = Boolean(process.env.DATABASE_CONNECTION_STRING);
    const connected = readyState === 1;
    res.json({
      lab: "lab6",
      mongo: connected,
      connected,
      readyState,
      state: STATES[readyState] ?? "unknown",
      database: connected ? mongoose.connection.name : null,
      connectionStringConfigured: configured,
      note: configured
        ? "DATABASE_CONNECTION_STRING is configured"
        : "DATABASE_CONNECTION_STRING not set; falling back to mongodb://127.0.0.1:27017/kambaz",
    });
  };
  const findTodos = async (req: Request, res: Response) => {
    const { completed } = req.query;
    if (completed !== undefined) {
      const todos = await dao.findTodosByCompleted(completed === "true");
      res.json(todos);
      return;
    }
    const todos = await dao.findAllTodos();
    res.json(todos);
  };
  const findTodoById = async (req: Request, res: Response) => {
    const { todoId } = req.params as Record<string, string>;
    const todo = await dao.findTodoById(todoId);
    if (!todo) {
      res.status(404).json({ message: `Todo ${todoId} not found` });
      return;
    }
    res.json(todo);
  };
  const createTodo = async (req: Request, res: Response) => {
    const { _id, ...todo } = req.body ?? {};
    const created = await dao.createTodo({
      title: "New Todo",
      completed: false,
      ...todo,
    });
    res.json(created);
  };
  const updateTodo = async (req: Request, res: Response) => {
    const { todoId } = req.params as Record<string, string>;
    const { _id, ...todo } = req.body ?? {};
    await dao.updateTodo(todoId, todo);
    const updated = await dao.findTodoById(todoId);
    if (!updated) {
      res.status(404).json({ message: `Unable to update todo ${todoId}` });
      return;
    }
    res.json(updated);
  };
  const deleteTodo = async (req: Request, res: Response) => {
    const { todoId } = req.params as Record<string, string>;
    const result = await dao.deleteTodo(todoId);
    res.json(result);
  };

  app.get("/lab6/status", status);
  app.get("/lab6/todos", findTodos);
  app.get("/lab6/todos/:todoId", findTodoById);
  app.post("/lab6/todos", createTodo);
  app.put("/lab6/todos/:todoId", updateTodo);
  app.delete("/lab6/todos/:todoId", deleteTodo);
}
