import { useLocation } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";
import { LayoutDashboard, BookOpen, Truck, Building2, Users, CreditCard, Star, AlertTriangle, Settings, BarChart3, Shield, ArrowLeft, Send } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AdminSidebar() {
  const { t } = useLanguage();
  const [location, setLocation] = useLocation();

  const links = [
    { href: "/admin", label: t.admin.dashboard, icon: LayoutDashboard },
    { href: "/admin/bookings", label: t.admin.bookings, icon: BookOpen },
    { href: "/admin/dispatch", label: t.admin.dispatch, icon: Send },
    { href: "/admin/companies", label: t.admin.companies, icon: Building2 },
    { href: "/admin/drivers", label: t.admin.drivers, icon: Truck },
    { href: "/admin/users", label: t.admin.users, icon: Users },
    { href: "/admin/payments", label: t.admin.payments, icon: CreditCard },
    { href: "/admin/reviews", label: t.admin.reviews, icon: Star },
    { href: "/admin/disputes", label: t.admin.disputes, icon: AlertTriangle },
    { href: "/admin/analytics", label: t.admin.analytics, icon: BarChart3 },
    { href: "/admin/settings", label: t.admin.settings, icon: Settings },
  ];

  return (
    <aside className="w-64 bg-white border-r min-h-[calc(100vh-4rem)] p-4 hidden lg:block">
      <div className="flex items-center gap-2 mb-6 px-3">
        <Shield className="h-5 w-5 text-primary" />
        <span className="font-heading font-bold text-sm">{t.admin.dashboard}</span>
      </div>
      <nav className="space-y-0.5">
        {links.map(l => (
          <button key={l.href} onClick={() => setLocation(l.href)}
            className={cn("w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
              location === l.href ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted/50 hover:text-foreground")}>
            <l.icon className="h-4 w-4" />{l.label}
          </button>
        ))}
      </nav>
      <div className="mt-6 pt-4 border-t">
        <button onClick={() => setLocation("/")} className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" /> {t.common.back}
        </button>
      </div>
    </aside>
  );
}
