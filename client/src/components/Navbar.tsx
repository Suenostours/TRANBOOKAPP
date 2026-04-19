import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { MapPin, Globe, LogOut, User, ChevronDown, LayoutDashboard } from "lucide-react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function Navbar() {
  const { lang, setLang } = useLanguage();
  const [, setLocation] = useLocation();
  const { data: user } = trpc.auth.me.useQuery(undefined, { retry: false, refetchOnWindowFocus: false });
  const utils = trpc.useUtils();

  const logout = trpc.auth.logout.useMutation({
    onSuccess: () => {
      utils.auth.me.setData(undefined, null);
      toast.success(lang === "en" ? "Logged out" : "Déconnecté");
      setLocation("/");
    },
  });

  const dashboardPath = () => {
    if (!user) return "/login";
    if (user.role === "admin") return "/admin";
    if (user.role === "company") return "/company";
    if (user.role === "driver") return "/driver";
    return "/dashboard";
  };

  const dashboardLabel = () => {
    if (!user) return "";
    if (user.role === "admin") return lang === "en" ? "Admin Panel" : "Panel Admin";
    if (user.role === "company") return lang === "en" ? "Dashboard" : "Tableau de bord";
    if (user.role === "driver") return lang === "en" ? "My Trips" : "Mes trajets";
    return lang === "en" ? "My Bookings" : "Mes réservations";
  };

  return (
    <nav className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border/50">
      <div className="container flex items-center justify-between h-16">
        {/* Logo */}
        <button onClick={() => setLocation("/")} className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
            <MapPin className="h-4 w-4 text-white" />
          </div>
          <span className="font-heading text-lg font-bold">TransportBook</span>
        </button>

        {/* Nav links */}
        <div className="hidden md:flex items-center gap-6 text-sm">
          <button onClick={() => setLocation("/")} className="text-muted-foreground hover:text-foreground transition-colors">
            {lang === "en" ? "Home" : "Accueil"}
          </button>
          <button onClick={() => setLocation("/about")} className="text-muted-foreground hover:text-foreground transition-colors">
            {lang === "en" ? "About" : "À propos"}
          </button>
          <button onClick={() => setLocation("/faq")} className="text-muted-foreground hover:text-foreground transition-colors">FAQ</button>
          <button onClick={() => setLocation("/contact")} className="text-muted-foreground hover:text-foreground transition-colors">
            {lang === "en" ? "Contact" : "Contact"}
          </button>
        </div>

        {/* Right section */}
        <div className="flex items-center gap-3">
          {/* Language toggle */}
          <button onClick={() => setLang(lang === "en" ? "fr" : "en")}
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors px-2 py-1 rounded-lg hover:bg-muted">
            <Globe className="h-3.5 w-3.5" />
            {lang === "en" ? "FR" : "EN"}
          </button>

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-muted transition-colors">
                  <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                    {user.name?.charAt(0)?.toUpperCase() || "U"}
                  </div>
                  <span className="text-sm font-medium max-w-[100px] truncate hidden sm:block">{user.name}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <div className="px-3 py-2">
                  <p className="text-xs font-medium truncate">{user.name}</p>
                  <p className="text-[10px] text-muted-foreground truncate">{user.email}</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setLocation(dashboardPath())} className="cursor-pointer">
                  <LayoutDashboard className="h-4 w-4 mr-2" />
                  {dashboardLabel()}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => logout.mutate()} className="cursor-pointer text-destructive focus:text-destructive">
                  <LogOut className="h-4 w-4 mr-2" />
                  {lang === "en" ? "Sign Out" : "Déconnexion"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Button variant="ghost" size="sm" onClick={() => setLocation("/login")}>
                {lang === "en" ? "Sign In" : "Connexion"}
              </Button>
              <Button size="sm" className="bg-primary hover:bg-primary/90 hidden sm:flex"
                onClick={() => setLocation("/company/register")}>
                {lang === "en" ? "Become a Partner" : "Devenir partenaire"}
              </Button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
