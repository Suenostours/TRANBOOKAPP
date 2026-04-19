import { useLanguage } from "@/contexts/LanguageContext";
import Navbar from "@/components/Navbar";
import CompanySidebar from "@/components/CompanySidebar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, ArrowRight, Calendar, DollarSign, BookOpen } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";

const statusColors: Record<string, string> = { pending: "bg-yellow-100 text-yellow-800", confirmed: "bg-blue-100 text-blue-800", assigned: "bg-purple-100 text-purple-800", in_progress: "bg-orange-100 text-orange-800", completed: "bg-green-100 text-green-800", cancelled: "bg-red-100 text-red-800" };

export default function CompanyBookings() {
  const { t, lang } = useLanguage();
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const { data: company } = trpc.company.my.useQuery(undefined, { enabled: isAuthenticated });
  const { data: bookings, isLoading } = trpc.booking.companyBookings.useQuery({ companyId: company?.id || 0 }, { enabled: !!company?.id });

  const getStatus = (s: string) => (t.status as Record<string, string>)[s] || s;

  return (
    <div className="min-h-screen bg-background"><Navbar />
      <div className="flex"><CompanySidebar />
        <main className="flex-1 p-6 lg:p-8">
          <div className="mb-8"><h1 className="font-heading text-2xl font-bold">{t.company.bookings}</h1><p className="text-muted-foreground text-sm mt-1">{lang === "en" ? "Track all your bookings" : "Suivez toutes vos réservations"}</p></div>

          {isLoading && <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-20 w-full" />)}</div>}

          {!isLoading && (!bookings || bookings.length === 0) && (
            <Card><CardContent className="p-12 text-center"><BookOpen className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" /><p className="text-muted-foreground">{lang === "en" ? "No bookings yet" : "Aucune réservation pour le moment"}</p></CardContent></Card>
          )}

          <div className="space-y-3">
            {bookings?.map((b: any) => (
              <Card key={b.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => setLocation(`/booking-detail/${b.id}`)}>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge className={statusColors[b.status]}>{getStatus(b.status)}</Badge>
                        <span className="text-xs text-muted-foreground">#{b.id}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm font-medium">
                        <MapPin className="h-4 w-4 text-primary" />{b.pickup} <ArrowRight className="h-3 w-3" /> {b.dropoff}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{b.date}</span>
                        <span>{b.passengerName}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-heading text-xl font-bold text-green-600 flex items-center gap-1"><DollarSign className="h-4 w-4" />{Math.round(parseFloat(b.companyEarning || "0"))} {t.common.mad}</p>
                      <p className="text-[10px] text-muted-foreground">{lang === "en" ? "your earning" : "votre gain"}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
