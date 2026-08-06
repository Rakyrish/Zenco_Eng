"""
Management command: seed_industries
Seeds 10 refractory & insulation industry sectors into the Industry model.
Safe to re-run — uses update_or_create on slug.
"""
from django.core.management.base import BaseCommand
from apps.industries.models import Industry


INDUSTRIES_DATA = [
    {
        'name': 'Cement Manufacturing',
        'slug': 'cement-industry',
        'tagline': 'Refractory Linings and Insulation for Rotary Kilns and Preheater Towers',
        'short_description': 'Dense and insulating refractory bricks, castables, and insulation for cement rotary kilns, preheater towers, and coolers.',
        'icon': 'Building2',
        'sort_order': 1,
        'seo_title': 'Refractory & Insulation Supplier for Cement Plants Kenya | Zenco',
        'seo_description': 'Zenco Systems supplies refractory bricks, castables, and insulation to cement manufacturers in Kenya and East Africa. Get a quote today.',
        'challenges': [
            'Abrasive dust, alkali attack, and thermal shock damaging kiln refractory linings',
            'Unplanned refractory failures interrupting continuous kiln operations',
            'Heavy shell heat loss across preheater towers, coolers, and ductwork',
        ],
        'solutions': [
            'Dense and insulating refractory bricks rated for kiln burning zone duty',
            'Refractory castables and ramming mixes for rapid kiln inlet/outlet repairs',
            'Calcium silicate and mineral wool insulation for preheater and cooler shells',
        ],
        'relevant_products': ['refractory-bricks', 'castables-mortars', 'calcium-silicate-products', 'mineral-wool-products', 'expansion-joints'],
    },
    {
        'name': 'Steel Industry',
        'slug': 'steel-industry',
        'tagline': 'Heavy-Duty Refractory Solutions for Steel Manufacturing Operations',
        'short_description': 'Dense refractory bricks, castables, and ceramic fibre products for steel mills, rolling mills, and foundries throughout the region.',
        'icon': 'Layers',
        'sort_order': 2,
        'seo_title': 'Refractory Supplier for Steel Plants Kenya & East Africa | Zenco',
        'seo_description': 'Supply of refractory bricks, castables, and ceramic fibre products to steel mills and foundries in Kenya, Uganda, and Tanzania.',
        'challenges': [
            'Extreme heat, thermal shock, and slag erosion causing premature lining failure',
            'Maintaining consistent campaign life across EAF, ladle, and rolling mill linings',
            'Sourcing specialist refractory shapes quickly to minimise furnace downtime',
        ],
        'solutions': [
            'Dense and magnesia refractory bricks for EAF and ladle linings',
            'High-strength castables and ramming mixes for tundish and ladle repairs',
            'Ceramic fibre blankets and modules for reheat furnace roof insulation',
        ],
        'relevant_products': ['refractory-bricks', 'castables-mortars', 'ceramic-fibre-products', 'gaskets-packings', 'refractory-accessories'],
    },
    {
        'name': 'Glass Industry',
        'slug': 'glass-industry',
        'tagline': 'Specialist Refractories for Glass Tanks, Regenerators, and Lehrs',
        'short_description': 'Fused-cast AZS and silica bricks, ceramic fibre, and calcium silicate insulation for float glass, container glass, and glassware manufacturers.',
        'icon': 'Layers3',
        'sort_order': 3,
        'seo_title': 'Refractory & Insulation Supplier for Glass Plants Kenya | Zenco',
        'seo_description': 'Refractory bricks, ceramic fibre, and insulation for glass manufacturers in Kenya and East Africa. Contact Zenco for a quote.',
        'challenges': [
            'Corrosive molten glass and furnace atmospheres degrading standard refractories',
            'Precise temperature control requirements across forming and annealing',
            'High-temperature insulation demands across tank crowns and checker work',
        ],
        'solutions': [
            'High-density silica and AZS bricks for glass tank linings',
            'Ceramic fibre products for superstructure and checker work insulation',
            'Calcium silicate boards for outer shell and doghouse insulation',
        ],
        'relevant_products': ['refractory-bricks', 'ceramic-fibre-products', 'calcium-silicate-products', 'castables-mortars', 'expansion-joints'],
    },
    {
        'name': 'Power Plants',
        'slug': 'power-plants',
        'tagline': 'Thermal Insulation and Refractory Materials for Boilers, Turbines, and Ducts',
        'short_description': 'Mineral wool, calcium silicate, and refractory castables for thermal, hydro, and diesel power generation facilities.',
        'icon': 'Zap',
        'sort_order': 4,
        'seo_title': 'Insulation & Refractory Supplier for Power Plants East Africa | Zenco',
        'seo_description': 'Mineral wool, calcium silicate insulation, and refractory castables for power plants in Kenya, Uganda, Tanzania, and Rwanda. Zenco Systems.',
        'challenges': [
            'Zero-tolerance for unplanned outages in grid-critical facilities',
            'Heat loss across boiler walls, steam lines, and flue gas ducting reducing efficiency',
            'Regulatory compliance for personnel protection and emissions standards',
        ],
        'solutions': [
            'Mineral wool slabs and pipe sections for high-pressure steam line insulation',
            'Calcium silicate block insulation for boiler and turbine piping',
            'Refractory castables and ceramic fibre modules for combustion chambers and boiler walls',
        ],
        'relevant_products': ['mineral-wool-products', 'calcium-silicate-products', 'castables-mortars', 'ceramic-fibre-products', 'expansion-joints'],
    },
    {
        'name': 'Petrochemical Industry',
        'slug': 'petrochemical-industry',
        'tagline': 'Chemical-Resistant Refractories and Insulation for Reactors and Crackers',
        'short_description': 'Castable refractories, ceramic fibre modules, and insulating bricks for refinery and petrochemical plant furnaces and reactors.',
        'icon': 'FlaskConical',
        'sort_order': 5,
        'seo_title': 'Refractory Supplier for Petrochemical Plants Kenya | Zenco',
        'seo_description': 'Chemical-resistant castables, ceramic fibre, and insulation for petrochemical and refinery operations in East Africa. Zenco Systems.',
        'challenges': [
            'Aggressive chemical environments and thermal cycling degrading refractory linings',
            'Strict process safety standards for reformer, FCC, and pyrolysis furnace linings',
            'Minimising heat loss across process vessels and high-temperature pipework',
        ],
        'solutions': [
            'Chemical-resistant castables for reactor and FCC unit linings',
            'Ceramic fibre modules for reformer furnace wall insulation',
            'Mineral wool pipe insulation and high-temperature gaskets for process lines',
        ],
        'relevant_products': ['castables-mortars', 'ceramic-fibre-products', 'mineral-wool-products', 'gaskets-packings', 'refractory-bricks'],
    },
    {
        'name': 'Oil & Gas',
        'slug': 'oil-gas',
        'tagline': 'Fire-Rated Insulation and Refractory Linings for Fired Heaters and Flares',
        'short_description': 'Ceramic fibre modules, refractory castables, and passive fire protection insulation for oil exploration, refining, and pipeline operations.',
        'icon': 'Droplets',
        'sort_order': 6,
        'seo_title': 'Refractory & Insulation Supplier for Oil & Gas East Africa | Zenco',
        'seo_description': 'Ceramic fibre, refractory castables, and fire protection insulation for oil and gas operations in Kenya and East Africa. Get a quotation.',
        'challenges': [
            'Remote field locations with limited access to rapid material supply',
            'Refractory lining requirements for fired heaters, flare tips, and thermal oxidisers',
            'Passive fire protection insulation needs for structural steelwork and vessels',
        ],
        'solutions': [
            'Ceramic fibre modules and blankets for fired heater and furnace linings',
            'Refractory castables for flare tips and thermal oxidisers',
            'Calcium silicate boards and mineral wool insulation for structural fire protection',
        ],
        'relevant_products': ['ceramic-fibre-products', 'castables-mortars', 'calcium-silicate-products', 'mineral-wool-products', 'gaskets-packings'],
    },
    {
        'name': 'Sugar Industry',
        'slug': 'sugar-industry',
        'tagline': 'Boiler Refractory Linings and Thermal Insulation for Sugar Mills',
        'short_description': 'Refractory bricks, castables, and mineral wool insulation for bagasse-fired boilers, evaporators, and juice heaters.',
        'icon': 'Sprout',
        'sort_order': 7,
        'seo_title': 'Refractory Supplier for Sugar Mills Kenya & Uganda | Zenco',
        'seo_description': 'Refractory bricks, castables, and insulation for sugar factory boilers in Kenya and Uganda. Zenco Systems — reliable supply for milling season.',
        'challenges': [
            'Seasonal milling operations requiring rapid refractory repair mobilisation',
            'Continuous bagasse-fired boiler operation damaging furnace wall linings',
            'Critical inter-campaign maintenance windows for boiler refractory relines',
        ],
        'solutions': [
            'Refractory bricks and castables for bagasse-fired boiler furnace walls',
            'Ceramic fibre blankets for boiler crown and side wall backup insulation',
            'Mineral wool pipe sections for steam distribution line insulation',
        ],
        'relevant_products': ['refractory-bricks', 'castables-mortars', 'ceramic-fibre-products', 'mineral-wool-products', 'calcium-silicate-products'],
    },
    {
        'name': 'Textile Industry',
        'slug': 'textile-industry',
        'tagline': 'Heat Management and Insulation for Drying Ovens and Stenters',
        'short_description': 'Ceramic fibre blankets, mineral wool, and high-temperature textiles for textile mill stenter frames and drying ovens.',
        'icon': 'Scissors',
        'sort_order': 8,
        'seo_title': 'Insulation Supplier for Textile Mills Kenya & East Africa | Zenco',
        'seo_description': 'Ceramic fibre and mineral wool insulation for textile manufacturers in Kenya and East Africa. Zenco Systems delivers engineered reliability.',
        'challenges': [
            'Large volumes of heated air and steam in dyeing, drying, and stentering processes',
            'Tight temperature uniformity tolerances across process tunnels',
            'Energy losses from poorly insulated stenter frames and drying ovens',
        ],
        'solutions': [
            'Ceramic fibre blankets for stenter frame and oven insulation',
            'Mineral wool slabs for process tunnel wall lining',
            'High-temperature woven textile curtains and seals for access panels',
        ],
        'relevant_products': ['ceramic-fibre-products', 'mineral-wool-products', 'high-temperature-textiles', 'calcium-silicate-products', 'gaskets-packings'],
    },
    {
        'name': 'Ceramics Industry',
        'slug': 'ceramics-industry',
        'tagline': 'Kiln Refractories and High-Temperature Fibre for Ceramics and Tile Manufacturing',
        'short_description': 'Insulating firebricks, ceramic fibre blankets, and refractory castables for ceramics, tiles, and lime kiln manufacturers.',
        'icon': 'Circle',
        'sort_order': 9,
        'seo_title': 'Refractory & Insulation Supplier for Ceramics Plants Kenya | Zenco',
        'seo_description': 'Insulating firebricks, ceramic fibre, and refractory castables for ceramics and tile manufacturers in Kenya and East Africa.',
        'challenges': [
            'Precise kiln temperature uniformity critical to product quality and yield',
            'Highly abrasive slips and glazes causing rapid refractory wear',
            'High thermal mass increasing firing cycle energy costs',
        ],
        'solutions': [
            'Insulating firebricks (IFB) for kiln cars and wall linings',
            'Ceramic fibre blankets for kiln crown insulation',
            'Refractory castables for burner blocks and flame tunnel linings',
        ],
        'relevant_products': ['refractory-bricks', 'ceramic-fibre-products', 'castables-mortars', 'calcium-silicate-products', 'refractory-accessories'],
    },
    {
        'name': 'Mining',
        'slug': 'mining',
        'tagline': 'Refractory Solutions for Smelters, Calcination Kilns, and Roasters',
        'short_description': 'Abrasion-resistant refractory castables, insulating firebricks, and ceramic fibre for mining and minerals processing operations.',
        'icon': 'Pickaxe',
        'sort_order': 10,
        'seo_title': 'Refractory Supplier for Mining & Smelters Kenya & East Africa | Zenco',
        'seo_description': 'Abrasion-resistant castables, refractory bricks, and ceramic fibre for mining operations in Kenya and East Africa. Zenco Systems.',
        'challenges': [
            'Severe thermal and mechanical stress in ore roasting, calcination, and smelting',
            'Abrasive slag handling and material flow damaging kiln and converter linings',
            'Remote site logistics for refractory material delivery',
        ],
        'solutions': [
            'Abrasion-resistant castables for rotary kiln and calciner linings',
            'Dense refractory bricks for smelter and converter linings',
            'Ceramic fibre products for hot-face and backup insulation in smelting furnaces',
        ],
        'relevant_products': ['castables-mortars', 'refractory-bricks', 'ceramic-fibre-products', 'gaskets-packings', 'expansion-joints'],
    },
]


class Command(BaseCommand):
    help = 'Seed 10 refractory & insulation industry sectors into the Industry model.'

    def add_arguments(self, parser):
        parser.add_argument(
            '--flush',
            action='store_true',
            help='Delete all existing industries before seeding (use with caution).',
        )

    def handle(self, *args, **options):
        if options['flush']:
            deleted, _ = Industry.objects.all().delete()
            self.stdout.write(self.style.WARNING(f'Flushed {deleted} existing industry records.'))

        created_count = 0
        updated_count = 0

        for data in INDUSTRIES_DATA:
            obj, created = Industry.objects.update_or_create(
                slug=data['slug'],
                defaults={
                    'name': data['name'],
                    'tagline': data.get('tagline', ''),
                    'short_description': data.get('short_description', ''),
                    'description': data.get('short_description', ''),  # base description
                    'icon': data.get('icon', ''),
                    'sort_order': data.get('sort_order', 0),
                    'seo_title': data.get('seo_title', ''),
                    'seo_description': data.get('seo_description', ''),
                    'challenges': data.get('challenges', []),
                    'solutions': data.get('solutions', []),
                    'relevant_products': data.get('relevant_products', []),
                    'is_active': True,
                },
            )
            if created:
                created_count += 1
                self.stdout.write(self.style.SUCCESS(f'  Created: {obj.name}'))
            else:
                updated_count += 1
                self.stdout.write(f'  Updated: {obj.name}')

        self.stdout.write(
            self.style.SUCCESS(
                f'\nDone. {created_count} created, {updated_count} updated. '
                f'Total industries: {Industry.objects.count()}'
            )
        )
