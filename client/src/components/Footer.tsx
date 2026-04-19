import { Bus, Mail, Phone, MapPin, Facebook, Instagram, Twitter } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useLocation } from "wouter";

export default function Footer() {
  const { t } = useLanguage();
  const [, setLocation] = useLocation();

  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="container py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <button onClick={() => setLocation("/")} className="flex items-center gap-2.5 group">
              <div className="h-9 w-9 rounded-xl bg-primary flex items-center justify-center">
                <Bus className="h-5 w-5 text-white" />
              </div>
              <span className="font-heading text-xl font-bold text-white">
                Transport<span className="text-primary">Book</span>
              </span>
            </button>
            <p className="text-sm leading-relaxed text-gray-400">
              {t.footer.description}
            </p>
            <div className="flex gap-3 pt-2">
              <a href="#" className="h-9 w-9 rounded-lg bg-gray-800 hover:bg-primary flex items-center justify-center transition-colors">
                <Facebook className="h-4 w-4" />
              </a>
              <a href="#" className="h-9 w-9 rounded-lg bg-gray-800 hover:bg-primary flex items-center justify-center transition-colors">
                <Instagram className="h-4 w-4" />
              </a>
              <a href="#" className="h-9 w-9 rounded-lg bg-gray-800 hover:bg-primary flex items-center justify-center transition-colors">
                <Twitter className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-heading font-semibold text-white mb-4">{t.footer.quickLinks}</h4>
            <ul className="space-y-2.5">
              {[
                { label: t.footer.home, path: "/" },
                { label: t.footer.about, path: "/about" },
                { label: t.footer.contact, path: "/contact" },
                { label: t.footer.faq, path: "/faq" },
              ].map(link => (
                <li key={link.path}>
                  <button onClick={() => setLocation(link.path)} className="text-sm text-gray-400 hover:text-white transition-colors">
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-heading font-semibold text-white mb-4">{t.footer.legal}</h4>
            <ul className="space-y-2.5">
              {[
                { label: t.footer.terms, path: "/terms" },
                { label: t.footer.privacy, path: "/privacy" },
              ].map(link => (
                <li key={link.path}>
                  <button onClick={() => setLocation(link.path)} className="text-sm text-gray-400 hover:text-white transition-colors">
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-heading font-semibold text-white mb-4">{t.footer.contactUs}</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <MapPin className="h-4 w-4 mt-0.5 text-primary shrink-0" />
                <span className="text-sm text-gray-400">{t.footer.address}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-primary shrink-0" />
                <span className="text-sm text-gray-400">{t.footer.phone}</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-primary shrink-0" />
                <span className="text-sm text-gray-400">{t.footer.email}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-gray-800">
        <div className="container py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-sm text-gray-500">
            &copy; {new Date().getFullYear()} TransportBook. {t.footer.rights}
          </p>
          <div className="flex gap-4">
            <button onClick={() => setLocation("/terms")} className="text-xs text-gray-500 hover:text-gray-300 transition-colors">
              {t.footer.terms}
            </button>
            <button onClick={() => setLocation("/privacy")} className="text-xs text-gray-500 hover:text-gray-300 transition-colors">
              {t.footer.privacy}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
