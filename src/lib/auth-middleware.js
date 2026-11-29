import { createMiddleware } from "@tanstack/react-start";
import { getRequest, setResponseStatus } from "@tanstack/react-start/server";
import { serverBase44 } from "@/api/base44Server";
import { supabaseServer } from "@/api/supabaseServer";

// Both middlewares hand handlers the same `context.getBase44()`: the server
// client, which uses the service role key and bypasses RLS.
const withGetBase44 = (next) => next({ context: { getBase44: () => serverBase44 } });

// Applied to every server function by src/start.js.
export const authMiddleware = createMiddleware({ type: "function" })
  .client(async ({ next }) => next({ headers: {} }))
  .server(({ next }) => withGetBase44(next));

// Applied to every request by src/start.js, so a server route handler receives
// the same `context.getBase44()` as a server function.
export const base44RequestMiddleware = createMiddleware({ type: "request" }).server(({ next }) =>
  withGetBase44(next),
);

// Resolve the current user from the Supabase session on the server.
const currentUser = async (context) => {
  const request = getRequest();
  const authHeader = request?.headers?.get?.("Authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
  if (!token) return null;

  const { data: userData, error } = await supabaseServer.auth.getUser(token);
  if (error || !userData?.user) return null;

  const { data: profile } = await supabaseServer
    .from("users")
    .select("*")
    .eq("id", userData.user.id)
    .maybeSingle();

  return { id: userData.user.id, email: userData.user.email, role: profile?.role || "user", ...(profile || {}) };
};

// Add this to a server function that needs a signed-in caller.
export const requireUser = createMiddleware({ type: "function" }).server(async ({ next, context }) => {
  const user = await currentUser(context);
  if (!user) {
    setResponseStatus(401);
    throw Object.assign(new Error("Unauthorized"), { status: 401, code: "UNAUTHORIZED" });
  }
  return next({ context: { user } });
});

// The same for a server route.
export const requireUserRoute = createMiddleware({ type: "request" }).server(async ({ next, context }) => {
  const user = await currentUser(context);
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  return next({ context: { user } });
});
