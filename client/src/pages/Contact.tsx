import { useLanguage } from "@/contexts/LanguageContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function Contact() {
  const { t } = useLanguage();
  const [sending, setSending] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setTimeout(() => {
      setSending(false);
      toast.success(t.contactPage.success);
    }, 1500);
  };

  const contactInfo = [
    { icon: MapPin, title: t.contactPage.officeTitle, value: t.contactPage.officeAddress },
    { icon: Phone, title: t.contactPage.phoneTitle, value: t.footer.phone },
    { icon: Mail, title: t.contactPage.emailTitle, value: t.footer.email },
    { icon: Clock, title: t.contactPage.hoursTitle, value: t.contactPage.hours },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <section className="bg-gradient-to-br from-primary/5 via-background to-secondary/5 py-20">
        <div className="container text-center">
          <h1 className="font-heading text-4xl lg:text-5xl font-bold text-foreground mb-4">{t.contactPage.title}</h1>
          <p className="text-lg text-muted-foreground">{t.contactPage.subtitle}</p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 max-w-5xl mx-auto">
            {/* Form */}
            <Card className="border-border/50 shadow-lg">
              <CardHeader>
                <CardTitle className="font-heading">{t.contactPage.formTitle}</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>{t.contactPage.name}</Label>
                      <Input required placeholder={t.contactPage.name} className="bg-muted/50 border-0" />
                    </div>
                    <div className="space-y-2">
                      <Label>{t.contactPage.email}</Label>
                      <Input type="email" required placeholder={t.contactPage.email} className="bg-muted/50 border-0" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>{t.contactPage.subject}</Label>
                    <Input required placeholder={t.contactPage.subject} className="bg-muted/50 border-0" />
                  </div>
                  <div className="space-y-2">
                    <Label>{t.contactPage.message}</Label>
                    <textarea required placeholder={t.contactPage.message} rows={5}
                      className="w-full rounded-lg bg-muted/50 border-0 px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary" />
                  </div>
                  <Button type="submit" className="w-full bg-primary hover:bg-primary/90" disabled={sending}>
                    {sending ? t.contactPage.sending : t.contactPage.send}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Info */}
            <div className="space-y-6">
              <h3 className="font-heading text-xl font-bold text-foreground">{t.contactPage.info}</h3>
              <div className="space-y-4">
                {contactInfo.map((c, i) => (
                  <div key={i} className="flex items-start gap-4 p-4 rounded-xl bg-muted/30">
                    <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <c.icon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground text-sm">{c.title}</p>
                      <p className="text-sm text-muted-foreground">{c.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
