import LegalPage from "@/components/LegalPage";

export const metadata = { title: "Privacy Policy — PixelMart" };

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Privacy Policy"
      updated="December 2026"
      sections={[
        {
          heading: "Information we collect",
          paragraphs: [
            "When you register, we store your name, email address and profile photo. When you buy or sell, we store order, payment-verification and product information needed to deliver downloads and calculate seller earnings.",
            "Passwords are hashed by our authentication provider (Better Auth) and are never stored or shown in plain text. Card details are handled by Stripe and never touch PixelMart servers.",
          ],
        },
        {
          heading: "How we use your information",
          paragraphs: [
            "We use your information to operate your account, process purchases, unlock downloads, show your order history, calculate seller commissions, and protect the marketplace from abuse (for example, blocking accounts that violate our terms).",
            "AI product recommendations are generated from your search text and public product data. Your private account data is not sent to the AI provider.",
          ],
        },
        {
          heading: "What other users can see",
          paragraphs: [
            "Your display name, profile photo and reviews are visible publicly. Sellers' store names, store descriptions and approved products are public. Your email address, phone number, orders and earnings are private.",
          ],
        },
        {
          heading: "Data security",
          paragraphs: [
            "Access to protected data requires a verified session token, and role and ownership checks are enforced on the server for every request. Digital product files are stored privately and are only released to buyers with a verified paid order.",
          ],
        },
        {
          heading: "Your choices",
          paragraphs: [
            "You can update your profile information from your dashboard at any time. To request account deletion or a copy of your data, contact support@pixelmart.example.",
          ],
        },
      ]}
    />
  );
}
