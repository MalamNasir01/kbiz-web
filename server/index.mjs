import compression from "compression";
import express from "express";
import { createProxyMiddleware } from "http-proxy-middleware";
import { createRequestHandler } from "@react-router/express";

const app = express();
app.disable("x-powered-by");
app.use(compression());

// Pre-domain Cloud Run proxy: routes /api/* to the backend so cookies remain first-party
const apiInternalUrl = process.env.API_INTERNAL_URL;
if (apiInternalUrl) {
  app.use(
    "/api",
    createProxyMiddleware({
      target: apiInternalUrl,
      changeOrigin: true,
      cookieDomainRewrite: "",
      pathRewrite: (path) => `/api${path}`,
    }),
  );
}

app.use(
  "/assets",
  express.static("build/client/assets", { immutable: true, maxAge: "1y" }),
);
app.use(express.static("build/client", { maxAge: "1h" }));

const build = await import("../build/server/index.js");
app.use(createRequestHandler({ build }));

const port = Number(process.env.PORT || 8080);
app.listen(port, "0.0.0.0", () => {
  console.log(`kbiz-web SSR server listening on http://0.0.0.0:${port}`);
});
