#!/usr/bin/env node
/**
 * Verifies both branches of `productSchema` against Google's Product /
 * merchant-listing requirements.
 *
 * Why this exists: no product currently carries a price, so the priced branch
 * never executes in production and cannot be checked by crawling the live site.
 * That branch is exactly what makes every product page a valid merchant listing
 * the moment a price is entered, so it needs verifying without publishing a
 * price we do not have.
 *
 * The real `lib/metadata.ts` is compiled and exercised — not a copy — so this
 * cannot drift from what ships.
 *
 *   node scripts/verify-product-schema.mjs
 */
import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync, rmSync, readFileSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const out = mkdtempSync(join(tmpdir(), 'schema-verify-'))
let failures = 0

// The schema reads NEXT_PUBLIC_* config at module load. Without it every
// config-derived field is empty and the run reports failures that say nothing
// about the code, so load the deployed .env (same keys the image is built with).
const envFile = join(root, '..', '.env')
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)$/)
    if (!m) continue
    const [, key, rawValue] = m
    const value = rawValue.trim().replace(/^["']|["']$/g, '')
    // docker-compose maps a handful of bare names onto NEXT_PUBLIC_* build args.
    const alias = { COMPANY_COUNTRY: 'NEXT_PUBLIC_COMPANY_COUNTRY',
                    COMPANY_CITY: 'NEXT_PUBLIC_COMPANY_CITY',
                    COMPANY_PHONE_NUMBER: 'NEXT_PUBLIC_PHONE_NUMBER',
                    COMPANY_EMAIL: 'NEXT_PUBLIC_COMPANY_EMAIL',
                    COMPANY_FULL_NAME: 'NEXT_PUBLIC_COMPANY_FULL_NAME',
                    COMPANY_NAME: 'NEXT_PUBLIC_COMPANY_NAME',
                    SITE_CURRENCY: 'NEXT_PUBLIC_CURRENCY' }[key]
    process.env[key] ??= value
    if (alias) process.env[alias] ??= value
  }
}
process.env.NEXT_PUBLIC_SITE_URL ??= 'https://zencoengineering.com'
// Both switch positions are exercised below, so force the priced path on here
// and re-load the module with it off afterwards.
process.env.NEXT_PUBLIC_PUBLISH_PRICES = 'true'

function check(name, condition, detail = '') {
  if (condition) {
    console.log(`  ok    ${name}`)
  } else {
    failures++
    console.log(`  FAIL  ${name}${detail ? ` — ${detail}` : ''}`)
  }
}

// ─── Compile the real module ────────────────────────────────────────────────
const tsconfig = join(out, 'tsconfig.json')
writeFileSync(tsconfig, JSON.stringify({
  compilerOptions: {
    target: 'ES2020', module: 'CommonJS', moduleResolution: 'node',
    // rootDir is pinned so the emitted tree mirrors the source tree; without it
    // tsc infers the common ancestor of the input set and the output path moves.
    outDir: out, rootDir: root, baseUrl: root, paths: { '@/*': ['./*'] },
    skipLibCheck: true, esModuleInterop: true, strict: false, noEmitOnError: false,
  },
  files: [join(root, 'lib/metadata.ts')],
}))

try {
  execFileSync(join(root, 'node_modules/.bin/tsc'), ['-p', tsconfig], { stdio: 'pipe' })
} catch {
  // tsc reports type errors from the wider project graph; emit is what matters.
}

const require = createRequire(import.meta.url)

// tsc resolves the `@/*` alias for type-checking but leaves it verbatim in the
// emitted JS, so Node cannot resolve it at runtime. Point `@/` at the compiled
// tree for the duration of this script.
const Module = require('node:module')
const resolveFilename = Module._resolveFilename
Module._resolveFilename = function (request, ...rest) {
  return resolveFilename.call(
    this, request.startsWith('@/') ? join(out, request.slice(2)) : request, ...rest)
}

const { productSchema } = require(join(out, 'lib/metadata.js'))

const base = {
  name: 'Ceramic Fiber Blanket (1260°C)',
  description: 'Alumina-silica insulation blanket rated to 1260°C.',
  slug: 'ceramic-fiber-blanket',
  availability: 'in_stock',
  category_name: 'Ceramic Fibre Products',
  sku: 'ZEN-CFP-0001',
}

// ─── Branch 1: quote-only (today's production state) ────────────────────────
console.log('\nquote-only product (no price):')
const quoteOnly = productSchema({ ...base, price: null })
check('@type is Product', quoteOnly['@type'] === 'Product')
check('has name', Boolean(quoteOnly.name))
check('has image', Boolean(quoteOnly.image))
check('omits offers entirely', !('offers' in quoteOnly),
  'a price-less Offer is what produced the original "Missing field price" error')
check('emits real sku', quoteOnly.sku === 'ZEN-CFP-0001')
check('emits no fabricated mpn', !('mpn' in quoteOnly))

// ─── Branch 2: priced (valid merchant listing) ──────────────────────────────
console.log('\npriced product (merchant listing):')
const priced = productSchema({ ...base, price: '4500', priceCurrency: 'KES' })
const offer = priced.offers
check('offers present', Boolean(offer))
check('offers.price set and positive', Number(offer?.price) > 0, `got ${offer?.price}`)
check('offers.price is a string, 2dp', offer?.price === '4500.00', `got ${JSON.stringify(offer?.price)}`)
check('offers.priceCurrency set', offer?.priceCurrency === 'KES')
check('availability is a schema.org URL',
  String(offer?.availability).startsWith('https://schema.org/'))
check('itemCondition set', Boolean(offer?.itemCondition))
check('priceValidUntil is a future ISO date',
  /^\d{4}-\d{2}-\d{2}$/.test(offer?.priceValidUntil || '') &&
  new Date(offer.priceValidUntil) > new Date())
check('hasMerchantReturnPolicy present', Boolean(offer?.hasMerchantReturnPolicy))
// Google requires ISO 3166-1 alpha-2 here, not a country name like "Kenya".
check('applicableCountry is an ISO alpha-2 code',
  /^[A-Z]{2}$/.test(offer?.hasMerchantReturnPolicy?.applicableCountry || ''),
  `got ${JSON.stringify(offer?.hasMerchantReturnPolicy?.applicableCountry)}`)
check('shippingDetails present', Boolean(offer?.shippingDetails))
check('shippingDestination is an ISO alpha-2 code',
  /^[A-Z]{2}$/.test(offer?.shippingDetails?.shippingDestination?.addressCountry || ''),
  `got ${JSON.stringify(offer?.shippingDetails?.shippingDestination?.addressCountry)}`)
check('shipping has deliveryTime', Boolean(offer?.shippingDetails?.deliveryTime))
check('seller references the org node', offer?.seller?.['@id']?.includes('#organization'))

// ─── Edge cases that must NOT produce an offer ──────────────────────────────
console.log('\nnon-prices must not create an offer:')
for (const [label, value] of [
  ['zero', 0], ['zero string', '0'], ['empty string', ''],
  ['undefined', undefined], ['negative', -10], ['non-numeric', 'POA'],
]) {
  const r = productSchema({ ...base, price: value })
  check(`${label} → no offers`, !('offers' in r))
}

// ─── The kill switch: PUBLISH_PRICES=false must suppress prices entirely ────
// This is the setting production actually runs on, so it matters more than the
// priced path: even with a price sitting in the database, nothing may reach the
// public page or the schema.
console.log('\nPUBLISH_PRICES=false (production setting):')
process.env.NEXT_PUBLIC_PUBLISH_PRICES = 'false'
for (const key of Object.keys(require.cache)) delete require.cache[key]
const { productSchema: suppressed } = require(join(out, 'lib/metadata.js'))

const withPriceButSuppressed = suppressed({ ...base, price: '4500', priceCurrency: 'KES' })
check('priced product emits no offers', !('offers' in withPriceButSuppressed),
  'a DB price must not reach the public schema while the switch is off')
check('no price string anywhere in the schema',
  !/"price"|priceCurrency|priceSpecification/.test(JSON.stringify(withPriceButSuppressed)))
check('product is still fully described',
  Boolean(withPriceButSuppressed.name && withPriceButSuppressed.image &&
          withPriceButSuppressed.sku && withPriceButSuppressed.category))

rmSync(out, { recursive: true, force: true })
console.log(failures === 0
  ? '\nAll product schema checks passed.'
  : `\n${failures} check(s) FAILED.`)
process.exit(failures === 0 ? 0 : 1)
