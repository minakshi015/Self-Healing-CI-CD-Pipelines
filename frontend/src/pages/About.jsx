export default function About() {
  return (
    <div className="min-h-screen bg-white">
      <div className="flex items-center justify-center min-h-screen px-6">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[#4f46e5] mb-4">About</p>
          <h1 className="text-5xl font-black text-slate-950 mb-6">About FixOps</h1>
          <p className="max-w-3xl mx-auto text-xl text-slate-600 leading-8">
            FixOps is a modern platform designed to simplify and optimize your DevOps and CI/CD operations.
            We believe that managing pipelines shouldn't be complicated — it should be intelligent, automated, and reliable.
          </p>
          <a href="/#contact" className="mt-8 inline-block bg-[#4f46e5] hover:bg-[#4338ca] text-white px-8 py-3 rounded-full font-semibold transition">
            Contact us
          </a>
        </div>
      </div>
    </div>
  )
}