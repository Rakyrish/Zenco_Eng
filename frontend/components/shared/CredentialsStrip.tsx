import Image from 'next/image'
import { Award, BadgeCheck, Building2, Handshake } from 'lucide-react'
import { getPartners } from '@/lib/api'
import type { Partner } from '@/types'

/**
 * Public trust signals — certifications, manufacturer partnerships, industry
 * associations, and named clients.
 *
 * Renders nothing until real records are activated in Admin → Credentials.
 * That is deliberate: an empty or placeholder-filled credentials block is
 * worse than no block at all, and the seeded placeholders are inactive so the
 * public API never returns them.
 */

type Group = {
  key: Partner['partner_type']
  label: string
  blurb: string
  icon: React.ReactNode
}

const GROUPS: Group[] = [
  {
    key: 'certification',
    label: 'Certifications',
    blurb: 'Independently verified quality and safety standards.',
    icon: <BadgeCheck size={17} className="text-accent" />,
  },
  {
    key: 'supplier',
    label: 'Manufacturer Partnerships',
    blurb: 'Direct supply relationships with the mills that make the material.',
    icon: <Handshake size={17} className="text-accent" />,
  },
  {
    key: 'distributor',
    label: 'Distribution Partners',
    blurb: 'Regional distribution across East Africa.',
    icon: <Building2 size={17} className="text-accent" />,
  },
  {
    key: 'association',
    label: 'Industry Memberships',
    blurb: 'Trade and engineering bodies we belong to.',
    icon: <Award size={17} className="text-accent" />,
  },
]

export default async function CredentialsStrip({
  heading = 'Certifications & Partnerships',
  intro,
}: {
  heading?: string
  intro?: string
}) {
  const partners = await getPartners().catch(() => [] as Partner[])
  if (!partners.length) return null

  const groups = GROUPS
    .map(group => ({ ...group, items: partners.filter(partner => partner.partner_type === group.key) }))
    .filter(group => group.items.length > 0)

  const clients = partners.filter(partner => partner.partner_type === 'client')
  if (!groups.length && !clients.length) return null

  return (
    <section className="border-t border-zinc-200 bg-white py-14">
      <div className="container-xl px-4">
        <p className="text-xs font-black uppercase tracking-[0.28em] text-accent">Credentials</p>
        <h2 className="mt-3 text-3xl font-black leading-tight text-primary">{heading}</h2>
        {intro && <p className="mt-3 max-w-2xl text-sm leading-7 text-zinc-600">{intro}</p>}

        {!!groups.length && (
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {groups.map(group => (
              <div key={group.key} className="rounded-lg border border-zinc-200 bg-zinc-50 p-6">
                <h3 className="flex items-center gap-2 text-sm font-black uppercase tracking-wide text-primary">
                  {group.icon}
                  {group.label}
                </h3>
                <p className="mt-1.5 text-xs leading-5 text-zinc-500">{group.blurb}</p>
                <ul className="mt-4 space-y-3">
                  {group.items.map(item => (
                    <li key={item.id} className="flex items-start gap-3">
                      {item.logo ? (
                        <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded border border-zinc-200 bg-white">
                          <Image src={item.logo} alt={`${item.name} logo`} fill sizes="36px" className="object-contain p-1" />
                        </span>
                      ) : (
                        <BadgeCheck size={16} className="mt-0.5 shrink-0 text-accent" />
                      )}
                      <span className="min-w-0">
                        <span className="block text-sm font-bold leading-snug text-primary">
                          {item.url ? (
                            <a href={item.url} target="_blank" rel="noopener noreferrer nofollow" className="hover:text-accent">
                              {item.name}
                            </a>
                          ) : (
                            item.name
                          )}
                        </span>
                        {item.description && (
                          <span className="mt-0.5 block text-xs leading-5 text-zinc-500">{item.description}</span>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        {!!clients.length && (
          <div className="mt-8">
            <h3 className="text-sm font-black uppercase tracking-wide text-primary">Trusted By</h3>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              {clients.map(client => (
                <span
                  key={client.id}
                  title={client.description || client.name}
                  className="flex items-center gap-2 rounded-md border border-zinc-200 bg-white px-4 py-2.5"
                >
                  {client.logo && (
                    <span className="relative h-6 w-6 shrink-0 overflow-hidden">
                      <Image src={client.logo} alt={`${client.name} logo`} fill sizes="24px" className="object-contain" />
                    </span>
                  )}
                  <span className="text-sm font-bold text-primary">{client.name}</span>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
