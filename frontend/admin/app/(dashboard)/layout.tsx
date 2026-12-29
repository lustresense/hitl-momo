"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BrandLogo } from "@/components/BrandLogo";
import { useRequireUser, useAuth } from "@/lib/auth";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0];
  const last = parts[parts.length - 1];
  if (!first) return "?";
  if (parts.length === 1 || !last) return first.slice(0, 2).toUpperCase();
  return `${first[0] ?? ""}${last[0] ?? ""}`.toUpperCase();
}

function SchoolIcon() {
  return (
    <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 21h18" />
      <path d="M5 21V9l7-4 7 4v12" />
      <path d="M9 21v-6h6v6" />
      <path d="M9 11h.01" />
      <path d="M15 11h.01" />
    </svg>
  );
}

function ClassIcon() {
  return (
    <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function SurveyDataIcon() {
  return (
    <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 3v18h18" />
      <path d="M7 16v-4" />
      <path d="M12 16V8" />
      <path d="M17 16v-7" />
    </svg>
  );
}

function ExternalFormIcon() {
  return (
    <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 3h6v6" />
      <path d="M10 14 21 3" />
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    </svg>
  );
}

function DifficultyIcon() {
  return (
    <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="4" y1="21" x2="4" y2="14" />
      <line x1="4" y1="10" x2="4" y2="3" />
      <line x1="12" y1="21" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12" y2="3" />
      <line x1="20" y1="21" x2="20" y2="16" />
      <line x1="20" y1="12" x2="20" y2="3" />
      <line x1="1" y1="14" x2="7" y2="14" />
      <line x1="9" y1="8" x2="15" y2="8" />
      <line x1="17" y1="16" x2="23" y2="16" />
    </svg>
  );
}

function SkipButtonIcon() {
  return (
    <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polygon points="5 4 15 12 5 20 5 4" />
      <line x1="19" y1="5" x2="19" y2="19" />
    </svg>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = useRequireUser();
  const { logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  if (!user) return <div className="empty">Memuat…</div>;

  const isAdmin = user.role === "admin";
  const surveyFormUrl = `${process.env.NEXT_PUBLIC_GAME_URL || "http://127.0.0.1:3000"}/survei`;

  const academicItems = isAdmin
    ? [
        { href: "/sekolah", label: "Sekolah", icon: <SchoolIcon /> },
        { href: "/kelas", label: "Semua Kelas", icon: <ClassIcon /> },
      ]
    : [{ href: "/kelas", label: "Kelas Saya", icon: <ClassIcon /> }];

  const gameItems = [
    { href: "/kesulitan", label: "Level Kesulitan", icon: <DifficultyIcon /> },
    { href: "/tombol-lewati", label: "Tombol Lewati", icon: <SkipButtonIcon /> },
  ];

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand-card">
          <BrandLogo size={38} />
          <div className="brand-copy">
            <div className="brand-title">Sketchbook Universe</div>
            <span className={isAdmin ? "role-pill role-pill-admin" : "role-pill"}>
              {isAdmin ? "Admin" : "Guru"}
            </span>
          </div>
        </div>

        <nav className="nav-groups" aria-label="Menu dashboard">
          <div className="nav-group">
            <div className="nav-group-label">Akademik</div>
            <div className="nav">
              {academicItems.map((n) => (
                <Link
                  key={n.href}
                  href={n.href}
                  className={pathname.startsWith(n.href) ? "active" : undefined}
                >
                  {n.icon}
                  <span>{n.label}</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="nav-group">
            <div className="nav-group-label">Evaluasi</div>
            <div className="nav">
              <Link
                href="/survei"
                className={pathname.startsWith("/survei") ? "active" : undefined}
              >
                <SurveyDataIcon />
                <span>Data Survei</span>
              </Link>
              <a
                href={surveyFormUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="nav-external"
                title="Buka form survei murid di tab baru"
              >
                <ExternalFormIcon />
                <span>Form Survei ↗</span>
              </a>
            </div>
          </div>

          {isAdmin && (
            <div className="nav-group">
              <div className="nav-group-label">Pengaturan Game</div>
              <div className="nav">
                {gameItems.map((n) => (
                  <Link
                    key={n.href}
                    href={n.href}
                    className={pathname.startsWith(n.href) ? "active" : undefined}
                  >
                    {n.icon}
                    <span>{n.label}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </nav>

        <div className="sidebar-foot">
          <div className="account-row">
            <span className="avatar" aria-hidden="true">
              {getInitials(user.name)}
            </span>
            <div className="account-copy">
              <div className="who">{user.name}</div>
              <div className="role">{user.school ? user.school.name : user.email}</div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-sm logout-btn"
            onClick={async () => {
              await logout();
              router.replace("/login");
            }}
          >
            Keluar
          </button>
        </div>
      </aside>
      <main className="main">{children}</main>
    </div>
  );
}
