import { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import Alert from '../components/common/Alert';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import InputField from '../components/common/InputField';

function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '+91 ',
    city: 'Coimbatore',
    message: '',
  });
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      setError('Please fill in your name, email address, and message.');
      return;
    }
    setSubmitted(true);
  };

  return (
    <div className="bg-slate-50 pb-16">
      <section className="bg-navy-900 py-14 text-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Badge variant="orange">Support &amp; Enquiries</Badge>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Contact FixMate India
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-slate-300 sm:text-base">
            Have a question about a booking, technician onboarding, or city coverage across Tamil
            Nadu? Reach our support desk below.
          </p>
        </div>
      </section>

      <div className="mx-auto mt-10 max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h2 className="text-base font-bold text-navy-900">Tamil Nadu Support Hub</h2>
              <ul className="mt-4 space-y-4 text-sm text-slate-600">
                <li className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-accent-500" />
                  <div>
                    <p className="font-semibold text-navy-900">Phone Helpline</p>
                    <p>+91 98400 00000</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-accent-500" />
                  <div>
                    <p className="font-semibold text-navy-900">Email Support</p>
                    <p>support@fixmate.in</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent-500" />
                  <div>
                    <p className="font-semibold text-navy-900">Office Address</p>
                    <p>Avinashi Road, Peelamedu, Coimbatore, Tamil Nadu 641004</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                  <div>
                    <p className="font-semibold text-navy-900">Support Hours</p>
                    <p>Monday – Sunday, 8:00 AM – 8:00 PM IST</p>
                  </div>
                </li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
              {submitted ? (
                <div className="py-8 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                    <CheckCircle2 className="h-7 w-7" />
                  </div>
                  <h2 className="mt-4 text-lg font-bold text-navy-900">Enquiry Recorded</h2>
                  <p className="mt-1.5 text-sm text-slate-600">
                    Thank you, {formData.name}. Our Tamil Nadu support desk will follow up at{' '}
                    <span className="font-semibold text-navy-900">{formData.email}</span>.
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-5"
                    onClick={() => {
                      setSubmitted(false);
                      setFormData({ ...formData, message: '' });
                    }}
                  >
                    Send Another Message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <h2 className="text-lg font-bold text-navy-900">Send Us a Message</h2>
                  <Alert variant="error" message={error} />

                  <div className="grid gap-4 sm:grid-cols-2">
                    <InputField
                      id="contact-name"
                      name="name"
                      label="Your Name"
                      value={formData.name}
                      onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                      placeholder="e.g., Senthil Kumar"
                      required
                    />
                    <InputField
                      id="contact-email"
                      name="email"
                      type="email"
                      label="Email Address"
                      value={formData.email}
                      onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
                      placeholder="you@example.in"
                      required
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <InputField
                      id="contact-phone"
                      name="phone"
                      label="Mobile (+91)"
                      value={formData.phone}
                      onChange={(e) => setFormData((p) => ({ ...p, phone: e.target.value }))}
                    />
                    <InputField
                      id="contact-city"
                      name="city"
                      label="City"
                      value={formData.city}
                      onChange={(e) => setFormData((p) => ({ ...p, city: e.target.value }))}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="mb-1.5 block text-sm font-medium text-slate-700"
                    >
                      Message <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      value={formData.message}
                      onChange={(e) => setFormData((p) => ({ ...p, message: e.target.value }))}
                      placeholder="How can our team assist you?"
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none"
                      required
                    />
                  </div>

                  <Button type="submit">
                    <Send className="h-4 w-4" />
                    Send Message
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ContactPage;
