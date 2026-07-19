import Link from 'next/link'

export default function ProductNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-4 text-center">
      <h1 className="text-2xl font-black text-primary">Product Not Found</h1>
      <p className="mb-6 mt-2 max-w-md text-sm text-zinc-500">The product you are looking for does not exist or is not currently published.</p>
      <Link href="/products" className="btn-primary">Back to Catalog</Link>
    </div>
  )
}
