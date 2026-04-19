import { useLanguage } from "@/contexts/LanguageContext";
import Navbar from "@/components/Navbar";
import AdminSidebar from "@/components/AdminSidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3, TrendingUp, BookOpen, Building2, Users } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminAnalytics() {
  const { t, lang } = useLanguage();
  const { data: stats, isLoading } = trpc.admin.stats.useQuery();
  const { data: bookings } = trpc.booking.all.useQuery();
  const getStatus = (s: string) => (t.status as Record<string, string>)[s] || s;

  const totalRevenue = parseFloat(String(stats?.totalRevenue || "0"));
  const totalCommission = parseFloat(String(stats?.totalCommission || "0"));

  const statusCounts: Record<string, number> = {};
  bookings?.forEach((b: any) => { statusCounts[b.status] = (statusCounts[b.status] || 0) + 1; });

  const statusBarColors: Record<string, string> = { pending: "bg-yellow-400", confirmed: "bg-blue-400", assigned: "bg-purple-400", in_progress: "bg-orange-400", completed: "bg-green-400", cancelled: "bg-red-400", refunded: "bg-gray-400" };
  const maxCount = Math.max(...Object.values(statusCounts), 1);

  return (
    <div className="min-h-screen bg-background"><Navbar />
      <div className="flex"><AdminSidebar />
        <main className="flex-1 p-6 lg:p-8">
          <div className="mb-8"><h1 className="font-heading text-2xl font-bold">{t.admin.analytics}</h1><p className="text-muted-foreground text-sm mt-1">{lang === "en" ? "Platform performance analysis" : "Analyse de la performance de la plateforme"}</p></div>

          {isLoading ? <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">{[1,2,3,4].map(i => <Skeleton key={i} className="h-28" />)}</div> : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <Card><CardContent className="p-5"><div className="flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center"><BookOpen className="h-5 w-5 text-primary" /></div><div><p className="text-xs text-muted-foreground">{lang === "en" ? "Total Bookings" : "Total réservations"}</p><p className="font-heading text-2xl font-bold">{stats?.totalBookings || 0}</p></div></div></CardContent></Card>
              <Card><CardContent className="p-5"><div className="flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-green-100 flex items-center justify-center"><TrendingUp className="h-5 w-5 text-green-600" /></div><div><p className="text-xs text-muted-foreground">{t.admin.totalRevenue}</p><p className="font-heading text-2xl font-bold">{Math.round(totalRevenue)} {t.common.mad}</p></div></div></CardContent></Card>
              <Card><CardContent className="p-5"><div className="flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-secondary/10 flex items-center justify-center"><Building2 className="h-5 w-5 text-secondary" /></div><div><p className="text-xs text-muted-foreground">{t.admin.companies}</p><p className="font-heading text-2xl font-bold">{stats?.activeCompanies || 0}</p></div></div></CardContent></Card>
              <Card><CardContent className="p-5"><div className="flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-orange-100 flex items-center justify-center"><Users className="h-5 w-5 text-orange-600" /></div><div><p className="text-xs text-muted-foreground">{t.admin.users}</p><p className="font-heading text-2xl font-bold">{stats?.totalUsers || 0}</p></div></div></CardContent></Card>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader><CardTitle className="text-lg flex items-center gap-2"><BarChart3 className="h-5 w-5 text-primary" /> {lang === "en" ? "Bookings by Status" : "Réservations par statut"}</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(statusCounts).map(([status, count]) => (
                    <div key={status} className="space-y-1">
                      <div className="flex items-center justify-between text-sm"><span>{getStatus(status)}</span><span className="font-semibold">{count}</span></div>
                      <div className="h-3 bg-muted rounded-full overflow-hidden"><div className={`h-full rounded-full ${statusBarColors[status] || "bg-primary"} transition-all`} style={{ width: `${(count / maxCount) * 100}%` }} /></div>
                    </div>
                  ))}
                </div>
                {Object.keys(statusCounts).length === 0 && <p className="text-muted-foreground text-sm text-center py-4">{lang === "en" ? "No data" : "Aucune donnée"}</p>}
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="text-lg flex items-center gap-2"><TrendingUp className="h-5 w-5 text-green-600" /> {lang === "en" ? "Revenue Breakdown" : "Répartition des revenus"}</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <div className="flex justify-between text-sm mb-1"><span>{lang === "en" ? "Platform Commission" : "Commission plateforme"}</span><span className="font-semibold text-green-600">{Math.round(totalCommission)} {t.common.mad}</span></div>
                    <div className="h-4 bg-muted rounded-full overflow-hidden"><div className="h-full bg-green-400 rounded-full" style={{ width: totalRevenue > 0 ? `${(totalCommission / totalRevenue) * 100}%` : "0%" }} /></div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1"><span>{lang === "en" ? "Paid to Companies" : "Versé aux entreprises"}</span><span className="font-semibold text-blue-600">{Math.round(totalRevenue - totalCommission)} {t.common.mad}</span></div>
                    <div className="h-4 bg-muted rounded-full overflow-hidden"><div className="h-full bg-blue-400 rounded-full" style={{ width: totalRevenue > 0 ? `${((totalRevenue - totalCommission) / totalRevenue) * 100}%` : "0%" }} /></div>
                  </div>
                  <div className="pt-4 border-t">
                    <div className="flex justify-between"><span className="font-medium">Total</span><span className="font-heading text-xl font-bold">{Math.round(totalRevenue)} {t.common.mad}</span></div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
