import { useLanguage } from "@/contexts/LanguageContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, MapPin, ArrowRight, Calendar, Clock, Home, Search } from "lucide-react";
import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Skeleton } from "@/components/ui/skeleton";

export default function BookingConfirmation() {
  const { t, lang } = useLanguage();
  const { bookingId } = useParams<{ bookingId: string }>();
  const [, setLocation] = useLocation();
  const { data: booking, isLoading } = trpc.booking.getById.useQuery({ id: parseInt(bookingId) });

  if (isLoading) return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar /><div className="container py-16 flex-1"><Skeleton className="h-64 w-full max-w-lg mx-auto" /></div><Footer />
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <div className="container py-16 flex-1">
        <div className="max-w-lg mx-auto text-center">
          <div className="h-20 w-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="h-10 w-10 text-green-600" />
          </div>
          <h1 className="font-heading text-3xl font-bold mb-2">{t.confirmation.title}</h1>
          <p className="text-muted-foreground mb-8">{t.confirmation.subtitle} — #{bookingId}</p>

          {booking && (
            <Card className="text-left mb-8">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="h-4 w-4 text-primary" />
                  <span className="font-medium">{booking.pickup}</span>
                  <ArrowRight className="h-3 w-3" />
                  <span className="font-medium">{booking.dropoff}</span>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center gap-2"><Calendar className="h-4 w-4 text-muted-foreground" /><span>{booking.date}</span></div>
                  {booking.time && <div className="flex items-center gap-2"><Clock className="h-4 w-4 text-muted-foreground" /><span>{booking.time}</span></div>}
                </div>
                <div className="border-t pt-3 flex justify-between items-center">
                  <span className="text-muted-foreground text-sm">{t.payment.total}</span>
                  <span className="font-heading text-xl font-bold text-primary">{Math.round(parseFloat(booking.totalPrice as string || "0"))} {t.common.mad}</span>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="flex gap-3 justify-center">
            <Button onClick={() => setLocation("/dashboard")} className="bg-primary hover:bg-primary/90">
              <Home className="h-4 w-4 mr-2" />{t.confirmation.viewBooking}
            </Button>
            <Button variant="outline" onClick={() => setLocation("/")}>
              <Search className="h-4 w-4 mr-2" />{lang === "en" ? "New Search" : "Nouvelle recherche"}
            </Button>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
