"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { AppPermission, AdminRole } from "@/lib/nom035/auth/permissions";

type NavItem = { href: string; label: string; permission?: AppPermission };
type NavGroup = { id: string; label: string; items: NavItem[] };

const HOME: NavItem = { href: "/admin", label: "Inicio", permission: "dashboard.view" };
const NAV_GROUPS: NavGroup[] = [
  { id: "evaluation", label: "Evaluación", items: [
    { href: "/admin/trabajadores", label: "Trabajadores", permission: "workers.read" },
    { href: "/admin/campanas", label: "Campañas", permission: "campaigns.read" },
    { href: "/admin/resultados", label: "Resultados", permission: "results.aggregate.read" },
  ] },
  { id: "compliance", label: "Cumplimiento", items: [
    { href: "/admin/politica", label: "Política", permission: "policies.read" },
    { href: "/admin/plan-accion", label: "Plan de acción", permission: "action_plans.read" },
    { href: "/admin/evidencias", label: "Evidencias", permission: "evidence.read" },
    { href: "/admin/reportes", label: "Reportes", permission: "reports.generate" },
  ] },
  { id: "channel", label: "Canal y quejas", items: [
    { href: "/admin/cuestionario-anonimo", label: "Canal anónimo", permission: "complaints.list" },
    { href: "/admin/quejas", label: "Quejas", permission: "complaints.list" },
  ] },
  { id: "clinical", label: "Cuestionarios", items: [
    { href: "/admin/cuestionarios", label: "Ficha de anamnesis" },
  ] },
  { id: "settings", label: "Administración", items: [
    { href: "/admin/configuracion", label: "Configuración", permission: "company.read" },
    { href: "/admin/usuarios", label: "Usuarios", permission: "users.read" },
    { href: "/admin/auditoria", label: "Auditoría", permission: "audit.read" },
    { href: "/admin/seguridad/mfa", label: "Seguridad" },
  ] },
];

const ROLE_LABELS: Record<AdminRole, string> = {
  admin: "Administrador", rh: "Recursos humanos", psicologo: "Psicología", direccion: "Dirección",
};

function NavIcon({ id }: { id: string }) {
  const paths: Record<string, string> = {
    home: "M3 10l9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z",
    evaluation: "M8 3h8v4H8z M8 5H5v16h14V5h-3 M8 12h8 M8 16h5",
    compliance: "M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z M9 12l2 2 4-4",
    channel: "M21 11.5a8.5 8.5 0 0 1-8.5 8.5H3l2.5-4A8.5 8.5 0 1 1 21 11.5z M8 11h8 M8 14h5",
    clinical: "M8 3h8v4H8z M8 5H5v16h14V5h-3 M8 12h8 M8 16h5",
    settings: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M5 19l2-2 M17 7l2-2",
    logout: "M10 4H4v16h6 M14 8l4 4-4 4 M8 12h10",
  };
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-[18px] w-[18px] shrink-0"><path d={paths[id] ?? paths.home} /></svg>;
}

export function AdminNav({ nombre, role, permissions, showClinical = false }: {
  nombre: string; role: AdminRole; permissions: AppPermission[]; showClinical?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const navRef = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<string | null>(null);
  const allowed = new Set(permissions);
  const canSee = (item: NavItem) => !item.permission || allowed.has(item.permission);
  const groups = NAV_GROUPS.filter(group => group.id !== "clinical" || showClinical).map(group => ({ ...group, items: group.items.filter(canSee) }))
    .filter(group => group.items.length > 0);
  const isActive = (href: string) => pathname === href || (href !== "/admin" && pathname.startsWith(href + "/"));
  const current = [HOME, ...groups.flatMap(group => group.items)].filter(canSee).find(item => isActive(item.href));
  const initials = nombre.trim().split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase()).join("") || "A";

  useEffect(() => {
    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !navRef.current?.contains(event.target)) setOpen(null);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        const trigger = navRef.current?.querySelector<HTMLButtonElement>('[aria-expanded="true"]');
        if (trigger) { setOpen(null); trigger.focus(); }
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  }

  const base = "flex min-h-11 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700";
  const tone = (active: boolean) => active ? "bg-slate-900 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100 hover:text-slate-950";

  return (
    <header className="admin-nav border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex min-h-[76px] items-center justify-between gap-3 border-b border-slate-100 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm">
              <NavIcon id="compliance" />
            </div>
            <div className="min-w-0">
              <p className="text-lg font-bold leading-tight tracking-tight text-slate-900">NOM-035</p>
              <p className="text-xs text-slate-500">Portal administrativo</p>
            </div>
          </div>
          <div className="flex min-w-0 items-center gap-2 sm:gap-4">
            <div className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-700 sm:flex">{initials}</div>
            <div className="hidden min-w-0 sm:block">
              <p className="max-w-40 truncate text-sm font-semibold text-slate-900">{nombre}</p>
              <p className="text-xs text-slate-500">{ROLE_LABELS[role]}</p>
            </div>
            <button type="button" onClick={() => void logout()} aria-label="Cerrar sesión" className="flex min-h-10 shrink-0 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-600 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-sky-700">
              <NavIcon id="logout" /><span>Salir</span>
            </button>
          </div>
        </div>
        <nav ref={navRef} aria-label="Navegación administrativa" className="relative flex flex-wrap items-center gap-1 py-2.5 sm:gap-2">
          {canSee(HOME) && <Link href={HOME.href} prefetch={false} aria-current={isActive(HOME.href) ? "page" : undefined} onClick={() => setOpen(null)} className={base + " " + tone(isActive(HOME.href))}><NavIcon id="home" />Inicio</Link>}
          {groups.map(group => {
            const active = group.items.some(item => isActive(item.href));
            const expanded = open === group.id;
            return (
              <div key={group.id} className="static sm:relative">
                <button type="button" aria-expanded={expanded} aria-controls={"admin-nav-" + group.id} onClick={() => setOpen(expanded ? null : group.id)} className={base + " " + tone(active || expanded)}>
                  <NavIcon id={group.id} />{group.label}
                  <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" className={"h-3.5 w-3.5 transition-transform " + (expanded ? "rotate-180" : "")}><path d="m4 6 4 4 4-4" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </button>
                <ul id={"admin-nav-" + group.id} hidden={!expanded} className="absolute inset-x-0 top-full z-50 mt-1 min-w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg shadow-slate-900/10 sm:right-auto sm:left-0">
                  {group.items.map(item => <li key={item.href}>
                    <Link href={item.href} prefetch={false} aria-current={isActive(item.href) ? "page" : undefined} onClick={() => setOpen(null)} className={"flex min-h-11 items-center justify-between rounded-lg px-3 py-2.5 text-sm transition focus-visible:outline-2 focus-visible:outline-sky-700 " + (isActive(item.href) ? "bg-slate-100 font-semibold text-slate-900" : "text-slate-700 hover:bg-slate-50")}>
                      {item.label}{isActive(item.href) && <span aria-hidden="true" className="h-2 w-2 rounded-full bg-sky-600" />}
                    </Link>
                  </li>)}
                </ul>
              </div>
            );
          })}
          <span className="ml-auto hidden text-xs text-slate-500 lg:block">{current && current.href !== "/admin" ? current.label : "Panel general"}</span>
        </nav>
      </div>
    </header>
  );
}
