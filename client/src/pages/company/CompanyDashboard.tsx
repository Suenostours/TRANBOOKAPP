import { useLanguage } from "@/contexts/LanguageContext";
import Navbar from "@/components/Navbar";
import CompanySidebar from "@/components/CompanySidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Truck, DollarSign, TrendingUp, MapPin, ArrowRight } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocation } from "wouter";

export default function CompanyDashboard() {
  const { t, lang } = useLanguage();
  const { isAuthenticated, loading } = useAuth();
  const [, setLocation] = useLocation();
  const { data: company, isLoading: compLoading } = trpc.company.my.useQuery(undefined, { enabled: isAuthenticated });
  const { data: bookings } = trpc.booking.companyBookings.useQuery({ companyId: company?.id || 0 }, { enabled: !!company?.id });
  const { data: vehicles } = trpc.vehicle.byCompany.useQuery({ companyId: company?.id || 0 }, { enabled: !!company?.id });

  if (!loading && !isAuthenticated) { window.location.href = getLoginUrl(); return null; }

  const totalBookings = bookings?.length || 0;
  const activeTrips = bookings?.filter((b: any) => b.status === "in_progress").length || 0;
  const revenue = bookings?.filter((b: any) => b.status === "completed").reduce((sum: number, b: any) => sum + parseFloat(b.companyEarning || "0"), 0) || 0;

  if (compLoading) return <div className="min-h-screen bg-background"><Navbar /><div className="flex"><CompanySidebar /><div className="flex-1 p-8"><Skeleton className="h-64 w-full" /></div></div></div>;

  if (!company) {
    return <div className="min-h-screen bg-background"><Navbar /><div className="container py-16 text-center">
      <h2 className="font-heading text-2xl font-bold mb-3">{lang === "en" ? "No Company Registered" : "Aucune entreprise enregistrée"}</h2>
      <p className="text-muted-foreground mb-4">{t.company.registerSubtitle}</p>
      <button onClick={() => setLocation("/company/register")} className="px-6 py-3 bg-primary text-white rounded-xl font-medium">{t.company.register}</button>
    </div></div>;
  }

  const getStatusLabel = (s: string) => (t.status as Record<string, string>)[s] || s;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex">
        <CompanySidebar />
        <main className="flex-1 p-6 lg:p-8">
          <div className="mb-8">
            <h1 className="font-heading text-2xl font-bold">{company.name}</h1>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="outline" className={company.status === "active" ? "border-green-500 text-green-700" : "border-yellow-500 text-yellow-700"}>
                {getStatusLabel(company.status)}
              </Badge>
              {company.city && <span className="text-sm text-muted-foreground">{company.city}</span>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Card><CardContent className="p-5">
              <div className="flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center"><BookOpen className="h-5 w-5 text-primary" /></div>
              <div><p className="text-xs text-muted-foreground">{t.company.bookings}</p><p className="font-heading text-2xl font-bold">{totalBookings}</p></div></div>
            </CardContent></Card>
            <Card><CardContent className="p-5">
              <div className="flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-secondary/10 flex items-center justify-center"><Truck className="h-5 w-5 text-secondary" /></div>
              <div><p className="text-xs text-muted-foreground">{t.company.vehicles}</p><p className="font-heading text-2xl font-bold">{vehicles?.length || 0}</p></div></div>
            </CardContent></Card>
            <Card><CardContent className="p-5">
              <div className="flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-green-100 flex items-center justify-center"><DollarSign className="h-5 w-5 text-green-600" /></div>
              <div><p className="text-xs text-muted-foreground">{t.company.revenue}</p><p className="font-heading text-2xl font-bold">{Math.round(revenue)} {t.common.mad}</p></div></div>
            </CardContent></Card>
            <Card><CardContent className="p-5">
              <div className="flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-orange-100 flex items-center justify-center"><TrendingUp className="h-5 w-5 text-orange-600" /></div>
              <div><p className="text-xs text-muted-foreground">{lang === "en" ? "Active Trips" : "Trips actifs"}</p><p className="font-heading text-2xl font-bold">{activeTrips}</p></div></div>
            </CardContent></Card>
          </div>

          <Card>
            <CardHeader><CardTitle className="text-lg">{lang === "en" ? "Recent Bookings" : "Dernières réservations"}</CardTitle></CardHeader>
            <CardContent>
              {(!bookings || bookings.length === 0) ? <p className="text-muted-foreground text-sm py-4 text-center">{t.dashboard.noBookings}</p> : (
                <div className="space-y-3">
                  {bookings.slice(0, 5).map((b: any) => (
                    <div key={b.id} className="flex items-center justify-between p-3 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer" onClick={() => setLocation(`/booking-detail/${b.id}`)}>
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">#{b.id}</div>
                        <div>
                          <p className="text-sm font-medium flex items-center gap-1"><MapPin className="h-3 w-3" />{b.pickup} <ArrowRight className="h-3 w-3" /> {b.dropoff}</p>
                          <p className="text-xs text-muted-foreground">{b.date}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-primary">{Math.round(parseFloat(b.companyEarning || "0"))} {t.common.mad}</p>
                        <Badge variant="outline" className="text-[10px]">{getStatusLabel(b.status)}</Badge>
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
