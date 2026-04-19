import { useLanguage } from "@/contexts/LanguageContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { CreditCard, Banknote, ArrowRight, Shield, Lock, MapPin, Calendar } from "lucide-react";
import { useState } from "react";
import { useLocation, useParams } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

export default function PaymentPage() {
  const { t, lang } = useLanguage();
  const { bookingId } = useParams<{ bookingId: string }>();
  const [, setLocation] = useLocation();
  const [method, setMethod] = useState<"card" | "cash">("card");
  const [paymentType, setPaymentType] = useState<"full" | "deposit">("full");

  const { data: booking, isLoading } = trpc.booking.getById.useQuery({ id: parseInt(bookingId) });

  const createPayment = trpc.payment.create.useMutation({
    onSuccess: () => {
      toast.success(lang === "en" ? "Payment confirmed!" : "Paiement confirmé !");
      setLocation(`/confirmation/${bookingId}`);
    },
    onError: (err) => {
      toast.error(err.message || t.common.error);
    },
  });

  const handlePay = () => {
    if (!booking) return;
    const amount = paymentType === "deposit" ? parseFloat(booking.totalPrice as string) * 0.3 : parseFloat(booking.totalPrice as string);
    createPayment.mutate({
      bookingId: parseInt(bookingId),
      amount,
      commission: parseFloat(booking.commission as string || "0"),
      companyAmount: parseFloat(booking.companyEarning as string || "0"),
      method,
      paymentType,
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="container py-8 space-y-4 flex-1"><Skeleton className="h-8 w-64" /><Skeleton className="h-64 w-full" /></div>
        <Footer />
      </div>
    );
  }
  if (!booking) return null;

  const total = parseFloat(booking.totalPrice as string || "0");
  const depositAmount = Math.round(total * 0.3);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <div className="container py-8 flex-1">
        <h1 className="font-heading text-2xl md:text-3xl font-bold mb-8">{t.payment.title}</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Payment Method */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg"><CreditCard className="h-5 w-5 text-primary" />{t.payment.paymentMethod}</CardTitle>
              </CardHeader>
              <CardContent>
                <RadioGroup value={method} onValueChange={(v) => setMethod(v as "card" | "cash")} className="space-y-3">
                  <div className="flex items-center space-x-3 p-4 rounded-xl border hover:border-primary/30 transition-colors">
                    <RadioGroupItem value="cash" id="cash" />
                    <Label htmlFor="cash" className="flex items-center gap-3 flex-1 cursor-pointer">
                      <div className="h-10 w-10 rounded-lg bg-secondary/10 flex items-center justify-center"><Banknote className="h-5 w-5 text-secondary" /></div>
                      <div>
                        <p className="font-medium">{t.payment.cashOnPickup}</p>
                        <p className="text-xs text-muted-foreground">{t.payment.cashDesc}</p>
                      </div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3 p-4 rounded-xl border hover:border-primary/30 transition-colors">
                    <RadioGroupItem value="card" id="card" />
                    <Label htmlFor="card" className="flex items-center gap-3 flex-1 cursor-pointer">
                      <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center"><CreditCard className="h-5 w-5 text-primary" /></div>
                      <div>
                        <p className="font-medium">{t.payment.bankTransfer}</p>
                        <p className="text-xs text-muted-foreground">{t.payment.bankDesc}</p>
                      </div>
                    </Label>
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>

            {/* Payment Type */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">{lang === "en" ? "Payment Type" : "Type de paiement"}</CardTitle>
              </CardHeader>
              <CardContent>
                <RadioGroup value={paymentType} onValueChange={(v) => setPaymentType(v as "full" | "deposit")} className="space-y-3">
                  <div className="flex items-center space-x-3 p-4 rounded-xl border hover:border-primary/30 transition-colors">
                    <RadioGroupItem value="full" id="full" />
                    <Label htmlFor="full" className="flex-1 cursor-pointer">
                      <p className="font-medium">{lang === "en" ? "Full Payment" : "Paiement intégral"}</p>
                      <p className="text-xs text-muted-foreground">{lang === "en" ? `Pay ${Math.round(total)} MAD now` : `Payer ${Math.round(total)} MAD maintenant`}</p>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3 p-4 rounded-xl border hover:border-primary/30 transition-colors">
                    <RadioGroupItem value="deposit" id="deposit" />
                    <Label htmlFor="deposit" className="flex-1 cursor-pointer">
                      <p className="font-medium">{lang === "en" ? "Deposit (30%)" : "Acompte (30%)"}</p>
                      <p className="text-xs text-muted-foreground">{lang === "en" ? `Pay ${depositAmount} MAD now, rest to driver` : `Payer ${depositAmount} MAD maintenant, le reste au chauffeur`}</p>
                    </Label>
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>

            <div className="flex items-center gap-2 text-xs text-muted-foreground p-4 bg-muted/50 rounded-xl">
              <Lock className="h-4 w-4 shrink-0" />
              <span>{lang === "en" ? "Your payment information is secure and encrypted." : "Vos informations de paiement sont sécurisées et chiffrées."}</span>
            </div>

            <Button onClick={handlePay} disabled={createPayment.isPending}
              className="w-full h-12 bg-primary hover:bg-primary/90 text-white text-base font-semibold shadow-lg shadow-primary/25">
              <Shield className="h-5 w-5 mr-2" />
              {createPayment.isPending ? t.payment.processing : `${t.payment.confirmPayment} — ${paymentType === "deposit" ? depositAmount : Math.round(total)} ${t.common.mad}`}
            </Button>
          </div>

          {/* Summary */}
          <div>
            <Card className="sticky top-20 shadow-lg shadow-primary/5">
              <CardHeader><CardTitle className="text-lg">{t.booking.summary}</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="h-4 w-4 text-primary" /><span>{booking.pickup}</span><ArrowRight className="h-3 w-3" /><span>{booking.dropoff}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground"><Calendar className="h-4 w-4" /><span>{booking.date}</span></div>
                <div className="border-t pt-3 space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">{t.payment.basePrice}</span><span>{Math.round(parseFloat(booking.basePrice as string || "0"))} {t.common.mad}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">{t.payment.platformFee}</span><span>{lang === "en" ? "Included" : "Inclus"}</span></div>
                </div>
                <div className="border-t pt-3">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold">{t.payment.total}</span>
                    <span className="font-heading text-2xl font-bold text-primary">{Math.round(total)} {t.common.mad}</span>
                  </div>
                  {paymentType === "deposit" && (
                    <div className="flex justify-between items-center mt-2 text-sm">
                      <span className="text-muted-foreground">{lang === "en" ? "Due now" : "À payer maintenant"}</span>
                      <span className="font-semibold text-secondary">{depositAmount} {t.common.mad}</span>
                    </div>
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
