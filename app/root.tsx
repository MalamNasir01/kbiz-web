import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  isRouteErrorResponse,
} from "react-router";
import type { Route } from "./+types/root";
import { CartProvider } from "./lib/cart";
import "@fontsource-variable/figtree/wght.css";
import "./styles/global.css";

export function meta() {
  return [
    { title: "Kwargana Biz Enterprise — Quality Paints & Farm Produce" },
    {
      name: "description",
      content:
        "Order sealed paints, fresh poultry eggs, and farm produce from Kwargana Biz Enterprise with delivery across Nigeria.",
    },
  ];
}

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#fbd9a0" />
        <link rel="icon" type="image/svg+xml" href="/images/brand/app-icon.svg" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return (
    <CartProvider>
      <Outlet />
    </CartProvider>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let heading = "Something went wrong";
  let detail = "Please try again in a moment.";
  if (isRouteErrorResponse(error)) {
    heading = `${error.status} ${error.statusText}`;
    detail = typeof error.data === "string" ? error.data : detail;
  }
  return (
    <main style={{ padding: "2rem", maxWidth: "42rem", margin: "0 auto" }}>
      <h1>{heading}</h1>
      <p>{detail}</p>
    </main>
  );
}
