import { useLanguage } from "@/contexts/LanguageContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { MapPin, ArrowRight, Calendar, Clock, Star, Eye, Bus, UserPlus, Search, Wallet } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Skeleton } from "@/components/ui/skeleton";

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800", confirmed: "bg-blue-100 text-blue-800",
  assigned: "bg-purple-100 text-purple-800", in_progress: "bg-orange-100 text-orange-800",
  completed: "bg-green-100 text-green-800", cancelled: "bg-red-100 text-red-800",
  refunded: "bg-gray-100 text-gray-800", no_show: "bg-red-50 text-red-700",
};

export default function CustomerDashboard() {
  const { t } = useLanguage();
  const { user, isAuthenticated, loading } = useAuth();
  const [, setLocation] = useLocation();
  const { data: bookings, isLoading } = trpc.booking.myBookings.useQuery(undefined, { enabled: isAuthenticated });

  if (loading) return <div className="min-h-screen flex flex-col bg-background"><Navbar /><div className="container py-8 flex-1"><Skeleton className="h-64 w-full" /></div><Footer /></div>;
  if (!isAuthenticated) { window.location.href = getLoginUrl(); return null; }

  const upcoming = bookings?.filter((b: any) => ["pending", "confirmed", "assigned", "in_progress"].includes(b.status)) || [];
  const past = bookings?.filter((b: any) => ["completed", "cancelled", "refunded", "no_show"].includes(b.status)) || [];

  const getStatusLabel = (status: string) => (t.status as Record<string, string>)[status] || status;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <div className="container py-8 flex-1">
        <div className="mb-8">
          <h1 className="font-heading text-2xl md:text-3xl font-bold">{t.dashboard.title}</h1>
          <p className="text-muted-foreground mt-1">{user?.name || ""}</p>
        </div>

        {/* Quick Booking Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <Card className="group hover:shadow-lg hover:shadow-primary/10 transition-all cursor-pointer border-primary/20 hover:border-primary/40" onClick={() => setLocation("/")}>
            <CardContent className="p-6 flex items-center gap-5">
              <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/15 transition-colors"><Bus className="h-7 w-7 text-primary" /></div>
              <div className="flex-1">
                <h3 className="font-heading text-lg font-semibold mb-0.5">{t.dashboard.bookPrivate}</h3>
                <p className="text-sm text-muted-foreground">{t.dashboard.bookPrivateDesc}</p>
              </div>
              <Button size="sm" className="bg-primary hover:bg-primary/90 shadow-md shadow-primary/20 shrink-0"><Search className="h-4 w-4 mr-1.5" />{t.search.searchBtn}</Button>
            </CardContent>
          </Card>
          <Card className="group hover:shadow-lg hover:shadow-secondary/10 transition-all cursor-pointer border-secondary/20 hover:border-secondary/40" onClick={() => setLocation("/?shared=true")}>
            <CardContent className="p-6 flex items-center gap-5">
              <div className="h-14 w-14 rounded-2xl bg-secondary/10 flex items-center justify-center shrink-0 group-hover:bg-secondary/15 transition-colors"><UserPlus className="h-7 w-7 text-secondary" /></div>
              <div className="flex-1">
                <h3 className="font-heading text-lg font-semibold mb-0.5">{t.dashboard.bookShared}</h3>
                <p className="text-sm text-muted-foreground flex items-center gap-1"><Wallet className="h-3.5 w-3.5 text-secondary" />{t.dashboard.bookSharedDesc}</p>
              </div>
              <Button size="sm" className="bg-secondary hover:bg-secondary/90 shadow-md shadow-secondary/20 shrink-0"><Search className="h-4 w-4 mr-1.5" />{t.search.searchBtn}</Button>
            </CardContent>
          </Card>
        </div>

        {/* Bookings Tabs */}
        <Tabs defaultValue="upcoming" className="space-y-6">
          <TabsList className="bg-muted/50">
            <TabsTrigger value="upcoming">{t.dashboard.upcoming} ({upcoming.length})</TabsTrigger>
            <TabsTrigger value="past">{t.dashboard.past} ({past.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="upcoming" className="space-y-4">
            {isLoading && [1,2].map(i => <Card key={i}><CardContent className="p-6"><Skeleton className="h-20 w-full" /></CardContent></Card>)}
            {!isLoading && upcoming.length === 0 && (
              <Card><CardContent className="p-12 text-center">
                <Bus className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
                <h3 className="font-semibold mb-1">{t.dashboard.noBookings}</h3>
                <p className="text-sm text-muted-foreground mb-4">{t.dashboard.noBookingsDesc}</p>
                <div className="flex items-center justify-center gap-3">
                  <Button onClick={() => setLocation("/")} className="bg-primary"><Bus className="h-4 w-4 mr-1.5" />{t.dashboard.bookPrivate}</Button>
                  <Button onClick={() => setLocation("/?shared=true")} className="bg-secondary hover:bg-secondary/90"><UserPlus className="h-4 w-4 mr-1.5" />{t.dashboard.bookShared}</Button>
                </div>
              </CardContent></Card>
            )}
            {upcoming.map((b: any) => (
              <Card key={b.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => setLocation(`/booking-detail/${b.id}`)}>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge className={statusColors[b.status]}>{getStatusLabel(b.status)}</Badge>
                        {b.bookingType === "shared" && <Badge className="bg-secondary/10 text-secondary border-secondary/20"><UserPlus className="h-3 w-3 mr-1" />{t.results.sharedTransfer}</Badge>}
                        <span className="text-xs text-muted-foreground">#{b.id}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm font-medium"><MapPin className="h-4 w-4 text-primary" />{b.pickup} <ArrowRight className="h-3 w-3" /> {b.dropoff}</div>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{b.date}</span>
                        {b.time && <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{b.time}</span>}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-heading text-xl font-bold text-primary">{Math.round(parseFloat(b.totalPrice || "0"))} {t.common.mad}</p>
                      <Button variant="ghost" size="sm" className="mt-1"><Eye className="h-4 w-4 mr-1" />{t.dashboard.viewDetails}</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="past" className="space-y-4">
            {past.length === 0 && <Card><CardContent className="p-12 text-center"><p className="text-muted-foreground">{t.dashboard.noBookings}</p></CardContent></Card>}
            {past.map((b: any) => (
              <Card key={b.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => setLocation(`/booking-detail/${b.id}`)}>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge className={statusColors[b.status]}>{getStatusLabel(b.status)}</Badge>
                        {b.bookingType === "shared" && <Badge className="bg-secondary/10 text-secondary border-secondary/20"><UserPlus className="h-3 w-3 mr-1" />{t.results.sharedTransfer}</Badge>}
                        <span className="text-xs text-muted-foreground">#{b.id}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm font-medium"><MapPin className="h-4 w-4 text-primary" />{b.pickup} <ArrowRight className="h-3 w-3" /> {b.dropoff}</div>
                      <div className="text-xs text-muted-foreground">{b.date}</div>
                    </div>
                    <div className="text-right">
                      <p className="font-heading text-xl font-bold text-primary">{Math.round(parseFloat(b.totalPrice || "0"))} {t.common.mad}</p>
                      {b.status === "completed" && (
                        <Button variant="ghost" size="sm" className="mt-1 text-yellow-600" onClick={(e) => { e.stopPropagation(); setLocation(`/review/${b.id}`); }}>
                          <Star className="h-4 w-4 mr-1" />{t.dashboard.leaveReview}
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>
        </Tabs>
      </div>
      <Footer />
    </div>
  );
}
