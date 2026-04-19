import { useState } from "react";
import { useLocation } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { MapPin, User, Building2, Lock, Mail, Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
  const { lang } = useLanguage();
  const [, setLocation] = useLocation();
  const utils = trpc.useUtils();

  // Login state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPwd, setShowLoginPwd] = useState(false);

  // Register state
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regRole, setRegRole] = useState<"customer" | "company">("customer");
  const [showRegPwd, setShowRegPwd] = useState(false);

  const login = trpc.auth.login.useMutation({
    onSuccess: (user: any) => {
      utils.auth.me.setData(undefined, user);
      toast.success(lang === "en" ? `Welcome back, ${user.name}!` : `Bon retour, ${user.name} !`);
      if (user.role === "admin") setLocation("/admin");
      else if (user.role === "company") setLocation("/company");
      else if (user.role === "driver") setLocation("/driver");
      else setLocation("/dashboard");
    },
    onError: (e) => toast.error(e.message),
  });

  const register = trpc.auth.register.useMutation({
    onSuccess: (user: any) => {
      utils.auth.me.setData(undefined, user);
      toast.success(lang === "en" ? "Account created!" : "Compte créé !");
      if (user.role === "company") setLocation("/company");
      else setLocation("/dashboard");
    },
    onError: (e) => toast.error(e.message),
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-2 cursor-pointer" onClick={() => setLocation("/")}>
            <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center">
              <MapPin className="h-5 w-5 text-white" />
            </div>
            <span className="font-heading text-2xl font-bold">TransportBook</span>
          </div>
          <p className="text-muted-foreground text-sm">
            {lang === "en" ? "Morocco's trusted transport platform" : "La plateforme de transport de confiance au Maroc"}
          </p>
        </div>

        <Card className="shadow-xl shadow-primary/10 border-primary/10">
          <CardHeader className="pb-2">
            <CardTitle className="text-center text-lg">
              {lang === "en" ? "Sign in to your account" : "Connectez-vous à votre compte"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="login">
              <TabsList className="w-full mb-6">
                <TabsTrigger value="login" className="flex-1">
                  {lang === "en" ? "Sign In" : "Connexion"}
                </TabsTrigger>
                <TabsTrigger value="register" className="flex-1">
                  {lang === "en" ? "Create Account" : "Créer un compte"}
                </TabsTrigger>
              </TabsList>

              {/* LOGIN TAB */}
              <TabsContent value="login" className="space-y-4">
                <div className="space-y-2">
                  <Label className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" />Email</Label>
                  <Input
                    type="email"
                    value={loginEmail}
                    onChange={e => setLoginEmail(e.target.value)}
                    placeholder="email@example.com"
                    className="h-11"
                    onKeyDown={e => e.key === "Enter" && login.mutate({ email: loginEmail, password: loginPassword })}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-1.5"><Lock className="h-3.5 w-3.5" />{lang === "en" ? "Password" : "Mot de passe"}</Label>
                  <div className="relative">
                    <Input
                      type={showLoginPwd ? "text" : "password"}
                      value={loginPassword}
                      onChange={e => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      className="h-11 pr-10"
                      onKeyDown={e => e.key === "Enter" && login.mutate({ email: loginEmail, password: loginPassword })}
                    />
                    <button type="button" onClick={() => setShowLoginPwd(!showLoginPwd)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                      {showLoginPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <Button
                  onClick={() => login.mutate({ email: loginEmail, password: loginPassword })}
                  disabled={!loginEmail || !loginPassword || login.isPending}
                  className="w-full h-11 bg-primary hover:bg-primary/90 shadow-md shadow-primary/20"
                >
                  {login.isPending ? (lang === "en" ? "Signing in..." : "Connexion...") : (lang === "en" ? "Sign In" : "Se connecter")}
                </Button>

                {/* Test accounts */}
                <div className="mt-4 p-3 bg-muted/50 rounded-xl">
                  <p className="text-xs font-medium text-muted-foreground mb-2">
                    {lang === "en" ? "Demo accounts (password: password123):" : "Comptes demo (mot de passe: password123) :"}
                  </p>
                  <div className="space-y-1">
                    {[
                      { email: "admin@transbook.ma", role: "Admin", color: "bg-red-100 text-red-700" },
                      { email: "company@transbook.ma", role: "Company", color: "bg-green-100 text-green-700" },
                      { email: "driver@transbook.ma", role: "Driver", color: "bg-purple-100 text-purple-700" },
                      { email: "customer@transbook.ma", role: "Customer", color: "bg-blue-100 text-blue-700" },
                    ].map(acc => (
                      <button key={acc.email} onClick={() => { setLoginEmail(acc.email); setLoginPassword("password123"); }}
                        className="w-full flex items-center justify-between text-xs p-1.5 rounded-lg hover:bg-muted transition-colors">
                        <span className="text-muted-foreground">{acc.email}</span>
                        <Badge className={`text-[10px] ${acc.color} border-0`}>{acc.role}</Badge>
                      </button>
                    ))}
                  </div>
                </div>
              </TabsContent>

              {/* REGISTER TAB */}
              <TabsContent value="register" className="space-y-4">
                <div className="space-y-2">
                  <Label>{lang === "en" ? "Full Name" : "Nom complet"} *</Label>
                  <Input value={regName} onChange={e => setRegName(e.target.value)} placeholder="Mohamed Alami" className="h-11" />
                </div>
                <div className="space-y-2">
                  <Label>Email *</Label>
                  <Input type="email" value={regEmail} onChange={e => setRegEmail(e.target.value)} placeholder="email@example.com" className="h-11" />
                </div>
                <div className="space-y-2">
                  <Label>{lang === "en" ? "Password" : "Mot de passe"} *</Label>
                  <div className="relative">
                    <Input type={showRegPwd ? "text" : "password"} value={regPassword} onChange={e => setRegPassword(e.target.value)} placeholder="Min. 6 characters" className="h-11 pr-10" />
                    <button type="button" onClick={() => setShowRegPwd(!showRegPwd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                      {showRegPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {/* Role selector */}
                <div className="space-y-2">
                  <Label>{lang === "en" ? "I am a..." : "Je suis..."}</Label>
                  <div className="grid grid-cols-2 gap-3">
                    <div onClick={() => setRegRole("customer")}
                      className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 cursor-pointer transition-all ${regRole === "customer" ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"}`}>
                      <User className={`h-6 w-6 ${regRole === "customer" ? "text-primary" : "text-muted-foreground"}`} />
                      <span className="text-sm font-medium">{lang === "en" ? "Traveler" : "Voyageur"}</span>
                      <span className="text-[10px] text-muted-foreground text-center">{lang === "en" ? "Book transfers" : "Réserver des trajets"}</span>
                    </div>
                    <div onClick={() => setRegRole("company")}
                      className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 cursor-pointer transition-all ${regRole === "company" ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"}`}>
                      <Building2 className={`h-6 w-6 ${regRole === "company" ? "text-primary" : "text-muted-foreground"}`} />
                      <span className="text-sm font-medium">{lang === "en" ? "Transport Co." : "Société de transport"}</span>
                      <span className="text-[10px] text-muted-foreground text-center">{lang === "en" ? "Manage fleet" : "Gérer ma flotte"}</span>
                    </div>
                  </div>
                </div>

                {regRole === "company" && (
                  <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-xl text-xs text-yellow-800">
                    ⚠️ {lang === "en"
                      ? "Company accounts require admin approval before you can list vehicles."
                      : "Les comptes société nécessitent une approbation admin avant de pouvoir lister des véhicules."}
                  </div>
                )}

                <Button
                  onClick={() => register.mutate({ name: regName, email: regEmail, password: regPassword, role: regRole })}
                  disabled={!regName || !regEmail || !regPassword || register.isPending}
                  className="w-full h-11 bg-primary hover:bg-primary/90 shadow-md shadow-primary/20"
                >
                  {register.isPending ? (lang === "en" ? "Creating..." : "Création...") : (lang === "en" ? "Create Account" : "Créer mon compte")}
                </Button>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground mt-4">
          <button onClick={() => setLocation("/")} className="hover:underline">
            ← {lang === "en" ? "Back to homepage" : "Retour à l'accueil"}
          </button>
        </p>
      </div>
    </div>
  );
}
