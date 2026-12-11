import { app, HttpRequest, HttpResponseInit, InvocationContext } from "@azure/functions";

export async function hello(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  const name = request.query.get("name") || "world";
  context.log(`hello called with name=${name}`);

  return { jsonBody: { message: `Hello ${name}` } };
}

app.http("hello", {
  methods: ["GET"],
  authLevel: "anonymous",
  handler: hello,
});