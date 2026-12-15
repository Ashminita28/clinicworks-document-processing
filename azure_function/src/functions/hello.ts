import { app, HttpRequest, HttpResponseInit, InvocationContext } from "@azure/functions";
import { DEFAULT_GREETING_NAME } from "../constants/appConstants";
import { okResponse } from "../utils/responseBuilder";

export const helloFunction = () => {
  const handler = async (request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> => {
    const name = request.query.get("name") || DEFAULT_GREETING_NAME;
    context.log(`hello called with name=${name}`);
    return okResponse({ message: `Hello ${name}` });
  };

  return {
    handler,
  };
};

app.http("hello", {
  methods: ["GET"],
  authLevel: "anonymous",
  handler: helloFunction().handler,
});
