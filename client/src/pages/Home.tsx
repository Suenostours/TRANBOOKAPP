import { useLanguage } from "@/contexts/LanguageContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import PlacesAutocomplete from "@/components/PlacesAutocomplete";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";
import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import {
  Search, MapPin, Calendar, Users, ArrowRight, Star, Shield, Clock, DollarSign,
  Leaf, UserPlus, Car, CheckCircle2, Building2, BarChart3, CreditCard, ChevronRight
} from "lucide-react";

export default function Home() {
  const { t } = useLanguage();
  const [, setLocation] = useLocation();
  const [mode, setMode] = useState<"private" | "shared">("private");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [date, setDate] = useState("");
  const [passengers, setPassengers] = useState("2");
  const [vehicleType, setVehicleType] = useState("all");

  const popularRoutes = trpc.route.popular.useQuery();

  const handleSearch = () => {
    const params = new URLSearchParams({
      from, to, date, passengers,
      ...(vehicleType !== "all" && { vehicleType }),
      ...(mode === "shared" && { shared: "true" }),
    });
    setLocation(`/search?${params.toString()}`);
  };

  const testimonials = useMemo(() => [
    { name: "Sarah M.", country: "UK", text: "Incredible service! The driver was on time and the vehicle was spotless. Best way to travel in Morocco.", rating: 5 },
    { name: "Pierre D.", country: "France", text: "Très pratique pour les transferts aéroport. Prix transparent et chauffeur professionnel.", rating: 5 },
    { name: "Hans W.", country: "Germany", text: "Used the shared transfer from Marrakech to Essaouira. Great value and met wonderful people!", rating: 4 },
  ], []);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-secondary/5">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiM2QzRFRkYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDM0djItSDI0di0yaDEyem0wLTRWMjhIMjR2MmgxMnptLTYtNmgydjEyaC0yVjI0em00IDBoMnYxMmgtMlYyNHoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-50" />
        <div className="container relative py-20 lg:py-28">
          <div className="max-w-3xl mx-auto text-center mb-10">
            <Badge className="mb-4 bg-primary/10 text-primary border-primary/20 px-4 py-1.5 text-sm font-medium">
              {t.hero.badge}
            </Badge>
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground leading-tight mb-5">
              {t.hero.title1}{" "}
              <span className="text-primary relative">
                {t.hero.titleHighlight}
                <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 200 12" fill="none">
                  <path d="M2 8c40-6 80-6 196-2" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="text-secondary" />
                </svg>
              </span>{" "}
              {t.hero.title2}
            </h1>
            <p className="text-lg text-muted-foreground max-w-xl mx-auto">
              {t.hero.subtitle}
            </p>
          </div>

          {/* Search Box */}
          <Card className="max-w-4xl mx-auto shadow-xl shadow-primary/5 border-0 bg-white">
            <CardContent className="p-0">
              {/* Tabs */}
              <div className="flex border-b">
                <button
                  onClick={() => setMode("private")}
                  className={`flex-1 py-3.5 text-sm font-semibold transition-all relative ${mode === "private" ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}
                >
                  <Car className="h-4 w-4 inline mr-2" />
                  {t.hero.privateTab}
                  {mode === "private" && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />}
                </button>
                <button
                  onClick={() => setMode("shared")}
                  className={`flex-1 py-3.5 text-sm font-semibold transition-all relative ${mode === "shared" ? "text-secondary" : "text-muted-foreground hover:text-foreground"}`}
                >
                  <Users className="h-4 w-4 inline mr-2" />
                  {t.hero.sharedTab}
                  {mode === "shared" && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-secondary" />}
                </button>
              </div>

              <div className="p-5 space-y-4">
                <p className="text-xs text-muted-foreground">
                  {mode === "private" ? t.hero.privateDesc : t.hero.sharedDesc}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <PlacesAutocomplete
                    value={from}
                    onChange={setFrom}
                    placeholder={t.search.departure}
                    className="h-11 bg-muted/50 border-0"
                  />
                  <PlacesAutocomplete
                    value={to}
                    onChange={setTo}
                    placeholder={t.search.destination}
                    className="h-11 bg-muted/50 border-0"
                  />
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input type="date" value={date} onChange={e => setDate(e.target.value)} className="pl-10 h-11 bg-muted/50 border-0" />
                  </div>
                  <div className="relative">
                    <Users className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Select value={passengers} onValueChange={setPassengers}>
                      <SelectTrigger className="pl-10 h-11 bg-muted/50 border-0">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[1,2,3,4,5,6,7,8].map(n => (
                          <SelectItem key={n} value={String(n)}>{n} {n === 1 ? t.search.passenger : t.search.passengersPlural}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex gap-3 items-center">
                  <Select value={vehicleType} onValueChange={setVehicleType}>
                    <SelectTrigger className="w-48 h-11 bg-muted/50 border-0">
                      <SelectValue placeholder={t.search.allTypes} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t.search.allTypes}</SelectItem>
                      <SelectItem value="sedan">{t.search.sedan}</SelectItem>
                      <SelectItem value="van">{t.search.van}</SelectItem>
                      <SelectItem value="minibus">{t.search.minibus}</SelectItem>
                      <SelectItem value="bus">{t.search.bus}</SelectItem>
                      <SelectItem value="suv">{t.search.suv}</SelectItem>
                      <SelectItem value="luxury">{t.search.luxury}</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button
                    onClick={handleSearch}
                    className={`flex-1 h-11 font-semibold text-base shadow-lg ${mode === "shared" ? "bg-secondary hover:bg-secondary/90 shadow-secondary/25" : "bg-primary hover:bg-primary/90 shadow-primary/25"}`}
                  >
                    <Search className="h-4 w-4 mr-2" />
                    {t.search.searchBtn}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Popular Routes */}
      <section className="py-20 bg-white">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl font-bold text-foreground mb-3">{t.popular.title}</h2>
            <p className="text-muted-foreground">{t.popular.subtitle}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {(popularRoutes.data || []).slice(0, 6).map((route: any) => (
              <Card key={route.id} className="group hover:shadow-lg transition-all duration-300 border-border/50 overflow-hidden">
                <CardContent className="p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <MapPin className="h-5 w-5 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground truncate">{route.fromCity} <ArrowRight className="inline h-3 w-3 mx-1" /> {route.toCity}</p>
                      <p className="text-xs text-muted-foreground">{route.distance} {t.common.km} &middot; ~{route.estimatedDuration} {t.common.min}</p>
                    </div>
                  </div>
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground">{t.popular.from}</p>
                      <p className="text-xl font-bold text-primary">{route.fixedPrice || route.pricePerKm * route.distance} <span className="text-sm font-normal text-muted-foreground">{t.common.mad}</span></p>
                    </div>
                    <Button size="sm" variant="outline" className="border-primary/30 text-primary hover:bg-primary hover:text-white"
                      onClick={() => setLocation(`/search?from=${route.fromCity}&to=${route.toCity}`)}>
                      {t.popular.bookNow} <ChevronRight className="h-3 w-3 ml-1" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-muted/30">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl font-bold text-foreground mb-3">{t.howItWorks.title}</h2>
            <p className="text-muted-foreground">{t.howItWorks.subtitle}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              { icon: Search, title: t.howItWorks.step1Title, desc: t.howItWorks.step1Desc, color: "primary" },
              { icon: CheckCircle2, title: t.howItWorks.step2Title, desc: t.howItWorks.step2Desc, color: "secondary" },
              { icon: Car, title: t.howItWorks.step3Title, desc: t.howItWorks.step3Desc, color: "success" },
            ].map((step, i) => (
              <div key={i} className="text-center group">
                <div className={`h-16 w-16 rounded-2xl mx-auto mb-5 flex items-center justify-center shadow-lg transition-transform group-hover:scale-110 ${
                  step.color === "primary" ? "bg-primary/10 shadow-primary/10" :
                  step.color === "secondary" ? "bg-secondary/10 shadow-secondary/10" :
                  "bg-success/10 shadow-success/10"
                }`}>
                  <step.icon className={`h-7 w-7 ${
                    step.color === "primary" ? "text-primary" :
                    step.color === "secondary" ? "text-secondary" :
                    "text-success"
                  }`} />
                </div>
                <div className="text-xs font-bold text-muted-foreground mb-2 uppercase tracking-wider">0{i + 1}</div>
                <h3 className="font-heading text-lg font-bold text-foreground mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Shared Transfer Section */}
      <section className="py-20 bg-gradient-to-br from-secondary/5 to-secondary/10">
        <div className="container">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <Badge className="mb-4 bg-secondary/10 text-secondary border-secondary/20 px-4 py-1.5">{t.shared.title}</Badge>
              <h2 className="font-heading text-3xl font-bold text-foreground mb-3">{t.shared.title}</h2>
              <p className="text-muted-foreground">{t.shared.subtitle}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { icon: DollarSign, title: t.shared.benefit1, desc: t.shared.benefit1Desc },
                { icon: Leaf, title: t.shared.benefit2, desc: t.shared.benefit2Desc },
                { icon: UserPlus, title: t.shared.benefit3, desc: t.shared.benefit3Desc },
              ].map((b, i) => (
                <Card key={i} className="border-secondary/20 hover:shadow-lg hover:shadow-secondary/5 transition-all">
                  <CardContent className="p-6 text-center">
                    <div className="h-12 w-12 rounded-xl bg-secondary/10 flex items-center justify-center mx-auto mb-4">
                      <b.icon className="h-6 w-6 text-secondary" />
                    </div>
                    <h3 className="font-heading font-bold text-foreground mb-2">{b.title}</h3>
                    <p className="text-sm text-muted-foreground">{b.desc}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="text-center mt-8">
              <Button size="lg" className="bg-secondary hover:bg-secondary/90 shadow-lg shadow-secondary/25"
                onClick={() => { setMode("shared"); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
                {t.shared.cta} <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-white">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl font-bold text-foreground mb-3">{t.testimonials.title}</h2>
            <p className="text-muted-foreground">{t.testimonials.subtitle}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {testimonials.map((review, i) => (
              <Card key={i} className="border-border/50 hover:shadow-md transition-all">
                <CardContent className="p-6">
                  <div className="flex gap-0.5 mb-3">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <Star key={j} className={`h-4 w-4 ${j < review.rating ? "text-yellow-400 fill-yellow-400" : "text-gray-200"}`} />
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground mb-4 italic leading-relaxed">"{review.text}"</p>
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                      {review.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">{review.name}</p>
                      <p className="text-xs text-muted-foreground">{review.country}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Partner CTA */}
      <section className="py-20 bg-gradient-to-br from-primary/5 to-primary/10">
        <div className="container">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="font-heading text-3xl font-bold text-foreground mb-3">{t.partner.title}</h2>
            <p className="text-muted-foreground mb-8">{t.partner.subtitle}</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {[
                { icon: Users, text: t.partner.benefit1 },
                { icon: Car, text: t.partner.benefit2 },
                { icon: CreditCard, text: t.partner.benefit3 },
                { icon: BarChart3, text: t.partner.benefit4 },
              ].map((b, i) => (
                <div key={i} className="flex flex-col items-center gap-2 p-4">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <b.icon className="h-5 w-5 text-primary" />
                  </div>
                  <p className="text-sm font-medium text-foreground text-center">{b.text}</p>
                </div>
              ))}
            </div>
            <Button size="lg" className="bg-primary hover:bg-primary/90 shadow-lg shadow-primary/25"
              onClick={() => setLocation("/company/register")}>
              <Building2 className="h-4 w-4 mr-2" />
              {t.partner.cta}
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
