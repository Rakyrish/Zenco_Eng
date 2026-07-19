import Link from 'next/link'

export default function BlogPostNotFound() {
  return (
    <div className="min-h-screen bg-surface flex items-center justify-center flex-col px-4 text-center">
      <h1 className="text-2xl font-bold text-primary mb-2">Article Not Found</h1>
      <p className="text-gray-500 mb-6">The blog post you are looking for has been archived or does not exist.</p>
      <Link href="/blog" className="btn-primary">Back to Blog</Link>
    </div>
  )
}
