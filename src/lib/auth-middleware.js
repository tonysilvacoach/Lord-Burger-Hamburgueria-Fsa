import { createMiddleware } from "@tanstack/react-start";
import { getRequest, setResponseStatus } from "@tanstack/react-start/server";
import { serverBase44 } from "@/api/base44Server";
import { supabaseServer } from "@/api/supabaseServer";
import { supabase } from "@/api/supabaseClient";

const withGetBase44 = (next) => next({ context: { getBase44: () => serverBase44 } });

// Envia automaticamente o token da sessão do Supabase do navegador para o servidor
export const authMiddleware = createMiddleware({ type: "function" })
  .client(async ({ next }) => {
    let headers = {};
    try {
      const { data } = await supabase.auth.getSession();
      const token = data?.session?.access_token;
      if (token) {
        headers = { Authorization: `Bearer ${token}` };
      }
    } catch (_) {}
    return next({ headers });
  })
  .server(({ next }) => withGetBase44(next));

export const base44RequestMiddleware = createMiddleware({ type: "request" }).server(({ next }) =>
  withGetBase44(next),
);

const currentUser = async () => {
  const request = getRequest();
  const authHeader = request?.headers?.get?.("Authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
  if (!token) return null;

  const { data: userData, error: authError } = await supabaseServer.auth.getUser(token);
  if (authError || !userData?.user) return null;

  const { data: profile, error: profileError } = await supabaseServer
    .from("users")
    .select("*")
    .eq("id", userData.user.id)
    .maybeSingle();

  // Fail closed: ausência/erro de perfil nunca concede privilégios administrativos.
  if (profileError || !profile || !profile.role) return null;

  return {
    ...profile,
    id: userData.user.id,
    email: userData.user.email,
    role: profile.role,
  };
};

export const requireUser = createMiddleware({ type: "function" }).server(async ({ next, context }) => {
  const user = await currentUser();
  if (!user) {
    setResponseStatus(401);
    throw Object.assign(new Error("Unauthorized"), { status: 401, code: "UNAUTHORIZED" });
  }
  return next({ context: { user } });
});

export const requireUserRoute = createMiddleware({ type: "request" }).server(async ({ next, context }) => {
  const user = await currentUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  return next({ context: { user } });
});
