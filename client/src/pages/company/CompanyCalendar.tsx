import { useLanguage } from "@/contexts/LanguageContext";
import Navbar from "@/components/Navbar";
import CompanySidebar from "@/components/CompanySidebar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { useState, useMemo } from "react";

export default function CompanyCalendar() {
  const { t, lang } = useLanguage();
  const { isAuthenticated } = useAuth();
  const { data: company } = trpc.company.my.useQuery(undefined, { enabled: isAuthenticated });
  const { data: vehicles } = trpc.vehicle.byCompany.useQuery({ companyId: company?.id || 0 }, { enabled: !!company?.id });
  const { data: bookings } = trpc.booking.companyBookings.useQuery({ companyId: company?.id || 0 }, { enabled: !!company?.id });

  const [weekOffset, setWeekOffset] = useState(0);

  const days = useMemo(() => {
    const today = new Date();
    today.setDate(today.getDate() + weekOffset * 7);
    const start = new Date(today);
    start.setDate(start.getDate() - start.getDay() + 1);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      return d.toISOString().split("T")[0];
    });
  }, [weekOffset]);

  const getStatus = (vehicleId: number, date: string) => {
    const booking = bookings?.find((b: any) => b.vehicleId === vehicleId && b.date === date && !["cancelled", "refunded"].includes(b.status));
    if (booking) return { status: "busy", booking };
    return { status: "available", booking: null };
  };

  const dayNamesEn = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const dayNamesFr = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
  const dayNames = lang === "en" ? dayNamesEn : dayNamesFr;

  return (
    <div className="min-h-screen bg-background"><Navbar />
      <div className="flex"><CompanySidebar />
        <main className="flex-1 p-6 lg:p-8">
          <div className="flex items-center justify-between mb-8">
            <div><h1 className="font-heading text-2xl font-bold">{t.company.calendar}</h1><p className="text-muted-foreground text-sm mt-1">{lang === "en" ? "Vehicle availability" : "Disponibilité de vos véhicules"}</p></div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" onClick={() => setWeekOffset(w => w - 1)}><ChevronLeft className="h-4 w-4" /></Button>
              <Button variant="outline" size="sm" onClick={() => setWeekOffset(0)}>{lang === "en" ? "Today" : "Aujourd'hui"}</Button>
              <Button variant="outline" size="icon" onClick={() => setWeekOffset(w => w + 1)}><ChevronRight className="h-4 w-4" /></Button>
            </div>
          </div>

          <Card>
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full min-w-[700px]">
                <thead>
                  <tr className="border-b">
                    <th className="p-3 text-left text-sm font-medium text-muted-foreground w-40">{lang === "en" ? "Vehicle" : "Véhicule"}</th>
                    {days.map((d, i) => (
                      <th key={d} className="p-3 text-center text-sm">
                        <div className="font-medium">{dayNames[i]}</div>
                        <div className="text-xs text-muted-foreground">{d.split("-").slice(1).join("/")}</div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {vehicles?.map((v: any) => (
                    <tr key={v.id} className="border-b hover:bg-muted/30">
                      <td className="p-3">
                        <div className="font-medium text-sm">{v.name}</div>
                        <div className="text-xs text-muted-foreground">{v.plateNumber}</div>
                      </td>
                      {days.map(d => {
                        const { status } = getStatus(v.id, d);
                        return (
                          <td key={d} className="p-3 text-center">
                            <Badge className={status === "busy" ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"} variant="outline">
                              {status === "busy" ? (lang === "en" ? "Busy" : "Occupé") : (lang === "en" ? "Free" : "Libre")}
                            </Badge>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
              {(!vehicles || vehicles.length === 0) && (
                <div className="p-12 text-center text-muted-foreground">
                  <CalendarDays className="h-12 w-12 mx-auto mb-3 opacity-30" />
                  <p>{lang === "en" ? "Add vehicles to see the calendar" : "Ajoutez des véhicules pour voir le calendrier"}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}
