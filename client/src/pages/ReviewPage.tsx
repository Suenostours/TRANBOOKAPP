import { useLanguage } from "@/contexts/LanguageContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Star, ArrowLeft } from "lucide-react";
import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function ReviewPage() {
  const { t, lang } = useLanguage();
  const { bookingId } = useParams<{ bookingId: string }>();
  const [, setLocation] = useLocation();
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");

  const ratingLabels = lang === "en"
    ? { 1: "Poor", 2: "Fair", 3: "Good", 4: "Very Good", 5: "Excellent", 0: "Click to rate" }
    : { 1: "Mauvais", 2: "Moyen", 3: "Bien", 4: "Très bien", 5: "Excellent", 0: "Cliquez pour noter" };

  const createReview = trpc.review.create.useMutation({
    onSuccess: () => { toast.success(t.review.thankYou); setLocation("/dashboard"); },
    onError: (e) => toast.error(e.message),
  });

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <div className="container py-8 flex-1">
        <Button variant="ghost" className="mb-4" onClick={() => setLocation("/dashboard")}><ArrowLeft className="h-4 w-4 mr-2" />{t.common.back}</Button>
        <div className="max-w-lg mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="text-center">{t.review.title}</CardTitle>
              <p className="text-center text-sm text-muted-foreground">{t.review.subtitle}</p>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex justify-center gap-2">
                {[1,2,3,4,5].map(s => (
                  <button key={s} onMouseEnter={() => setHover(s)} onMouseLeave={() => setHover(0)} onClick={() => setRating(s)} className="transition-transform hover:scale-110">
                    <Star className={`h-10 w-10 ${(hover || rating) >= s ? "text-yellow-500 fill-yellow-500" : "text-gray-300"}`} />
                  </button>
                ))}
              </div>
              <p className="text-center text-sm text-muted-foreground">{ratingLabels[rating as keyof typeof ratingLabels]}</p>
              <Textarea value={comment} onChange={e => setComment(e.target.value)} placeholder={t.review.commentPlaceholder} rows={4} />
              <Button onClick={() => createReview.mutate({ bookingId: parseInt(bookingId), rating, comment: comment || undefined })}
                disabled={!rating || createReview.isPending} className="w-full bg-primary hover:bg-primary/90">
                {createReview.isPending ? t.review.submitting : t.review.submit}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
      <Footer />
    </div>
  );
}
