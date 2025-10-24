import { createMiddleware } from "hono/factory";
import { jwt } from "hono/jwt";

export const authMiddleware = createMiddleware(async (c, next) => {
    const secretKey = process.env.JWT_SECRET || "secret";

    const jwtMiddleware = jwt({
        secret: secretKey,
    });
    return jwtMiddleware(c, async () => {
        const payload = c.get("jwtPayload")

        c.set("userId", payload.id);
        await next();
    });
});
