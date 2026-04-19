import { useLanguage } from "@/contexts/LanguageContext";
import Navbar from "@/components/Navbar";
import AdminSidebar from "@/components/AdminSidebar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Building2, MapPin, Star, Ban, CheckCircle2, Clock, Users } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";

const statusColors: Record<string, string> = {
  active: "bg-green-100 text-green-800",
  pending: "bg-yellow-100 text-yellow-800",
  blocked: "bg-red-100 text-red-800",
  suspended: "bg-orange-100 text-orange-800",
};

export default function AdminCompanies() {
  const { lang } = useLanguage();
  const [filter, setFilter] = useState<"all" | "pending" | "active" | "blocked">("all");
  const { data: companies, isLoading } = trpc.admin.allCompanies.useQuery();
  const utils = trpc.useUtils();

  const approve = trpc.admin.approveCompany.useMutation({
    onSuccess: () => { toast.success(lang === "en" ? "Company approved!" : "Société approuvée !"); utils.admin.allCompanies.invalidate(); }
  });
  const block = trpc.admin.blockCompany.useMutation({
    onSuccess: () => { toast.success(lang === "en" ? "Company blocked" : "Société bloquée"); utils.admin.allCompanies.invalidate(); }
  });
  const unblock = trpc.admin.unblockCompany.useMutation({
    onSuccess: () => { toast.success(lang === "en" ? "Company unblocked" : "Société débloquée"); utils.admin.allCompanies.invalidate(); }
  });

  const filtered = (companies || []).filter((c: any) => filter === "all" || c.status === filter);
  const pendingCount = (companies || []).filter((c: any) => c.status === "pending").length;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex">
        <AdminSidebar />
        <main className="flex-1 p-6 lg:p-8">
          <div className="mb-6">
            <h1 className="font-heading text-2xl font-bold">{lang === "en" ? "Companies" : "Sociétés"}</h1>
            <p className="text-muted-foreground text-sm mt-1">{companies?.length || 0} {lang === "en" ? "registered companies" : "sociétés enregistrées"}</p>
          </div>

          {/* Filter tabs */}
          <div className="flex gap-2 mb-6 flex-wrap">
            {(["all", "pending", "active", "blocked"] as const).map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${
                  filter === f ? "bg-primary text-white shadow-md shadow-primary/20" : "bg-muted hover:bg-muted/80 text-muted-foreground"
                }`}>
                {f === "pending" && pendingCount > 0 && (
                  <span className="h-5 w-5 rounded-full bg-yellow-500 text-white text-[10px] flex items-center justify-center font-bold">{pendingCount}</span>
                )}
                {f === "all" ? (lang === "en" ? "All" : "Tous") :
                 f === "pending" ? (lang === "en" ? "Pending" : "En attente") :
                 f === "active" ? (lang === "en" ? "Active" : "Actives") :
                 (lang === "en" ? "Blocked" : "Bloquées")}
              </button>
            ))}
          </div>

          {/* Pending alert */}
          {pendingCount > 0 && filter !== "blocked" && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6 flex items-center gap-3">
              <Clock className="h-5 w-5 text-yellow-600 shrink-0" />
              <p className="text-sm text-yellow-800 font-medium">
                {pendingCount} {lang === "en"
                  ? "company(ies) waiting for approval"
                  : "société(s) en attente d'approbation"}
              </p>
            </div>
          )}

          {isLoading && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {[1,2,3].map(i => <Skeleton key={i} className="h-40 w-full rounded-xl" />)}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map((c: any) => (
              <Card key={c.id} className={`hover:shadow-md transition-shadow ${c.status === "pending" ? "border-yellow-200 bg-yellow-50/30" : ""}`}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${c.status === "pending" ? "bg-yellow-100" : "bg-primary/10"}`}>
                        <Building2 className={`h-6 w-6 ${c.status === "pending" ? "text-yellow-600" : "text-primary"}`} />
                      </div>
                      <div>
                        <h3 className="font-semibold">{c.name}</h3>
                        {c.city && <p className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="h-3 w-3" />{c.city}</p>}
                      </div>
                    </div>
                    <Badge className={statusColors[c.status] || ""}>
                      {c.status === "pending" ? (lang === "en" ? "Pending" : "En attente") :
                       c.status === "active" ? (lang === "en" ? "Active" : "Active") :
                       c.status === "blocked" ? (lang === "en" ? "Blocked" : "Bloquée") : c.status}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4">
                    {parseFloat(c.rating || "0") > 0 && (
                      <span className="flex items-center gap-1"><Star className="h-3 w-3 text-yellow-500 fill-yellow-500" />{parseFloat(c.rating).toFixed(1)}</span>
                    )}
                    <span className="flex items-center gap-1">💰 {Math.round(parseFloat(c.walletBalance || "0"))} MAD</span>
                    <span>{c.commissionRate}%</span>
                  </div>

                  <div className="flex gap-2">
                    {c.status === "pending" && (
                      <Button size="sm" className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                        onClick={() => approve.mutate({ companyId: c.id })}
                        disabled={approve.isPending}>
                        <CheckCircle2 className="h-3 w-3 mr-1" />
                        {lang === "en" ? "Approve" : "Approuver"}
                      </Button>
                    )}
                    {c.status === "active" && (
                      <Button variant="outline" size="sm" className="flex-1 text-destructive border-destructive/30"
                        onClick={() => block.mutate({ companyId: c.id })}
                        disabled={block.isPending}>
                        <Ban className="h-3 w-3 mr-1" />
                        {lang === "en" ? "Block" : "Bloquer"}
                      </Button>
                    )}
                    {c.status === "blocked" && (
                      <Button variant="outline" size="sm" className="flex-1 text-green-600 border-green-300"
                        onClick={() => unblock.mutate({ companyId: c.id })}
                        disabled={unblock.isPending}>
                        <CheckCircle2 className="h-3 w-3 mr-1" />
                        {lang === "en" ? "Unblock" : "Débloquer"}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {!isLoading && filtered.length === 0 && (
            <Card><CardContent className="p-12 text-center">
              <Users className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground">{lang === "en" ? "No companies found." : "Aucune société trouvée."}</p>
            </CardContent></Card>
          )}
        </main>
      </div>
    </div>
  );
}
