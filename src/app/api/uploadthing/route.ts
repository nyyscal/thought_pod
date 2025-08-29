import { createRouteHandler } from "uploadthing/next";
import { ourFileRouter } from "./core";

// Export routes for Next.js App Router
export const { GET, POST } = createRouteHandler({
  router: ourFileRouter,
  
  // Optional: Add config for debugging
  config: {
    logLevel: "Info", // Enable logging
  },
});