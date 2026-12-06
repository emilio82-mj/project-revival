import { createFileRoute } from "@tanstack/react-router";

import { isListingPhotoType } from "@/lib/safe-links";

const PREFIX = "/api/listing-image/";
const SAFE_NAME = /^[\w-]+\.[a-z0-9]+$/u;

// Serves a listing photo from storage. Photos are public, like the listings they belong to.
export const Route = createFileRoute("/api/listing-image/$")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const name = new URL(request.url).pathname.slice(PREFIX.length);
        if (!SAFE_NAME.test(name)) {
          return new Response("Not found", { status: 404 });
        }
        const { downloadListingImage } = await import("@/lib/catalog.server");
        const image = await downloadListingImage(name);
        if (image === null || !isListingPhotoType(image.type)) {
          return new Response("Not found", { status: 404 });
        }
        return new Response(image, {
          headers: {
            "Cache-Control": "public, max-age=31536000, immutable",
            "Content-Security-Policy": "default-src 'none'; sandbox",
            "Content-Type": image.type,
            "X-Content-Type-Options": "nosniff",
          },
        });
      },
    },
  },
});
