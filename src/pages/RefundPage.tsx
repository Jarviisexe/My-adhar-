import PolicyLayout from "@/components/PolicyLayout";

export default function RefundPage() {
  return (
    <PolicyLayout
      title="Refund & Cancellation Policy"
      subtitle="Our policy regarding refunds, cancellations, and chargebacks."
      lastUpdated="April 27, 2026"
    >
      <p>
        At AadhaarPrint, we strive to provide a seamless service. This Refund
        and Cancellation Policy outlines the conditions under which refunds may
        be issued for our digital print services and wallet recharges.
      </p>

      <h2 className="text-xl font-bold text-white mt-6 mb-3">1. Nature of Service</h2>
      <p>
        AadhaarPrint provides a digital service that generates a printable
        Aadhaar card image immediately upon successful payment. Since this is a
        digital, instantly-delivered service, all sales are generally considered
        final once the print is generated.
      </p>

      <h2 className="text-xl font-bold text-white mt-6 mb-3">2. Wallet Recharge Refunds</h2>
      <p>
        Money added to your wallet is non-refundable except in the following
        cases:
      </p>
      <ul className="list-disc pl-6 space-y-1">
        <li>
          <strong className="text-white">Duplicate payment:</strong> If you were
          charged multiple times for the same wallet recharge due to a technical
          error, the duplicate amount will be refunded to your original payment
          method within 5–7 working days.
        </li>
        <li>
          <strong className="text-white">Failed transaction with deduction:</strong>{" "}
          If the payment was deducted from your bank but the wallet was not
          credited, the amount will be auto-reversed within 7 working days. If
          not, please contact us with the transaction details.
        </li>
        <li>
          <strong className="text-white">Unauthorised transaction:</strong> If
          you believe a transaction was made without your authorisation, please
          report it to us within 24 hours.
        </li>
      </ul>

      <h2 className="text-xl font-bold text-white mt-6 mb-3">3. Print Service Refunds</h2>
      <p>
        Refunds for individual print charges may be issued only in the following
        cases:
      </p>
      <ul className="list-disc pl-6 space-y-1">
        <li>
          <strong className="text-white">Technical failure:</strong> If the
          print generation failed due to a fault on our end and you did not
          receive a usable output, the wallet amount will be auto-refunded.
        </li>
        <li>
          <strong className="text-white">Server downtime:</strong> If the
          service was unavailable after a charge was placed, full refund will be
          credited back to your wallet.
        </li>
      </ul>

      <p className="text-white/65">
        <strong className="text-white">Not eligible for refund:</strong>
      </p>
      <ul className="list-disc pl-6 space-y-1">
        <li>Print successfully generated and downloaded.</li>
        <li>User entered incorrect Aadhaar details.</li>
        <li>User is dissatisfied with the print quality after successful generation.</li>
        <li>Loss of downloaded file from user's device.</li>
      </ul>

      <h2 className="text-xl font-bold text-white mt-6 mb-3">4. Cancellation</h2>
      <p>
        Once a print has been generated and the wallet has been debited, the
        transaction cannot be cancelled. Wallet recharge transactions, once
        completed successfully, cannot be reversed unless they fall under the
        refund conditions above.
      </p>

      <h2 className="text-xl font-bold text-white mt-6 mb-3">5. How to Request a Refund</h2>
      <p>To request a refund, please email us at{" "}
        <span className="text-orange-300">support@sendhanamak.replit.app</span>{" "}
        with the following details:
      </p>
      <ul className="list-disc pl-6 space-y-1">
        <li>Your registered email address</li>
        <li>Transaction ID / Order Reference</li>
        <li>Date and amount of the transaction</li>
        <li>Reason for the refund request</li>
        <li>Screenshot of the bank/UPI debit message (for failed transactions)</li>
      </ul>

      <h2 className="text-xl font-bold text-white mt-6 mb-3">6. Refund Processing Time</h2>
      <ul className="list-disc pl-6 space-y-1">
        <li>
          <strong className="text-white">Review:</strong> Refund requests are
          reviewed within 2 business days of receipt.
        </li>
        <li>
          <strong className="text-white">Approval:</strong> If approved, refunds
          are processed within 5 business days.
        </li>
        <li>
          <strong className="text-white">Bank credit:</strong> The refunded
          amount will reflect in your account within 5–7 working days,
          depending on your bank.
        </li>
      </ul>

      <h2 className="text-xl font-bold text-white mt-6 mb-3">7. Mode of Refund</h2>
      <p>
        Refunds will always be processed back to the original payment method
        (UPI, card, net banking, etc.) used for the transaction. We do not
        process cash refunds or refunds to a different account.
      </p>

      <h2 className="text-xl font-bold text-white mt-6 mb-3">8. Chargebacks</h2>
      <p>
        We strongly encourage users to contact us first before raising a
        chargeback with their bank. Unjustified chargebacks may result in
        permanent suspension of the user's account and may be reported to
        relevant authorities.
      </p>

      <h2 className="text-xl font-bold text-white mt-6 mb-3">9. Contact</h2>
      <p>
        For any questions about this Refund Policy, please contact our support
        team at <span className="text-orange-300">support@sendhanamak.replit.app</span>.
      </p>
    </PolicyLayout>
  );
}
