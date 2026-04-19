import { useLanguage } from "@/contexts/LanguageContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Shield, DollarSign, Headphones, Lock, Users, Building2, MapPin, Car } from "lucide-react";

export default function About() {
  const { t } = useLanguage();

  const reasons = [
    { icon: Shield, title: t.aboutPage.reason1Title, desc: t.aboutPage.reason1Desc, color: "primary" },
    { icon: DollarSign, title: t.aboutPage.reason2Title, desc: t.aboutPage.reason2Desc, color: "secondary" },
    { icon: Headphones, title: t.aboutPage.reason3Title, desc: t.aboutPage.reason3Desc, color: "primary" },
    { icon: Lock, title: t.aboutPage.reason4Title, desc: t.aboutPage.reason4Desc, color: "secondary" },
  ];

  const stats = [
    { value: "50,000+", label: t.aboutPage.travelers, icon: Users },
    { value: "200+", label: t.aboutPage.partners, icon: Building2 },
    { value: "45+", label: t.aboutPage.cities, icon: MapPin },
    { value: "100,000+", label: t.aboutPage.trips, icon: Car },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      {/* Hero */}
      <section className="bg-gradient-to-br from-primary/5 via-background to-secondary/5 py-20">
        <div className="container text-center">
          <h1 className="font-heading text-4xl lg:text-5xl font-bold text-foreground mb-4">{t.aboutPage.title}</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">{t.aboutPage.subtitle}</p>
        </div>
      </section>

      {/* Mission */}
      <section className="py-16 bg-white">
        <div className="container max-w-3xl">
          <h2 className="font-heading text-2xl font-bold text-foreground mb-4">{t.aboutPage.mission}</h2>
          <p className="text-muted-foreground leading-relaxed text-lg">{t.aboutPage.missionText}</p>
        </div>
      </section>

      {/* Why Us */}
      <section className="py-16 bg-muted/30">
        <div className="container">
          <h2 className="font-heading text-2xl font-bold text-foreground text-center mb-10">{t.aboutPage.whyUs}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {reasons.map((r, i) => (
              <Card key={i} className="border-border/50 hover:shadow-lg transition-all text-center">
                <CardContent className="p-6">
                  <div className={`h-14 w-14 rounded-2xl mx-auto mb-4 flex items-center justify-center ${r.color === "primary" ? "bg-primary/10" : "bg-secondary/10"}`}>
                    <r.icon className={`h-7 w-7 ${r.color === "primary" ? "text-primary" : "text-secondary"}`} />
                  </div>
                  <h3 className="font-heading font-bold text-foreground mb-2">{r.title}</h3>
                  <p className="text-sm text-muted-foreground">{r.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-primary text-white">
        <div className="container">
          <h2 className="font-heading text-2xl font-bold text-center mb-10">{t.aboutPage.stats}</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
            {stats.map((s, i) => (
              <div key={i} className="text-center">
                <s.icon className="h-8 w-8 mx-auto mb-3 text-white/80" />
                <p className="text-3xl font-bold mb-1">{s.value}</p>
                <p className="text-sm text-white/70">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
