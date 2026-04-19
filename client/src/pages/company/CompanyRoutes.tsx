import { useLanguage } from "@/contexts/LanguageContext";
import Navbar from "@/components/Navbar";
import CompanySidebar from "@/components/CompanySidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import PlacesAutocomplete from "@/components/PlacesAutocomplete";
import { Route, Plus, MapPin, ArrowRight, Trash2, DollarSign } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { useState } from "react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

export default function CompanyRoutes() {
  const { t, lang } = useLanguage();
  const { isAuthenticated } = useAuth();
  const { data: company } = trpc.company.my.useQuery(undefined, { enabled: isAuthenticated });
  const { data: routes, isLoading } = trpc.route.byCompany.useQuery({ companyId: company?.id || 0 }, { enabled: !!company?.id });
  const utils = trpc.useUtils();
  const [open, setOpen] = useState(false);
  const [fromCity, setFromCity] = useState(""); const [toCity, setToCity] = useState(""); const [fixedPrice, setFixedPrice] = useState(""); const [vehicleType, setVehicleType] = useState("van");

  const typeLabels: Record<string, string> = { sedan: t.search.sedan, van: t.search.van, minibus: t.search.minibus, bus: t.search.bus, suv: t.search.suv, luxury: t.search.luxury };
  const getStatus = (s: string) => (t.status as Record<string, string>)[s] || s;

  const create = trpc.route.create.useMutation({
    onSuccess: () => { toast.success(lang === "en" ? "Route added" : "Route ajoutée"); utils.route.byCompany.invalidate(); setOpen(false); setFromCity(""); setToCity(""); setFixedPrice(""); },
    onError: (e) => toast.error(e.message),
  });
  const del = trpc.route.delete.useMutation({
    onSuccess: () => { toast.success(lang === "en" ? "Route deleted" : "Route supprimée"); utils.route.byCompany.invalidate(); },
  });

  return (
    <div className="min-h-screen bg-background"><Navbar />
      <div className="flex"><CompanySidebar />
        <main className="flex-1 p-6 lg:p-8">
          <div className="flex items-center justify-between mb-8">
            <div><h1 className="font-heading text-2xl font-bold">{t.company.routes}</h1><p className="text-muted-foreground text-sm mt-1">{lang === "en" ? "Define your routes and pricing" : "Définissez vos itinéraires et tarifs"}</p></div>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild><Button className="bg-primary"><Plus className="h-4 w-4 mr-2" /> {t.company.addRoute}</Button></DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>{lang === "en" ? "New Route" : "Nouvelle route"}</DialogTitle></DialogHeader>
                <div className="space-y-4 mt-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>{lang === "en" ? "Departure City" : "Ville de départ"} *</Label>
                      <PlacesAutocomplete
                        value={fromCity}
                        onChange={setFromCity}
                        placeholder="Marrakech"
                        icon={true}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>{lang === "en" ? "Arrival City" : "Ville d'arrivée"} *</Label>
                      <PlacesAutocomplete
                        value={toCity}
                        onChange={setToCity}
                        placeholder="Essaouira"
                        icon={true}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2"><Label>{lang === "en" ? "Fixed Price" : "Prix fixe"} ({t.common.mad})</Label><Input type="number" value={fixedPrice} onChange={e => setFixedPrice(e.target.value)} placeholder={lang === "en" ? "Optional" : "Optionnel"} /></div>
                    <div className="space-y-2"><Label>{t.company.vehicleType}</Label>
                      <Select value={vehicleType} onValueChange={setVehicleType}><SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>{Object.entries(typeLabels).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent></Select></div>
                  </div>
                  <Button onClick={() => create.mutate({ companyId: company!.id, fromCity, toCity, fixedPrice: fixedPrice ? parseFloat(fixedPrice) : undefined, vehicleType: vehicleType as any })}
                    disabled={!fromCity || !toCity || create.isPending} className="w-full bg-primary">{create.isPending ? t.common.loading : t.company.addRoute}</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {isLoading && <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-20 w-full" />)}</div>}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {routes?.map((r: any) => (
              <Card key={r.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2 font-medium">
                      <MapPin className="h-4 w-4 text-primary" />{r.fromCity} <ArrowRight className="h-3 w-3 text-muted-foreground" /> {r.toCity}
                    </div>
                    <Button variant="ghost" size="sm" className="text-destructive" onClick={() => del.mutate({ id: r.id })}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    {r.fixedPrice && <span className="flex items-center gap-1"><DollarSign className="h-3 w-3" />{parseFloat(r.fixedPrice)} {t.common.mad}</span>}
                    {r.vehicleType && <Badge variant="outline" className="text-[10px]">{typeLabels[r.vehicleType] || r.vehicleType}</Badge>}
                    <Badge variant="outline" className={r.status === "active" ? "border-green-500 text-green-700 text-[10px]" : "text-[10px]"}>{getStatus(r.status)}</Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          {!isLoading && (!routes || routes.length === 0) && (
            <Card><CardContent className="p-12 text-center"><Route className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" /><p className="text-muted-foreground">{lang === "en" ? "No routes. Add your first route." : "Aucune route. Ajoutez votre premier itinéraire."}</p></CardContent></Card>
          )}
        </main>
      </div>
    </div>
  );
}
