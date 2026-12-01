import PolicyLayout from "@/components/PolicyLayout";

export default function PrivacyPage() {
  return (
    <PolicyLayout
      title="Privacy Policy"
      subtitle="How we collect, use, and protect your information."
      lastUpdated="April 27, 2026"
    >
      <p>
        At AadhaarPrint, your privacy is our top priority. This Privacy Policy
        explains how we collect, use, store, and protect your personal
        information when you use our service.
      </p>

      <h2 className="text-xl font-bold text-white mt-6 mb-3">1. Information We Collect</h2>
      <p>We collect the following types of information:</p>
      <ul className="list-disc pl-6 space-y-1">
        <li>
          <strong className="text-white">Account info:</strong> Name and email
          address provided during signup.
        </li>
        <li>
          <strong className="text-white">Aadhaar details:</strong> Aadhaar
          number, name, date of birth, gender, address, and photo that you
          enter into our form to generate the print.
        </li>
        <li>
          <strong className="text-white">Payment info:</strong> Transaction IDs
          and amount (handled securely by our payment partner Cashfree). We do
          NOT store your card numbers, UPI PINs, or bank credentials.
        </li>
        <li>
          <strong className="text-white">Usage data:</strong> IP address,
          browser type, and basic analytics for security and improvement.
        </li>
      </ul>

      <h2 className="text-xl font-bold text-white mt-6 mb-3">2. How We Use Your Information</h2>
      <ul className="list-disc pl-6 space-y-1">
        <li>To generate the Aadhaar print you requested</li>
        <li>To process your payments and maintain wallet balance</li>
        <li>To authenticate and secure your account</li>
        <li>To respond to your support queries</li>
        <li>To comply with legal obligations</li>
      </ul>

      <h2 className="text-xl font-bold text-white mt-6 mb-3">3. Data Storage & Security</h2>
      <p>
        Your data is encrypted in transit (HTTPS) and at rest. Aadhaar details
        you submit are processed to generate the print and are not shared with
        any third party. We use industry-standard security practices to protect
        your information from unauthorised access.
      </p>

      <h2 className="text-xl font-bold text-white mt-6 mb-3">4. Sharing of Information</h2>
      <p>
        We do NOT sell, rent, or trade your personal information. We only share
        data in these limited cases:
      </p>
      <ul className="list-disc pl-6 space-y-1">
        <li>With Cashfree for payment processing (only payment-related info)</li>
        <li>With Clerk for secure authentication (only login info)</li>
        <li>When required by law, court order, or government authority</li>
      </ul>

      <h2 className="text-xl font-bold text-white mt-6 mb-3">5. Cookies</h2>
      <p>
        We use essential cookies to keep you logged in and remember your
        session. We do not use third-party advertising or tracking cookies.
      </p>

      <h2 className="text-xl font-bold text-white mt-6 mb-3">6. Your Rights</h2>
      <ul className="list-disc pl-6 space-y-1">
        <li>Access the data we hold about you</li>
        <li>Request correction of inaccurate data</li>
        <li>Request deletion of your account and associated data</li>
        <li>Opt out of any non-essential communications</li>
      </ul>
      <p>
        To exercise these rights, email us at{" "}
        <span className="text-orange-300">support@sendhanamak.replit.app</span>.
      </p>

      <h2 className="text-xl font-bold text-white mt-6 mb-3">7. Children's Privacy</h2>
      <p>
        Our service is not directed at children under 18. We do not knowingly
        collect personal data from children. If you are a parent and believe
        your child has provided data, please contact us for immediate removal.
      </p>

      <h2 className="text-xl font-bold text-white mt-6 mb-3">8. Changes to This Policy</h2>
      <p>
        We may update this Privacy Policy from time to time. The latest version
        will be posted on this page with an updated date.
      </p>

      <h2 className="text-xl font-bold text-white mt-6 mb-3">9. Contact</h2>
      <p>
        For any privacy-related concerns, contact our Data Protection Officer
        at <span className="text-orange-300">privacy@sendhanamak.replit.app</span>.
      </p>
    </PolicyLayout>
  );
}
