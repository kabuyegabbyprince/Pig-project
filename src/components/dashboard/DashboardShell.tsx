"use client";

import type { Session } from "next-auth";
import { useAuthSession } from "@/components/AuthProvider";
import Link from "next/link";
import { usePathname, useSearchParams, type ReadonlyURLSearchParams } from "next/navigation";
import { performSignOut } from "@/lib/client-auth";
import {
  LayoutDashboard,
  Stethoscope,
  FileText,
  Shield,
  LogOut,
  Menu,
  X,
  ArrowRightCircle,
  ArrowLeftCircle,
  History,
  Settings,
  ImageIcon,
  TrendingUp,
  TrendingDown,
  HeartPulse,
  UserCog,
  Send,
  ChevronDown,
  ShoppingBag,
  UsersRound,
  Tag,
  Wheat,
  Bell,
  ClipboardList,
  PiggyBank,
} from "lucide-react";
import { Suspense, useEffect, useMemo, useState } from "react";
import { getRoleLabel, normalizeRoleValue } from "@/lib/roles";
import { ThemeToggle } from "@/components/ThemeToggle";

const EXACT_ONLY_ROUTES = new Set([
  "/dashboard",
  "/dashboard/admin",
  "/dashboard/gebyian",
  "/dashboard/field",
  "/dashboard/vet",
  "/dashboard/finance",
]);

function isNavHrefMatch(
  href: string,
  pathname: string,
  searchParams: ReadonlyURLSearchParams | null
): boolean {
  const qIndex = href.indexOf("?");
  const hrefPath = qIndex === -1 ? href : href.slice(0, qIndex);
  const hrefQuery = qIndex === -1 ? "" : href.slice(qIndex + 1);

  const pathMatches = EXACT_ONLY_ROUTES.has(hrefPath)
    ? pathname === hrefPath
    : pathname === hrefPath || pathname.startsWith(hrefPath + "/");

  if (!pathMatches) return false;

  if (hrefQuery) {
    if (!searchParams) return false;
    const expected = new URLSearchParams(hrefQuery);
    for (const [key, val] of expected.entries()) {
      if (searchParams.get(key) !== val) return false;
    }
  }

  return true;
}

function getSingleActiveHref(
  navigation: NavItem[],
  pathname: string,
  searchParams: ReadonlyURLSearchParams | null
): string | null {
  let activeHref: string | null = null;
  let maxLen = -1;

  for (const item of navigation) {
    if (item.href && isNavHrefMatch(item.href, pathname, searchParams)) {
      if (item.href.length > maxLen) {
        maxLen = item.href.length;
        activeHref = item.href;
      }
    }
    if (item.children) {
      for (const sub of item.children) {
        if (isNavHrefMatch(sub.href, pathname, searchParams)) {
          if (sub.href.length > maxLen) {
            maxLen = sub.href.length;
            activeHref = sub.href;
          }
        }
      }
    }
  }

  return activeHref;
}

type NavItem = {
  name: string;
  href?: string;
  icon: React.ComponentType<{ className?: string }>;
  superAdminOnly?: boolean;
  children?: { name: string; href: string }[];
};

const adminNavigation: NavItem[] = [
  { name: "Dashboard", href: "/dashboard/admin", icon: LayoutDashboard },
  { name: "Staff", href: "/dashboard/admin/users", icon: Shield, superAdminOnly: true },
  { name: "Distributions", href: "/dashboard/admin/distributions", icon: ArrowRightCircle },
  { name: "Veterinary", href: "/dashboard/admin/veterinary", icon: Stethoscope },
  { name: "Finance", href: "/dashboard/admin/finance", icon: TrendingUp },
  { name: "Gebyian Network", href: "/dashboard/admin/ecommerce", icon: ShoppingBag },
  { name: "Market Stock Reports", href: "/dashboard/admin/ecommerce/stock-reports", icon: ClipboardList },
  {
    name: "Post",
    icon: Send,
    children: [
      { name: "Post Gallery", href: "/dashboard/gallery" },
      { name: "Post Partners", href: "/dashboard/team" },
      { name: "Post Story from Ground", href: "/dashboard/stories" },
    ],
  },
  { name: "Reports", href: "/dashboard/admin/reports", icon: FileText },
  { name: "Historical Records", href: "/dashboard/history", icon: History },
  { name: "Website Content", href: "/dashboard/admin/website", icon: ImageIcon, superAdminOnly: true },
  { name: "System Settings", href: "/dashboard/admin/settings", icon: Settings, superAdminOnly: true },
  { name: "Personal Settings", href: "/dashboard/settings", icon: UserCog },
];

const gebyianNavigation: NavItem[] = [
  { name: "Dashboard", href: "/dashboard/gebyian", icon: LayoutDashboard },
  { name: "Market Stock Reports", href: "/dashboard/admin/ecommerce/stock-reports", icon: ClipboardList },
  {
    name: "Gebyian Stock",
    icon: ShoppingBag,
    children: [
      { name: "Animal", href: "/dashboard/admin/ecommerce/animals" },
      { name: "Animal Food", href: "/dashboard/admin/ecommerce/animal-food" },
    ],
  },
  {
    name: "Order & Stock Alerts",
    icon: Bell,
    children: [
      { name: "Animals Order & Stock", href: "/dashboard/admin/ecommerce/animals-orders" },
      { name: "Animal Foods Stock & Order", href: "/dashboard/admin/ecommerce/animal-food-orders" },
    ],
  },
  { name: "Activity History", href: "/dashboard/history", icon: History },
  { name: "Personal Settings", href: "/dashboard/settings", icon: UserCog },
];

const cellManagerNavigation: NavItem[] = [
  { name: "Dashboard", href: "/dashboard/field", icon: LayoutDashboard },
  { name: "Cooperatives", href: "/dashboard/field/cooperative", icon: UsersRound },
  { name: "Member & Coop Animals", href: "/dashboard/field/my-animals", icon: PiggyBank },
  { name: "Coop Escalations", href: "/dashboard/field/member-reports", icon: ClipboardList },
  { name: "Report Animal Stock", href: "/dashboard/field/stock-reports", icon: Tag },
  { name: "Animal Food Sales", href: "/dashboard/field/feed-sales", icon: Wheat },
  { name: "Pig Distribution", href: "/dashboard/field/distributions", icon: ArrowRightCircle },
  { name: "Piglet Returns", href: "/dashboard/field/returns", icon: ArrowLeftCircle },
  { name: "Operational Reports", href: "/dashboard/field/reports", icon: FileText },
  { name: "Historical Records", href: "/dashboard/history", icon: History },
  { name: "Personal Settings", href: "/dashboard/settings", icon: UserCog },
];

const cooperativeManagerNavigation: NavItem[] = [
  { name: "Dashboard", href: "/dashboard/field", icon: LayoutDashboard },
  { name: "My Cooperative", href: "/dashboard/field/cooperative", icon: UsersRound },
  { name: "Member Reports", href: "/dashboard/field/member-reports", icon: ClipboardList },
  { name: "Cooperative Animals", href: "/dashboard/field/my-animals", icon: PiggyBank },
  { name: "Pig Distribution", href: "/dashboard/field/distributions", icon: ArrowRightCircle },
  { name: "Piglet Returns", href: "/dashboard/field/returns", icon: ArrowLeftCircle },
  { name: "Daily Reports", href: "/dashboard/field/reports", icon: FileText },
  { name: "Historical Records", href: "/dashboard/history", icon: History },
  { name: "Personal Settings", href: "/dashboard/settings", icon: UserCog },
];

const cooperativeMemberNavigation: NavItem[] = [
  { name: "Dashboard", href: "/dashboard/field", icon: LayoutDashboard },
  { name: "My Animals & Records", href: "/dashboard/field/my-animals", icon: PiggyBank },
  { name: "Report to Manager", href: "/dashboard/field/member-reports", icon: ClipboardList },
  { name: "Personal Settings", href: "/dashboard/settings", icon: UserCog },
];

const vetNavigation: NavItem[] = [
  { name: "Dashboard", href: "/dashboard/vet", icon: LayoutDashboard },
  { name: "Veterinary Records", href: "/dashboard/vet/veterinary", icon: Stethoscope },
  { name: "Animals Needing Care", href: "/dashboard/vet/returned", icon: HeartPulse },
  { name: "Veterinary Reports", href: "/dashboard/vet/reports", icon: FileText },
  { name: "Historical Records", href: "/dashboard/history", icon: History },
  { name: "Personal Settings", href: "/dashboard/settings", icon: UserCog },
];

const financeNavigation: NavItem[] = [
  { name: "Dashboard", href: "/dashboard/finance", icon: LayoutDashboard },
  { name: "Pig Stock & Cycles", href: "/dashboard/finance/pigs", icon: PiggyBank },
  { name: "Record Income", href: "/dashboard/finance/new?type=INCOME", icon: TrendingUp },
  { name: "Record Expense", href: "/dashboard/finance/new?type=EXPENSE", icon: TrendingDown },
  { name: "Financial Reports", href: "/dashboard/finance/reports", icon: FileText },
  { name: "Historical Records", href: "/dashboard/history", icon: History },
  { name: "Personal Settings", href: "/dashboard/settings", icon: UserCog },
];

function SidebarNavList({
  navigation,
  isMobile = false,
  onNavigate,
}: {
  navigation: NavItem[];
  isMobile?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [openDropdowns, setOpenDropdowns] = useState<Record<string, boolean>>({});

  const activeHref = useMemo(
    () => getSingleActiveHref(navigation, pathname, searchParams),
    [navigation, pathname, searchParams]
  );

  const toggleDropdown = (name: string, currentlyOpen: boolean) => {
    setOpenDropdowns((prev) => ({ ...prev, [name]: !currentlyOpen }));
  };

  return (
    <>
      {navigation.map((item) => {
        if (item.children) {
          const isChildActive = item.children.some((child) => child.href === activeHref);
          const isOpen = openDropdowns[item.name] ?? isChildActive;

          return (
            <div key={item.name} className="space-y-1">
              <button
                type="button"
                onClick={() => toggleDropdown(item.name, isOpen)}
                className={`group flex w-full items-center justify-between rounded-lg px-3 ${
                  isMobile ? "py-2.5" : "py-2"
                } text-xs font-medium transition ${
                  isChildActive
                    ? "bg-[#D6EFE0] text-[#0A0D0B] dark:bg-[#228B4E]/20 dark:text-white font-semibold border-l-2 border-[#1F7A4D]"
                    : "text-slate-700 dark:text-[#D1D8D3] hover:bg-[#ECEFEF] dark:hover:bg-white/5 hover:text-[#0A0D0B] dark:hover:text-white"
                }`}
              >
                <div className="flex items-center">
                  <item.icon className={`mr-2.5 h-4 w-4 ${isChildActive ? "text-[#166534] dark:text-[#86EFAC]" : "text-slate-500 dark:text-[#A7F3D0]/85"}`} />
                  <span>{item.name}</span>
                </div>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-slate-400 dark:text-[#9BAAC0] transition-transform duration-200 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {isOpen && (
                <div className="ml-3.5 space-y-1 border-l border-slate-200 dark:border-[#253752] pl-3 pt-1">
                  {item.children.map((sub) => {
                    const isSubActive = sub.href === activeHref;
                    return (
                      <Link
                        key={sub.name}
                        href={sub.href}
                        onClick={onNavigate}
                        className={`flex items-center rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
                          isSubActive
                            ? "bg-[#D6EFE0] text-[#166534] dark:bg-[#228B4E]/20 dark:text-[#86EFAC] font-semibold"
                            : "text-slate-700 dark:text-[#D1D8D3] hover:bg-[#ECEFEF] dark:hover:bg-white/5 hover:text-[#0A0D0B] dark:hover:text-white"
                        }`}
                      >
                        {sub.name}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        }

        const isActive = item.href === activeHref;
        return (
          <Link
            key={item.name}
            href={item.href!}
            onClick={onNavigate}
            className={`group flex items-center rounded-lg px-3 ${
              isMobile ? "py-2.5" : "py-2"
            } text-xs font-medium transition ${
              isActive
                ? "bg-[#D6EFE0] text-[#0A0D0B] dark:bg-[#228B4E]/20 dark:text-white font-semibold shadow-xs border-l-2 border-[#1F7A4D]"
                : "text-slate-700 dark:text-[#D1D8D3] hover:bg-[#ECEFEF] dark:hover:bg-white/5 hover:text-[#0A0D0B] dark:hover:text-white"
            }`}
          >
            <item.icon className={`mr-2.5 h-4 w-4 ${isActive ? "text-[#166534] dark:text-[#86EFAC]" : "text-slate-500 dark:text-[#9BAAC0] group-hover:text-[#166534] dark:group-hover:text-[#86EFAC]"}`} />
            {item.name}
          </Link>
        );
      })}
    </>
  );
}

function SidebarNavFallback({ navigation, isMobile = false }: { navigation: NavItem[]; isMobile?: boolean }) {
  return (
    <>
      {navigation.map((item) =>
        item.href ? (
          <Link
            key={item.name}
            href={item.href}
            className={`group flex items-center rounded-lg px-3 ${
              isMobile ? "py-2.5" : "py-2"
            } text-xs font-medium text-[#9BAAC0]`}
          >
            <item.icon className="mr-2.5 h-4 w-4 text-[#6B7D96]" />
            {item.name}
          </Link>
        ) : (
          <div
            key={item.name}
            className={`flex items-center rounded-lg px-3 ${
              isMobile ? "py-2.5" : "py-2"
            } text-xs font-medium text-[#9BAAC0]`}
          >
            <item.icon className="mr-2.5 h-4 w-4 text-[#FFB347]/85" />
            {item.name}
          </div>
        )
      )}
    </>
  );
}

export function DashboardShell({
  children,
  initialSession,
}: {
  children: React.ReactNode;
  initialSession?: Session | null;
}) {
  const { data: sessionData } = useAuthSession();
  const session = initialSession ?? sessionData ?? null;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        window.location.reload();
      }
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  const role = normalizeRoleValue(session?.user?.role as string | undefined);
  let navigation: NavItem[] = [];
  if (role === "SUPER_ADMIN") navigation = adminNavigation;
  if (role === "PROJECT_MANAGER") navigation = gebyianNavigation;
  if (role === "CELL_MANAGER") navigation = cellManagerNavigation;
  if (role === "COOPERATIVE_LEADER") navigation = cooperativeManagerNavigation;
  if (role === "COOPERATIVE_MEMBER") navigation = cooperativeMemberNavigation;
  if (role === "VETERINARIAN") navigation = vetNavigation;
  if (role === "FINANCE_OFFICER") navigation = financeNavigation;
  if (role === "PARTNER") {
    navigation = [
      { name: "Investor & Impact Portal", href: "/partner/dashboard", icon: TrendingUp },
      { name: "Impact Simulator", href: "/partner#simulator", icon: PiggyBank },
      { name: "Personal Settings", href: "/dashboard/settings", icon: UserCog },
    ];
  }

  const userInitial = session?.user?.name ? session.user.name.charAt(0).toUpperCase() : "U";

  return (
    <div className="isoko-site min-h-screen w-full overflow-x-clip bg-[var(--background)] text-[var(--foreground)] antialiased">
      <div className="flex min-h-screen w-full lg:h-screen lg:overflow-hidden">
        {/* Fixed Sidebar (laptops & large desktops >=1024px) */}
        <aside className="dashboard-sidebar hidden w-64 shrink-0 border-r border-slate-200 dark:border-[#253752] bg-[#F8FAF9] dark:bg-[#101A2B] text-[#0A0D0B] dark:text-white lg:flex lg:flex-col shadow-sm">
          <div className="flex h-16 items-center border-b border-slate-200 dark:border-[#253752] px-5 shrink-0 bg-[#ECEFEF]/70 dark:bg-[#081426]/40">
            <Link href="/" prefetch={false} className="flex items-center gap-2.5 group">
              <div className="keep-light flex h-10 w-10 items-center justify-center rounded-xl bg-white p-1 border border-slate-200/80 dark:border-transparent shadow-xs shrink-0">
                <img src="/pplog-.png?v=4" alt="Pig Project Rwanda" className="h-full w-full object-contain" />
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#166534] dark:text-[#86EFAC] leading-none">
                  {role === "PROJECT_MANAGER" ? "Gebyian Network" : "Pig Project"}
                </p>
                <h1 className="font-isoko-display mt-0.5 text-sm font-bold tracking-tight text-[#0A0D0B] dark:text-white group-hover:text-[#1F7A4D] transition-colors">
                  {role === "PROJECT_MANAGER" ? "Marketplace Control" : "Rwanda Operations"}
                </h1>
              </div>
            </Link>
          </div>

          <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
            <Suspense fallback={<SidebarNavFallback navigation={navigation} />}>
              <SidebarNavList navigation={navigation} />
            </Suspense>
          </nav>

          <div className="border-t border-slate-200 dark:border-[#253752] bg-[#ECEFEF]/80 dark:bg-[#0B121E] px-4 py-3.5 shrink-0">
            <div className="flex items-center justify-between gap-2">
              <Link href="/dashboard/settings" className="flex items-center gap-2.5 min-w-0 group hover:opacity-90 transition">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1F7A4D] text-white font-extrabold text-xs">
                  {userInitial}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[#0A0D0B] dark:text-white group-hover:underline">
                    {session?.user?.name}
                  </p>
                  <p className="truncate text-[10px] text-[#166534] dark:text-[#86EFAC]">
                    {getRoleLabel(session?.user?.role)}
                  </p>
                </div>
              </Link>
              <div className="flex items-center gap-1 shrink-0">
                <ThemeToggle className="!h-7 !w-7 !p-0 !border-slate-200 dark:!border-[#253752]" />
                <Link
                  href="/dashboard/settings"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-600 dark:text-[#D1D8D3] hover:bg-slate-200/70 dark:hover:bg-white/10 hover:text-[#0A0D0B] dark:hover:text-white transition-colors"
                  title="Personal Settings"
                  aria-label="Personal Settings"
                >
                  <Settings className="h-3.5 w-3.5" />
                </Link>
                <button
                  onClick={() => void performSignOut("/login")}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-600 dark:text-[#D1D8D3] hover:bg-[#1F7A4D]/15 hover:text-[#166534] dark:hover:text-[#86EFAC] transition-colors cursor-pointer"
                  title="Sign out"
                  aria-label="Sign out"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col bg-[var(--background)] lg:h-screen lg:overflow-y-auto">
          {/* Mobile & Tablet Header (<1024px) */}
          <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-[#253752] bg-[#F8FAF9]/95 dark:bg-[#101A2B]/95 backdrop-blur-md lg:hidden">
            <div className="flex items-center justify-between gap-3 px-4 py-2.5">
              <Link href="/" prefetch={false} className="flex items-center gap-2.5 min-w-0">
                <div className="keep-light flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white border border-slate-200 dark:border-[#253752] p-1">
                  <img src="/pplog-.png?v=4" alt="Pig Project Rwanda" className="h-full w-full object-contain" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[10px] font-semibold uppercase tracking-wider text-[#166534] dark:text-[#86EFAC]">
                    {role === "PROJECT_MANAGER" ? "Gebyian Network" : "Pig Project Rwanda"}
                  </p>
                  <h1 className="font-isoko-display truncate text-sm font-bold text-[#0A0D0B] dark:text-white">
                    {role === "PROJECT_MANAGER" ? "Marketplace Control" : "Operations Workspace"}
                  </h1>
                </div>
              </Link>
              <div className="flex items-center gap-2 shrink-0">
                <ThemeToggle className="!h-9 !w-9 !p-0" />
                <button
                  onClick={() => void performSignOut("/login")}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-[#253752] bg-white dark:bg-[#162338] text-[#0A0D0B] dark:text-white hover:border-[#1F7A4D] transition-colors cursor-pointer"
                  title="Sign out"
                  aria-label="Sign out"
                >
                  <LogOut className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-[#253752] bg-white dark:bg-[#162338] text-[#0A0D0B] dark:text-white hover:border-[#1F7A4D] transition-colors cursor-pointer"
                  aria-label="Toggle navigation"
                >
                  {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </header>

          {mobileMenuOpen && (
            <div className="sticky top-[57px] z-30 max-h-[calc(100dvh-57px)] overflow-y-auto border-b border-slate-200 dark:border-[#253752] bg-[#F8FAF9] dark:bg-[#1D2421] p-4 lg:hidden text-[#0A0D0B] dark:text-white">
              <nav className="space-y-1">
                <Suspense fallback={<SidebarNavFallback navigation={navigation} isMobile />}>
                  <SidebarNavList
                    navigation={navigation}
                    isMobile
                    onNavigate={() => setMobileMenuOpen(false)}
                  />
                </Suspense>
              </nav>
            </div>
          )}

          <main className="dashboard-main isoko-dashboard-content isoko-page-enter min-w-0 flex-1 p-3.5 sm:p-6 lg:p-8">
            <div className="dashboard-container mx-auto w-full max-w-7xl min-w-0">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
}
