import { createMiddleware } from "@tanstack/react-start";
import { getRequest, setResponseStatus } from "@tanstack/react-start/server";
import { auth } from "@/lib/firebase";

export const authMiddleware = createMiddleware({ type: "function" })
  .client(async ({ next }) => {
    let token = null;
    if (typeof window !== "undefined" && auth.currentUser) {
      token = await auth.currentUser.getIdToken().catch(() => null);
    }
    return next({ headers: token ? { Authorization: `Bearer ${token}` } : {} });
  })
  .server(async ({ next }) => {
    const { verifyBearerToken } = await import("@/lib/auth.server");
    const request = getRequest();
    const verified = await verifyBearerToken(request);
    return next({
      context: {
        user: verified,
        idToken: verified?.token ?? null,
      },
    });
  });

export const elyraRequestMiddleware = createMiddleware({ type: "request" }).server(async ({ next, request }) => {
  const { verifyBearerToken } = await import("@/lib/auth.server");
  const verified = await verifyBearerToken(request);
  return next({
    context: {
      user: verified,
      idToken: verified?.token ?? null,
    },
  });
});

export const requireUser = createMiddleware({ type: "function" }).server(async ({ next, context }) => {
  if (!context?.user) {
    setResponseStatus(401);
    throw Object.assign(new Error("Unauthorized"), { status: 401, code: "UNAUTHORIZED" });
  }
  return next({ context: { user: context.user, idToken: context.idToken } });
});

export const requireUserRoute = createMiddleware({ type: "request" }).server(async ({ next, context }) => {
  if (!context?.user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  return next({ context: { user: context.user, idToken: context.idToken } });
});
