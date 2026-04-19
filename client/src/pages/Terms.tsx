import { useLanguage } from "@/contexts/LanguageContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const termsEN = [
  { title: "1. Acceptance of Terms", content: "By accessing and using TransportBook, you agree to be bound by these Terms and Conditions. If you do not agree with any part of these terms, you must not use our platform." },
  { title: "2. Service Description", content: "TransportBook is a marketplace platform that connects travelers with transport companies in Morocco. We facilitate bookings but do not directly provide transport services. The transport companies listed on our platform are independent operators." },
  { title: "3. Booking and Payment", content: "When you make a booking through TransportBook, you enter into a contract with the transport company providing the service. Prices displayed include all applicable fees. Payment methods accepted include cash on pickup and bank transfer. Online payment will be available soon." },
  { title: "4. Cancellation Policy", content: "Free cancellation is available up to 24 hours before the scheduled pickup time. Cancellations made within 24 hours of the pickup time may incur a cancellation fee of up to 50% of the total booking price. No-shows will be charged the full booking amount." },
  { title: "5. Liability", content: "TransportBook acts as an intermediary and is not liable for the actions or omissions of transport companies or drivers. We do, however, verify all partner companies and maintain quality standards through our rating system." },
  { title: "6. User Accounts", content: "You are responsible for maintaining the confidentiality of your account credentials. You must provide accurate and complete information when creating an account. TransportBook reserves the right to suspend or terminate accounts that violate these terms." },
  { title: "7. Intellectual Property", content: "All content on TransportBook, including logos, text, images, and software, is the property of TransportBook or its licensors and is protected by intellectual property laws." },
  { title: "8. Dispute Resolution", content: "In case of a dispute between a customer and a transport company, TransportBook will act as a mediator to help resolve the issue. If mediation fails, disputes will be governed by Moroccan law and resolved in the courts of Casablanca." },
  { title: "9. Modifications", content: "TransportBook reserves the right to modify these Terms and Conditions at any time. Users will be notified of significant changes via email or platform notification." },
];

const termsFR = [
  { title: "1. Acceptation des conditions", content: "En accédant et en utilisant TransportBook, vous acceptez d'être lié par ces Conditions Générales. Si vous n'êtes pas d'accord avec une partie de ces conditions, vous ne devez pas utiliser notre plateforme." },
  { title: "2. Description du service", content: "TransportBook est une plateforme marketplace qui connecte les voyageurs avec les entreprises de transport au Maroc. Nous facilitons les réservations mais ne fournissons pas directement de services de transport. Les entreprises listées sur notre plateforme sont des opérateurs indépendants." },
  { title: "3. Réservation et paiement", content: "Lorsque vous effectuez une réservation via TransportBook, vous concluez un contrat avec l'entreprise de transport fournissant le service. Les prix affichés incluent tous les frais applicables. Les modes de paiement acceptés incluent le paiement en espèces et le virement bancaire." },
  { title: "4. Politique d'annulation", content: "L'annulation gratuite est disponible jusqu'à 24 heures avant l'heure de prise en charge prévue. Les annulations effectuées dans les 24 heures peuvent entraîner des frais d'annulation allant jusqu'à 50% du prix total. Les absences seront facturées au montant total de la réservation." },
  { title: "5. Responsabilité", content: "TransportBook agit en tant qu'intermédiaire et n'est pas responsable des actions ou omissions des entreprises de transport ou des chauffeurs. Nous vérifions cependant toutes les entreprises partenaires et maintenons des standards de qualité via notre système de notation." },
  { title: "6. Comptes utilisateurs", content: "Vous êtes responsable de la confidentialité de vos identifiants de compte. Vous devez fournir des informations exactes et complètes lors de la création d'un compte. TransportBook se réserve le droit de suspendre ou résilier les comptes qui violent ces conditions." },
  { title: "7. Propriété intellectuelle", content: "Tout le contenu de TransportBook, y compris les logos, textes, images et logiciels, est la propriété de TransportBook ou de ses concédants et est protégé par les lois sur la propriété intellectuelle." },
  { title: "8. Résolution des litiges", content: "En cas de litige entre un client et une entreprise de transport, TransportBook agira en tant que médiateur pour aider à résoudre le problème. Si la médiation échoue, les litiges seront régis par le droit marocain et résolus devant les tribunaux de Casablanca." },
  { title: "9. Modifications", content: "TransportBook se réserve le droit de modifier ces Conditions Générales à tout moment. Les utilisateurs seront informés des changements significatifs par email ou notification sur la plateforme." },
];

export default function Terms() {
  const { t, lang } = useLanguage();
  const terms = lang === "fr" ? termsFR : termsEN;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <section className="bg-gradient-to-br from-primary/5 via-background to-secondary/5 py-20">
        <div className="container text-center">
          <h1 className="font-heading text-4xl lg:text-5xl font-bold text-foreground mb-4">{t.termsPage.title}</h1>
          <p className="text-muted-foreground">{t.termsPage.lastUpdated}: April 2026</p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="container max-w-3xl space-y-8">
          {terms.map((section, i) => (
            <div key={i}>
              <h2 className="font-heading text-lg font-bold text-foreground mb-3">{section.title}</h2>
              <p className="text-muted-foreground leading-relaxed">{section.content}</p>
            </div>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
}
