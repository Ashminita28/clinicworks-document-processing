import { HttpResponseInit } from "@azure/functions";
import { HTTP_STATUS } from "../constants/httpConstants";

export const okResponse = (body: unknown): HttpResponseInit => ({ status: HTTP_STATUS.OK, jsonBody: body });

export const errorResponse = (status: number, message: string): HttpResponseInit => ({
  status,
  jsonBody: { error: message },
});

export const noContentResponse = (): HttpResponseInit => ({ status: HTTP_STATUS.NO_CONTENT });
