import { useLanguage } from "@/contexts/LanguageContext";
import Navbar from "@/components/Navbar";
import AdminSidebar from "@/components/AdminSidebar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Mail } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminUsers() {
  const { t, lang } = useLanguage();
  const { data: users, isLoading } = trpc.admin.allUsers.useQuery();
  const utils = trpc.useUtils();
  const updateRole = trpc.admin.updateUserRole.useMutation({ onSuccess: () => { toast.success(lang === "en" ? "Role updated" : "Rôle mis à jour"); utils.admin.allUsers.invalidate(); } });

  const roleColors: Record<string, string> = { admin: "bg-red-100 text-red-800", user: "bg-blue-100 text-blue-800", customer: "bg-green-100 text-green-800", company: "bg-purple-100 text-purple-800", driver: "bg-orange-100 text-orange-800" };

  return (
    <div className="min-h-screen bg-background"><Navbar />
      <div className="flex"><AdminSidebar />
        <main className="flex-1 p-6 lg:p-8">
          <div className="mb-8"><h1 className="font-heading text-2xl font-bold">{t.admin.users}</h1><p className="text-muted-foreground text-sm mt-1">{users?.length || 0} {t.admin.users.toLowerCase()}</p></div>
          {isLoading && <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full" />)}</div>}
          <div className="space-y-3">
            {users?.map((u: any) => (
              <Card key={u.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">{u.name?.charAt(0) || "?"}</div>
                    <div>
                      <p className="font-medium text-sm">{u.name || (lang === "en" ? "No name" : "Sans nom")}</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1"><Mail className="h-3 w-3" />{u.email || "-"}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge className={roleColors[u.role] || ""}>{u.role}</Badge>
                    <Select value={u.role} onValueChange={v => updateRole.mutate({ userId: u.id, role: v as any })}>
                      <SelectTrigger className="w-32 h-8 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="user">User</SelectItem><SelectItem value="admin">Admin</SelectItem>
                        <SelectItem value="customer">Customer</SelectItem><SelectItem value="company">Company</SelectItem><SelectItem value="driver">Driver</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
