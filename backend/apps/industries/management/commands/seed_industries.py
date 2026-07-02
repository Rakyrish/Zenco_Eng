"""
Management command: seed_industries
Seeds 14 industrial sectors into the Industry model.
Safe to re-run — uses update_or_create on slug.
"""
from django.core.management.base import BaseCommand
from apps.industries.models import Industry


INDUSTRIES_DATA = [
    {
        'name': 'Cement Industry',
        'slug': 'cement-industry',
        'tagline': 'Durable Equipment for High-Volume Cement Production',
        'short_description': 'Industrial pumps, compressors, motors, and conveying systems purpose-built for cement plants across Kenya and East Africa.',
        'icon': 'Building2',
        'sort_order': 1,
        'seo_title': 'Industrial Equipment for Cement Plants Kenya | Zenco Systems',
        'seo_description': 'Zenco Systems supplies pumps, compressors, motors, and automation systems to cement manufacturers in Kenya and East Africa. Get a quote today.',
        'challenges': [
            'Abrasive dust and high-temperature environments damaging equipment',
            'Unplanned downtime interrupting continuous kiln operations',
            'Heavy energy consumption across milling, kiln, and packing lines',
        ],
        'solutions': [
            'Dust-resistant industrial pumps and compressors rated for cement duty',
            'Predictive maintenance programmes and genuine spare parts supply',
            'Variable frequency drives and energy-efficient motors',
        ],
        'relevant_products': ['pumps', 'compressors', 'motors-drives', 'automation-systems', 'bearings'],
    },
    {
        'name': 'Steel Industry',
        'slug': 'steel-industry',
        'tagline': 'Heavy-Duty Solutions for Steel Manufacturing Operations',
        'short_description': 'Robust mechanical and electrical equipment for steel mills, rolling mills, and foundries throughout the region.',
        'icon': 'Layers',
        'sort_order': 2,
        'seo_title': 'Steel Plant Equipment Supplier Kenya & East Africa | Zenco',
        'seo_description': 'Supply of industrial motors, pumps, safety equipment, and automation systems to steel mills and foundries in Kenya, Uganda, and Tanzania.',
        'challenges': [
            'Extreme heat and vibration causing premature equipment failure',
            'Maintaining consistent output quality across rolling and casting lines',
            'Sourcing specialist spares quickly to minimise downtime',
        ],
        'solutions': [
            'High-temperature rated motors and drives for furnace and rolling mill duty',
            'In-stock bearings, seals, and mechanical spares for rapid deployment',
            'Instrumentation and control systems for process monitoring',
        ],
        'relevant_products': ['motors-drives', 'bearings', 'instrumentation', 'safety-equipment', 'pumps'],
    },
    {
        'name': 'Glass Industry',
        'slug': 'glass-industry',
        'tagline': 'Precision Equipment for Glass Forming and Processing',
        'short_description': 'Specialised pumps, compressors, and control systems for float glass, container glass, and glassware manufacturers.',
        'icon': 'Layers3',
        'sort_order': 3,
        'seo_title': 'Glass Manufacturing Equipment Kenya | Zenco Systems Ltd',
        'seo_description': 'Industrial pumps, compressors, and process control equipment for glass manufacturers in Kenya and East Africa. Contact Zenco for a quote.',
        'challenges': [
            'Corrosive furnace atmospheres degrading standard equipment',
            'Precise temperature control requirements across forming and annealing',
            'High-purity air and gas handling for combustion systems',
        ],
        'solutions': [
            'Corrosion-resistant pumps and valves for molten glass handling',
            'High-accuracy instrumentation and temperature sensors',
            'Compressors and blowers for combustion air and forming processes',
        ],
        'relevant_products': ['pumps', 'valves', 'compressors', 'instrumentation', 'automation-systems'],
    },
    {
        'name': 'Power Plants',
        'slug': 'power-plants',
        'tagline': 'Reliable Equipment Keeping the Grid Online',
        'short_description': 'Critical plant machinery, generators, and electrical systems for thermal, hydro, and diesel power generation facilities.',
        'icon': 'Zap',
        'sort_order': 4,
        'seo_title': 'Power Plant Equipment Supplier East Africa | Zenco Systems',
        'seo_description': 'Generators, pumps, motors, and electrical equipment for power plants in Kenya, Uganda, Tanzania, and Rwanda. Zenco Systems — engineered reliability.',
        'challenges': [
            'Zero-tolerance for unplanned outages in grid-critical facilities',
            'Ageing turbine ancillary equipment needing like-for-like replacement',
            'Regulatory compliance for emissions, safety, and environmental standards',
        ],
        'solutions': [
            'Standby and prime-rated generators for critical power continuity',
            'Cooling water pumps, lubrication systems, and ancillary equipment',
            'Safety systems, switchgear, and electrical distribution components',
        ],
        'relevant_products': ['generators', 'pumps', 'motors-drives', 'electrical', 'safety-equipment'],
    },
    {
        'name': 'Petrochemical Industry',
        'slug': 'petrochemical-industry',
        'tagline': 'Process-Safe Equipment for Petrochemical Facilities',
        'short_description': 'API-compliant pumps, valves, compressors, and instrumentation for refinery and petrochemical plant operations.',
        'icon': 'FlaskConical',
        'sort_order': 5,
        'seo_title': 'Petrochemical Plant Equipment Kenya | Zenco Systems Ltd',
        'seo_description': 'API-rated pumps, valves, and instrumentation for petrochemical and refinery operations in East Africa. Zenco Systems — process-safe supply.',
        'challenges': [
            'Flammable and hazardous process media requiring ATEX-rated equipment',
            'Strict API standards compliance for rotating and static equipment',
            'Minimising fugitive emissions across pump and valve sealing systems',
        ],
        'solutions': [
            'ATEX-rated motors and drives for hazardous area classification',
            'API-compliant centrifugal and positive displacement pumps',
            'Double mechanical seal systems and low-emission valve packings',
        ],
        'relevant_products': ['pumps', 'valves', 'compressors', 'instrumentation', 'safety-equipment'],
    },
    {
        'name': 'Oil & Gas',
        'slug': 'oil-gas',
        'tagline': 'Field-Proven Equipment for Upstream and Midstream Operations',
        'short_description': 'Rugged pumps, compressors, and flow control equipment for oil exploration, production, and pipeline operations.',
        'icon': 'Droplets',
        'sort_order': 6,
        'seo_title': 'Oil & Gas Equipment Supplier East Africa | Zenco Systems',
        'seo_description': 'Pumps, compressors, valves, and field instrumentation for oil and gas operations in Kenya and East Africa. Get a quotation from Zenco Systems.',
        'challenges': [
            'Remote field locations with limited access to rapid spare parts supply',
            'Handling sour gas and H2S service conditions',
            'High-pressure, high-temperature pipeline and wellhead equipment needs',
        ],
        'solutions': [
            'NACE-compliant materials of construction for sour service duty',
            'Pre-packaged pump skids and compressor packages for quick deployment',
            'Local stock of critical spares reducing lead times for remote sites',
        ],
        'relevant_products': ['pumps', 'compressors', 'valves', 'safety-equipment', 'instrumentation'],
    },
    {
        'name': 'Food Processing',
        'slug': 'food-processing',
        'tagline': 'Hygienic Equipment for Food-Grade Manufacturing',
        'short_description': 'Sanitary pumps, valves, and processing equipment meeting food safety standards for East African food and beverage producers.',
        'icon': 'UtensilsCrossed',
        'sort_order': 7,
        'seo_title': 'Food Processing Equipment Kenya & East Africa | Zenco',
        'seo_description': 'Hygienic pumps, valves, and food-grade processing equipment for food and beverage manufacturers in Kenya, Uganda, and Tanzania.',
        'challenges': [
            'Strict hygiene and CIP/SIP requirements for food-contact surfaces',
            'Preventing contamination while maintaining high throughput',
            'Compliance with KEBS, FDA, and ISO 22000 food safety standards',
        ],
        'solutions': [
            'Stainless steel 316L sanitary pumps with CIP-compatible design',
            'Hygienic butterfly and diaphragm valves with FDA-grade elastomers',
            'HVAC and refrigeration systems for controlled-temperature processing',
        ],
        'relevant_products': ['pumps', 'valves', 'hvac', 'instrumentation', 'safety-equipment'],
    },
    {
        'name': 'Pharmaceutical Industry',
        'slug': 'pharmaceutical-industry',
        'tagline': 'GMP-Compliant Equipment for Pharmaceutical Manufacturing',
        'short_description': 'Ultra-clean pumps, valves, and process systems meeting GMP requirements for pharmaceutical and biotech production.',
        'icon': 'Pill',
        'sort_order': 8,
        'seo_title': 'Pharmaceutical Equipment Supplier Kenya | Zenco Systems',
        'seo_description': 'GMP-compliant pumps, valves, and clean-room equipment for pharmaceutical manufacturers in Kenya and East Africa. Contact Zenco Systems.',
        'challenges': [
            'Zero-contamination requirements in API and sterile product manufacturing',
            'Regulatory compliance with PIC/S, WHO GMP, and local KEBS standards',
            'Validation documentation requirements for all process equipment',
        ],
        'solutions': [
            'Electropolished stainless steel pumps meeting USP Class VI standards',
            'Clean-room HVAC systems and HEPA filtration units',
            'Full IQ/OQ/PQ documentation support for equipment qualification',
        ],
        'relevant_products': ['pumps', 'valves', 'hvac', 'instrumentation', 'automation-systems'],
    },
    {
        'name': 'Sugar Industry',
        'slug': 'sugar-industry',
        'tagline': 'High-Capacity Equipment for Sugar Milling Operations',
        'short_description': 'Industrial pumps, drives, compressors, and automation systems for sugarcane milling and refinery operations.',
        'icon': 'Sprout',
        'sort_order': 9,
        'seo_title': 'Sugar Mill Equipment Supplier Kenya & Uganda | Zenco',
        'seo_description': 'Pumps, mills drives, compressors, and spares for sugar factories in Kenya and Uganda. Zenco Systems — reliable supply for the sugar industry.',
        'challenges': [
            'Seasonal operations requiring rapid equipment preparation and mobilisation',
            'Abrasive bagasse and high-Brix liquor damaging standard pumps',
            'Critical inter-campaign maintenance windows for all rotating equipment',
        ],
        'solutions': [
            'Wear-resistant slurry and molasses pumps built for sugar duty',
            'High-torque motor and drive systems for mill and cane carrier drives',
            'Planned maintenance programmes with fast-turnaround spare parts',
        ],
        'relevant_products': ['pumps', 'motors-drives', 'compressors', 'bearings', 'spares'],
    },
    {
        'name': 'Textile Industry',
        'slug': 'textile-industry',
        'tagline': 'Consistent Equipment for Textile Spinning and Weaving',
        'short_description': 'Energy-efficient motors, drives, HVAC, and automation systems for textile mills and garment manufacturing facilities.',
        'icon': 'Scissors',
        'sort_order': 10,
        'seo_title': 'Textile Mill Equipment Kenya & East Africa | Zenco Systems',
        'seo_description': 'Motors, drives, HVAC, and automation for textile manufacturers in Kenya and East Africa. Zenco Systems delivers engineered reliability.',
        'challenges': [
            'Lint and fibre ingress clogging motors and HVAC systems',
            'Tight humidity and temperature tolerances across spinning and weaving',
            'High continuous-duty motor utilisation demanding reliable supply',
        ],
        'solutions': [
            'Totally enclosed fan-cooled (TEFC) motors for textile environments',
            'Precision HVAC systems maintaining temperature and humidity tolerances',
            'Variable speed drives reducing energy use on pump and fan applications',
        ],
        'relevant_products': ['motors-drives', 'hvac', 'automation-systems', 'electrical', 'safety-equipment'],
    },
    {
        'name': 'Ceramics Industry',
        'slug': 'ceramics-industry',
        'tagline': 'Durable Equipment for Ceramics and Tile Manufacturing',
        'short_description': 'Heavy-duty pumps, compressors, and kiln equipment for ceramics, tiles, and refractory product manufacturers.',
        'icon': 'Circle',
        'sort_order': 11,
        'seo_title': 'Ceramics Manufacturing Equipment Kenya | Zenco Systems',
        'seo_description': 'Pumps, compressors, and kiln equipment for ceramics and tile manufacturers in Kenya and East Africa. Request a quote from Zenco Systems.',
        'challenges': [
            'Highly abrasive slips and glazes causing rapid pump and valve wear',
            'Kiln temperature uniformity critical to product quality and yield',
            'Dust management in pressing and grinding operations',
        ],
        'solutions': [
            'Abrasion-resistant ceramic-lined and rubber-lined slurry pumps',
            'Combustion air blowers and burner management systems for kilns',
            'Dust collection and compressed air systems for dry grinding processes',
        ],
        'relevant_products': ['pumps', 'compressors', 'valves', 'motors-drives', 'safety-equipment'],
    },
    {
        'name': 'Mining',
        'slug': 'mining',
        'tagline': 'Rugged Equipment Built for Demanding Mining Conditions',
        'short_description': 'Heavy-duty pumps, compressors, generators, and material handling equipment for mining and quarrying operations.',
        'icon': 'Pickaxe',
        'sort_order': 12,
        'seo_title': 'Mining Equipment Supplier Kenya & East Africa | Zenco',
        'seo_description': 'Pumps, compressors, generators, and material handling for mining operations in Kenya and East Africa. Zenco Systems — supply you can count on.',
        'challenges': [
            'Dewatering requirements across open-pit and underground mines',
            'Remote site logistics for spare parts and equipment delivery',
            'Continuous 24/7 operation demands on all critical plant equipment',
        ],
        'solutions': [
            'High-head dewatering submersible and horizontal split-case pumps',
            'Portable diesel generator sets and mobile compressor packages',
            'Conveyor drives, hoists, and material handling system components',
        ],
        'relevant_products': ['pumps', 'generators', 'compressors', 'motors-drives', 'material-handling'],
    },
    {
        'name': 'Water Treatment',
        'slug': 'water-treatment',
        'tagline': 'Reliable Equipment for Clean Water and Wastewater Systems',
        'short_description': 'Pumps, blowers, valves, and instrumentation for water utilities, municipalities, and industrial effluent treatment plants.',
        'icon': 'Waves',
        'sort_order': 13,
        'seo_title': 'Water Treatment Equipment Kenya & East Africa | Zenco',
        'seo_description': 'Pumps, blowers, valves, and instrumentation for water treatment and wastewater plants in Kenya. Zenco Systems — engineered for clean water.',
        'challenges': [
            'Corrosion from chlorine and disinfection chemicals on metal components',
            'Consistent pressure delivery across large distribution networks',
            'SCADA integration for remote monitoring of pump stations',
        ],
        'solutions': [
            'Corrosion-resistant pump materials including stainless steel and super duplex',
            'Pressure booster sets and variable speed drives for network management',
            'Flow meters, level sensors, and SCADA-compatible instrumentation',
        ],
        'relevant_products': ['pumps', 'valves', 'instrumentation', 'automation-systems', 'electrical'],
    },
    {
        'name': 'Manufacturing',
        'slug': 'manufacturing',
        'tagline': 'End-to-End Equipment for General Industrial Manufacturing',
        'short_description': 'Comprehensive supply of machinery, automation, safety, and maintenance equipment for general manufacturing facilities.',
        'icon': 'Factory',
        'sort_order': 14,
        'seo_title': 'General Manufacturing Equipment Kenya | Zenco Systems Ltd',
        'seo_description': 'Industrial machinery, automation systems, and maintenance equipment for manufacturing plants across Kenya and East Africa.',
        'challenges': [
            'Sourcing diverse equipment types from a single reliable supplier',
            'Managing planned maintenance windows across multi-line facilities',
            'Keeping pace with production growth through equipment upgrades',
        ],
        'solutions': [
            'One-stop supply of pumps, motors, compressors, and automation systems',
            'Preventive maintenance contracts and on-site service support',
            'Equipment audit, specification, and procurement consultancy',
        ],
        'relevant_products': ['pumps', 'motors-drives', 'compressors', 'automation-systems', 'safety-equipment'],
    },
]


class Command(BaseCommand):
    help = 'Seed 14 industrial sectors into the Industry model.'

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
