import { useLanguage } from "@/contexts/LanguageContext";
import Navbar from "@/components/Navbar";
import DriverSidebar from "@/components/DriverSidebar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { MapPin, ArrowRight, Calendar, User, Play, Square, Navigation, Clock } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { useState } from "react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

export default function DriverDashboard() {
  const { t, lang } = useLanguage();
  const { isAuthenticated } = useAuth();
  const { data: driver } = trpc.driver.myProfile.useQuery(undefined, { enabled: isAuthenticated });
  const { data: bookings, isLoading } = trpc.booking.driverBookings.useQuery({ driverId: driver?.id || 0 }, { enabled: !!driver?.id });
  const utils = trpc.useUtils();
  const getStatus = (s: string) => (t.status as Record<string, string>)[s] || s;

  const [startDialog, setStartDialog] = useState<number | null>(null);
  const [endDialog, setEndDialog] = useState<number | null>(null);
  const [startKm, setStartKm] = useState("");
  const [endKm, setEndKm] = useState("");

  const statusColors: Record<string, string> = { assigned: "bg-purple-100 text-purple-800", in_progress: "bg-orange-100 text-orange-800", completed: "bg-green-100 text-green-800" };

  const startTrip = trpc.driver.startTrip.useMutation({
    onSuccess: () => { toast.success(lang === "en" ? "Trip started!" : "Trip démarré !"); utils.booking.driverBookings.invalidate(); setStartDialog(null); setStartKm(""); },
    onError: (e) => toast.error(e.message),
  });
  const endTrip = trpc.driver.endTrip.useMutation({
    onSuccess: () => { toast.success(lang === "en" ? "Trip completed!" : "Trip terminé !"); utils.booking.driverBookings.invalidate(); setEndDialog(null); setEndKm(""); },
    onError: (e) => toast.error(e.message),
  });

  const todayTrips = bookings?.filter((b: any) => ["assigned", "in_progress"].includes(b.status));
  const pastTrips = bookings?.filter((b: any) => b.status === "completed");

  return (
    <div className="min-h-screen bg-background"><Navbar />
      <div className="flex"><DriverSidebar />
        <main className="flex-1 p-6 lg:p-8">
          <div className="mb-8">
            <h1 className="font-heading text-2xl font-bold">{t.driver.myTrips}</h1>
            <p className="text-muted-foreground text-sm mt-1">
              {driver ? `${lang === "en" ? "Welcome" : "Bienvenue"}, ${driver.name}` : t.common.loading}
            </p>
          </div>

          {!driver && isAuthenticated && (
            <Card><CardContent className="p-8 text-center">
              <Navigation className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground">{lang === "en" ? "Your driver profile is not configured yet. Contact your company." : "Votre profil chauffeur n'est pas encore configuré. Contactez votre entreprise."}</p>
            </CardContent></Card>
          )}

          {driver && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                <Card><CardContent className="p-5 flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-orange-100 flex items-center justify-center"><Clock className="h-5 w-5 text-orange-600" /></div><div><p className="text-xs text-muted-foreground">{lang === "en" ? "Active Missions" : "Missions actives"}</p><p className="font-heading text-2xl font-bold">{todayTrips?.length || 0}</p></div></CardContent></Card>
                <Card><CardContent className="p-5 flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-green-100 flex items-center justify-center"><Play className="h-5 w-5 text-green-600" /></div><div><p className="text-xs text-muted-foreground">{lang === "en" ? "Completed" : "Terminées"}</p><p className="font-heading text-2xl font-bold">{pastTrips?.length || 0}</p></div></CardContent></Card>
                <Card><CardContent className="p-5 flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center"><Navigation className="h-5 w-5 text-primary" /></div><div><p className="text-xs text-muted-foreground">{lang === "en" ? "Total Trips" : "Total trips"}</p><p className="font-heading text-2xl font-bold">{bookings?.length || 0}</p></div></CardContent></Card>
              </div>

              {isLoading && <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-28 w-full" />)}</div>}

              {todayTrips && todayTrips.length > 0 && (
                <div className="mb-8">
                  <h2 className="font-heading text-lg font-semibold mb-4">{lang === "en" ? "Active Missions" : "Missions en cours"}</h2>
                  <div className="space-y-3">
                    {todayTrips.map((b: any) => (
                      <Card key={b.id} className="border-l-4 border-l-primary hover:shadow-md transition-shadow">
                        <CardContent className="p-5">
                          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                            <div className="space-y-2">
                              <div className="flex items-center gap-2"><Badge className={statusColors[b.status]}>{getStatus(b.status)}</Badge><span className="text-xs text-muted-foreground">#{b.id}</span></div>
                              <div className="flex items-center gap-2 text-sm font-medium"><MapPin className="h-4 w-4 text-primary" />{b.pickup} <ArrowRight className="h-3 w-3" /> {b.dropoff}</div>
                              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                                <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{b.date}</span>
                                <span className="flex items-center gap-1"><User className="h-3 w-3" />{b.passengerName} · {b.passengerPhone}</span>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              {b.status === "assigned" && (
                                <Button className="bg-green-600 hover:bg-green-700" onClick={() => setStartDialog(b.id)}><Play className="h-4 w-4 mr-2" /> {t.driver.startTrip}</Button>
                              )}
                              {b.status === "in_progress" && (
                                <Button className="bg-red-600 hover:bg-red-700" onClick={() => setEndDialog(b.id)}><Square className="h-4 w-4 mr-2" /> {t.driver.endTrip}</Button>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {pastTrips && pastTrips.length > 0 && (
                <div>
                  <h2 className="font-heading text-lg font-semibold mb-4">{lang === "en" ? "Completed Missions" : "Missions terminées"}</h2>
                  <div className="space-y-2">
                    {pastTrips.slice(0, 10).map((b: any) => (
                      <Card key={b.id} className="hover:shadow-sm transition-shadow">
                        <CardContent className="p-4 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Badge className="bg-green-100 text-green-800">{getStatus("completed")}</Badge>
                            <span className="text-sm">{b.pickup} → {b.dropoff}</span>
                            <span className="text-xs text-muted-foreground">{b.date}</span>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {!isLoading && (!bookings || bookings.length === 0) && (
                <Card><CardContent className="p-12 text-center"><Navigation className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" /><p className="text-muted-foreground">{lang === "en" ? "No missions assigned yet" : "Aucune mission assignée pour le moment"}</p></CardContent></Card>
              )}
            </>
          )}

          <Dialog open={startDialog !== null} onOpenChange={() => setStartDialog(null)}>
            <DialogContent><DialogHeader><DialogTitle>{t.driver.startTrip}</DialogTitle></DialogHeader>
              <div className="space-y-4 mt-4">
                <div className="space-y-2"><Label>{t.driver.startKm}</Label><Input type="number" value={startKm} onChange={e => setStartKm(e.target.value)} placeholder={lang === "en" ? "e.g. 45230" : "Ex: 45230"} /></div>
                <Button className="w-full bg-green-600 hover:bg-green-700" disabled={startTrip.isPending}
                  onClick={() => startTrip.mutate({ bookingId: startDialog!, startKm: parseInt(startKm) || 0 })}>
                  {startTrip.isPending ? t.common.loading : (lang === "en" ? "Confirm Departure" : "Confirmer le départ")}
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={endDialog !== null} onOpenChange={() => setEndDialog(null)}>
            <DialogContent><DialogHeader><DialogTitle>{t.driver.endTrip}</DialogTitle></DialogHeader>
              <div className="space-y-4 mt-4">
                <div className="space-y-2"><Label>{t.driver.endKm}</Label><Input type="number" value={endKm} onChange={e => setEndKm(e.target.value)} placeholder={lang === "en" ? "e.g. 45480" : "Ex: 45480"} /></div>
                <Button className="w-full bg-red-600 hover:bg-red-700" disabled={endTrip.isPending}
                  onClick={() => endTrip.mutate({ bookingId: endDialog!, endKm: parseInt(endKm) || 0 })}>
                  {endTrip.isPending ? t.common.loading : (lang === "en" ? "Confirm Trip End" : "Confirmer la fin du trip")}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </main>
      </div>
    </div>
  );
}
