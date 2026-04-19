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
import { Checkbox } from "@/components/ui/checkbox";
import { Truck, Plus, Pencil, Trash2, Users, AlertTriangle, Image, CheckCircle } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { useState } from "react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

const FALLBACK_PHOTOS: Record<string, string> = {
  sedan:   "https://images.unsplash.com/photo-1563720223185-11003d516935?w=400&q=80",
  van:     "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=400&q=80",
  minibus: "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=400&q=80",
  bus:     "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=400&q=80",
  suv:     "https://images.unsplash.com/photo-1551830820-330a71b99659?w=400&q=80",
  luxury:  "https://images.unsplash.com/photo-1583267746897-2cf415887172?w=400&q=80",
};

const FEATURES_LIST = [
  { id: "wifi",       icon: "📶", labelEn: "WiFi",        labelFr: "WiFi" },
  { id: "ac",         icon: "❄️", labelEn: "AC",          labelFr: "Climatisation" },
  { id: "child_seat", icon: "🪑", labelEn: "Child Seat",  labelFr: "Siège enfant" },
  { id: "water",      icon: "💧", labelEn: "Water",       labelFr: "Eau" },
  { id: "usb",        icon: "🔌", labelEn: "USB Charger", labelFr: "Chargeur USB" },
  { id: "tv",         icon: "📺", labelEn: "TV Screen",   labelFr: "Écran TV" },
];

const statusColors: Record<string, string> = {
  available:   "bg-green-100 text-green-800",
  busy:        "bg-red-100 text-red-800",
  maintenance: "bg-yellow-100 text-yellow-800",
  inactive:    "bg-gray-100 text-gray-800",
};

function daysUntil(dateStr: string): number {
  if (!dateStr) return 999;
  const diff = new Date(dateStr).getTime() - Date.now();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

function ExpiryBadge({ dateStr, label, lang }: { dateStr?: string; label: string; lang: string }) {
  if (!dateStr) return null;
  const days = daysUntil(dateStr);
  if (days > 30) return null;
  const color = days <= 7 ? "bg-red-100 text-red-700 border-red-200" : "bg-orange-100 text-orange-700 border-orange-200";
  return (
    <div className={`flex items-center gap-1.5 text-xs px-2 py-1 rounded-lg border ${color}`}>
      <AlertTriangle className="h-3 w-3" />
      {label}: {days <= 0 ? (lang === "en" ? "Expired!" : "Expiré!") : `${days} ${lang === "en" ? "days" : "jours"}`}
    </div>
  );
}

function FeatureIcons({ features, lang }: { features?: string; lang: string }) {
  if (!features) return null;
  let list: string[] = [];
  try { list = JSON.parse(features); } catch { return null; }
  if (!list.length) return null;
  return (
    <div className="flex flex-wrap gap-1 mt-2">
      {list.map(f => {
        const item = FEATURES_LIST.find(x => x.id === f);
        if (!item) return null;
        return (
          <span key={f} className="text-xs bg-muted px-2 py-0.5 rounded-full text-muted-foreground">
            {item.icon} {lang === "en" ? item.labelEn : item.labelFr}
          </span>
        );
      })}
    </div>
  );
}

const emptyForm = () => ({
  name: "", type: "van", capacity: "6", plate: "", ppk: "5",
  imageUrl: "", year: "", insuranceExpiry: "", techControlExpiry: "",
  features: [] as string[],
});

export default function CompanyVehicles() {
  const { t, lang } = useLanguage();
  const { isAuthenticated } = useAuth();
  const { data: company } = trpc.company.my.useQuery(undefined, { enabled: isAuthenticated });
  const { data: vehicles, isLoading } = trpc.vehicle.byCompany.useQuery(
    { companyId: company?.id || 0 }, { enabled: !!company?.id }
  );
  const utils = trpc.useUtils();

  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState(emptyForm());
  const [editOpen, setEditOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState(emptyForm());

  const typeLabels: Record<string, string> = {
    sedan: t.search.sedan, van: t.search.van, minibus: t.search.minibus,
    bus: t.search.bus, suv: t.search.suv, luxury: t.search.luxury,
  };
  const getStatus = (s: string) => (t.status as Record<string, string>)[s] || s;

  const toggleFeature = (id: string, isEdit = false) => {
    const setter = isEdit ? setEditForm : setForm;
    setter((f: any) => ({
      ...f,
      features: f.features.includes(id) ? f.features.filter((x: string) => x !== id) : [...f.features, id],
    }));
  };

  const create = trpc.vehicle.create.useMutation({
    onSuccess: () => {
      toast.success(lang === "en" ? "Vehicle added" : "Véhicule ajouté");
      utils.vehicle.byCompany.invalidate();
      setAddOpen(false); setForm(emptyForm());
    },
    onError: e => toast.error(e.message),
  });

  const update = trpc.vehicle.update.useMutation({
    onSuccess: () => {
      toast.success(lang === "en" ? "Vehicle updated" : "Véhicule mis à jour");
      utils.vehicle.byCompany.invalidate();
      setEditOpen(false);
    },
    onError: e => toast.error(e.message),
  });

  const del = trpc.vehicle.delete.useMutation({
    onSuccess: () => {
      toast.success(lang === "en" ? "Vehicle deleted" : "Véhicule supprimé");
      utils.vehicle.byCompany.invalidate();
    },
  });

  const openEdit = (v: any) => {
    let feats: string[] = [];
    try { feats = JSON.parse(v.features || "[]"); } catch {}
    setEditId(v.id);
    setEditForm({
      name: v.name || "", type: v.type || "van",
      capacity: String(v.capacity || 6), plate: v.plateNumber || "",
      ppk: String(parseFloat(v.pricePerKm || "5")),
      imageUrl: v.imageUrl || "", year: String(v.year || ""),
      insuranceExpiry: v.insuranceExpiry || "",
      techControlExpiry: v.technicalControlExpiry || "",
      features: feats,
    });
    setEditOpen(true);
  };

  const alertVehicles = (vehicles || []).filter((v: any) =>
    daysUntil(v.insuranceExpiry) <= 30 || daysUntil(v.technicalControlExpiry) <= 30
  );

  const FormFields = ({ f, setF, isEdit = false }: { f: typeof form; setF: any; isEdit?: boolean }) => (
    <div className="space-y-4 mt-2 max-h-[65vh] overflow-y-auto pr-1">
      <div className="space-y-1.5">
        <Label>{t.company.vehicleName} *</Label>
        <Input value={f.name} onChange={e => setF((p: any) => ({ ...p, name: e.target.value }))} placeholder="Mercedes Sprinter" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>{t.company.vehicleType}</Label>
          <Select value={f.type} onValueChange={v => setF((p: any) => ({ ...p, type: v }))}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{Object.entries(typeLabels).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>{t.company.capacityLabel}</Label>
          <Input type="number" value={f.capacity} onChange={e => setF((p: any) => ({ ...p, capacity: e.target.value }))} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>{t.company.plateNumber} *</Label>
          <Input value={f.plate} onChange={e => setF((p: any) => ({ ...p, plate: e.target.value }))} placeholder="123-A-45" />
        </div>
        <div className="space-y-1.5">
          <Label>{lang === "en" ? "Year" : "Année"}</Label>
          <Input type="number" value={f.year} onChange={e => setF((p: any) => ({ ...p, year: e.target.value }))} placeholder="2022" />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label>{t.company.pricePerKm} ({t.common.mad})</Label>
        <Input type="number" value={f.ppk} onChange={e => setF((p: any) => ({ ...p, ppk: e.target.value }))} />
      </div>
      <div className="space-y-1.5">
        <Label className="flex items-center gap-1.5"><Image className="h-3.5 w-3.5" />{lang === "en" ? "Photo URL (optional)" : "URL de la photo (optionnel)"}</Label>
        <Input value={f.imageUrl} onChange={e => setF((p: any) => ({ ...p, imageUrl: e.target.value }))} placeholder="https://..." />
        {f.imageUrl && (
          <img src={f.imageUrl} alt="preview" className="h-24 w-full object-cover rounded-lg mt-1"
            onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} />
        )}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs">{lang === "en" ? "Insurance Expiry" : "Expiration assurance"}</Label>
          <Input type="date" value={f.insuranceExpiry} onChange={e => setF((p: any) => ({ ...p, insuranceExpiry: e.target.value }))} />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">{lang === "en" ? "Tech Control Expiry" : "Contrôle technique"}</Label>
          <Input type="date" value={f.techControlExpiry} onChange={e => setF((p: any) => ({ ...p, techControlExpiry: e.target.value }))} />
        </div>
      </div>
      <div className="space-y-2">
        <Label>{lang === "en" ? "Features" : "Équipements"}</Label>
        <div className="grid grid-cols-2 gap-2">
          {FEATURES_LIST.map(feat => (
            <div key={feat.id} onClick={() => toggleFeature(feat.id, isEdit)}
              className={`flex items-center gap-2 p-2.5 rounded-lg border cursor-pointer transition-all ${
                f.features.includes(feat.id) ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"
              }`}>
              <Checkbox checked={f.features.includes(feat.id)} className="pointer-events-none" />
              <span>{feat.icon}</span>
              <span className="text-sm">{lang === "en" ? feat.labelEn : feat.labelFr}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex">
        <CompanySidebar />
        <main className="flex-1 p-6 lg:p-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="font-heading text-2xl font-bold">{t.company.vehicles}</h1>
              <p className="text-muted-foreground text-sm mt-1">{lang === "en" ? "Manage your vehicle fleet" : "Gérez votre flotte de véhicules"}</p>
            </div>
            <Dialog open={addOpen} onOpenChange={setAddOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary"><Plus className="h-4 w-4 mr-2" />{t.company.addVehicle}</Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader><DialogTitle>{lang === "en" ? "Add New Vehicle" : "Ajouter un véhicule"}</DialogTitle></DialogHeader>
                <FormFields f={form} setF={setForm} />
                <Button onClick={() => create.mutate({ companyId: company!.id, name: form.name, type: form.type as any, capacity: parseInt(form.capacity), plateNumber: form.plate, pricePerKm: parseFloat(form.ppk), features: JSON.stringify(form.features) })}
                  disabled={!form.name || !form.plate || create.isPending} className="w-full bg-primary mt-2">
                  {create.isPending ? t.common.loading : t.company.addVehicle}
                </Button>
              </DialogContent>
            </Dialog>
          </div>

          {/* Maintenance Alerts */}
          {alertVehicles.length > 0 && (
            <Card className="mb-6 border-orange-200 bg-orange-50">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-3">
                  <AlertTriangle className="h-5 w-5 text-orange-600" />
                  <h3 className="font-semibold text-orange-800">{lang === "en" ? "Maintenance Alerts" : "Alertes de maintenance"}</h3>
                </div>
                <div className="space-y-2">
                  {alertVehicles.map((v: any) => (
                    <div key={v.id} className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="font-medium text-orange-900">{v.name} ({v.plateNumber})</span>
                      <ExpiryBadge dateStr={v.insuranceExpiry} label={lang === "en" ? "Insurance" : "Assurance"} lang={lang} />
                      <ExpiryBadge dateStr={v.technicalControlExpiry} label={lang === "en" ? "Tech control" : "Contrôle tech"} lang={lang} />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {isLoading && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {[1,2,3].map(i => <Skeleton key={i} className="h-64 w-full rounded-xl" />)}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {vehicles?.map((v: any) => {
              const photo = v.imageUrl || FALLBACK_PHOTOS[v.type] || FALLBACK_PHOTOS.van;
              const insDays  = daysUntil(v.insuranceExpiry);
              const techDays = daysUntil(v.technicalControlExpiry);
              return (
                <Card key={v.id} className="overflow-hidden hover:shadow-lg transition-all group">
                  <div className="relative h-40 overflow-hidden">
                    <img src={photo} alt={v.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={e => { (e.target as HTMLImageElement).src = FALLBACK_PHOTOS[v.type] || FALLBACK_PHOTOS.van; }} />
                    <div className="absolute top-2 right-2">
                      <Badge className={statusColors[v.status] || ""}>{getStatus(v.status)}</Badge>
                    </div>
                    {v.year && (
                      <div className="absolute bottom-2 left-2">
                        <Badge className="text-[10px] bg-black/60 text-white border-0">{v.year}</Badge>
                      </div>
                    )}
                  </div>
                  <CardContent className="p-4">
                    <div className="mb-2">
                      <h3 className="font-semibold text-base">{v.name}</h3>
                      <p className="text-xs text-muted-foreground">{v.plateNumber}</p>
                    </div>
                    <div className="flex flex-wrap gap-3 text-xs text-muted-foreground mb-1">
                      <span className="font-medium">{typeLabels[v.type] || v.type}</span>
                      <span className="flex items-center gap-1"><Users className="h-3 w-3" />{v.capacity} {t.results.seats}</span>
                      <span>{parseFloat(v.pricePerKm || "5")} {t.common.mad}/{t.common.km}</span>
                    </div>
                    <FeatureIcons features={v.features} lang={lang} />
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {v.insuranceExpiry && insDays <= 30 && <ExpiryBadge dateStr={v.insuranceExpiry} label={lang === "en" ? "Insurance" : "Assurance"} lang={lang} />}
                      {v.technicalControlExpiry && techDays <= 30 && <ExpiryBadge dateStr={v.technicalControlExpiry} label={lang === "en" ? "Control" : "Contrôle"} lang={lang} />}
                      {v.insuranceExpiry && insDays > 30 && (
                        <span className="flex items-center gap-1 text-[10px] text-green-600">
                          <CheckCircle className="h-3 w-3" />{lang === "en" ? "Insurance OK" : "Assurance OK"}
                        </span>
                      )}
                    </div>
                    <div className="flex gap-2 mt-3">
                      <Button variant="outline" size="sm" className="flex-1" onClick={() => openEdit(v)}>
                        <Pencil className="h-3 w-3 mr-1" />{t.common.edit}
                      </Button>
                      <Button variant="outline" size="sm" className="text-destructive border-destructive/30" onClick={() => del.mutate({ id: v.id })}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {!isLoading && (!vehicles || vehicles.length === 0) && (
            <Card><CardContent className="p-12 text-center">
              <Truck className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground">{lang === "en" ? "No vehicles yet. Add your first vehicle." : "Aucun véhicule. Ajoutez votre premier véhicule."}</p>
            </CardContent></Card>
          )}

          {/* Edit Dialog */}
          <Dialog open={editOpen} onOpenChange={setEditOpen}>
            <DialogContent className="max-w-lg">
              <DialogHeader><DialogTitle>{lang === "en" ? "Edit Vehicle" : "Modifier le véhicule"}</DialogTitle></DialogHeader>
              <FormFields f={editForm} setF={setEditForm} isEdit={true} />
              <Button onClick={() => { if (editId) update.mutate({ id: editId, name: editForm.name, type: editForm.type as any, capacity: parseInt(editForm.capacity), plateNumber: editForm.plate, pricePerKm: parseFloat(editForm.ppk), features: JSON.stringify(editForm.features) }); }}
                disabled={!editForm.name || !editForm.plate || update.isPending} className="w-full bg-primary mt-2">
                {update.isPending ? t.common.loading : (lang === "en" ? "Save Changes" : "Enregistrer")}
              </Button>
            </DialogContent>
          </Dialog>
        </main>
      </div>
    </div>
  );
}
