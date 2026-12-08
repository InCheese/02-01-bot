import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { telegramWebhookRouter } from "./presentation/telegram-webhook-router.mjs";
import { notFoundHandler } from "./presentation/not-found-handler.mjs";
import { httpApp } from "./presentation/http-app.mjs";

const PORT = 3002;

const app = new Hono();

// GET /echo?text=Привет&name=Инна → { "text": "Привет", "name": "Инна" }
app.get("/echo", (c) => {
  const params = c.req.query();

  return c.json(params);
});

app.route("/webhook", telegramWebhookRouter);

app.notFound(notFoundHandler);

serve({ fetch: app.fetch, port: PORT }, httpApp);
