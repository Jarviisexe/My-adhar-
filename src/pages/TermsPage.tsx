import PolicyLayout from "@/components/PolicyLayout";

export default function TermsPage() {
  return (
    <PolicyLayout
      title="Terms & Conditions"
      subtitle="Please read these terms carefully before using our service."
      lastUpdated="April 27, 2026"
    >
      <p>
        Welcome to AadhaarPrint. By accessing or using our website and services,
        you agree to be bound by these Terms and Conditions. If you do not agree
        with any part of these terms, you must not use our service.
      </p>

      <h2 className="text-xl font-bold text-white mt-6 mb-3">1. Service Description</h2>
      <p>
        AadhaarPrint is an online portal that helps users generate a high-quality,
        printable digital representation of their Aadhaar card based on the
        details they provide. We do not store, sell, or distribute Aadhaar data
        beyond what is necessary to render the print.
      </p>

      <h2 className="text-xl font-bold text-white mt-6 mb-3">2. Eligibility</h2>
      <p>
        You must be at least 18 years of age, or use the service under the
        supervision of a parent or guardian, to use this website. By using the
        service, you confirm that all information you provide is accurate and
        belongs to you or someone you are legally authorised to represent.
      </p>

      <h2 className="text-xl font-bold text-white mt-6 mb-3">3. User Account</h2>
      <ul className="list-disc pl-6 space-y-1">
        <li>You are responsible for maintaining the confidentiality of your account credentials.</li>
        <li>You agree to notify us immediately of any unauthorised use of your account.</li>
        <li>You are solely responsible for all activities that occur under your account.</li>
      </ul>

      <h2 className="text-xl font-bold text-white mt-6 mb-3">4. Acceptable Use</h2>
      <p>By using our service, you agree NOT to:</p>
      <ul className="list-disc pl-6 space-y-1">
        <li>Use the service for any unlawful purpose or in violation of Indian law.</li>
        <li>Submit false, fraudulent, or someone else's information without consent.</li>
        <li>Attempt to gain unauthorised access to our systems or other users' data.</li>
        <li>Use automated tools, bots, or scripts to access the service.</li>
        <li>Reverse engineer, decompile, or modify any part of our website.</li>
        <li>Use the printed output for any illegal or fraudulent activity.</li>
      </ul>

      <h2 className="text-xl font-bold text-white mt-6 mb-3">5. Payments & Wallet</h2>
      <p>
        Our service charges a small fee per Aadhaar print. Payments are processed
        through secure third-party payment gateways (Cashfree). All transactions
        are in Indian Rupees (INR). Wallet balance is non-transferable and can
        only be used for our print services.
      </p>

      <h2 className="text-xl font-bold text-white mt-6 mb-3">6. Disclaimer of Warranties</h2>
      <p>
        AadhaarPrint is provided "as is" and "as available" without warranties of
        any kind. The print generated is for personal/identification reference
        only and is NOT an official replacement for the original Aadhaar card
        issued by UIDAI. We do not guarantee that the print will be accepted by
        any government or private authority as proof of identity.
      </p>

      <h2 className="text-xl font-bold text-white mt-6 mb-3">7. Limitation of Liability</h2>
      <p>
        To the maximum extent permitted by law, AadhaarPrint shall not be liable
        for any indirect, incidental, consequential, or punitive damages arising
        from your use or inability to use the service. Our total liability shall
        not exceed the amount paid by you in the last 30 days.
      </p>

      <h2 className="text-xl font-bold text-white mt-6 mb-3">8. Intellectual Property</h2>
      <p>
        All content, design, graphics, and code on this website are the property
        of AadhaarPrint and are protected by intellectual property laws. You may
        not copy, reproduce, or distribute any part of this website without
        prior written permission.
      </p>

      <h2 className="text-xl font-bold text-white mt-6 mb-3">9. Termination</h2>
      <p>
        We reserve the right to suspend or terminate your account at any time,
        with or without notice, if we believe you have violated these terms or
        engaged in any fraudulent activity.
      </p>

      <h2 className="text-xl font-bold text-white mt-6 mb-3">10. Changes to Terms</h2>
      <p>
        We may update these Terms and Conditions from time to time. The latest
        version will always be available on this page with the updated date.
        Continued use of the service after changes constitutes acceptance of the
        new terms.
      </p>

      <h2 className="text-xl font-bold text-white mt-6 mb-3">11. Governing Law</h2>
      <p>
        These terms shall be governed by and construed in accordance with the
        laws of India. Any disputes shall be subject to the exclusive
        jurisdiction of the courts of India.
      </p>

      <h2 className="text-xl font-bold text-white mt-6 mb-3">12. Contact</h2>
      <p>
        For any questions regarding these Terms and Conditions, please contact us
        at <span className="text-orange-300">support@sendhanamak.replit.app</span>.
      </p>
    </PolicyLayout>
  );
}
