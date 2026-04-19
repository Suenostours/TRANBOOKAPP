import { useLanguage } from "@/contexts/LanguageContext";
import Navbar from "@/components/Navbar";
import AdminSidebar from "@/components/AdminSidebar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MapPin, ArrowRight, Calendar } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";

const statusColors: Record<string, string> = { pending: "bg-yellow-100 text-yellow-800", confirmed: "bg-blue-100 text-blue-800", assigned: "bg-purple-100 text-purple-800", in_progress: "bg-orange-100 text-orange-800", completed: "bg-green-100 text-green-800", cancelled: "bg-red-100 text-red-800", refunded: "bg-gray-100 text-gray-800" };
const statusKeys = ["pending", "confirmed", "assigned", "in_progress", "completed", "cancelled", "refunded"];

export default function AdminBookings() {
  const { t, lang } = useLanguage();
  const { data: bookings, isLoading } = trpc.booking.all.useQuery();
  const [filter, setFilter] = useState("all");
  const filtered = filter === "all" ? bookings : bookings?.filter((b: any) => b.status === filter);
  const getStatus = (s: string) => (t.status as Record<string, string>)[s] || s;

  return (
    <div className="min-h-screen bg-background"><Navbar />
      <div className="flex"><AdminSidebar />
        <main className="flex-1 p-6 lg:p-8">
          <div className="flex items-center justify-between mb-8">
            <div><h1 className="font-heading text-2xl font-bold">{t.admin.bookings}</h1><p className="text-muted-foreground text-sm mt-1">{bookings?.length || 0} {lang === "en" ? "total bookings" : "réservations au total"}</p></div>
            <Select value={filter} onValueChange={setFilter}><SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="all">{lang === "en" ? "All" : "Toutes"}</SelectItem>{statusKeys.map(k => <SelectItem key={k} value={k}>{getStatus(k)}</SelectItem>)}</SelectContent></Select>
          </div>
          {isLoading && <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-20 w-full" />)}</div>}
          <div className="space-y-3">
            {filtered?.map((b: any) => (
              <Card key={b.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2"><Badge className={statusColors[b.status]}>{getStatus(b.status)}</Badge><span className="text-xs text-muted-foreground">#{b.id}</span></div>
                      <div className="flex items-center gap-2 text-sm font-medium"><MapPin className="h-4 w-4 text-primary" />{b.pickup} <ArrowRight className="h-3 w-3" /> {b.dropoff}</div>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground"><span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{b.date}</span><span>{b.passengerName}</span></div>
                    </div>
                    <div className="text-right"><p className="font-heading text-xl font-bold text-primary">{Math.round(parseFloat(b.totalPrice || "0"))} {t.common.mad}</p><p className="text-[10px] text-muted-foreground">{t.admin.commission}: {Math.round(parseFloat(b.commission || "0"))} {t.common.mad}</p></div>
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
