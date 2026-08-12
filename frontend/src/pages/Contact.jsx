export default function Contact() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#eef2ff] to-[#f0f9ff]">
      <div className="flex items-center justify-center min-h-screen px-6">
        <div className="max-w-2xl w-full">
          <div className="text-center mb-12">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[#4f46e5] mb-4">Get in Touch</p>
            <h1 className="text-4xl sm:text-5xl font-black text-slate-950 mb-6">Contact Us</h1>
            <p className="text-lg sm:text-xl text-slate-600 leading-8">
              Have a question about FixOps? Our team is ready to help with onboarding, integrations, and support.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2">
            <div className="rounded-2xl border border-white/80 bg-white p-10 shadow-lg">
              <h3 className="text-2xl font-bold text-slate-950 mb-8">Contact Information</h3>
              <div className="space-y-8">
                <div>
                  <p className="text-base font-semibold uppercase tracking-[0.15em] text-[#4f46e5] mb-2">Email</p>
                  <p className="text-lg text-slate-700">hello@fixops.io</p>
                </div>
                <div>
                  <p className="text-base font-semibold uppercase tracking-[0.15em] text-[#4f46e5] mb-2">Phone</p>
                  <p className="text-lg text-slate-700">+1 (555) 123-4567</p>
                </div>
                <div>
                  <p className="text-base font-semibold uppercase tracking-[0.15em] text-[#4f46e5] mb-2">Support</p>
                  <p className="text-lg text-slate-700">Monday - Friday, 9am - 5pm EST</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-white/80 bg-white p-10 shadow-lg">
              <h3 className="text-2xl font-bold text-slate-950 mb-2">Send us a message</h3>
              <p className="text-base text-slate-600 mb-8">We'll get back to you within 24 hours.</p>
              <form className="space-y-5">
                <div>
                  <label className="block text-base font-medium text-slate-700 mb-2">Full name</label>
                  <input type="text" placeholder="John Doe" className="w-full rounded-lg border border-slate-200 bg-[#f8fbff] px-4 py-3 text-base outline-none transition focus:border-[#4f46e5] focus:ring-2 focus:ring-[#4f46e5]/10" />
                </div>
                <div>
                  <label className="block text-base font-medium text-slate-700 mb-2">Email address</label>
                  <input type="email" placeholder="john@example.com" className="w-full rounded-lg border border-slate-200 bg-[#f8fbff] px-4 py-3 text-base outline-none transition focus:border-[#4f46e5] focus:ring-2 focus:ring-[#4f46e5]/10" />
                </div>
                <div>
                  <label className="block text-base font-medium text-slate-700 mb-2">Message</label>
                  <textarea rows="4" placeholder="Tell us how we can help" className="w-full rounded-lg border border-slate-200 bg-[#f8fbff] px-4 py-3 text-base outline-none transition focus:border-[#4f46e5] focus:ring-2 focus:ring-[#4f46e5]/10" />
                </div>
                <button type="button" className="w-full rounded-lg bg-[#4f46e5] px-6 py-3 text-base font-semibold text-white transition hover:bg-[#4338ca]">
                  Send message
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}