import { useLocation } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";
import { LayoutDashboard, Truck, Users, Route, CalendarDays, BookOpen, Wallet, Building2, ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

export default function CompanySidebar() {
  const { t } = useLanguage();
  const [location, setLocation] = useLocation();

  const links = [
    { href: "/company", label: t.company.dashboard, icon: LayoutDashboard },
    { href: "/company/vehicles", label: t.company.vehicles, icon: Truck },
    { href: "/company/drivers", label: t.company.drivers, icon: Users },
    { href: "/company/routes", label: t.company.routes, icon: Route },
    { href: "/company/bookings", label: t.company.bookings, icon: BookOpen },
    { href: "/company/calendar", label: t.company.calendar, icon: CalendarDays },
    { href: "/company/wallet", label: t.company.wallet, icon: Wallet },
  ];

  return (
    <aside className="w-64 bg-white border-r min-h-[calc(100vh-4rem)] p-4 hidden lg:block">
      <div className="flex items-center gap-2 mb-6 px-3">
        <Building2 className="h-5 w-5 text-primary" />
        <span className="font-heading font-bold text-sm">{t.company.dashboard}</span>
      </div>
      <nav className="space-y-1">
        {links.map(l => (
          <button key={l.href} onClick={() => setLocation(l.href)}
            className={cn("w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
              location === l.href ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted/50 hover:text-foreground")}>
            <l.icon className="h-4 w-4" />{l.label}
          </button>
        ))}
      </nav>
      <div className="mt-8 pt-4 border-t">
        <button onClick={() => setLocation("/")} className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" /> {t.common.back}
        </button>
      </div>
    </aside>
  );
}
