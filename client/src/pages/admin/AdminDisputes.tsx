import { useLanguage } from "@/contexts/LanguageContext";
import Navbar from "@/components/Navbar";
import AdminSidebar from "@/components/AdminSidebar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

const statusColors: Record<string, string> = { open: "bg-red-100 text-red-800", investigating: "bg-yellow-100 text-yellow-800", resolved: "bg-green-100 text-green-800", closed: "bg-gray-100 text-gray-800" };

export default function AdminDisputes() {
  const { t, lang } = useLanguage();
  const { data: disputes, isLoading } = trpc.admin.allDisputes.useQuery();
  const utils = trpc.useUtils();
  const resolve = trpc.admin.resolveDispute.useMutation({
    onSuccess: () => { toast.success(lang === "en" ? "Dispute updated" : "Litige mis à jour"); utils.admin.allDisputes.invalidate(); },
    onError: (e) => toast.error(e.message),
  });
  const [resolutions, setResolutions] = useState<Record<number, string>>({});

  return (
    <div className="min-h-screen bg-background"><Navbar />
      <div className="flex"><AdminSidebar />
        <main className="flex-1 p-6 lg:p-8">
          <div className="mb-8"><h1 className="font-heading text-2xl font-bold">{t.admin.disputes}</h1><p className="text-muted-foreground text-sm mt-1">{disputes?.length || 0} {t.admin.disputes.toLowerCase()}</p></div>
          {isLoading && <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-28 w-full" />)}</div>}
          {(!disputes || disputes.length === 0) && !isLoading && (
            <Card><CardContent className="p-12 text-center"><AlertTriangle className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" /><p className="text-muted-foreground">{lang === "en" ? "No active disputes" : "Aucun litige en cours"}</p></CardContent></Card>
          )}
          <div className="space-y-4">
            {disputes?.map((d: any) => (
              <Card key={d.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2"><Badge className={statusColors[d.status]}>{d.status}</Badge><span className="text-xs text-muted-foreground">{lang === "en" ? "Booking" : "Réservation"} #{d.bookingId}</span></div>
                      <p className="text-sm font-medium">{d.issue}</p>
                      <p className="text-xs text-muted-foreground">{lang === "en" ? "Reported by user" : "Signalé par utilisateur"} #{d.raisedBy} · {new Date(d.createdAt).toLocaleDateString(lang === "en" ? "en-US" : "fr-FR")}</p>
                      {d.resolution && <p className="text-xs text-green-600 bg-green-50 p-2 rounded-lg mt-2">{lang === "en" ? "Resolution" : "Résolution"}: {d.resolution}</p>}
                    </div>
                  </div>
                  {d.status !== "closed" && (
                    <div className="flex gap-2 mt-3 pt-3 border-t">
                      <Input placeholder={lang === "en" ? "Resolution..." : "Résolution..."} value={resolutions[d.id] || ""} onChange={e => setResolutions(p => ({ ...p, [d.id]: e.target.value }))} className="flex-1" />
                      <Button size="sm" variant="outline" onClick={() => resolve.mutate({ id: d.id, status: "investigating" })}>{lang === "en" ? "Investigate" : "Enquêter"}</Button>
                      <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => resolve.mutate({ id: d.id, status: "resolved", resolution: resolutions[d.id] || (lang === "en" ? "Resolved" : "Résolu") })}><CheckCircle2 className="h-4 w-4 mr-1" /> {lang === "en" ? "Resolve" : "Résoudre"}</Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
