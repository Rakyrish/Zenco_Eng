import Link from 'next/link'

export default function ServiceNotFound() {
  return (
    <main className="min-h-screen bg-zinc-50 py-16">
      <div className="container-xl px-4 text-center">
        <p className="text-xs font-black uppercase tracking-[0.24em] text-accent">Service Guidance</p>
        <h1 className="mt-3 text-3xl font-black text-primary">Service Not Listed</h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-zinc-600">
          This service page is not available, but our team can still help with product selection, quotation support, and technical guidance.
        </p>
        <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/services" className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-5 text-sm font-black text-white hover:bg-primary-600">
            Browse Services
          </Link>
          <Link href="/contact?type=technical" className="inline-flex h-11 items-center justify-center rounded-md border border-zinc-200 bg-white px-5 text-sm font-black text-primary hover:border-accent">
            Contact Technical Team
          </Link>
        </div>
      </div>
    </main>
  )
}
