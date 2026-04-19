import { useLanguage } from "@/contexts/LanguageContext";
import Navbar from "@/components/Navbar";
import AdminSidebar from "@/components/AdminSidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Settings, Save } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useState, useEffect } from "react";
import { toast } from "sonner";

export default function AdminSettings() {
  const { t, lang } = useLanguage();
  const { data: commissionSetting } = trpc.admin.getSetting.useQuery({ key: "default_commission_rate" });
  const { data: overnightSetting } = trpc.admin.getSetting.useQuery({ key: "overnight_cost" });
  const setSetting = trpc.admin.setSetting.useMutation({ onSuccess: () => toast.success(lang === "en" ? "Setting saved" : "Paramètre sauvegardé") });

  const [commission, setCommission] = useState("10");
  const [overnight, setOvernight] = useState("200");

  useEffect(() => { if (commissionSetting) setCommission(commissionSetting as string); }, [commissionSetting]);
  useEffect(() => { if (overnightSetting) setOvernight(overnightSetting as string); }, [overnightSetting]);

  return (
    <div className="min-h-screen bg-background"><Navbar />
      <div className="flex"><AdminSidebar />
        <main className="flex-1 p-6 lg:p-8">
          <div className="mb-8"><h1 className="font-heading text-2xl font-bold">{t.admin.settings}</h1><p className="text-muted-foreground text-sm mt-1">{lang === "en" ? "Platform configuration" : "Configuration de la plateforme"}</p></div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader><CardTitle className="text-lg flex items-center gap-2"><Settings className="h-5 w-5 text-primary" /> {t.admin.commission}</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2"><Label>{lang === "en" ? "Default commission rate (%)" : "Taux de commission par défaut (%)"}</Label><Input type="number" value={commission} onChange={e => setCommission(e.target.value)} min="0" max="100" /></div>
                <p className="text-xs text-muted-foreground">{lang === "en" ? "This rate will be applied to all new companies. You can set a custom rate per company." : "Ce taux sera appliqué à toutes les nouvelles entreprises. Vous pouvez définir un taux personnalisé par entreprise."}</p>
                <Button className="bg-primary" onClick={() => setSetting.mutate({ key: "default_commission_rate", value: commission })}><Save className="h-4 w-4 mr-2" /> {t.common.save}</Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="text-lg flex items-center gap-2"><Settings className="h-5 w-5 text-primary" /> {lang === "en" ? "Overnight Fees" : "Frais de nuit"}</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2"><Label>{lang === "en" ? "Overnight surcharge (MAD)" : "Coût supplémentaire nuit (MAD)"}</Label><Input type="number" value={overnight} onChange={e => setOvernight(e.target.value)} /></div>
                <p className="text-xs text-muted-foreground">{lang === "en" ? "Amount automatically added for night trips (after 10 PM)." : "Montant ajouté automatiquement pour les trajets de nuit (après 22h)."}</p>
                <Button className="bg-primary" onClick={() => setSetting.mutate({ key: "overnight_cost", value: overnight })}><Save className="h-4 w-4 mr-2" /> {t.common.save}</Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="text-lg flex items-center gap-2"><Settings className="h-5 w-5 text-primary" /> {lang === "en" ? "API & Integrations" : "API & Intégrations"}</CardTitle></CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{lang === "en" ? "Google Maps API is automatically integrated for distance calculation and route display." : "Google Maps API est intégrée automatiquement pour le calcul des distances et l'affichage des itinéraires."}</p>
                <div className="mt-4 p-3 bg-green-50 rounded-xl text-sm text-green-700 flex items-center gap-2"><div className="h-2 w-2 rounded-full bg-green-500" /> Google Maps: {lang === "en" ? "Connected" : "Connecté"}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="text-lg flex items-center gap-2"><Settings className="h-5 w-5 text-primary" /> {lang === "en" ? "Notifications" : "Notifications"}</CardTitle></CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{lang === "en" ? "Notifications are automatically sent for the following events:" : "Les notifications sont envoyées automatiquement pour les événements suivants :"}</p>
                <ul className="mt-3 space-y-2 text-sm">
                  <li className="flex items-center gap-2"><div className="h-2 w-2 rounded-full bg-green-500" /> {lang === "en" ? "Booking created" : "Réservation créée"}</li>
                  <li className="flex items-center gap-2"><div className="h-2 w-2 rounded-full bg-green-500" /> {lang === "en" ? "Driver assigned" : "Chauffeur assigné"}</li>
                  <li className="flex items-center gap-2"><div className="h-2 w-2 rounded-full bg-green-500" /> {lang === "en" ? "Trip reminder" : "Rappel de trip"}</li>
                  <li className="flex items-center gap-2"><div className="h-2 w-2 rounded-full bg-green-500" /> {lang === "en" ? "Payment received" : "Paiement reçu"}</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
