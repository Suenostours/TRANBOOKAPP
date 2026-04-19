import { useLanguage } from "@/contexts/LanguageContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import PlacesAutocomplete from "@/components/PlacesAutocomplete";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { MapPin, ArrowRight, Calendar, User, Phone, Mail, Clock, Ruler, CreditCard, UserPlus, Plane, MessageSquare, Package } from "lucide-react";
import { useState, useMemo } from "react";
import { useLocation, useSearch, useParams } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

// ─── Extras catalog ──────────────────────────────────────────────────────────
const EXTRAS = [
  { id: "child_seat",  icon: "🪑", labelEn: "Child Seat",       labelFr: "Siège enfant",     price: 50,  descEn: "Safety seat for children",         descFr: "Siège sécurité enfant" },
  { id: "wifi",        icon: "📶", labelEn: "WiFi Hotspot",      labelFr: "WiFi Mobile",      price: 30,  descEn: "Mobile WiFi device in vehicle",     descFr: "Appareil WiFi dans le véhicule" },
  { id: "water",       icon: "💧", labelEn: "Bottled Water",     labelFr: "Eau en bouteille", price: 20,  descEn: "2 bottles per passenger",           descFr: "2 bouteilles par passager" },
  { id: "extra_stop",  icon: "📍", labelEn: "Extra Stop",        labelFr: "Arrêt supplémentaire", price: 100, descEn: "One additional stop en route",  descFr: "Un arrêt supplémentaire" },
  { id: "meet_greet",  icon: "🪧", labelEn: "Meet & Greet Sign", labelFr: "Panneau d'accueil", price: 0,  descEn: "Driver holds sign with your name",  descFr: "Pancarte avec votre nom — GRATUIT" },
];

export default function BookingPage() {
  const { t, lang } = useLanguage();
  const { routeId, vehicleId } = useParams<{ routeId: string; vehicleId: string }>();
  const search = useSearch();
  const params = useMemo(() => new URLSearchParams(search), [search]);
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  const from = params.get("from") || "";
  const to = params.get("to") || "";
  const date = params.get("date") || "";
  const passengers = params.get("passengers") || "1";
  const basePrice = parseFloat(params.get("base") || "0");
  const commission = parseFloat(params.get("commission") || "0");
  const companyEarning = parseFloat(params.get("earning") || "0");
  const companyId = parseInt(params.get("companyId") || "0");
  const distance = params.get("distance") || "";
  const duration = params.get("duration") || "";
  const companyName = params.get("companyName") || "";
  const vehicleName = params.get("vehicleName") || "";
  const vehicleType = params.get("vehicleType") || "";
  const isShared = params.get("shared") === "true";

  const [passengerName, setPassengerName] = useState(user?.name || "");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState(user?.email || "");
  const [pickupLocation, setPickupLocation] = useState("");
  const [dropoffLocation, setDropoffLocation] = useState("");
  const [notes, setNotes] = useState("");
  const [pickupSignName, setPickupSignName] = useState("");
  const [time, setTime] = useState("");
  const [flightNumber, setFlightNumber] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");

  // ─── Extras state ───────────────────────────────────────────────────────────
  const [selectedExtras, setSelectedExtras] = useState<Record<string, boolean>>({});

  const toggleExtra = (id: string) => {
    setSelectedExtras(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const extrasTotal = EXTRAS.reduce((sum, e) => {
    return sum + (selectedExtras[e.id] ? e.price : 0);
  }, 0);

  const finalTotal = basePrice + commission + extrasTotal;

  // ─── Submit ─────────────────────────────────────────────────────────────────
  const createBooking = trpc.booking.create.useMutation({
    onSuccess: (data) => {
      toast.success(t.booking.confirmBooking);
      setLocation(`/payment/${data.bookingId}`);
    },
    onError: (err) => {
      toast.error(err.message || t.common.error);
    },
  });

  const handleSubmit = () => {
    if (!isAuthenticated) {
      window.location.href = getLoginUrl();
      return;
    }
    if (!passengerName || !phone) {
      toast.error(t.common.error);
      return;
    }

    const extrasNote = EXTRAS
      .filter(e => selectedExtras[e.id])
      .map(e => lang === "en" ? e.labelEn : e.labelFr)
      .join(", ");

    const allNotes = [
      flightNumber ? `Flight: ${flightNumber}` : "",
      extrasNote ? `Extras: ${extrasNote}` : "",
      specialRequests ? `Requests: ${specialRequests}` : "",
      notes,
    ].filter(Boolean).join(" | ");

    createBooking.mutate({
      companyId,
      vehicleId: parseInt(vehicleId),
      routeId: parseInt(routeId),
      pickup: pickupLocation || from,
      dropoff: dropoffLocation || to,
      date,
      time: time || undefined,
      passengers: parseInt(passengers),
      passengerName,
      passengerPhone: phone,
      passengerEmail: email || undefined,
      pickupSignName: pickupSignName || undefined,
      notes: allNotes || undefined,
      vehicleType: vehicleType || undefined,
      distance: parseFloat(distance) || undefined,
      duration: duration || undefined,
      basePrice,
      commission,
      totalPrice: finalTotal,
      companyEarning,
      bookingType: isShared ? "shared" as const : "private" as const,
      flightNumber: flightNumber || undefined,
      specialRequests: specialRequests || undefined,
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Card className="max-w-md w-full mx-4">
            <CardContent className="p-8 text-center">
              <User className="h-16 w-16 text-primary/30 mx-auto mb-4" />
              <h2 className="font-heading text-xl font-bold mb-2">{t.booking.loginRequired}</h2>
              <Button className="mt-4 bg-primary" onClick={() => { window.location.href = getLoginUrl(); }}>
                {t.booking.signIn}
              </Button>
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <div className="container py-8 flex-1">
        <div className="mb-8">
          <h1 className="font-heading text-2xl md:text-3xl font-bold">{t.booking.title}</h1>
          {isShared && (
            <div className="mt-3 bg-secondary/10 border border-secondary/20 rounded-xl p-3 flex items-center gap-2">
              <UserPlus className="h-4 w-4 text-secondary shrink-0" />
              <p className="text-sm text-secondary font-medium">{t.booking.sharedNote}</p>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">

            {/* Passenger Details */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <User className="h-5 w-5 text-primary" />
                  {t.booking.passengerDetails}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>{t.booking.fullName} *</Label>
                    <Input value={passengerName} onChange={e => setPassengerName(e.target.value)} placeholder={t.booking.fullName} className="h-11" />
                  </div>
                  <div className="space-y-2">
                    <Label><Phone className="h-3.5 w-3.5 inline mr-1" />{t.booking.phone} *</Label>
                    <Input value={phone} onChange={e => setPhone(e.target.value)} placeholder="+212 6XX XX XX XX" className="h-11" />
                  </div>
                  <div className="space-y-2">
                    <Label><Mail className="h-3.5 w-3.5 inline mr-1" />{t.booking.email}</Label>
                    <Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="email@example.com" className="h-11" />
                  </div>
                  <div className="space-y-2">
                    <Label><Clock className="h-3.5 w-3.5 inline mr-1" />{t.booking.dateLabel}</Label>
                    <Input type="time" value={time} onChange={e => setTime(e.target.value)} className="h-11" />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label><Plane className="h-3.5 w-3.5 inline mr-1" />{t.booking.flightNumber}</Label>
                    <Input value={flightNumber} onChange={e => setFlightNumber(e.target.value)} placeholder={t.booking.flightPlaceholder} className="h-11" />
                    {flightNumber && (
                      <p className="text-xs text-muted-foreground">
                        ✈️ {lang === "en" ? "We'll track your flight and notify your driver if delayed" : "Nous suivrons votre vol et notifierons votre chauffeur en cas de retard"}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label>{t.booking.pickupSign}</Label>
                    <Input value={pickupSignName} onChange={e => setPickupSignName(e.target.value)} placeholder={t.booking.pickupSignPlaceholder} className="h-11" />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Trip Details */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <MapPin className="h-5 w-5 text-primary" />
                  {t.booking.tripDetails}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>{t.search.departure}</Label>
                    <PlacesAutocomplete
                      value={pickupLocation}
                      onChange={setPickupLocation}
                      placeholder={`e.g. Hotel in ${from}`}
                      className="h-11"
                      restrictToMorocco={false}
                      types={["establishment", "geocode"]}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>{t.search.destination}</Label>
                    <PlacesAutocomplete
                      value={dropoffLocation}
                      onChange={setDropoffLocation}
                      placeholder={`e.g. Airport ${to}`}
                      className="h-11"
                      restrictToMorocco={false}
                      types={["establishment", "geocode"]}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label><MessageSquare className="h-3.5 w-3.5 inline mr-1" />{t.booking.specialRequests}</Label>
                  <Textarea value={specialRequests} onChange={e => setSpecialRequests(e.target.value)} placeholder={t.booking.specialPlaceholder} rows={2} />
                </div>
                <div className="space-y-2">
                  <Label>{t.booking.notes}</Label>
                  <Textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder={t.booking.notesPlaceholder} rows={2} />
                </div>
              </CardContent>
            </Card>

            {/* ── EXTRAS ─────────────────────────────────────────────────────── */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Package className="h-5 w-5 text-primary" />
                  {lang === "en" ? "Add Extras" : "Options supplémentaires"}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {EXTRAS.map((extra) => (
                  <div
                    key={extra.id}
                    onClick={() => toggleExtra(extra.id)}
                    className={`flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      selectedExtras[extra.id]
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/40 hover:bg-muted/30"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Checkbox
                        checked={!!selectedExtras[extra.id]}
                        onCheckedChange={() => toggleExtra(extra.id)}
                        className="pointer-events-none"
                      />
                      <span className="text-xl">{extra.icon}</span>
                      <div>
                        <p className="font-medium text-sm">
                          {lang === "en" ? extra.labelEn : extra.labelFr}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {lang === "en" ? extra.descEn : extra.descFr}
                        </p>
                      </div>
                    </div>
                    <Badge
                      variant={selectedExtras[extra.id] ? "default" : "outline"}
                      className={extra.price === 0 ? "text-green-600 border-green-300 bg-green-50" : ""}
                    >
                      {extra.price === 0
                        ? (lang === "en" ? "FREE" : "GRATUIT")
                        : `+${extra.price} MAD`}
                    </Badge>
                  </div>
                ))}

                {extrasTotal > 0 && (
                  <div className="mt-2 pt-3 border-t flex justify-between text-sm font-medium">
                    <span className="text-muted-foreground">
                      {lang === "en" ? "Extras total" : "Total options"}
                    </span>
                    <span className="text-primary">+{extrasTotal} MAD</span>
                  </div>
                )}
              </CardContent>
            </Card>
            {/* ──────────────────────────────────────────────────────────────── */}

            <Button
              onClick={handleSubmit}
              disabled={createBooking.isPending || !passengerName || !phone}
              className={`w-full h-12 text-white text-base font-semibold shadow-lg ${
                isShared
                  ? "bg-secondary hover:bg-secondary/90 shadow-secondary/25"
                  : "bg-primary hover:bg-primary/90 shadow-primary/25"
              }`}
            >
              <CreditCard className="h-5 w-5 mr-2" />
              {createBooking.isPending ? t.common.loading : t.booking.confirmBooking}
            </Button>
          </div>

          {/* ── Summary ───────────────────────────────────────────────────── */}
          <div>
            <Card className="sticky top-20 shadow-lg shadow-primary/5">
              <CardHeader>
                <CardTitle className="text-lg">{t.booking.summary}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="h-4 w-4 text-primary shrink-0" />
                  <span className="font-medium">{from}</span>
                  <ArrowRight className="h-3 w-3 text-muted-foreground shrink-0" />
                  <span className="font-medium">{to}</span>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" />{t.booking.dateLabel}</span>
                    <span className="font-medium">{date}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground flex items-center gap-1.5"><Ruler className="h-3.5 w-3.5" />{t.booking.distance}</span>
                    <span className="font-medium">{Math.round(parseFloat(distance))} {t.common.km}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" />{t.booking.duration}</span>
                    <span className="font-medium">{duration}</span>
                  </div>
                </div>
                <div className="border-t pt-3 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t.booking.vehicle}</span>
                    <span className="font-medium">{vehicleName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t.booking.company}</span>
                    <span className="font-medium">{companyName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t.booking.passengersLabel}</span>
                    <span className="font-medium">{passengers}</span>
                  </div>
                </div>

                {/* Extras in summary */}
                {extrasTotal > 0 && (
                  <div className="border-t pt-3 space-y-1.5">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      {lang === "en" ? "Extras" : "Options"}
                    </p>
                    {EXTRAS.filter(e => selectedExtras[e.id]).map(e => (
                      <div key={e.id} className="flex justify-between text-sm">
                        <span className="text-muted-foreground">{e.icon} {lang === "en" ? e.labelEn : e.labelFr}</span>
                        <span>{e.price === 0 ? (lang === "en" ? "FREE" : "GRATUIT") : `+${e.price} MAD`}</span>
                      </div>
                    ))}
                  </div>
                )}

                {isShared && (
                  <div className="border-t pt-3">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-muted-foreground flex items-center gap-1.5">
                        <UserPlus className="h-3.5 w-3.5" />{t.booking.type}
                      </span>
                      <Badge className="bg-secondary/10 text-secondary border-secondary/20">
                        {t.results.sharedTransfer}
                      </Badge>
                    </div>
                  </div>
                )}

                <div className="border-t pt-3 space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      {lang === "en" ? "Base price" : "Prix de base"}
                    </span>
                    <span>{Math.round(basePrice + commission)} MAD</span>
                  </div>
                  {extrasTotal > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">
                        {lang === "en" ? "Extras" : "Options"}
                      </span>
                      <span className="text-primary">+{extrasTotal} MAD</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center pt-1 border-t">
                    <span className="font-semibold text-base">{t.booking.total}</span>
                    <span className={`font-heading text-2xl font-bold ${isShared ? "text-secondary" : "text-primary"}`}>
                      {Math.round(finalTotal)} {t.common.mad}
                    </span>
                  </div>
                  {isShared && (
                    <p className="text-xs text-secondary/70 text-right">
                      {Math.round(finalTotal / parseInt(passengers))} {t.common.mad}/{t.booking.perSeatPrice}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
