import { Request, Response } from "express";
import { Database } from "../config/database";
import { HTTP_STATUS } from "../constants/httpConstants";

export const healthController = (database: Database) => {
  const check = async (_req: Request, res: Response): Promise<void> => {
    if (await database.isHealthy()) {
      res.status(HTTP_STATUS.OK).json({ status: "ok", db: "ok" });
      return;
    }
    res.status(HTTP_STATUS.SERVICE_UNAVAILABLE).json({ status: "degraded", db: "unreachable" });
  };

  return {
    check,
  };
};
