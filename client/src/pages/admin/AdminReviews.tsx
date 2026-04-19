import { useLanguage } from "@/contexts/LanguageContext";
import Navbar from "@/components/Navbar";
import AdminSidebar from "@/components/AdminSidebar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, Flag, Trash2, MessageSquare } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminReviews() {
  const { t, lang } = useLanguage();
  const { data: reviews, isLoading } = trpc.admin.allReviews.useQuery();
  const utils = trpc.useUtils();
  const flag = trpc.review.updateStatus.useMutation({ onSuccess: () => { toast.success(lang === "en" ? "Review flagged" : "Avis signalé"); utils.admin.allReviews.invalidate(); } });
  const del = trpc.admin.deleteReview.useMutation({ onSuccess: () => { toast.success(lang === "en" ? "Review deleted" : "Avis supprimé"); utils.admin.allReviews.invalidate(); } });

  return (
    <div className="min-h-screen bg-background"><Navbar />
      <div className="flex"><AdminSidebar />
        <main className="flex-1 p-6 lg:p-8">
          <div className="mb-8"><h1 className="font-heading text-2xl font-bold">{t.admin.reviews}</h1><p className="text-muted-foreground text-sm mt-1">{reviews?.length || 0} {lang === "en" ? "total reviews" : "avis au total"}</p></div>
          {isLoading && <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-24 w-full" />)}</div>}
          <div className="space-y-3">
            {reviews?.map((r: any) => (
              <Card key={r.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-2">
                        <div className="flex">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`h-4 w-4 ${i < r.rating ? "text-yellow-500 fill-yellow-500" : "text-gray-200"}`} />)}</div>
                        <Badge variant="outline" className="text-[10px]">{lang === "en" ? "Booking" : "Réservation"} #{r.bookingId}</Badge>
                        {r.status === "flagged" && <Badge className="bg-red-100 text-red-800 text-[10px]">{lang === "en" ? "Flagged" : "Signalé"}</Badge>}
                      </div>
                      {r.comment && <p className="text-sm text-muted-foreground">{r.comment}</p>}
                      <p className="text-xs text-muted-foreground">{lang === "en" ? "Customer" : "Client"} #{r.customerId} · {new Date(r.createdAt).toLocaleDateString(lang === "en" ? "en-US" : "fr-FR")}</p>
                    </div>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm" onClick={() => flag.mutate({ id: r.id, status: "flagged" })}><Flag className="h-4 w-4 text-yellow-600" /></Button>
                      <Button variant="ghost" size="sm" onClick={() => del.mutate({ id: r.id })}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          {!isLoading && (!reviews || reviews.length === 0) && (
            <Card><CardContent className="p-12 text-center"><MessageSquare className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" /><p className="text-muted-foreground">{lang === "en" ? "No reviews yet" : "Aucun avis pour le moment"}</p></CardContent></Card>
          )}
        </main>
      </div>
    </div>
  );
}
