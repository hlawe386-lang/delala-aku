import LegalDoc from "@/components/legal/LegalDoc";

export default function TermsPage() {
  return (
    <LegalDoc
      title="Terms of Service"
      updated="December 20, 2026"
      sections={[
        {
          heading: "1. About Delala",
          body: [
            "Delala (\"the Platform\") is a labor and job brokerage service operated in Axum, Tigray, Ethiopia. We connect job seekers (Workers), employers (Employers), and licensed intermediaries (Brokers) through verified profiles, contracts, and payments.",
            "By creating an account or using the Platform, you agree to these Terms of Service. If you do not agree, please do not use the Platform.",
          ],
        },
        {
          heading: "2. Accounts & Eligibility",
          body: [
            "You must provide a valid Ethiopian phone number and be at least 18 years old to register. Each person may hold one account per role.",
            "You are responsible for keeping your password confidential and for all activity under your account. Notify us immediately at +251-940-140-007 if you suspect unauthorized access.",
            "We may suspend or terminate accounts that provide false information, violate these Terms, or are involved in fraud.",
          ],
        },
        {
          heading: "3. Verification",
          body: [
            "Worker profiles, employer businesses, and brokers may go through a verification process conducted by Platform officers. Verification badges indicate that submitted identity or business documents were reviewed; they do not guarantee employment outcomes.",
            "You must provide accurate information. Impersonation, document fraud, or misrepresentation may result in permanent account suspension and referral to authorities.",
          ],
        },
        {
          heading: "4. Jobs, Applications & Contracts",
          body: [
            "Employers post jobs and review applicants. Workers apply to jobs. Brokers may refer workers to jobs for a commission.",
            "Once a worker is hired, the Platform generates an employment contract that both parties must sign digitally. The signed contract is stored on the Platform and is the agreed record of the employment terms.",
            "The Platform facilitates introductions and contracts but is not the employer of Workers and is not a party to the employment relationship. Disputes about wages, working conditions, or termination are primarily between the Worker and Employer, though you may file a complaint through the Platform.",
          ],
        },
        {
          heading: "5. Fees & Commissions",
          body: [
            "Brokers earn a commission on successful placements as agreed in their referral records. Employers may pay service fees as displayed on the Platform.",
            "All payments are processed through our payment partner Chapa. Payment confirmations are recorded on the Platform.",
            "Fees are non-refundable once a service has been rendered, except where required by law or as described in our Refund Policy.",
          ],
        },
        {
          heading: "6. Acceptable Use",
          body: [
            "You agree not to: post false or misleading jobs; discriminate in hiring; harass other users; scrape or copy Platform data; upload malicious files; or use the Platform for any unlawful purpose.",
            "We may remove content and suspend accounts that violate these rules.",
          ],
        },
        {
          heading: "7. Communications",
          body: [
            "The Platform provides in-app messaging and video/voice calls between users for legitimate recruitment purposes. You consent to being contacted by other users through these features. We do not monitor call content.",
          ],
        },
        {
          heading: "8. Limitation of Liability",
          body: [
            "The Platform is provided \"as is\". While we verify users and mediate disputes, we cannot guarantee that every job, employer, or worker is honest or that placements will succeed.",
            "To the maximum extent permitted by Ethiopian law, the Platform is not liable for indirect losses, lost income, or disputes between users.",
          ],
        },
        {
          heading: "9. Changes & Contact",
          body: [
            "We may update these Terms from time to time. Continued use of the Platform after changes constitutes acceptance.",
            "These Terms are governed by the laws of the Federal Democratic Republic of Ethiopia.",
            "Contact: +251-940-140-007 · Telegram @alemu_tesfay · Facebook: Delala Axum.",
          ],
        },
      ]}
    />
  );
}
