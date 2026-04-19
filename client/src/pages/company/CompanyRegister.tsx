import { useLanguage } from "@/contexts/LanguageContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Building2, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function CompanyRegister() {
  const { t, lang } = useLanguage();
  const { isAuthenticated, loading } = useAuth();
  const [, setLocation] = useLocation();
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [description, setDescription] = useState("");
  const [success, setSuccess] = useState(false);

  const register = trpc.company.register.useMutation({
    onSuccess: () => { setSuccess(true); toast.success(lang === "en" ? "Company registered!" : "Entreprise enregistrée !"); },
    onError: (e) => toast.error(e.message),
  });

  if (!loading && !isAuthenticated) { window.location.href = getLoginUrl(); return null; }

  if (success) {
    return (
      <div className="min-h-screen flex flex-col bg-background"><Navbar />
        <div className="container py-16 text-center flex-1">
          <div className="max-w-md mx-auto">
            <div className="h-20 w-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6"><CheckCircle2 className="h-10 w-10 text-green-600" /></div>
            <h1 className="font-heading text-3xl font-bold mb-3">{lang === "en" ? "Registration Successful!" : "Inscription réussie !"}</h1>
            <p className="text-muted-foreground mb-6">{lang === "en" ? "Your company is being verified. You will be notified once approved." : "Votre entreprise est en cours de vérification."}</p>
            <Button onClick={() => setLocation("/company")} className="bg-primary">{t.company.dashboard}</Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <div className="container py-8 flex-1">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4"><Building2 className="h-8 w-8 text-primary" /></div>
            <h1 className="font-heading text-3xl font-bold">{t.company.register}</h1>
            <p className="text-muted-foreground mt-2">{t.company.registerSubtitle}</p>
          </div>
          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2"><Label>{t.company.companyName} *</Label><Input value={name} onChange={e => setName(e.target.value)} placeholder="Atlas Transport" className="h-11" /></div>
                <div className="space-y-2"><Label>{t.company.city} *</Label><Input value={city} onChange={e => setCity(e.target.value)} placeholder="Marrakech" className="h-11" /></div>
                <div className="space-y-2"><Label>{t.company.phone}</Label><Input value={phone} onChange={e => setPhone(e.target.value)} placeholder="05 XX XX XX XX" className="h-11" /></div>
                <div className="space-y-2"><Label>{t.company.email}</Label><Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="contact@company.ma" className="h-11" /></div>
              </div>
              <div className="space-y-2"><Label>{t.company.description}</Label><Textarea value={description} onChange={e => setDescription(e.target.value)} placeholder={lang === "en" ? "Describe your company..." : "Décrivez votre entreprise..."} rows={3} /></div>
              <Button onClick={() => register.mutate({ name, city: city || undefined, phone: phone || undefined, email: email || undefined, description: description || undefined })}
                disabled={!name || register.isPending} className="w-full h-12 bg-primary hover:bg-primary/90 text-base font-semibold">
                {register.isPending ? t.common.loading : t.company.submit}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
      <Footer />
    </div>
  );
}
