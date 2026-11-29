import type { Express, Request, Response } from "express";

export default function QueryParameters(app: Express) {
  const calculator = (req: Request, res: Response) => {
    const { a, b, operation } = req.query;
    let result: number | string = 0;
    switch (operation) {
      case "add":
        result = parseInt(a as string) + parseInt(b as string);
        break;
      case "subtract":
        result = parseInt(a as string) - parseInt(b as string);
        break;
      case "multiply":
        result = parseInt(a as string) * parseInt(b as string);
        break;
      case "divide":
        result = parseInt(a as string) / parseInt(b as string);
        break;
      default:
        result = "Invalid operation";
    }
    res.send(result.toString());
  };
  app.get("/lab5/calculator", calculator);
}
