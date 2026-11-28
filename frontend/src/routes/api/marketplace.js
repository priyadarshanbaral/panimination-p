import { createFileRoute } from "@tanstack/react-router";
import { collections, getMongoDb } from "@backend/integrations/mongodb/client";

export const Route = createFileRoute("/api/marketplace")({
  server: {
    handlers: {
      GET: async () => {
        try {
          await getMongoDb();
          const c = collections();
          const [products, sellers, categories, brands, inventory] =
            await Promise.all([
              (await c.products()).find({}).toArray(),
              (await c.sellers()).find({}).toArray(),
              (await c.categories()).find({}).toArray(),
              (await c.brands()).find({}).toArray(),
              (await c.inventory()).find({}).toArray(),
            ]);
          return Response.json({
            ok: true,
            products,
            sellers,
            categories,
            brands,
            inventory,
          });
        } catch (error) {
          console.error("[api/marketplace] GET failed:", error);
          return Response.json(
            {
              ok: false,
              error:
                error instanceof Error
                  ? error.message
                  : "Marketplace load failed",
            },
            { status: 503 },
          );
        }
      },
      POST: async ({ request }) => {
        try {
          const body = await request.json();
          await getMongoDb();
          const c = collections();
          const productsCol = await c.products();
          const inventoryCol = await c.inventory();

          if (body.action === "upsert_product" && body.product?.id) {
            const p = body.product;
            await productsCol.replaceOne(
              { _id: p.id },
              { ...p, _id: p.id, updatedAt: new Date().toISOString() },
              { upsert: true },
            );
            await inventoryCol.replaceOne(
              { _id: p.id },
              {
                _id: p.id,
                productId: p.id,
                stock: Number(p.stock) || 0,
                sellerName: p.sellerName || "Seller",
                updatedAt: new Date().toISOString(),
              },
              { upsert: true },
            );
            return Response.json({ ok: true, product: p });
          }

          if (body.action === "update_stock" && body.id) {
            const existing = await productsCol.findOne({ _id: body.id });
            const stock = Math.max(0, Number(body.stock) || 0);
            if (existing) {
              await productsCol.replaceOne(
                { _id: body.id },
                { ...existing, stock, updatedAt: new Date().toISOString() },
                { upsert: true },
              );
            }
            await inventoryCol.replaceOne(
              { _id: body.id },
              {
                _id: body.id,
                productId: body.id,
                stock,
                updatedAt: new Date().toISOString(),
              },
              { upsert: true },
            );
            return Response.json({ ok: true, id: body.id, stock });
          }

          if (body.action === "delete_product" && body.id) {
            await productsCol.deleteMany({ _id: body.id });
            await inventoryCol.deleteMany({ _id: body.id });
            return Response.json({ ok: true, id: body.id });
          }

          return Response.json(
            { ok: false, error: "Unsupported action" },
            { status: 400 },
          );
        } catch (error) {
          console.error("[api/marketplace] POST failed:", error);
          return Response.json(
            {
              ok: false,
              error:
                error instanceof Error
                  ? error.message
                  : "Marketplace save failed",
            },
            { status: 503 },
          );
        }
      },
    },
  },
});
