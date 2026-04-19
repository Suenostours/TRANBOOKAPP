import { useLanguage } from "@/contexts/LanguageContext";
import Navbar from "@/components/Navbar";
import CompanySidebar from "@/components/CompanySidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Users, Plus, Star, Phone, IdCard } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { useState } from "react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

const statusColors: Record<string, string> = { active: "bg-green-100 text-green-800", inactive: "bg-gray-100 text-gray-800", on_trip: "bg-orange-100 text-orange-800", off_duty: "bg-red-100 text-red-800" };

export default function CompanyDrivers() {
  const { t, lang } = useLanguage();
  const { isAuthenticated } = useAuth();
  const { data: company } = trpc.company.my.useQuery(undefined, { enabled: isAuthenticated });
  const { data: drivers, isLoading } = trpc.driver.byCompany.useQuery({ companyId: company?.id || 0 }, { enabled: !!company?.id });
  const utils = trpc.useUtils();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(""); const [phone, setPhone] = useState(""); const [email, setEmail] = useState(""); const [license, setLicense] = useState("");

  const getStatus = (s: string) => (t.status as Record<string, string>)[s] || s;

  const create = trpc.driver.create.useMutation({
    onSuccess: () => { toast.success(lang === "en" ? "Driver added" : "Chauffeur ajouté"); utils.driver.byCompany.invalidate(); setOpen(false); setName(""); setPhone(""); setEmail(""); setLicense(""); },
    onError: (e) => toast.error(e.message),
  });

  return (
    <div className="min-h-screen bg-background"><Navbar />
      <div className="flex"><CompanySidebar />
        <main className="flex-1 p-6 lg:p-8">
          <div className="flex items-center justify-between mb-8">
            <div><h1 className="font-heading text-2xl font-bold">{t.company.drivers}</h1><p className="text-muted-foreground text-sm mt-1">{lang === "en" ? "Manage your drivers" : "Gérez vos chauffeurs"}</p></div>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild><Button className="bg-primary"><Plus className="h-4 w-4 mr-2" /> {t.company.addDriver}</Button></DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>{lang === "en" ? "New Driver" : "Nouveau chauffeur"}</DialogTitle></DialogHeader>
                <div className="space-y-4 mt-4">
                  <div className="space-y-2"><Label>{t.booking.fullName} *</Label><Input value={name} onChange={e => setName(e.target.value)} placeholder="Mohamed Alami" /></div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2"><Label>{t.company.driverPhone}</Label><Input value={phone} onChange={e => setPhone(e.target.value)} placeholder="06 XX XX XX XX" /></div>
                    <div className="space-y-2"><Label>{t.booking.email}</Label><Input value={email} onChange={e => setEmail(e.target.value)} placeholder="email@mail.com" /></div>
                  </div>
                  <div className="space-y-2"><Label>{t.company.licenseNumber}</Label><Input value={license} onChange={e => setLicense(e.target.value)} placeholder="AB-123456" /></div>
                  <Button onClick={() => create.mutate({ companyId: company!.id, name, phone: phone || undefined, email: email || undefined, licenseNumber: license || undefined })}
                    disabled={!name || create.isPending} className="w-full bg-primary">{create.isPending ? t.common.loading : t.company.addDriver}</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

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
                    <span>{d.totalTrips || 0} {lang === "en" ? "trips" : "trajets"}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          {!isLoading && (!drivers || drivers.length === 0) && (
            <Card><CardContent className="p-12 text-center"><Users className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" /><p className="text-muted-foreground">{lang === "en" ? "No drivers. Add your first driver." : "Aucun chauffeur. Ajoutez votre premier chauffeur."}</p></CardContent></Card>
          )}
        </main>
      </div>
    </div>
  );
}
