import { useLanguage } from "@/contexts/LanguageContext";
import Navbar from "@/components/Navbar";
import CompanySidebar from "@/components/CompanySidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Wallet, Clock, CheckCircle2, TrendingUp, ArrowRight, Percent } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Skeleton } from "@/components/ui/skeleton";
import { useMemo } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const statusColors: Record<string, string> = {
  completed: "bg-green-100 text-green-700",
  confirmed: "bg-blue-100 text-blue-700",
  pending: "bg-yellow-100 text-yellow-700",
  in_progress: "bg-purple-100 text-purple-700",
  cancelled: "bg-red-100 text-red-700",
  assigned: "bg-cyan-100 text-cyan-700",
};

function buildChartData(bookings: any[], lang: string) {
  const days: Record<string, number> = {};
  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    days[key] = 0;
  }
  (bookings || []).forEach((b: any) => {
    if (b.status === "completed" && b.createdAt) {
      const key = new Date(b.createdAt).toISOString().slice(0, 10);
      if (key in days) days[key] += parseFloat(b.companyEarning || b.totalPrice || "0");
    }
  });
  return Object.entries(days).map(([date, amount]) => ({
    date: new Date(date).toLocaleDateString(lang === "en" ? "en-US" : "fr-FR", { month: "short", day: "numeric" }),
    amount: Math.round(amount),
  }));
}

const CustomTooltip = ({ active, payload, label, mad }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-background border rounded-xl shadow-lg p-3 text-sm">
        <p className="text-muted-foreground mb-1">{label}</p>
        <p className="font-bold text-primary">{payload[0].value} {mad}</p>
      </div>
    );
  }
  return null;
};

export default function CompanyWallet() {
  const { t, lang } = useLanguage();
  const { isAuthenticated } = useAuth();
  const { data: company, isLoading: companyLoading } = trpc.company.my.useQuery(undefined, { enabled: isAuthenticated });
  const { data: bookings, isLoading: bookingsLoading } = trpc.booking.companyBookings.useQuery(
    { companyId: company?.id || 0 }, { enabled: !!company?.id }
  );
  const isLoading = companyLoading || bookingsLoading;

  const balance = parseFloat(company?.walletBalance as string || "0");
  const pending = parseFloat(company?.walletPending as string || "0");
  const paid = parseFloat(company?.walletPaid as string || "0");
  const totalEarned = balance + paid;
  const commissionRate = parseFloat(company?.commissionRate as string || "12.5");

  const chartData = useMemo(() => buildChartData(bookings || [], lang), [bookings, lang]);

  const recentBookings = useMemo(() => {
    if (!bookings) return [];
    return [...bookings].sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 8);
  }, [bookings]);

  const completedCount = (bookings || []).filter((b: any) => b.status === "completed").length;
  const totalRevenue = (bookings || []).filter((b: any) => b.status === "completed").reduce((s: number, b: any) => s + parseFloat(b.totalPrice || "0"), 0);
  const platformFees = totalRevenue * (commissionRate / 100);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex">
        <CompanySidebar />
        <main className="flex-1 p-6 lg:p-8">

          <div className="mb-8">
            <h1 className="font-heading text-2xl font-bold">{t.company.wallet}</h1>
            <p className="text-muted-foreground text-sm mt-1">{lang === "en" ? "Track your revenue and payments" : "Suivez vos revenus et paiements"}</p>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">{[1,2,3,4].map(i => <Skeleton key={i} className="h-32" />)}</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <Card className="bg-gradient-to-br from-primary to-primary/80 text-white">
                <CardContent className="p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="h-9 w-9 rounded-xl bg-white/20 flex items-center justify-center"><TrendingUp className="h-4 w-4" /></div>
                    <span className="text-xs text-white/80">{lang === "en" ? "Total Earned" : "Total gagné"}</span>
                  </div>
                  <p className="font-heading text-2xl font-bold">{Math.round(totalEarned)}</p>
                  <p className="text-xs text-white/70 mt-0.5">{t.common.mad}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center"><Wallet className="h-4 w-4 text-primary" /></div>
                    <span className="text-xs text-muted-foreground">{t.company.balance}</span>
                  </div>
                  <p className="font-heading text-2xl font-bold text-primary">{Math.round(balance)}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{t.common.mad}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="h-9 w-9 rounded-xl bg-yellow-100 flex items-center justify-center"><Clock className="h-4 w-4 text-yellow-600" /></div>
                    <span className="text-xs text-muted-foreground">{t.company.pending}</span>
                  </div>
                  <p className="font-heading text-2xl font-bold text-yellow-600">{Math.round(pending)}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{t.common.mad}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="h-9 w-9 rounded-xl bg-green-100 flex items-center justify-center"><CheckCircle2 className="h-4 w-4 text-green-600" /></div>
                    <span className="text-xs text-muted-foreground">{t.company.paid}</span>
                  </div>
                  <p className="font-heading text-2xl font-bold text-green-600">{Math.round(paid)}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{t.common.mad}</p>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Chart */}
          <Card className="mb-6">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  {lang === "en" ? "Earnings — Last 30 Days" : "Revenus — 30 derniers jours"}
                </CardTitle>
                <Badge variant="outline" className="text-xs">{completedCount} {lang === "en" ? "trips" : "trajets"}</Badge>
              </div>
            </CardHeader>
            <CardContent>
              {isLoading ? <Skeleton className="h-48 w-full" /> : (
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="earningsGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="date" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} tickLine={false} axisLine={false} interval={4} />
                    <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} tickLine={false} axisLine={false} />
                    <Tooltip content={<CustomTooltip mad={t.common.mad} />} />
                    <Area type="monotone" dataKey="amount" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#earningsGrad)" dot={false} activeDot={{ r: 5 }} />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          {/* Revenue breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card>
              <CardContent className="p-5">
                <p className="text-sm text-muted-foreground mb-1">{lang === "en" ? "Gross Revenue" : "Chiffre d'affaires brut"}</p>
                <p className="font-heading text-xl font-bold">{Math.round(totalRevenue)} {t.common.mad}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5">
                <div className="flex items-center gap-1.5 mb-1">
                  <Percent className="h-3.5 w-3.5 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">{lang === "en" ? `Platform Fee (${commissionRate}%)` : `Commission (${commissionRate}%)`}</p>
                </div>
                <p className="font-heading text-xl font-bold text-orange-600">-{Math.round(platformFees)} {t.common.mad}</p>
              </CardContent>
            </Card>
            <Card className="border-green-200 bg-green-50">
              <CardContent className="p-5">
                <p className="text-sm text-green-700 mb-1">{lang === "en" ? "Net Earnings" : "Gains nets"}</p>
                <p className="font-heading text-xl font-bold text-green-700">{Math.round(totalRevenue - platformFees)} {t.common.mad}</p>
              </CardContent>
            </Card>
          </div>

          {/* Recent bookings */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{lang === "en" ? "Recent Bookings" : "Réservations récentes"}</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">{[1,2,3,4].map(i => <Skeleton key={i} className="h-12 w-full" />)}</div>
              ) : recentBookings.length === 0 ? (
                <p className="text-center text-muted-foreground text-sm py-8">{lang === "en" ? "No bookings yet." : "Aucune réservation pour l'instant."}</p>
              ) : (
                <div className="space-y-2">
                  {recentBookings.map((b: any) => (
                    <div key={b.id} className="flex items-center justify-between p-3 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 text-xs font-bold text-primary">#{b.id}</div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{b.pickup} <ArrowRight className="h-3 w-3 inline mx-0.5" /> {b.dropoff}</p>
                          <p className="text-xs text-muted-foreground">{b.passengerName} · {new Date(b.createdAt).toLocaleDateString(lang === "en" ? "en-US" : "fr-FR")}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <Badge className={`text-[10px] ${statusColors[b.status] || "bg-gray-100 text-gray-700"}`}>{b.status}</Badge>
                        <p className="font-semibold text-sm text-primary whitespace-nowrap">{Math.round(parseFloat(b.companyEarning || b.totalPrice || "0"))} {t.common.mad}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

        </main>
      </div>
    </div>
  );
}
