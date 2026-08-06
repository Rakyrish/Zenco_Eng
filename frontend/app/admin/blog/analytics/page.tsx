'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Eye, TrendingUp, BarChart2, Clock, MousePointerClick, Percent, Bot, Newspaper } from 'lucide-react'
import { getBlogAnalytics } from '@/lib/admin/api'

interface AnalyticsData {
  total_views: number
  organic_visits: number | null
  click_through_rate: number | null
  average_read_time: number
  bounce_rate: number | null
  conversion_rate: number | null
  total_blog_count: number
  ai_generated_count: number
  top_performing_blogs: any[]
  visitor_trends: { date: string; visits: number }[]
  automation_schedule: { runs_per_week: number; days: string[]; times_eat: string[] }
  message?: string
}

function StatCard({ icon: Icon, label, value, sub, color }: { icon: any; label: string; value: string; sub?: string; color: string }) {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">{label}</p>
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${color}`}>
          <Icon size={16} className="text-white" />
        </div>
      </div>
      <p className="text-3xl font-extrabold text-gray-900 dark:text-white">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  )
}

export default function BlogAnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getBlogAnalytics()
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="w-10 h-10 border-4 border-[#0C094D]/20 border-t-[#0C094D] rounded-full animate-spin" />
      </div>
    )
  }

  if (!data) {
    return <div className="text-center py-20 text-gray-400">Failed to load analytics. Please try again.</div>
  }

  const hasTrends = data.visitor_trends.length > 0
  const maxVisits = Math.max(...data.visitor_trends.map(t => t.visits), 1)
  const na = (v: number | null, suffix = '') => v == null ? 'N/A' : `${v}${suffix}`

  return (
    <div className="space-y-6 max-w-[1400px]">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/admin/blog" className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 transition-colors">
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">Blog Analytics</h1>
            <p className="text-sm text-gray-500 mt-0.5">Performance overview of all published engineering content</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold text-gray-500 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl px-3 py-2 shadow-sm">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          Live Data
        </div>
      </div>

      {data.message && (
        <div className="text-xs text-gray-500 bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl px-4 py-2.5">
          {data.message}
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Eye} label="Total Views" value={data.total_views.toLocaleString()} sub="All time" color="bg-blue-500" />
        <StatCard icon={TrendingUp} label="Organic Visits" value={na(data.organic_visits)} sub={data.organic_visits == null ? 'Requires GA4 integration' : undefined} color="bg-emerald-500" />
        <StatCard icon={MousePointerClick} label="Click-Through Rate" value={na(data.click_through_rate, '%')} sub={data.click_through_rate == null ? 'Requires GA4 integration' : 'To products/services'} color="bg-orange-500" />
        <StatCard icon={Clock} label="Avg. Read Time" value={`${data.average_read_time} min`} sub="Per article" color="bg-purple-500" />
        <StatCard icon={Percent} label="Bounce Rate" value={na(data.bounce_rate, '%')} sub={data.bounce_rate == null ? 'Requires GA4 integration' : 'Blog pages'} color="bg-amber-500" />
        <StatCard icon={TrendingUp} label="Conversion Rate" value={na(data.conversion_rate, '%')} sub={data.conversion_rate == null ? 'Requires GA4 integration' : 'Inquiry submissions'} color="bg-rose-500" />
        <StatCard icon={Newspaper} label="Published Posts" value={data.total_blog_count.toLocaleString()} sub="Live articles" color="bg-[#0C094D]" />
        <StatCard icon={Bot} label="AI Generated" value={data.ai_generated_count.toLocaleString()} sub="Auto-published" color="bg-indigo-500" />
      </div>

      {/* Traffic Chart */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-base font-bold text-gray-900 dark:text-white">Visitor Trends</h2>
            <p className="text-xs text-gray-400 mt-0.5">Daily visits — last 30 days</p>
          </div>
          <BarChart2 size={20} className="text-gray-300" />
        </div>
        {hasTrends ? (
          <>
            <div className="flex items-end gap-1 h-36">
              {data.visitor_trends.map((t, i) => {
                const pct = (t.visits / maxVisits) * 100
                const isWeekend = new Date(t.date).getDay() % 6 === 0
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1 group relative">
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-900 dark:bg-gray-700 text-white text-[10px] font-semibold px-2 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                      {t.visits.toLocaleString()} · {t.date}
                    </div>
                    <div className={`w-full rounded-t-sm transition-all duration-300 ${isWeekend ? 'bg-[#F26C0C]/40' : 'bg-[#0C094D]/50 group-hover:bg-[#0C094D]'}`}
                      style={{ height: `${Math.max(pct, 4)}%` }} />
                  </div>
                )
              })}
            </div>
            <div className="flex justify-between mt-2 text-[10px] text-gray-400">
              <span>{data.visitor_trends[0]?.date}</span>
              <span>{data.visitor_trends[data.visitor_trends.length - 1]?.date}</span>
            </div>
          </>
        ) : (
          <p className="text-sm text-gray-400 text-center py-10">No daily visit data available — requires a GA4 integration.</p>
        )}
      </div>

      {/* Top Posts */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm">
        <h2 className="text-base font-bold text-gray-900 dark:text-white mb-4">Top Performing Articles</h2>
        <div className="space-y-3">
          {data.top_performing_blogs.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">No published posts yet.</p>
          ) : data.top_performing_blogs.map((post, i) => {
            const maxV = Math.max(...data.top_performing_blogs.map((p: any) => p.views_count), 1)
            const pct = (post.views_count / maxV) * 100
            return (
              <div key={post.id} className="flex items-center gap-4">
                <span className="text-lg font-extrabold text-gray-200 dark:text-gray-700 w-6 text-center flex-shrink-0">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{post.title}</p>
                  <div className="flex items-center gap-3 mt-1.5">
                    <div className="flex-1 bg-gray-100 dark:bg-gray-800 h-1.5 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-[#0C094D] to-indigo-500 rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-xs font-bold tabular-nums text-gray-500 flex-shrink-0">{post.views_count.toLocaleString()} views</span>
                  </div>
                </div>
                <Link href={`/admin/blog/${post.id}/edit`}
                  className="text-xs text-gray-400 hover:text-[#0C094D] dark:hover:text-white transition-colors font-semibold flex-shrink-0">
                  Edit →
                </Link>
              </div>
            )
          })}
        </div>
      </div>

      {/* Automation Health */}
      <div className="bg-gradient-to-br from-[#0C094D] to-indigo-700 rounded-2xl p-6 shadow-lg text-white">
        <div className="flex items-center gap-3 mb-4">
          <Bot size={22} className="text-indigo-200" />
          <h2 className="text-base font-bold">AI Automation Health</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center">
            <p className="text-2xl font-extrabold">{data.ai_generated_count}</p>
            <p className="text-xs text-indigo-200 mt-1">AI Articles Published</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center">
            <p className="text-2xl font-extrabold">{data.automation_schedule.runs_per_week}×</p>
            <p className="text-xs text-indigo-200 mt-1">Weekly Generation Rate</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center">
            <p className="text-2xl font-extrabold capitalize">{data.automation_schedule.days.join(' & ') || 'N/A'}</p>
            <p className="text-xs text-indigo-200 mt-1">Scheduled Publish Days</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center">
            <p className="text-2xl font-extrabold">{data.automation_schedule.times_eat.join(', ') || 'N/A'}</p>
            <p className="text-xs text-indigo-200 mt-1">Publish Time (EAT)</p>
          </div>
        </div>
      </div>
    </div>
  )
}
