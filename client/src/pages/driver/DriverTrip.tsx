import { useLanguage } from "@/contexts/LanguageContext";
import Navbar from "@/components/Navbar";
import DriverSidebar from "@/components/DriverSidebar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, User, Phone, ArrowLeft } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useParams, useLocation } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";

export default function DriverTrip() {
  const { t, lang } = useLanguage();
  const params = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const bookingId = parseInt(params.id || "0");
  const { data: booking, isLoading } = trpc.booking.getById.useQuery({ id: bookingId }, { enabled: bookingId > 0 });
  const getStatus = (s: string) => (t.status as Record<string, string>)[s] || s;

  return (
    <div className="min-h-screen bg-background"><Navbar />
      <div className="flex"><DriverSidebar />
        <main className="flex-1 p-6 lg:p-8">
          <Button variant="ghost" className="mb-4" onClick={() => setLocation("/driver")}><ArrowLeft className="h-4 w-4 mr-2" /> {t.common.back}</Button>

          {isLoading && <Skeleton className="h-64 w-full" />}

          {booking && (
            <Card>
              <CardContent className="p-6 space-y-6">
                <div className="flex items-center justify-between">
                  <h1 className="font-heading text-xl font-bold">Trip #{booking.id}</h1>
                  <Badge className="bg-primary/10 text-primary">{getStatus(booking.status)}</Badge>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">{lang === "en" ? "Route" : "Itinéraire"}</h3>
                    <div className="flex items-center gap-3">
                      <div className="flex flex-col items-center"><div className="h-3 w-3 rounded-full bg-green-500" /><div className="w-0.5 h-8 bg-muted" /><div className="h-3 w-3 rounded-full bg-red-500" /></div>
                      <div className="space-y-4"><p className="font-medium">{booking.pickup}</p><p className="font-medium">{booking.dropoff}</p></div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">{lang === "en" ? "Customer" : "Client"}</h3>
                    <div className="space-y-2">
                      <p className="flex items-center gap-2"><User className="h-4 w-4 text-muted-foreground" />{booking.passengerName}</p>
                      <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-muted-foreground" />{booking.passengerPhone}</p>
                      <p className="flex items-center gap-2"><Calendar className="h-4 w-4 text-muted-foreground" />{booking.date}</p>
                    </div>
                  </div>
                </div>

                {booking.notes && (
                  <div><h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide mb-2">Notes</h3><p className="text-sm bg-muted/30 p-3 rounded-xl">{booking.notes}</p></div>
                )}
              </CardContent>
            </Card>
          )}
        </main>
      </div>
    </div>
  );
}
