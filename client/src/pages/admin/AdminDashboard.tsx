import { useLanguage } from "@/contexts/LanguageContext";
import Navbar from "@/components/Navbar";
import AdminSidebar from "@/components/AdminSidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Building2, Users, CreditCard, TrendingUp, Truck, ArrowRight } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminDashboard() {
  const { t, lang } = useLanguage();
  const [, setLocation] = useLocation();
  const { data: stats, isLoading } = trpc.admin.stats.useQuery();
  const { data: recent } = trpc.admin.recentBookings.useQuery({ limit: 5 });

  const getStatus = (s: string) => (t.status as Record<string, string>)[s] || s;

  return (
    <div className="min-h-screen bg-background"><Navbar />
      <div className="flex"><AdminSidebar />
        <main className="flex-1 p-6 lg:p-8">
          <div className="mb-8"><h1 className="font-heading text-2xl font-bold">{t.admin.dashboard}</h1><p className="text-muted-foreground text-sm mt-1">{lang === "en" ? "Platform overview" : "Vue d'ensemble de la plateforme"}</p></div>

          {isLoading ? <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">{[1,2,3,4].map(i => <Skeleton key={i} className="h-28" />)}</div> : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <Card><CardContent className="p-5"><div className="flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center"><BookOpen className="h-5 w-5 text-primary" /></div><div><p className="text-xs text-muted-foreground">{t.admin.bookings}</p><p className="font-heading text-2xl font-bold">{stats?.totalBookings || 0}</p></div></div></CardContent></Card>
              <Card><CardContent className="p-5"><div className="flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-green-100 flex items-center justify-center"><CreditCard className="h-5 w-5 text-green-600" /></div><div><p className="text-xs text-muted-foreground">{t.admin.totalRevenue}</p><p className="font-heading text-2xl font-bold">{Math.round(parseFloat(String(stats?.totalRevenue || '0')))} {t.common.mad}</p></div></div></CardContent></Card>
              <Card><CardContent className="p-5"><div className="flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-secondary/10 flex items-center justify-center"><Building2 className="h-5 w-5 text-secondary" /></div><div><p className="text-xs text-muted-foreground">{t.admin.companies}</p><p className="font-heading text-2xl font-bold">{stats?.activeCompanies || 0}</p></div></div></CardContent></Card>
              <Card><CardContent className="p-5"><div className="flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-orange-100 flex items-center justify-center"><TrendingUp className="h-5 w-5 text-orange-600" /></div><div><p className="text-xs text-muted-foreground">{t.admin.commission}</p><p className="font-heading text-2xl font-bold">{Math.round(parseFloat(String(stats?.totalCommission || '0')))} {t.common.mad}</p></div></div></CardContent></Card>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader><CardTitle className="text-lg">{lang === "en" ? "Recent Bookings" : "Dernières réservations"}</CardTitle></CardHeader>
              <CardContent>
                {(!recent || recent.length === 0) ? <p className="text-muted-foreground text-sm text-center py-4">{lang === "en" ? "No bookings" : "Aucune réservation"}</p> : (
                  <div className="space-y-3">
                    {recent.map((b: any) => (
                      <div key={b.id} className="flex items-center justify-between p-3 rounded-xl bg-muted/30 hover:bg-muted/50 cursor-pointer" onClick={() => setLocation(`/admin/bookings`)}>
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">#{b.id}</div>
                          <div><p className="text-sm font-medium flex items-center gap-1">{b.pickup} <ArrowRight className="h-3 w-3" /> {b.dropoff}</p><p className="text-xs text-muted-foreground">{b.date}</p></div>
                        </div>
                        <Badge variant="outline" className="text-[10px]">{getStatus(b.status)}</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="text-lg">{lang === "en" ? "Quick Stats" : "Statistiques rapides"}</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-muted/30 rounded-xl">
                  <span className="text-sm text-muted-foreground flex items-center gap-2"><Users className="h-4 w-4" /> {t.admin.users}</span>
                  <span className="font-semibold">{stats?.totalUsers || 0}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-muted/30 rounded-xl">
                  <span className="text-sm text-muted-foreground flex items-center gap-2"><Truck className="h-4 w-4" /> {t.admin.drivers}</span>
                  <span className="font-semibold">{stats?.activeDrivers || 0}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-muted/30 rounded-xl">
                  <span className="text-sm text-muted-foreground flex items-center gap-2"><BookOpen className="h-4 w-4" /> {lang === "en" ? "In progress" : "En cours"}</span>
                  <span className="font-semibold">{stats?.totalBookings || 0}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
