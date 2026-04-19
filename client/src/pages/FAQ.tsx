import { useLanguage } from "@/contexts/LanguageContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const faqDataEN = [
  { category: "booking", q: "How do I book a transfer?", a: "Simply enter your departure city, destination, date and number of passengers in the search bar. Browse available vehicles, compare prices and click 'Book Now' to complete your reservation." },
  { category: "booking", q: "Can I book for someone else?", a: "Yes! During the booking process, you can enter the passenger's name and contact details. The pickup sign will display the name you provide." },
  { category: "booking", q: "How far in advance should I book?", a: "We recommend booking at least 24 hours in advance to ensure availability. However, same-day bookings are possible depending on vehicle availability." },
  { category: "payment", q: "What payment methods do you accept?", a: "We currently accept cash on pickup and bank transfer. Online payment via credit card is coming soon." },
  { category: "payment", q: "Is there a deposit required?", a: "For most bookings, no deposit is required. For luxury vehicles or long-distance trips, a partial deposit may be requested." },
  { category: "cancellation", q: "What is your cancellation policy?", a: "Free cancellation up to 24 hours before the scheduled pickup. Cancellations within 24 hours may incur a fee of up to 50% of the booking price." },
  { category: "cancellation", q: "What happens if the driver doesn't show up?", a: "In the rare event of a no-show by the driver, you will receive a full refund and we will arrange an alternative vehicle as quickly as possible." },
  { category: "shared", q: "What is a shared transfer?", a: "A shared transfer means you share the vehicle with other travelers going in the same direction. You only pay for your seat, which makes it significantly cheaper than a private transfer." },
  { category: "shared", q: "How much can I save with shared transfers?", a: "Shared transfers typically cost 50-70% less than private transfers. The exact savings depend on the route and number of passengers." },
  { category: "luggage", q: "How much luggage can I bring?", a: "Each passenger is allowed one large suitcase and one carry-on bag. For extra luggage, please mention it in the special requests field during booking." },
  { category: "luggage", q: "Can I transport oversized items?", a: "For oversized items (surfboards, bicycles, etc.), please contact us in advance so we can arrange an appropriate vehicle." },
  { category: "general", q: "Do drivers speak English?", a: "Many of our drivers speak basic English and French. For specific language requirements, please mention it in your booking notes." },
  { category: "general", q: "Is the service available 24/7?", a: "Yes, our booking platform is available 24/7. For airport transfers, we operate around the clock including early morning and late night pickups." },
];

const faqDataFR = [
  { category: "booking", q: "Comment réserver un transfert ?", a: "Entrez simplement votre ville de départ, destination, date et nombre de passagers dans la barre de recherche. Parcourez les véhicules disponibles, comparez les prix et cliquez sur 'Réserver' pour finaliser votre réservation." },
  { category: "booking", q: "Puis-je réserver pour quelqu'un d'autre ?", a: "Oui ! Lors de la réservation, vous pouvez entrer le nom et les coordonnées du passager. Le panneau d'accueil affichera le nom que vous indiquez." },
  { category: "booking", q: "Combien de temps à l'avance dois-je réserver ?", a: "Nous recommandons de réserver au moins 24 heures à l'avance. Cependant, les réservations le jour même sont possibles selon la disponibilité." },
  { category: "payment", q: "Quels modes de paiement acceptez-vous ?", a: "Nous acceptons actuellement le paiement en espèces à la prise en charge et le virement bancaire. Le paiement en ligne par carte bancaire sera bientôt disponible." },
  { category: "payment", q: "Un acompte est-il requis ?", a: "Pour la plupart des réservations, aucun acompte n'est requis. Pour les véhicules de luxe ou les longs trajets, un acompte partiel peut être demandé." },
  { category: "cancellation", q: "Quelle est votre politique d'annulation ?", a: "Annulation gratuite jusqu'à 24 heures avant la prise en charge. Les annulations dans les 24 heures peuvent entraîner des frais allant jusqu'à 50% du prix." },
  { category: "cancellation", q: "Que se passe-t-il si le chauffeur ne se présente pas ?", a: "Dans le cas rare d'un no-show du chauffeur, vous recevrez un remboursement complet et nous organiserons un véhicule alternatif le plus rapidement possible." },
  { category: "shared", q: "Qu'est-ce qu'un transfert partagé ?", a: "Un transfert partagé signifie que vous partagez le véhicule avec d'autres voyageurs allant dans la même direction. Vous ne payez que votre place, ce qui est nettement moins cher qu'un transfert privé." },
  { category: "shared", q: "Combien puis-je économiser avec les transferts partagés ?", a: "Les transferts partagés coûtent généralement 50 à 70% moins cher que les transferts privés. Les économies exactes dépendent du trajet et du nombre de passagers." },
  { category: "luggage", q: "Combien de bagages puis-je emporter ?", a: "Chaque passager a droit à une grande valise et un bagage à main. Pour des bagages supplémentaires, mentionnez-le dans le champ demandes spéciales lors de la réservation." },
  { category: "luggage", q: "Puis-je transporter des objets volumineux ?", a: "Pour les objets volumineux (planches de surf, vélos, etc.), contactez-nous à l'avance pour que nous puissions organiser un véhicule approprié." },
  { category: "general", q: "Les chauffeurs parlent-ils anglais ?", a: "Beaucoup de nos chauffeurs parlent anglais et français. Pour des besoins linguistiques spécifiques, mentionnez-le dans vos notes de réservation." },
  { category: "general", q: "Le service est-il disponible 24h/24 ?", a: "Oui, notre plateforme de réservation est disponible 24h/24 et 7j/7. Pour les transferts aéroport, nous opérons jour et nuit." },
];

export default function FAQ() {
  const { t, lang } = useLanguage();
  const faqData = lang === "fr" ? faqDataFR : faqDataEN;
  const categories = Object.entries(t.faqPage.categories);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <section className="bg-gradient-to-br from-primary/5 via-background to-secondary/5 py-20">
        <div className="container text-center">
          <h1 className="font-heading text-4xl lg:text-5xl font-bold text-foreground mb-4">{t.faqPage.title}</h1>
          <p className="text-lg text-muted-foreground">{t.faqPage.subtitle}</p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="container max-w-3xl">
          {categories.map(([key, label]) => {
            const items = faqData.filter(f => f.category === key);
            if (items.length === 0) return null;
            return (
              <div key={key} className="mb-8">
                <h2 className="font-heading text-xl font-bold text-foreground mb-4 flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-primary" />
                  {label}
                </h2>
                <Accordion type="single" collapsible className="space-y-2">
                  {items.map((item, i) => (
                    <AccordionItem key={i} value={`${key}-${i}`} className="border rounded-xl px-4 bg-muted/20 data-[state=open]:bg-primary/5">
                      <AccordionTrigger className="text-sm font-medium text-foreground hover:no-underline py-4">
                        {item.q}
                      </AccordionTrigger>
                      <AccordionContent className="text-sm text-muted-foreground pb-4 leading-relaxed">
                        {item.a}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            );
          })}
        </div>
      </section>

      <Footer />
    </div>
  );
}
