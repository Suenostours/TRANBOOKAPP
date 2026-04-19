import { useLanguage } from "@/contexts/LanguageContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, ArrowRight, Calendar, Clock, User, Phone, Mail, Truck, Building2, Star, ArrowLeft, AlertTriangle, Navigation, Plane, MessageSquare } from "lucide-react";
import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { MapView } from "@/components/Map";
import { useCallback, useState } from "react";

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800", confirmed: "bg-blue-100 text-blue-800",
  assigned: "bg-purple-100 text-purple-800", in_progress: "bg-orange-100 text-orange-800",
  completed: "bg-green-100 text-green-800", cancelled: "bg-red-100 text-red-800",
  refunded: "bg-gray-100 text-gray-800", no_show: "bg-red-50 text-red-700",
};

export default function BookingDetail() {
  const { t, lang } = useLanguage();
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { data: booking, isLoading } = trpc.booking.getById.useQuery({ id: parseInt(id) });
  const utils = trpc.useUtils();
  const [mapError, setMapError] = useState(false);

  const getStatusLabel = (status: string) => (t.status as Record<string, string>)[status] || status;

  const cancelBooking = trpc.booking.updateStatus.useMutation({
    onSuccess: () => { toast.success(lang === "en" ? "Booking cancelled" : "Réservation annulée"); utils.booking.getById.invalidate({ id: parseInt(id) }); },
    onError: (e) => toast.error(e.message),
  });

  const createDispute = trpc.admin.createDispute.useMutation({
    onSuccess: () => toast.success(lang === "en" ? "Dispute created" : "Litige créé"),
    onError: (e) => toast.error(e.message),
  });

  const handleMapReady = useCallback((map: google.maps.Map) => {
    if (!booking) return;
    try {
      const directionsService = new google.maps.DirectionsService();
      const directionsRenderer = new google.maps.DirectionsRenderer({
        map, suppressMarkers: false,
        polylineOptions: { strokeColor: "#6C4EFF", strokeWeight: 4, strokeOpacity: 0.8 },
      });
      directionsService.route({
        origin: booking.pickup, destination: booking.dropoff, travelMode: google.maps.TravelMode.DRIVING,
      }, (result, status) => {
        if (status === google.maps.DirectionsStatus.OK && result) directionsRenderer.setDirections(result);
        else setMapError(true);
      });
    } catch { setMapError(true); }
  }, [booking]);

  if (isLoading) return <div className="min-h-screen flex flex-col bg-background"><Navbar /><div className="container py-8 flex-1"><Skeleton className="h-64 w-full" /></div><Footer /></div>;
  if (!booking) return <div className="min-h-screen flex flex-col bg-background"><Navbar /><div className="container py-16 text-center flex-1"><p>{t.common.error}</p></div><Footer /></div>;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <div className="container py-8 flex-1">
        <Button variant="ghost" className="mb-4" onClick={() => setLocation("/dashboard")}><ArrowLeft className="h-4 w-4 mr-2" />{t.common.back}</Button>

        <div className="flex items-center gap-3 mb-8">
          <h1 className="font-heading text-2xl font-bold">{t.bookingDetail.title} #{booking.id}</h1>
          <Badge className={statusColors[booking.status]}>{getStatusLabel(booking.status)}</Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 overflow-hidden">
            <CardHeader><CardTitle className="flex items-center gap-2"><Navigation className="h-5 w-5 text-primary" />{t.bookingDetail.tripMap}</CardTitle></CardHeader>
            <CardContent className="p-0">
              {!mapError ? (
                <div className="h-[400px] w-full"><MapView onMapReady={handleMapReady} /></div>
              ) : (
                <div className="h-[400px] w-full flex items-center justify-center bg-muted/30">
                  <div className="text-center text-muted-foreground">
                    <MapPin className="h-12 w-12 mx-auto mb-3 opacity-30" />
                    <p className="font-medium">{booking.pickup} → {booking.dropoff}</p>
                  </div>
                </div>
              )}
              <div className="p-4 bg-muted/30 border-t flex items-center justify-between text-sm flex-wrap gap-2">
                <div className="flex items-center gap-2"><div className="h-3 w-3 rounded-full bg-green-500" /><span className="font-medium">{booking.pickup}</span></div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
                <div className="flex items-center gap-2"><div className="h-3 w-3 rounded-full bg-red-500" /><span className="font-medium">{booking.dropoff}</span></div>
                {booking.distance && <span className="text-muted-foreground ml-4">{Math.round(parseFloat(booking.distance as string))} {t.common.km}</span>}
                {booking.duration && <span className="text-muted-foreground">· {booking.duration}</span>}
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <Card>
              <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><User className="h-4 w-4 text-primary" />{t.bookingDetail.passengerInfo}</CardTitle></CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex items-center gap-2"><User className="h-4 w-4 text-muted-foreground" />{booking.passengerName}</div>
                <div className="flex items-center gap-2"><Phone className="h-4 w-4 text-muted-foreground" />{booking.passengerPhone}</div>
                {booking.passengerEmail && <div className="flex items-center gap-2"><Mail className="h-4 w-4 text-muted-foreground" />{booking.passengerEmail}</div>}
                {booking.flightNumber && <div className="flex items-center gap-2"><Plane className="h-4 w-4 text-muted-foreground" />{lang === "en" ? "Flight" : "Vol"}: {booking.flightNumber}</div>}
                {booking.specialRequests && <div className="flex items-center gap-2"><MessageSquare className="h-4 w-4 text-muted-foreground" />{booking.specialRequests}</div>}
                {booking.notes && <div className="mt-2 p-3 bg-muted/50 rounded-lg text-xs">{booking.notes}</div>}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3"><CardTitle className="text-base">{t.bookingDetail.priceBreakdown}</CardTitle></CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">{t.bookingDetail.total}</span><span className="font-heading text-xl font-bold text-primary">{Math.round(parseFloat(booking.totalPrice as string || "0"))} {t.common.mad}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">{t.booking.passengersLabel}</span><span className="font-semibold">{booking.passengers}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">{t.booking.vehicle}</span><span className="font-semibold">{booking.vehicleType || "-"}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">{t.booking.dateLabel}</span><span className="font-semibold">{booking.date}</span></div>
              </CardContent>
            </Card>

            {booking.company && (
              <Card>
                <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><Building2 className="h-4 w-4 text-primary" />{t.booking.company}</CardTitle></CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <p className="font-medium">{(booking.company as any).name}</p>
                  <p className="text-muted-foreground">{(booking.company as any).city}</p>
                  {(booking.company as any).rating && <div className="flex items-center gap-1"><Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />{parseFloat((booking.company as any).rating).toFixed(1)}</div>}
                </CardContent>
              </Card>
            )}

            {booking.driver && (
              <Card>
                <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><Truck className="h-4 w-4 text-primary" />{t.bookingDetail.driverInfo}</CardTitle></CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <p className="font-medium">{(booking.driver as any).name}</p>
                  {(booking.driver as any).phone && <p className="text-muted-foreground">{(booking.driver as any).phone}</p>}
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        <div className="flex gap-3 mt-6 flex-wrap">
          {booking.status === "completed" && (
            <Button onClick={() => setLocation(`/review/${booking.id}`)} className="bg-yellow-500 hover:bg-yellow-600">
              <Star className="h-4 w-4 mr-2" />{t.dashboard.leaveReview}
            </Button>
          )}
          {["pending", "confirmed"].includes(booking.status) && (
            <Button variant="outline" className="border-destructive text-destructive hover:bg-destructive/5"
              onClick={() => cancelBooking.mutate({ id: booking.id, status: "cancelled" })}>
              {t.bookingDetail.cancelBooking}
            </Button>
          )}
          <Button variant="outline" onClick={() => createDispute.mutate({ bookingId: booking.id, issue: lang === "en" ? "Issue with this booking" : "Problème avec cette réservation" })}>
            <AlertTriangle className="h-4 w-4 mr-2" />{lang === "en" ? "Report Issue" : "Signaler un problème"}
          </Button>
        </div>
      </div>
      <Footer />
    </div>
  );
}
