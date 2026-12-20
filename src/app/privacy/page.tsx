import LegalDoc from "@/components/legal/LegalDoc";

export default function PrivacyPage() {
  return (
    <LegalDoc
      title="Privacy Policy"
      updated="December 20, 2026"
      sections={[
        {
          heading: "1. What We Collect",
          body: [
            "Account data: your name, phone number, password (stored hashed), role, and profile details such as occupation, skills, location, education, and experience.",
            "Verification data: national ID details, dates of birth, and documents you upload for verification review.",
            "Job data: job posts, applications, referrals, contracts, and payment records.",
            "Usage data: messages you send through the Platform, notifications, and support tickets.",
          ],
        },
        {
          heading: "2. How We Use Your Data",
          body: [
            "To operate the service: matching workers to jobs, enabling applications, referrals, contracts, and payments.",
            "To verify identities and businesses through our officer review process.",
            "To send SMS one-time passcodes (OTP) for login security via our SMS provider.",
            "To process payments securely through Chapa, our payment partner.",
            "To resolve disputes, complaints, and support requests.",
            "We do not sell your personal data to third parties.",
          ],
        },
        {
          heading: "3. Who Can See Your Information",
          body: [
            "Your profile information (name, occupation, location, verification status) is visible to other users as needed for recruitment — for example, employers reviewing applicants.",
            "Platform officers and support staff can access your data to verify accounts, moderate content, and resolve disputes.",
            "Payment details are handled by Chapa; we never store full card or mobile-money credentials.",
            "Call content (voice/video) is peer-to-peer through our video provider and is not recorded or stored by the Platform.",
          ],
        },
        {
          heading: "4. Data Storage & Security",
          body: [
            "Your data is stored in a managed PostgreSQL database hosted on reliable cloud infrastructure. Passwords are hashed and never stored in plain text.",
            "We use encrypted connections (HTTPS) for all data in transit.",
            "Uploaded files (photos, CVs) are stored in secure cloud storage with unguessable filenames.",
          ],
        },
        {
          heading: "5. Your Rights",
          body: [
            "You may view and update your profile at any time from your dashboard.",
            "You may request deletion of your account by contacting us — note that transaction and contract records may be retained as required for legal and audit purposes.",
            "You may file a complaint about data handling through the Platform's complaints section or by contacting us directly.",
          ],
        },
        {
          heading: "6. Cookies",
          body: [
            "We use essential cookies to keep you logged in and remember your language preference. We do not use advertising or tracking cookies.",
          ],
        },
        {
          heading: "7. Changes & Contact",
          body: [
            "We may update this policy; material changes will be announced on the Platform. Continued use after updates constitutes acceptance.",
            "Privacy questions: +251-940-140-007 · Telegram @alemu_tesfay.",
          ],
        },
      ]}
    />
  );
}
