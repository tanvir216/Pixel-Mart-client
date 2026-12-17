import LegalPage from "@/components/LegalPage";

export const metadata = { title: "Terms & Conditions — PixelMart" };

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Terms & Conditions"
      updated="December 2026"
      sections={[
        {
          heading: "Accounts and roles",
          paragraphs: [
            "New accounts are Buyers by default. Seller access is granted only after an admin approves a seller application. You are responsible for keeping your login credentials secure, and you may not attempt to grant yourself admin or seller permissions.",
          ],
        },
        {
          heading: "Buying digital products",
          paragraphs: [
            "Prices are shown in USD. Payment is processed by Stripe and verified by our server before downloads unlock. Because products are delivered instantly as digital files, completed purchases are generally non-refundable unless a product is materially different from its description.",
            "Purchased files are licensed for your own use as described on the product page. Redistribution or resale of downloaded files is not permitted unless the product licence explicitly allows it.",
          ],
        },
        {
          heading: "Selling on PixelMart",
          paragraphs: [
            "Sellers must own the rights to everything they publish. Products start in a pending state and must be approved by an admin before they can be sold. PixelMart charges a 10% platform commission on each successful sale; sellers earn 90%.",
            "We may reject, archive or remove products, and block accounts, that violate these terms or applicable law.",
          ],
        },
        {
          heading: "Reviews",
          paragraphs: [
            "Only verified purchasers may review a product, one review per product. Sellers may not review their own products. Reviews that violate platform rules may be removed by an admin with a recorded reason.",
          ],
        },
        {
          heading: "Liability",
          paragraphs: [
            "PixelMart is provided as-is. To the extent permitted by law, we are not liable for indirect damages arising from the use of downloaded products. Nothing in these terms limits liability that cannot be limited by law.",
          ],
        },
      ]}
    />
  );
}
