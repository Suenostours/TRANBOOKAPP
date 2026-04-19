import { useLanguage } from "@/contexts/LanguageContext";
import Navbar from "@/components/Navbar";
import AdminSidebar from "@/components/AdminSidebar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MapPin, ArrowRight, Calendar, User, Send } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

const statusColors: Record<string, string> = { pending: "bg-yellow-100 text-yellow-800", confirmed: "bg-blue-100 text-blue-800", assigned: "bg-purple-100 text-purple-800", in_progress: "bg-orange-100 text-orange-800", completed: "bg-green-100 text-green-800" };

export default function AdminDispatch() {
  const { t, lang } = useLanguage();
  const { data: bookings, isLoading } = trpc.booking.all.useQuery();
  const { data: allDrivers } = trpc.admin.allDrivers.useQuery();
  const { data: allVehicles } = trpc.admin.allVehicles.useQuery();
  const utils = trpc.useUtils();
  const [selectedDriver, setSelectedDriver] = useState<Record<number, string>>({});
  const [selectedVehicle, setSelectedVehicle] = useState<Record<number, string>>({});
  const getStatus = (s: string) => (t.status as Record<string, string>)[s] || s;

  const assign = trpc.admin.assignDriver.useMutation({
    onSuccess: () => { toast.success(lang === "en" ? "Driver assigned" : "Chauffeur assigné"); utils.booking.all.invalidate(); },
    onError: (e) => toast.error(e.message),
  });

  const dispatchable = bookings?.filter((b: any) => ["pending", "confirmed", "assigned"].includes(b.status));

  return (
    <div className="min-h-screen bg-background"><Navbar />
      <div className="flex"><AdminSidebar />
        <main className="flex-1 p-6 lg:p-8">
          <div className="mb-8"><h1 className="font-heading text-2xl font-bold">{t.admin.dispatch}</h1><p className="text-muted-foreground text-sm mt-1">{lang === "en" ? "Assign drivers and vehicles to bookings" : "Assignez chauffeurs et véhicules aux réservations"}</p></div>

          {isLoading && <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-32 w-full" />)}</div>}

          {(!dispatchable || dispatchable.length === 0) && !isLoading && (
            <Card><CardContent className="p-12 text-center"><Send className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" /><p className="text-muted-foreground">{lang === "en" ? "No bookings to dispatch" : "Aucune réservation à dispatcher"}</p></CardContent></Card>
          )}

          <div className="space-y-4">
            {dispatchable?.map((b: any) => (
              <Card key={b.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-5">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-2"><Badge className={statusColors[b.status]}>{getStatus(b.status)}</Badge><span className="text-xs text-muted-foreground">#{b.id}</span></div>
                      <div className="flex items-center gap-2 text-sm font-medium"><MapPin className="h-4 w-4 text-primary" />{b.pickup} <ArrowRight className="h-3 w-3" /> {b.dropoff}</div>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{b.date}</span>
                        <span className="flex items-center gap-1"><User className="h-3 w-3" />{b.passengerName}</span>
                      </div>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2 items-end">
                      <Select value={selectedDriver[b.id] || ""} onValueChange={v => setSelectedDriver(p => ({ ...p, [b.id]: v }))}>
                        <SelectTrigger className="w-48"><SelectValue placeholder={lang === "en" ? "Driver" : "Chauffeur"} /></SelectTrigger>
                        <SelectContent>{allDrivers?.map((d: any) => <SelectItem key={d.id} value={String(d.id)}>{d.name}</SelectItem>)}</SelectContent>
                      </Select>
                      <Select value={selectedVehicle[b.id] || ""} onValueChange={v => setSelectedVehicle(p => ({ ...p, [b.id]: v }))}>
                        <SelectTrigger className="w-48"><SelectValue placeholder={lang === "en" ? "Vehicle" : "Véhicule"} /></SelectTrigger>
                        <SelectContent>{allVehicles?.map((v: any) => <SelectItem key={v.id} value={String(v.id)}>{v.name} ({v.plateNumber})</SelectItem>)}</SelectContent>
                      </Select>
                      <Button className="bg-primary" disabled={!selectedDriver[b.id]} onClick={() => {
                        assign.mutate({ bookingId: b.id, driverId: parseInt(selectedDriver[b.id]) });
                      }}><Send className="h-4 w-4 mr-2" /> {t.admin.assignDriver}</Button>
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
