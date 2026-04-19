import { useLanguage } from "@/contexts/LanguageContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import PlacesAutocomplete from "@/components/PlacesAutocomplete";
import {
  MapPin, ArrowRight, Clock, Ruler, Star, Users, Bus,
  AlertCircle, SlidersHorizontal, UserPlus, Wallet,
  Search, Calendar, Wifi, Baby, Droplets, Shield, CheckCircle
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLocation, useSearch } from "wouter";
import { useState, useMemo } from "react";

// Fallback photos by vehicle type
const FALLBACK_PHOTOS: Record<string, string> = {
  sedan:   "https://images.unsplash.com/photo-1563720223185-11003d516935?w=400&q=80",
  van:     "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=400&q=80",
  minibus: "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=400&q=80",
  bus:     "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=400&q=80",
  suv:     "https://images.unsplash.com/photo-1551830820-330a71b99659?w=400&q=80",
  luxury:  "https://images.unsplash.com/photo-1583267746897-2cf415887172?w=400&q=80",
};

// Feature icons helper
function FeatureBadges({ features }: { features?: string }) {
  if (!features) return null;
  let list: string[] = [];
  try { list = JSON.parse(features); } catch { list = []; }
  if (!list.length) return null;

  const icons: Record<string, { icon: React.ReactNode; label: string }> = {
    wifi:       { icon: <Wifi className="h-3 w-3" />,    label: "WiFi" },
    child_seat: { icon: <Baby className="h-3 w-3" />,    label: "Child seat" },
    water:      { icon: <Droplets className="h-3 w-3" />, label: "Water" },
    ac:         { icon: <span className="text-[10px]">❄️</span>, label: "AC" },
    usb:        { icon: <span className="text-[10px]">🔌</span>, label: "USB" },
  };

  return (
    <div className="flex flex-wrap gap-1 mt-1.5">
      {list.slice(0, 4).map(f => {
        const info = icons[f];
        if (!info) return null;
        return (
          <span key={f} className="flex items-center gap-1 text-[10px] bg-muted px-1.5 py-0.5 rounded-full text-muted-foreground">
            {info.icon} {info.label}
          </span>
        );
      })}
    </div>
  );
}

// Star rating component
function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1,2,3,4,5].map(i => (
        <Star
          key={i}
          className={`h-3 w-3 ${i <= Math.round(rating) ? "text-yellow-500 fill-yellow-500" : "text-muted-foreground/30"}`}
        />
      ))}
      <span className="text-xs font-medium ml-1">{rating.toFixed(1)}</span>
    </div>
  );
}

export default function SearchResults() {
  const { t, lang } = useLanguage();
  const search = useSearch();
  const params = useMemo(() => new URLSearchParams(search), [search]);
  const from        = params.get("from") || "";
  const to          = params.get("to") || "";
  const date        = params.get("date") || "";
  const passengers  = parseInt(params.get("passengers") || "1");
  const vehicleType = params.get("vehicleType") || undefined;
  const isShared    = params.get("shared") === "true";
  const [, setLocation] = useLocation();

  const [sortBy, setSortBy]         = useState("price");
  const [filterType, setFilterType] = useState("all");
  const [editFrom, setEditFrom]     = useState(from);
  const [editTo, setEditTo]         = useState(to);
  const [editDate, setEditDate]     = useState(date);

  const handleNewSearch = () => {
    const p = new URLSearchParams(search);
    if (editFrom) p.set("from", editFrom);
    if (editTo)   p.set("to", editTo);
    if (editDate) p.set("date", editDate);
    setLocation(`/search?${p.toString()}`);
  };

  const { data, isLoading, error } = trpc.search.searchVehicles.useQuery(
    { from, to, date, passengers, vehicleType: vehicleType === "all" ? undefined : vehicleType },
    { enabled: !!from && !!to && !!date }
  );

  const vehicleTypeLabels: Record<string, string> = {
    sedan: t.search.sedan, van: t.search.van, minibus: t.search.minibus,
    bus: t.search.bus, suv: t.search.suv, luxury: t.search.luxury,
  };

  const sortedResults = useMemo(() => {
    if (!data?.results) return [];
    let filtered = [...data.results];
    if (filterType !== "all") filtered = filtered.filter(r => r.vehicleType === filterType);
    if (sortBy === "price")    filtered.sort((a, b) => a.totalPrice - b.totalPrice);
    else if (sortBy === "rating")   filtered.sort((a, b) => parseFloat(b.companyRating as string || "0") - parseFloat(a.companyRating as string || "0"));
    else if (sortBy === "capacity") filtered.sort((a, b) => b.vehicleCapacity - a.vehicleCapacity);
    return filtered;
  }, [data, sortBy, filterType]);

  const getSharedPrice = (totalPrice: number, capacity: number) =>
    Math.round(totalPrice / Math.max(capacity, 1));

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <div className="container py-8 flex-1">

        {/* ── Editable Search Bar ── */}
        <Card className="mb-6 border-primary/10">
          <CardContent className="p-4">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
              <PlacesAutocomplete
                value={editFrom} onChange={setEditFrom}
                placeholder={t.search.departure}
                className="h-10 bg-muted/50 border-0"
              />
              <PlacesAutocomplete
                value={editTo} onChange={setEditTo}
                placeholder={t.search.destination}
                className="h-10 bg-muted/50 border-0"
              />
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input type="date" value={editDate} onChange={e => setEditDate(e.target.value)} className="pl-10 h-10 bg-muted/50 border-0" />
              </div>
              <Button onClick={handleNewSearch} className="h-10 bg-primary hover:bg-primary/90">
                <Search className="h-4 w-4 mr-2" />{t.search.searchBtn}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* ── Header ── */}
        <div className="mb-6">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2 flex-wrap">
            {isShared ? (
              <Badge className="bg-secondary/10 text-secondary border-secondary/20 mr-1">
                <UserPlus className="h-3 w-3 mr-1" />{t.results.sharedTransfer}
              </Badge>
            ) : (
              <Badge className="bg-primary/10 text-primary border-primary/20 mr-1">
                <Bus className="h-3 w-3 mr-1" />{t.results.privateTransfer}
              </Badge>
            )}
            <MapPin className="h-4 w-4 text-primary" />
            <span className="font-medium">{from}</span>
            <ArrowRight className="h-3 w-3" />
            <span className="font-medium">{to}</span>
            <span className="mx-1">·</span>
            <span>{date}</span>
            <span className="mx-1">·</span>
            <span>{passengers} {passengers === 1 ? t.search.passenger : t.search.passengersPlural}</span>
          </div>
          <h1 className="font-heading text-2xl md:text-3xl font-bold">
            {isLoading
              ? t.results.searching
              : `${sortedResults.length} ${sortedResults.length === 1 ? t.results.resultFound : t.results.resultsFound}`}
          </h1>
          {data && (
            <p className="text-muted-foreground mt-1 text-sm">
              {Math.round(data.distance)} {t.common.km} · {data.duration}
            </p>
          )}
        </div>

        {/* ── Shared/Private Banner ── */}
        {isShared ? (
          <div className="bg-secondary/10 border border-secondary/20 rounded-xl p-4 mb-6 flex items-center gap-3 flex-wrap">
            <div className="h-10 w-10 rounded-xl bg-secondary/20 flex items-center justify-center shrink-0">
              <Wallet className="h-5 w-5 text-secondary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-secondary">{t.results.sharedModeActive}</p>
              <p className="text-xs text-muted-foreground">{t.results.sharedModeDesc}</p>
            </div>
            <Button variant="outline" size="sm" className="shrink-0 border-secondary/30 text-secondary hover:bg-secondary/5"
              onClick={() => { const p = new URLSearchParams(search); p.delete("shared"); setLocation(`/search?${p.toString()}`); }}>
              <Bus className="h-3.5 w-3.5 mr-1.5" />{t.results.switchToPrivate}
            </Button>
          </div>
        ) : (
          <div className="bg-primary/5 border border-primary/10 rounded-xl p-4 mb-6 flex items-center gap-3 flex-wrap">
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
              <UserPlus className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground">{t.results.saveWithShared}</p>
              <p className="text-xs text-muted-foreground">{t.results.saveWithSharedDesc}</p>
            </div>
            <Button variant="outline" size="sm" className="shrink-0 border-secondary/30 text-secondary hover:bg-secondary/5"
              onClick={() => { const p = new URLSearchParams(search); p.set("shared", "true"); setLocation(`/search?${p.toString()}`); }}>
              <UserPlus className="h-3.5 w-3.5 mr-1.5" />{t.results.switchToShared}
            </Button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

          {/* ── Filters ── */}
          <div className="lg:col-span-1">
            <Card className="sticky top-20">
              <CardContent className="p-5 space-y-5">
                <div className="flex items-center gap-2 mb-2">
                  <SlidersHorizontal className="h-4 w-4 text-primary" />
                  <h3 className="font-semibold text-sm">{t.results.filters}</h3>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-muted-foreground">{t.results.sortBy}</label>
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="price">{t.results.priceAsc}</SelectItem>
                      <SelectItem value="rating">{t.results.bestRating}</SelectItem>
                      <SelectItem value="capacity">{t.results.capacity}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-muted-foreground">{t.results.vehicleType}</label>
                  <Select value={filterType} onValueChange={setFilterType}>
                    <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t.results.all}</SelectItem>
                      <SelectItem value="sedan">{t.search.sedan}</SelectItem>
                      <SelectItem value="van">{t.search.van}</SelectItem>
                      <SelectItem value="minibus">{t.search.minibus}</SelectItem>
                      <SelectItem value="bus">{t.search.bus}</SelectItem>
                      <SelectItem value="suv">{t.search.suv}</SelectItem>
                      <SelectItem value="luxury">{t.search.luxury}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button variant="outline" className="w-full" onClick={() => setLocation("/")}>
                  {t.results.modifySearch}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* ── Results ── */}
          <div className="lg:col-span-3 space-y-4">

            {/* Loading skeletons */}
            {isLoading && [1,2,3].map(i => (
              <Card key={i}>
                <CardContent className="p-0">
                  <div className="flex gap-0">
                    <Skeleton className="h-48 w-48 rounded-l-xl shrink-0" />
                    <div className="p-5 flex-1 space-y-3">
                      <Skeleton className="h-5 w-48" />
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-4 w-64" />
                      <Skeleton className="h-10 w-32 ml-auto" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {/* Error */}
            {error && (
              <Card className="border-destructive/30">
                <CardContent className="p-8 text-center">
                  <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-3" />
                  <h3 className="font-semibold text-lg mb-1">{t.results.searchError}</h3>
                  <p className="text-muted-foreground text-sm">{t.results.searchErrorDesc}</p>
                </CardContent>
              </Card>
            )}

            {/* No results */}
            {!isLoading && !error && sortedResults.length === 0 && (
              <Card>
                <CardContent className="p-12 text-center">
                  <Bus className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
                  <h3 className="font-heading text-xl font-semibold mb-2">{t.results.noResults}</h3>
                  <p className="text-muted-foreground mb-2">{t.results.noResultsDesc}</p>
                  <p className="text-sm text-muted-foreground mb-6">
                    {lang === "en"
                      ? "Try different dates or nearby cities."
                      : "Essayez d'autres dates ou villes proches."}
                  </p>
                  <Button onClick={() => setLocation("/")}>{t.results.modifySearch}</Button>
                </CardContent>
              </Card>
            )}

            {/* Result cards */}
            {sortedResults.map((result, i) => {
              const sharedPrice  = getSharedPrice(result.totalPrice, result.vehicleCapacity);
              const displayPrice = isShared ? sharedPrice * passengers : result.totalPrice;
              const rating       = parseFloat(result.companyRating as string || "0");
              const photo        = (result as any).vehicleImage || FALLBACK_PHOTOS[result.vehicleType] || FALLBACK_PHOTOS.van;

              return (
                <Card
                  key={i}
                  className={`group overflow-hidden hover:shadow-xl transition-all duration-300 ${
                    isShared
                      ? "hover:shadow-secondary/10 hover:border-secondary/30"
                      : "hover:shadow-primary/10 hover:border-primary/30"
                  }`}
                >
                  <CardContent className="p-0">
                    <div className="flex flex-col sm:flex-row">

                      {/* ── Vehicle Photo ── */}
                      <div className="relative sm:w-48 h-44 sm:h-auto shrink-0 overflow-hidden">
                        <img
                          src={photo}
                          alt={result.vehicleName}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          onError={e => {
                            (e.target as HTMLImageElement).src = FALLBACK_PHOTOS[result.vehicleType] || FALLBACK_PHOTOS.van;
                          }}
                        />
                        {/* Vehicle type badge over photo */}
                        <div className="absolute top-2 left-2">
                          <Badge className={`text-[10px] backdrop-blur-sm ${isShared ? "bg-secondary/80 text-white border-0" : "bg-primary/80 text-white border-0"}`}>
                            {vehicleTypeLabels[result.vehicleType] || result.vehicleType}
                          </Badge>
                        </div>
                      </div>

                      {/* ── Info ── */}
                      <div className="flex flex-col sm:flex-row flex-1 p-5 gap-4">
                        <div className="flex-1 min-w-0">

                          {/* Name + company */}
                          <div className="flex items-start justify-between gap-2 mb-1">
                            <div>
                              <h3 className="font-semibold text-base leading-tight">{result.vehicleName}</h3>
                              <p className="text-sm text-muted-foreground mt-0.5">
                                {result.companyName}
                                {(result as any).companyCity && ` · ${(result as any).companyCity}`}
                              </p>
                            </div>
                            {/* Verified badge */}
                            <Badge variant="outline" className="text-[10px] text-green-600 border-green-200 bg-green-50 shrink-0 flex items-center gap-1">
                              <CheckCircle className="h-2.5 w-2.5" />
                              {lang === "en" ? "Verified" : "Vérifié"}
                            </Badge>
                          </div>

                          {/* Stars */}
                          <div className="mb-2">
                            <Stars rating={rating} />
                          </div>

                          {/* Specs row */}
                          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Users className="h-3 w-3" />
                              {result.vehicleCapacity} {t.results.seats}
                            </span>
                            <span className="flex items-center gap-1">
                              <Ruler className="h-3 w-3" />
                              {Math.round(result.distance)} {t.common.km}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {result.duration}
                            </span>
                            <span className="flex items-center gap-1">
                              <Shield className="h-3 w-3 text-green-500" />
                              {lang === "en" ? "Fixed price" : "Prix fixe"}
                            </span>
                          </div>

                          {/* Feature badges */}
                          <FeatureBadges features={(result as any).features} />

                          {isShared && (
                            <Badge className="mt-2 bg-secondary/10 text-secondary border-secondary/20 text-[10px]">
                              <UserPlus className="h-2.5 w-2.5 mr-0.5" />{t.results.sharedTransfer}
                            </Badge>
                          )}
                        </div>

                        {/* ── Price + Book ── */}
                        <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-3 sm:min-w-[130px]">
                          <div className="text-right">
                            {isShared ? (
                              <>
                                <p className={`font-heading text-2xl font-bold text-secondary`}>
                                  {Math.round(displayPrice)}
                                  <span className="text-sm font-normal text-muted-foreground ml-1">{t.common.mad}</span>
                                </p>
                                <p className="text-[11px] text-secondary/70">
                                  {sharedPrice} {t.common.mad}/{t.results.perSeat} × {passengers}
                                </p>
                                <p className="text-[10px] text-muted-foreground line-through">
                                  {Math.round(result.totalPrice)} {t.common.mad}
                                </p>
                              </>
                            ) : (
                              <>
                                <p className="font-heading text-2xl font-bold text-primary">
                                  {Math.round(result.totalPrice)}
                                  <span className="text-sm font-normal text-muted-foreground ml-1">{t.common.mad}</span>
                                </p>
                                <p className="text-[11px] text-muted-foreground">{t.results.totalPrice}</p>
                                <p className="text-[10px] text-secondary font-medium">
                                  {sharedPrice} {t.common.mad}/{t.results.perSeat} {t.results.sharedPrice}
                                </p>
                              </>
                            )}
                          </div>

                          <Button
                            className={`shadow-md whitespace-nowrap w-full sm:w-auto ${
                              isShared
                                ? "bg-secondary hover:bg-secondary/90 shadow-secondary/20"
                                : "bg-primary hover:bg-primary/90 shadow-primary/20"
                            }`}
                            onClick={() => {
                              const bp = isShared ? displayPrice : result.totalPrice;
                              const bb = isShared ? (displayPrice * 0.875) : result.basePrice;
                              const bc = isShared ? (displayPrice * 0.125) : result.commission;
                              const be = isShared ? (displayPrice * 0.875) : result.companyEarning;
                              setLocation(
                                `/booking/${result.routeId}/${result.vehicleId}?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&date=${date}&passengers=${passengers}&price=${bp}&base=${bb}&commission=${bc}&earning=${be}&companyId=${result.companyId}&distance=${result.distance}&duration=${encodeURIComponent(result.duration)}&companyName=${encodeURIComponent(result.companyName)}&vehicleName=${encodeURIComponent(result.vehicleName)}&vehicleType=${result.vehicleType}${isShared ? "&shared=true" : ""}`
                              );
                            }}
                          >
                            {t.results.book} <ArrowRight className="h-4 w-4 ml-1" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
