import { useLanguage } from "@/contexts/LanguageContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const privacyEN = [
  { title: "1. Information We Collect", content: "We collect personal information you provide when creating an account (name, email, phone number), booking information (pickup/dropoff locations, dates, passenger details), and usage data (how you interact with our platform). We may also collect location data when you use our map features." },
  { title: "2. How We Use Your Information", content: "We use your information to process bookings, communicate with you about your trips, improve our services, send relevant notifications, and ensure the security of our platform. We may also use anonymized data for analytics and service improvement." },
  { title: "3. Information Sharing", content: "We share your booking details with the transport company and driver assigned to your trip. We do not sell your personal information to third parties. We may share data with service providers who help us operate our platform (payment processors, email services)." },
  { title: "4. Data Security", content: "We implement industry-standard security measures to protect your personal information, including encryption, secure servers, and regular security audits. However, no method of transmission over the Internet is 100% secure." },
  { title: "5. Your Rights", content: "You have the right to access, correct, or delete your personal information. You can update your profile information at any time through your account settings. To request data deletion, please contact our support team." },
  { title: "6. Cookies", content: "We use cookies and similar technologies to maintain your session, remember your preferences, and analyze platform usage. You can manage cookie preferences through your browser settings." },
  { title: "7. Data Retention", content: "We retain your personal information for as long as your account is active or as needed to provide services. Booking records are kept for a minimum of 3 years for legal and accounting purposes." },
  { title: "8. Contact Us", content: "If you have questions about this Privacy Policy or your personal data, please contact us at privacy@transportbook.ma or through our Contact page." },
];

const privacyFR = [
  { title: "1. Informations collectées", content: "Nous collectons les informations personnelles que vous fournissez lors de la création de votre compte (nom, email, téléphone), les informations de réservation (lieux de prise en charge/dépose, dates, détails des passagers), et les données d'utilisation (comment vous interagissez avec notre plateforme). Nous pouvons également collecter des données de localisation lorsque vous utilisez nos fonctionnalités de carte." },
  { title: "2. Utilisation de vos informations", content: "Nous utilisons vos informations pour traiter les réservations, communiquer avec vous concernant vos trajets, améliorer nos services, envoyer des notifications pertinentes et assurer la sécurité de notre plateforme. Nous pouvons également utiliser des données anonymisées pour l'analyse et l'amélioration du service." },
  { title: "3. Partage d'informations", content: "Nous partageons vos détails de réservation avec l'entreprise de transport et le chauffeur assigné à votre trajet. Nous ne vendons pas vos informations personnelles à des tiers. Nous pouvons partager des données avec des prestataires de services qui nous aident à opérer notre plateforme." },
  { title: "4. Sécurité des données", content: "Nous mettons en œuvre des mesures de sécurité conformes aux standards de l'industrie pour protéger vos informations personnelles, incluant le chiffrement, des serveurs sécurisés et des audits de sécurité réguliers." },
  { title: "5. Vos droits", content: "Vous avez le droit d'accéder, de corriger ou de supprimer vos informations personnelles. Vous pouvez mettre à jour vos informations de profil à tout moment via les paramètres de votre compte. Pour demander la suppression de vos données, veuillez contacter notre équipe support." },
  { title: "6. Cookies", content: "Nous utilisons des cookies et technologies similaires pour maintenir votre session, mémoriser vos préférences et analyser l'utilisation de la plateforme. Vous pouvez gérer les préférences de cookies via les paramètres de votre navigateur." },
  { title: "7. Conservation des données", content: "Nous conservons vos informations personnelles tant que votre compte est actif ou tant que nécessaire pour fournir nos services. Les enregistrements de réservation sont conservés pendant un minimum de 3 ans à des fins légales et comptables." },
  { title: "8. Nous contacter", content: "Si vous avez des questions concernant cette Politique de Confidentialité ou vos données personnelles, veuillez nous contacter à privacy@transportbook.ma ou via notre page Contact." },
];

export default function Privacy() {
  const { t, lang } = useLanguage();
  const privacy = lang === "fr" ? privacyFR : privacyEN;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <section className="bg-gradient-to-br from-primary/5 via-background to-secondary/5 py-20">
        <div className="container text-center">
          <h1 className="font-heading text-4xl lg:text-5xl font-bold text-foreground mb-4">{t.privacyPage.title}</h1>
          <p className="text-muted-foreground">{t.privacyPage.lastUpdated}: April 2026</p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="container max-w-3xl space-y-8">
          {privacy.map((section, i) => (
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
