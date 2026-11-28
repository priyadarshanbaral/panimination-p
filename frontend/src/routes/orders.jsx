import { jsx as _jsx } from "react/jsx-runtime";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
export const Route = createFileRoute("/orders")({
  component: OrdersRedirect,
});
function OrdersRedirect() {
  const navigate = useNavigate();
  useEffect(() => {
    navigate({ to: "/account", search: { tab: "orders" } });
  }, [navigate]);
  return _jsx("div", {
    className:
      "flex h-screen items-center justify-center text-xs text-muted-foreground",
    children: "Redirecting to your orders dashboard...",
  });
}
