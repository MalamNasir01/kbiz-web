import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("shop", "routes/shop.tsx"),
  route("product/:slug", "routes/product.$slug.tsx"),
  route("cart", "routes/cart.tsx"),
  route("checkout", "routes/checkout.tsx"),
  route("order-confirmed", "routes/order-confirmed.tsx"),
  route("track-order", "routes/track-order.tsx"),
  route("about", "routes/about.tsx"),
  route("contact", "routes/contact.tsx"),
  route("delivery", "routes/delivery.tsx"),
  route("returns", "routes/returns.tsx"),
  route("privacy", "routes/privacy.tsx"),
  route("sitemap.xml", "routes/sitemap.xml.ts"),
] satisfies RouteConfig;
