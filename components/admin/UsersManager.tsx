"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { renameUserAction, setUserRoleAction } from "@/lib/admin/actions/settings";
import type { StaffRow } from "@/lib/admin/ops-content";
import { inputClass } from "./fields";

function UserRow({ user, isSelf }: { user: StaffRow; isSelf: boolean }) {
  const router = useRouter();
  const [role, setRole] = useState(user.role);
  const [name, setName] = useState(user.full_name ?? "");
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ kind: "ok" | "error"; text: string }>();
  const dirty = role !== user.role || name !== (user.full_name ?? "");

  const save = () => start(async () => {
    setMsg(undefined);
    if (name !== (user.full_name ?? "")) { const r = await renameUserAction(user.id, name); if (r.error) return setMsg({ kind: "error", text: r.error }); }
    if (role !== user.role) { const r = await setUserRoleAction(user.id, role); if (r.error) { setRole(user.role); return setMsg({ kind: "error", text: r.error }); } }
    setMsg({ kind: "ok", text: "Saved." }); router.refresh();
  });

  return (
    <li className="grid gap-2 rounded-xl border border-line bg-white p-3 sm:grid-cols-[1.4fr_1.2fr_9rem_auto] sm:items-center">
      <div className="min-w-0"><p className="truncate font-semibold text-brand">{user.email ?? "No email"}{isSelf && <span className="ml-2 text-xs font-medium text-muted">(you)</span>}</p></div>
      <div><label className="sr-only" htmlFor={`n-${user.id}`}>Name</label><input id={`n-${user.id}`} value={name} onChange={(e) => setName(e.target.value)} maxLength={120} placeholder="Name (optional)" className={`${inputClass} py-2`} /></div>
      <div>
        <label className="sr-only" htmlFor={`r-${user.id}`}>Role</label>
        <select id={`r-${user.id}`} value={role} disabled={isSelf} onChange={(e) => setRole(e.target.value as StaffRow["role"])} className={`${inputClass} py-2`} title={isSelf ? "You can’t change your own role" : undefined}>
          <option value="customer">No access</option><option value="editor">Editor</option><option value="admin">Admin</option>
        </select>
      </div>
      <div className="flex items-center gap-2">
        <button type="button" disabled={!dirty || pending} onClick={save} className="rounded-full bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-40">{pending ? "…" : "Save"}</button>
        {msg && <span role={msg.kind === "error" ? "alert" : "status"} className={msg.kind === "ok" ? "text-xs text-emerald-800" : "text-xs text-red-700"}>{msg.text}</span>}
      </div>
    </li>
  );
}

export function UsersManager({ users, selfId }: { users: StaffRow[]; selfId: string }) {
  return <ul className="space-y-3">{users.map((u) => <UserRow key={`${u.id}-${u.role}-${u.full_name}`} user={u} isSelf={u.id === selfId} />)}</ul>;
}
