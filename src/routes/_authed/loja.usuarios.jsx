import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, ShieldCheck, Users } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import SectionCard from "@/components/common/SectionCard";
import StatCard from "@/components/overview/StatCard";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAuth } from "@/lib/AuthContext";
import { initials } from "@/lib/format";

export const Route = createFileRoute("/_authed/loja/usuarios")({
  head: () => ({ meta: [{ title: "Administrar loja · Usuários" }] }),
  component: UsuariosPage,
});

const ROLES = { admin: "Administrador", user: "Operador" };

function UsuariosPage() {
  const [users, setUsers] = useState([]);
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("user");
  const [sending, setSending] = useState(false);
  const { user: me } = useAuth();

  const load = () => base44.entities.User.list().then(setUsers);

  useEffect(() => {
    load();
  }, []);

  const invite = async (event) => {
    event.preventDefault();
    if (!email.trim()) return;
    setSending(true);
    try {
      await base44.users.inviteUser(email.trim(), role);
      toast.success("Convite enviado");
      setEmail("");
      setOpen(false);
      load();
    } catch (error) {
      toast.error("Não foi possível enviar o convite.");
    } finally {
      setSending(false);
    }
  };

  const changeRole = async (user, nextRole) => {
    await base44.entities.User.update(user.id, { role: nextRole });
    toast.success(`${user.full_name || user.email} agora é ${ROLES[nextRole] || nextRole}`);
    load();
  };

  const admins = users.filter((user) => user.role === "admin").length;

  return (
    <div className="mx-auto max-w-[1180px] space-y-4 px-4 py-5 lg:px-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatCard label="Usuários" value={users.length} hint="com acesso ao painel" icon={Users} tone="primary" />
        <StatCard label="Administradores" value={admins} hint="acesso total à loja" icon={ShieldCheck} tone="emerald" />
        <StatCard label="Operadores" value={users.length - admins} hint="acesso ao dia a dia" icon={Users} tone="sky" />
      </div>

      <SectionCard
        title="Equipe com acesso ao painel"
        description="Convide quem precisa operar a loja"
        bodyClassName="p-0"
        action={
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-3 text-[12.5px] font-bold text-primary-foreground transition hover:bg-orange-600"
          >
            <Plus className="h-3.5 w-3.5" />
            Convidar
          </button>
        }
      >
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/70 hover:bg-slate-50/70">
              <TableHead className="text-[11px] uppercase tracking-wide">Usuário</TableHead>
              <TableHead className="text-[11px] uppercase tracking-wide">E-mail</TableHead>
              <TableHead className="text-right text-[11px] uppercase tracking-wide">Permissão</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.length === 0 && (
              <TableRow>
                <TableCell colSpan={3} className="py-10 text-center text-[12.5px] text-slate-400">
                  Nenhum usuário encontrado.
                </TableCell>
              </TableRow>
            )}
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell>
                  <div className="flex items-center gap-2.5">
                    <span className="grid h-8 w-8 place-items-center rounded-full bg-slate-900 text-[10px] font-bold text-white">
                      {initials(user.full_name || user.email || "CF")}
                    </span>
                    <span className="text-[12.5px] font-semibold text-slate-800">{user.full_name || "Sem nome"}</span>
                  </div>
                </TableCell>
                <TableCell className="text-[12px] text-slate-500">{user.email}</TableCell>
                <TableCell className="text-right">
                  <select
                    value={user.role || "user"}
                    onChange={(event) => changeRole(user, event.target.value)}
                    disabled={user.id === me?.id}
                    aria-label={`Permissão de ${user.full_name || user.email}`}
                    className="h-8 rounded-lg border border-border bg-white px-2 text-[11.5px] font-semibold text-slate-600 outline-none focus:border-primary/40 disabled:opacity-60"
                  >
                    <option value="user">Operador</option>
                    <option value="admin">Administrador</option>
                  </select>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </SectionCard>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-[420px]">
          <DialogHeader>
            <DialogTitle className="font-heading text-[16px] font-bold text-slate-900">Convidar usuário</DialogTitle>
          </DialogHeader>
          <form onSubmit={invite} className="space-y-3">
            <div>
              <label htmlFor="invite-email" className="mb-1 block text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">
                E-mail
              </label>
              <input
                id="invite-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="equipe@loja.com"
                className="h-10 w-full rounded-xl border border-border px-3 text-[12.5px] outline-none focus:border-primary/40 focus:ring-4 focus:ring-primary/10"
              />
            </div>
            <div>
              <label htmlFor="invite-role" className="mb-1 block text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">
                Permissão
              </label>
              <select
                id="invite-role"
                value={role}
                onChange={(event) => setRole(event.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-white px-3 text-[12.5px] outline-none focus:border-primary/40"
              >
                <option value="user">Operador</option>
                <option value="admin">Administrador</option>
              </select>
            </div>
            <DialogFooter className="gap-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="h-10 rounded-xl border border-border px-3 text-[12.5px] font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={sending || !email.trim()}
                className="h-10 rounded-xl bg-primary px-4 text-[12.5px] font-bold text-primary-foreground transition hover:bg-orange-600 disabled:opacity-60"
              >
                {sending ? "Enviando..." : "Enviar convite"}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}