import { redirect } from 'next/navigation'

export default function GenerateBlogRedirect() {
  redirect('/admin/blog/new?generate=true')
}
