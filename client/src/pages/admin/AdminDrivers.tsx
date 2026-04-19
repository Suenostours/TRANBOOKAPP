import { useLanguage } from "@/contexts/LanguageContext";
import Navbar from "@/components/Navbar";
import AdminSidebar from "@/components/AdminSidebar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, Phone, IdCard } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Skeleton } from "@/components/ui/skeleton";

const statusColors: Record<string, string> = { active: "bg-green-100 text-green-800", inactive: "bg-gray-100 text-gray-800", on_trip: "bg-orange-100 text-orange-800" };

export default function AdminDrivers() {
  const { t, lang } = useLanguage();
  const { data: drivers, isLoading } = trpc.admin.allDrivers.useQuery();
  const getStatus = (s: string) => (t.status as Record<string, string>)[s] || s;

  return (
    <div className="min-h-screen bg-background"><Navbar />
      <div className="flex"><AdminSidebar />
        <main className="flex-1 p-6 lg:p-8">
          <div className="mb-8"><h1 className="font-heading text-2xl font-bold">{t.admin.drivers}</h1><p className="text-muted-foreground text-sm mt-1">{drivers?.length || 0} {t.admin.drivers.toLowerCase()}</p></div>
          {isLoading && <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-20 w-full" />)}</div>}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {drivers?.map((d: any) => (
              <Card key={d.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">{d.name?.charAt(0)}</div>
                      <div><h3 className="font-semibold">{d.name}</h3>{d.phone && <p className="text-xs text-muted-foreground flex items-center gap-1"><Phone className="h-3 w-3" />{d.phone}</p>}</div>
                    </div>
                    <Badge className={statusColors[d.status] || ""}>{getStatus(d.status)}</Badge>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    {d.rating && <span className="flex items-center gap-1"><Star className="h-3 w-3 text-yellow-500 fill-yellow-500" />{parseFloat(d.rating).toFixed(1)}</span>}
                    {d.licenseNumber && <span className="flex items-center gap-1"><IdCard className="h-3 w-3" />{d.licenseNumber}</span>}
                    <span>{lang === "en" ? "Company" : "Entreprise"} #{d.companyId}</span>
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
