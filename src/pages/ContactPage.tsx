import PolicyLayout from "@/components/PolicyLayout";
import { Mail, Phone, MapPin, Clock } from "lucide-react";

export default function ContactPage() {
  return (
    <PolicyLayout
      title="Contact Us"
      subtitle="We're here to help. Reach out to us anytime."
      lastUpdated="April 27, 2026"
    >
      <p>
        If you have any questions, concerns, or feedback about our service, please
        feel free to contact us using any of the methods below. Our team will get
        back to you as soon as possible.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 not-prose mt-6">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-orange-500/20 rounded-xl flex items-center justify-center">
              <Mail className="w-5 h-5 text-orange-400" />
            </div>
            <h3 className="text-white font-semibold">Email Support</h3>
          </div>
          <p className="text-white/65 text-sm">support@sendhanamak.replit.app</p>
          <p className="text-white/45 text-xs mt-1">Reply within 24 hours</p>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-orange-500/20 rounded-xl flex items-center justify-center">
              <Phone className="w-5 h-5 text-orange-400" />
            </div>
            <h3 className="text-white font-semibold">Phone Support</h3>
          </div>
          <p className="text-white/65 text-sm">Available on request via email</p>
          <p className="text-white/45 text-xs mt-1">Mon - Sat, 10 AM - 7 PM IST</p>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-orange-500/20 rounded-xl flex items-center justify-center">
              <MapPin className="w-5 h-5 text-orange-400" />
            </div>
            <h3 className="text-white font-semibold">Address</h3>
          </div>
          <p className="text-white/65 text-sm">India</p>
          <p className="text-white/45 text-xs mt-1">Online service</p>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-orange-500/20 rounded-xl flex items-center justify-center">
              <Clock className="w-5 h-5 text-orange-400" />
            </div>
            <h3 className="text-white font-semibold">Business Hours</h3>
          </div>
          <p className="text-white/65 text-sm">Monday – Saturday</p>
          <p className="text-white/45 text-xs mt-1">10:00 AM – 7:00 PM IST</p>
        </div>
      </div>

      <h2 className="text-xl font-bold text-white mt-8 mb-3">Customer Support</h2>
      <p>
        For the fastest response, please email us with the following details:
      </p>
      <ul className="list-disc pl-6 space-y-1">
        <li>Your registered email address</li>
        <li>Order/Transaction ID (if applicable)</li>
        <li>A clear description of your query or issue</li>
        <li>Screenshots, if relevant</li>
      </ul>

      <h2 className="text-xl font-bold text-white mt-8 mb-3">Grievance Officer</h2>
      <p>
        If you are not satisfied with the response from our customer support, you
        may escalate your concern to our grievance officer by emailing
        <span className="text-orange-300"> grievance@sendhanamak.replit.app</span>.
        We will acknowledge your complaint within 48 hours and aim to resolve it
        within 15 business days.
      </p>

      <h2 className="text-xl font-bold text-white mt-8 mb-3">Feedback</h2>
      <p>
        We value your feedback. If you have suggestions to improve our service,
        please write to us at the email address above.
      </p>
    </PolicyLayout>
  );
}
