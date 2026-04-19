import { useLanguage } from "@/contexts/LanguageContext";
import Navbar from "@/components/Navbar";
import AdminSidebar from "@/components/AdminSidebar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DollarSign, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Skeleton } from "@/components/ui/skeleton";

const statusColors: Record<string, string> = { pending: "bg-yellow-100 text-yellow-800", paid: "bg-green-100 text-green-800", failed: "bg-red-100 text-red-800", refunded: "bg-gray-100 text-gray-800" };

export default function AdminPayments() {
  const { t, lang } = useLanguage();
  const { data: stats } = trpc.admin.stats.useQuery();
  const { data: bookings, isLoading } = trpc.booking.all.useQuery();
  const getStatus = (s: string) => (t.status as Record<string, string>)[s] || s;

  const totalRevenue = parseFloat(String(stats?.totalRevenue || "0"));
  const totalCommission = parseFloat(String(stats?.totalCommission || "0"));

  return (
    <div className="min-h-screen bg-background"><Navbar />
      <div className="flex"><AdminSidebar />
        <main className="flex-1 p-6 lg:p-8">
          <div className="mb-8"><h1 className="font-heading text-2xl font-bold">{t.admin.payments}</h1><p className="text-muted-foreground text-sm mt-1">{lang === "en" ? "Payment and commission control" : "Contrôle des paiements et commissions"}</p></div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <Card className="bg-gradient-to-br from-primary to-primary/80 text-white">
              <CardContent className="p-6"><div className="flex items-center gap-3 mb-3"><div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center"><DollarSign className="h-5 w-5" /></div><span className="text-sm text-white/80">{t.admin.totalRevenue}</span></div>
                <p className="font-heading text-3xl font-bold">{Math.round(totalRevenue)} {t.common.mad}</p></CardContent>
            </Card>
            <Card>
              <CardContent className="p-6"><div className="flex items-center gap-3 mb-3"><div className="h-10 w-10 rounded-xl bg-green-100 flex items-center justify-center"><ArrowUpRight className="h-5 w-5 text-green-600" /></div><span className="text-sm text-muted-foreground">{lang === "en" ? "Platform Commission" : "Commission plateforme"}</span></div>
                <p className="font-heading text-3xl font-bold text-green-600">{Math.round(totalCommission)} {t.common.mad}</p></CardContent>
            </Card>
            <Card>
              <CardContent className="p-6"><div className="flex items-center gap-3 mb-3"><div className="h-10 w-10 rounded-xl bg-blue-100 flex items-center justify-center"><ArrowDownRight className="h-5 w-5 text-blue-600" /></div><span className="text-sm text-muted-foreground">{lang === "en" ? "Paid to Companies" : "Versé aux entreprises"}</span></div>
                <p className="font-heading text-3xl font-bold text-blue-600">{Math.round(totalRevenue - totalCommission)} {t.common.mad}</p></CardContent>
            </Card>
          </div>

          {isLoading && <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full" />)}</div>}
          <Card>
            <CardContent className="p-0">
              <table className="w-full">
                <thead><tr className="border-b bg-muted/30"><th className="p-3 text-left text-xs font-medium text-muted-foreground">ID</th><th className="p-3 text-left text-xs font-medium text-muted-foreground">{lang === "en" ? "Route" : "Trajet"}</th><th className="p-3 text-left text-xs font-medium text-muted-foreground">{lang === "en" ? "Customer" : "Client"}</th><th className="p-3 text-right text-xs font-medium text-muted-foreground">Total</th><th className="p-3 text-right text-xs font-medium text-muted-foreground">{t.admin.commission}</th><th className="p-3 text-center text-xs font-medium text-muted-foreground">{lang === "en" ? "Status" : "Statut"}</th></tr></thead>
                <tbody>
                  {bookings?.filter((b: any) => parseFloat(b.totalPrice || "0") > 0).map((b: any) => (
                    <tr key={b.id} className="border-b hover:bg-muted/20 transition-colors">
                      <td className="p-3 text-sm font-medium">#{b.id}</td>
                      <td className="p-3 text-sm">{b.pickup} → {b.dropoff}</td>
                      <td className="p-3 text-sm text-muted-foreground">{b.passengerName}</td>
                      <td className="p-3 text-sm text-right font-semibold">{Math.round(parseFloat(b.totalPrice || "0"))} {t.common.mad}</td>
                      <td className="p-3 text-sm text-right text-green-600">{Math.round(parseFloat(b.commission || "0"))} {t.common.mad}</td>
                      <td className="p-3 text-center"><Badge className={statusColors[b.paymentStatus] || "bg-gray-100 text-gray-800"}>{getStatus(b.paymentStatus || b.status)}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}
