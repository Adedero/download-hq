import { defineRequestHandler } from "#src/lib/request-handler";

export const getHealth = defineRequestHandler({
  handler(ctx) {
    ctx.res.status(200).json({
      success: true,
      message: "Server is healthy"
    });
  }
});
