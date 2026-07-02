"""
Management command: seed_categories
Seeds 16 product categories into the Category model.
Safe to re-run — uses update_or_create on slug.
"""
from django.core.management.base import BaseCommand
from apps.products.models import Category


CATEGORIES_DATA = [
    # --- Parent: Thermal Insulation ---
    {
        'name': 'Thermal Insulation',
        'slug': 'thermal-insulation',
        'icon': 'Flame',
        'sort_order': 1,
        'description': 'High-performance industrial thermal insulation materials designed to minimize heat loss, improve energy efficiency, and protect personnel across industrial plants.',
        'seo_title': 'Industrial Thermal Insulation Materials Supplier Kenya | Zenco',
        'seo_description': 'Get premium thermal insulation solutions in Kenya and East Africa. High-performance insulation blankets, boards, and pipe sections for heat conservation.',
    },
    {
        'name': 'Insulation Boards',
        'slug': 'insulation-boards',
        'icon': 'Layers',
        'sort_order': 2,
        'parent_slug': 'thermal-insulation',
        'description': 'Rigid thermal insulation boards including calcium silicate, ceramic fiber, and polyurethane boards for high-temperature furnace and industrial backing.',
        'seo_title': 'Thermal Insulation Boards Supplier in Kenya | Rigid Insulation Boards',
        'seo_description': 'Buy high-temperature rigid insulation boards in Kenya. Calcium silicate and ceramic fiber backing boards for industrial kilns, furnaces, and boilers.',
    },
    {
        'name': 'Insulation Blankets',
        'slug': 'insulation-blankets',
        'icon': 'Layers',
        'sort_order': 3,
        'parent_slug': 'thermal-insulation',
        'description': 'Flexible, high-temperature thermal insulation blankets including ceramic fiber blankets and rockwool blankets for industrial furnace and piping systems.',
        'seo_title': 'High Temperature Insulation Blankets Kenya | Zenco',
        'seo_description': 'Industrial thermal insulation blankets supplier in Kenya. Premium ceramic fiber blankets (1260C/1430C) and rockwool blankets for furnace linings.',
    },
    {
        'name': 'Insulation Rolls',
        'slug': 'insulation-rolls',
        'icon': 'FoldHorizontal',
        'sort_order': 4,
        'parent_slug': 'thermal-insulation',
        'description': 'Glasswool and rockwool insulation rolls for commercial building, roof, and warehouse thermal and acoustic insulation.',
        'seo_title': 'Thermal Insulation Rolls Supplier Kenya | Zenco Systems',
        'seo_description': 'Buy glasswool roof insulation rolls and rockwool rolls in Kenya. High quality acoustic and thermal building insulation for warehouses and commercial sites.',
    },
    {
        'name': 'Insulation Pipe Sections',
        'slug': 'insulation-pipe-sections',
        'icon': 'CircleDot',
        'sort_order': 5,
        'parent_slug': 'thermal-insulation',
        'description': 'Pre-formed pipe insulation sections in rockwool, fiberglass, and polyurethane for industrial process pipelines and steam system thermal efficiency.',
        'seo_title': 'Lagging & Pipe Insulation Sections Kenya | Zenco',
        'seo_description': 'Lagging and pipe insulation sections supplier in Kenya. Buy rockwool, polyurethane, and fiberglass pipe lagging sections for steam and process pipework.',
    },
    {
        'name': 'Insulation Sheets',
        'slug': 'insulation-sheets',
        'icon': 'Sheet',
        'sort_order': 6,
        'parent_slug': 'thermal-insulation',
        'description': 'Elastomeric nitrile rubber sheets, XLPE sheets, and polyurethane foam sheets for HVAC ducting, cold rooms, and piping insulation.',
        'seo_title': 'Elastomeric Nitrile Rubber Insulation Sheets Kenya',
        'seo_description': 'Nitrile rubber and XLPE insulation sheets in Kenya. Ideal for HVAC duct wrapping, cold storage insulation, and industrial condensation control.',
    },
    {
        'name': 'Insulation Jackets',
        'slug': 'insulation-jackets',
        'icon': 'ShieldCheck',
        'sort_order': 7,
        'parent_slug': 'thermal-insulation',
        'description': 'Removable, reusable thermal insulation jackets and mattress covers for valves, flanges, pumps, and high-temperature equipment maintenance.',
        'seo_title': 'Reusable Thermal Insulation Jackets Supplier Kenya',
        'seo_description': 'Custom and reusable thermal insulation jackets for valves, flanges, and piping in Kenya. Prevent heat loss and protect personnel with removable jackets.',
    },
    {
        'name': 'Insulation Bricks',
        'slug': 'insulation-bricks',
        'icon': 'Grid',
        'sort_order': 8,
        'parent_slug': 'thermal-insulation',
        'description': 'Lightweight insulating fire bricks (IFB) with low thermal conductivity for heat retention in kilns, ovens, and furnace backup linings.',
        'seo_title': 'Insulating Fire Bricks (IFB) Supplier Kenya',
        'seo_description': 'Buy lightweight insulating fire bricks (K23, K26, K28) in Kenya. High temperature refractory backing bricks for energy saving in kilns and ovens.',
    },

    # --- Parent: Refractory Bricks ---
    {
        'name': 'Refractory Bricks',
        'slug': 'refractory-bricks',
        'icon': 'Grid',
        'sort_order': 9,
        'description': 'Dense refractory bricks designed to withstand extreme temperatures, thermal shock, and chemical slag erosion in high-heat industrial processes.',
        'seo_title': 'Refractory Bricks & Firebricks Supplier Kenya | Zenco',
        'seo_description': 'Premium refractory bricks and firebricks in Kenya and East Africa. Dense alumina-silica bricks for kilns, boilers, furnaces, and incinerators.',
    },
    {
        'name': 'Fire Clay Bricks',
        'slug': 'fire-clay-bricks',
        'icon': 'Grid',
        'sort_order': 10,
        'parent_slug': 'refractory-bricks',
        'description': 'Standard alumino-silicate fire clay bricks for general refractory linings in boilers, chimneys, fireplaces, and low-to-medium heat zones.',
        'seo_title': 'Fire Clay Bricks & Firebricks Supplier Kenya',
        'seo_description': 'High-quality fire clay bricks and firebricks in Kenya. Ideal for boiler linings, pizza ovens, chimneys, and furnaces. High thermal stability.',
    },
    {
        'name': 'High Alumina Bricks',
        'slug': 'high-alumina-bricks',
        'icon': 'Grid',
        'sort_order': 11,
        'parent_slug': 'refractory-bricks',
        'description': 'Premium alumina bricks (50% to 90% Al2O3) for high-temperature refractories in steel, cement, glass, and waste incineration plants.',
        'seo_title': 'High Alumina Refractory Bricks Supplier Kenya',
        'seo_description': 'Buy heavy-duty high alumina bricks (50%-90% Al2O3) in Kenya. Engineered for steel ladles, cement kilns, and high-temperature furnace zones.',
    },
    {
        'name': 'Silica Bricks',
        'slug': 'silica-bricks',
        'icon': 'Grid',
        'sort_order': 12,
        'parent_slug': 'refractory-bricks',
        'description': 'Acidic refractory silica bricks with high load-bearing capacity and strength at extreme temperatures for glass melting furnaces and coke ovens.',
        'seo_title': 'Refractory Silica Bricks Kenya | Zenco Systems',
        'seo_description': 'High performance silica bricks for glass manufacturing furnaces and coke ovens in Kenya and East Africa. Superior load-bearing strength.',
    },
    {
        'name': 'Magnesia Bricks',
        'slug': 'magnesia-bricks',
        'icon': 'Grid',
        'sort_order': 13,
        'parent_slug': 'refractory-bricks',
        'description': 'Basic refractory magnesia and mag-chrome bricks for high chemical resistance against basic slag in steelmaking converter furnaces and cement kilns.',
        'seo_title': 'Magnesia & Basic Refractory Bricks Supplier Kenya',
        'seo_description': 'Magnesia and magnesia-chrome refractory bricks in Kenya. Designed for basic slag environments, steel converters, and rotary cement kilns.',
    },
    {
        'name': 'Insulating Fire Bricks',
        'slug': 'insulating-fire-bricks',
        'icon': 'Grid',
        'sort_order': 14,
        'parent_slug': 'refractory-bricks',
        'description': 'Lightweight alumina-silicate insulating fire bricks for low heat storage and rapid heating/cooling cycles in electric furnaces and kilns.',
        'seo_title': 'Insulating Firebricks (IFB) Kenya | Zenco',
        'seo_description': 'Shop insulating fire bricks in Kenya. Lightweight refractory bricks for industrial oven and furnace linings. Excellent thermal insulation.',
    },
    {
        'name': 'Acid Resistant Bricks',
        'slug': 'acid-resistant-bricks',
        'icon': 'Grid',
        'sort_order': 15,
        'parent_slug': 'refractory-bricks',
        'description': 'Acid-resistant brick linings for chemical reaction vessels, storage tanks, towers, and floors exposed to corrosive acid environments.',
        'seo_title': 'Acid Resistant Bricks & Tiles Supplier Kenya',
        'seo_description': 'Acid-proof bricks and anti-corrosive linings in Kenya. Protect industrial chemical vessels, storage tanks, and industrial floors from acid erosion.',
    },

    # --- Parent: Castables & Mortars ---
    {
        'name': 'Castables & Mortars',
        'slug': 'castables-mortars',
        'icon': 'Hammer',
        'sort_order': 16,
        'description': 'Monolithic refractory castables, low cement castables, and jointing mortars for monolithic furnace linings and refractory brick laying.',
        'seo_title': 'Refractory Castables & Mortars Supplier Kenya | Zenco',
        'seo_description': 'Buy monolithic refractory castables, dense cements, and high-temperature fireclay jointing mortars in Kenya and East Africa.',
    },
    {
        'name': 'Refractory Castables',
        'slug': 'refractory-castables',
        'icon': 'Hammer',
        'sort_order': 17,
        'parent_slug': 'castables-mortars',
        'description': 'Conventional dense refractory concrete castables for casting furnace doors, burner blocks, kiln cars, and boiler combustion zones.',
        'seo_title': 'Dense Refractory Castables Supplier Kenya | Zenco',
        'seo_description': 'Conventional refractory castable concrete in Kenya. Easy to cast or ram for high-temperature furnace lining and burner block molding.',
    },
    {
        'name': 'Low Cement Castables',
        'slug': 'low-cement-castables',
        'icon': 'Hammer',
        'sort_order': 18,
        'parent_slug': 'castables-mortars',
        'description': 'High-strength low cement castables (LCC) offering excellent abrasion resistance and mechanical strength for kiln outlets and heavy impact zones.',
        'seo_title': 'Low Cement Castables (LCC) Kenya | Zenco',
        'seo_description': 'High strength low cement refractory castables in Kenya. Superior abrasion resistance and load bearing capacity for heavy-duty industrial kilns.',
    },
    {
        'name': 'Insulating Castables',
        'slug': 'insulating-castables',
        'icon': 'Hammer',
        'sort_order': 19,
        'parent_slug': 'castables-mortars',
        'description': 'Lightweight monolithic insulating castables with low density and low thermal conductivity for thermal backing in ovens and furnaces.',
        'seo_title': 'Lightweight Insulating Refractory Castables Kenya',
        'seo_description': 'Buy lightweight insulating refractory castables in Kenya. Ideal for energy-saving backing linings, duct lining, and industrial heat insulation.',
    },
    {
        'name': 'Refractory Mortars',
        'slug': 'refractory-mortars',
        'icon': 'Paintbrush',
        'sort_order': 20,
        'parent_slug': 'castables-mortars',
        'description': 'High-temperature refractory jointing mortars for laying fire bricks and insulating bricks, ensuring strong bonding and heat sealing.',
        'seo_title': 'High Temperature Refractory Mortars Kenya',
        'seo_description': 'Refractory firebrick jointing mortar supplier in Kenya. Buy wet-air setting or dry refractory mortars for setting firebricks securely.',
    },
    {
        'name': 'Refractory Cements',
        'slug': 'refractory-cements',
        'icon': 'Layers',
        'sort_order': 21,
        'parent_slug': 'castables-mortars',
        'description': 'High-alumina calcium aluminate refractory cements for formulating high-temperature castables, concrete linings, and fireproofing.',
        'seo_title': 'Calcium Aluminate Refractory Cement Kenya | Zenco',
        'seo_description': 'Buy high alumina calcium aluminate refractory cement (CA-50, Secar 71) in Kenya. High heat cement binder for castables and furnace repair.',
    },
    {
        'name': 'Gunning Mixes',
        'slug': 'gunning-mixes',
        'icon': 'Wrench',
        'sort_order': 22,
        'parent_slug': 'castables-mortars',
        'description': 'Pneumatic gunning refractory mixes for hot repairs of industrial boilers, rotary kilns, ladles, and incinerator linings.',
        'seo_title': 'Refractory Gunning Mixes Supplier Kenya | Zenco',
        'seo_description': 'Pneumatic gunning refractory mixes in Kenya. Rapid hot repair solutions for steel ladles, cement rotary kilns, and power boiler walls.',
    },
    {
        'name': 'Ramming Mixes',
        'slug': 'ramming-mixes',
        'icon': 'Hammer',
        'sort_order': 23,
        'parent_slug': 'castables-mortars',
        'description': 'Alumina-silicate, silica, or magnesia ramming mixes for furnace hearths, induction furnace linings, and monolithic casting.',
        'seo_title': 'Refractory Ramming Mixes Supplier Kenya | Zenco',
        'seo_description': 'Buy induction furnace dry ramming mixes and acidic/basic ramming lining materials in Kenya. High resistance to liquid metal erosion.',
    },

    # --- Parent: Ceramic Fibre Products ---
    {
        'name': 'Ceramic Fibre Products',
        'slug': 'ceramic-fibre-products',
        'icon': 'Flame',
        'sort_order': 24,
        'description': 'Lightweight high-temperature ceramic fiber insulation products including blankets, boards, paper, ropes, and tapes for industrial heating.',
        'seo_title': 'Ceramic Fiber Insulation Products Supplier Kenya',
        'seo_description': 'High performance ceramic fiber insulation in Kenya and East Africa. Lightweight blankets, boards, and ropes rated up to 1260C and 1430C.',
    },
    {
        'name': 'Ceramic Fibre Boards',
        'slug': 'ceramic-fibre-boards',
        'icon': 'Layers',
        'sort_order': 25,
        'parent_slug': 'ceramic-fibre-products',
        'description': 'Vacuum-formed rigid ceramic fiber boards with low thermal conductivity and high wind-erosion resistance for furnace lining.',
        'seo_title': 'Ceramic Fiber Boards Supplier in Kenya | Zenco',
        'seo_description': 'Buy rigid ceramic fiber boards in Kenya. Vacuum formed Alumina-Silica boards for furnace combustion chambers and kiln hot-face linings.',
    },
    {
        'name': 'Ceramic Fibre Blankets',
        'slug': 'ceramic-fibre-blankets',
        'icon': 'Layers',
        'sort_order': 26,
        'parent_slug': 'ceramic-fibre-products',
        'description': 'Double-needled lightweight ceramic fiber blankets with high tensile strength and excellent thermal insulation rated at 1260°C and 1430°C.',
        'seo_title': 'Ceramic Fiber Blankets 1260C/1430C Kenya | Zenco',
        'seo_description': 'Find premium ceramic fiber blankets in Kenya. Lightweight thermal insulation rolls for reformer, furnace, and boiler linings.',
    },
    {
        'name': 'Ceramic Fibre Paper',
        'slug': 'ceramic-fibre-paper',
        'icon': 'Sheet',
        'sort_order': 27,
        'parent_slug': 'ceramic-fibre-products',
        'description': 'Flexible ceramic fiber paper sheets for high-temperature gaskets, seals, expansion joints, and thermal barrier backing.',
        'seo_title': 'Ceramic Fiber Paper & Gaskets Supplier Kenya',
        'seo_description': 'Buy high temperature ceramic fiber paper in Kenya. Thin, flexible thermal barrier sheets for gaskets, heat shielding, and expansion joint wrapping.',
    },
    {
        'name': 'Ceramic Fibre Textiles',
        'slug': 'ceramic-fibre-textiles',
        'icon': 'Cable',
        'sort_order': 28,
        'parent_slug': 'ceramic-fibre-products',
        'description': 'Ceramic fiber woven ropes, tapes, and cloths reinforced with fiberglass or stainless steel wire for high-temperature sealing and pipe wrapping.',
        'seo_title': 'Ceramic Fiber Ropes, Tapes & Woven Textiles Kenya',
        'seo_description': 'Ceramic fiber ropes, braided packing, insulation tapes, and welding cloths in Kenya. High heat resistant textiles for industrial sealing.',
    },
    {
        'name': 'Ceramic Fibre Bulks',
        'slug': 'ceramic-fibre-bulks',
        'icon': 'Package',
        'sort_order': 29,
        'parent_slug': 'ceramic-fibre-products',
        'description': 'Loose ceramic fiber bulk cotton wool for packing expansion joints, furnace wall spaces, and complex refractory repair fillings.',
        'seo_title': 'Ceramic Fiber Bulk Cotton Wool Supplier Kenya',
        'seo_description': 'Buy loose ceramic fiber bulk cotton in Kenya. High quality refractory fiber filling for expansion joints, kiln repairs, and hollow spaces.',
    },

    # --- Parent: Calcium Silicate Products ---
    {
        'name': 'Calcium Silicate Products',
        'slug': 'calcium-silicate-products',
        'icon': 'Layers',
        'sort_order': 30,
        'description': 'Non-combustible calcium silicate boards and pipe sections for high-temperature structural insulation and industrial fireproofing.',
        'seo_title': 'Calcium Silicate Insulation Products Supplier Kenya',
        'seo_description': 'High grade calcium silicate board and pipe insulation in Kenya and East Africa. Non-combustible, structural insulation up to 1000C.',
    },
    {
        'name': 'Calcium Silicate Boards',
        'slug': 'calcium-silicate-boards',
        'icon': 'Layers',
        'sort_order': 31,
        'parent_slug': 'calcium-silicate-products',
        'description': 'Rigid, load-bearing calcium silicate boards for backup insulation of cement rotary kilns, glass tanks, and petrochemical furnaces.',
        'seo_title': 'Calcium Silicate Boards Supplier in Kenya | Zenco',
        'seo_description': 'Buy rigid calcium silicate boards in Kenya. Non-asbestos high-temperature backup insulation boards for industrial furnaces and boilers.',
    },
    {
        'name': 'Calcium Silicate Pipe Sections',
        'slug': 'calcium-silicate-pipe-sections',
        'icon': 'CircleDot',
        'sort_order': 32,
        'parent_slug': 'calcium-silicate-products',
        'description': 'Preformed calcium silicate pipe cover sections for high-temperature steam lines, process piping, and chemical plant heating lines.',
        'seo_title': 'Calcium Silicate Pipe Lagging Sections Kenya',
        'seo_description': 'Calcium silicate pipe sections supplier in Kenya. Buy heavy duty steam pipe insulation and high temperature process line lagging sections.',
    },

    # --- Parent: Mineral Wool Products ---
    {
        'name': 'Mineral Wool Products',
        'slug': 'mineral-wool-products',
        'icon': 'Activity',
        'sort_order': 33,
        'description': 'Industrial rockwool and slagwool mineral wool insulation boards, blankets, and pipes for fire safety and thermal performance.',
        'seo_title': 'Mineral Wool & Rockwool Insulation Kenya | Zenco',
        'seo_description': 'Buy premium mineral wool and rockwool insulation in Kenya. High density blankets, boards, and pipe sections for thermal and acoustic uses.',
    },
    {
        'name': 'Rockwool Boards',
        'slug': 'rockwool-boards',
        'icon': 'Layers',
        'sort_order': 34,
        'parent_slug': 'mineral-wool-products',
        'description': 'High-density rockwool boards for thermal insulation and acoustic acoustic damping in partitioning, industrial partitions, and equipment.',
        'seo_title': 'High Density Rockwool Boards Supplier Kenya',
        'seo_description': 'Rockwool slab insulation boards in Kenya. Soundproofing and thermal barrier slabs for industrial drywalls, ovens, and partition walls.',
    },
    {
        'name': 'Rockwool Blankets',
        'slug': 'rockwool-blankets',
        'icon': 'Layers',
        'sort_order': 35,
        'parent_slug': 'mineral-wool-products',
        'description': 'Wire-mesh reinforced rockwool mattress blankets for thermal insulation of boilers, large ductworks, storage tanks, and exhaust systems.',
        'seo_title': 'Wire Mesh Rockwool Blankets & Mattresses Kenya',
        'seo_description': 'Buy rockwool wire mesh blankets in Kenya. Premium high temperature thermal mattresses for boiler cladding, tank wall insulation, and ducts.',
    },
    {
        'name': 'Rockwool Pipe Sections',
        'slug': 'rockwool-pipe-sections',
        'icon': 'CircleDot',
        'sort_order': 36,
        'parent_slug': 'mineral-wool-products',
        'description': 'Pre-formed rockwool pipe sections for process steam pipe lagging, hot water lines, and chemical plant piping conservation.',
        'seo_title': 'Rockwool Pipe Sections & Lagging Kenya | Zenco',
        'seo_description': 'Rockwool pipe lagging sections supplier in Kenya. Pre-split rockwool pipe covers for steam pipes, hot oil pipelines, and industrial ductwork.',
    },

    # --- Parent: High Temperature Textiles ---
    {
        'name': 'High Temperature Textiles',
        'slug': 'high-temperature-textiles',
        'icon': 'Shirt',
        'sort_order': 37,
        'description': 'Flame-resistant woven fabrics, welding blankets, insulation tapes, and protective sleeves in fiberglass, silica, and ceramic fibers.',
        'seo_title': 'High Temperature Textiles & Fabrics Supplier Kenya',
        'seo_description': 'Woven high-temperature textiles in Kenya and East Africa. Silica cloth, fiberglass fabric, insulation tape, and welding blankets supplier.',
    },
    {
        'name': 'Fiberglass Cloth',
        'slug': 'fiberglass-cloth',
        'icon': 'Sheet',
        'sort_order': 38,
        'parent_slug': 'high-temperature-textiles',
        'description': 'Woven fiberglass fabrics and insulation cloths for thermal lagging, composite reinforcement, and fire protection welding curtains.',
        'seo_title': 'Woven Fiberglass Cloth & Fabric Supplier Kenya',
        'seo_description': 'Buy fiberglass cloth and woven glass fabric in Kenya. Perfect for pipeline insulation wrapping, composite fabrication, and welding protection.',
    },
    {
        'name': 'Silica Cloth',
        'slug': 'silica-cloth',
        'icon': 'Sheet',
        'sort_order': 39,
        'parent_slug': 'high-temperature-textiles',
        'description': 'High-silica content heat-resistant cloth (96%+ SiO2) rated for continuous service up to 1000°C for extreme welding splatter insulation.',
        'seo_title': 'High Silica Cloth 1000C Supplier Kenya | Zenco',
        'seo_description': 'Buy premium high-silica cloth in Kenya. Engineered for extreme high temperature welding blankets, expansion joint liners, and fire curtains.',
    },
    {
        'name': 'Fiberglass Tapes',
        'slug': 'fiberglass-tapes',
        'icon': 'Scissors',
        'sort_order': 40,
        'parent_slug': 'high-temperature-textiles',
        'description': 'Heavy-duty fiberglass lagging tapes for heat shielding, electrical cable insulation, pipe wrap, and gasket seals.',
        'seo_title': 'Fiberglass Lagging Tapes Supplier Kenya | Zenco',
        'seo_description': 'Fiberglass woven webbing tapes in Kenya. Ideal for steam pipe thermal wrap, exhaust lagging, furnace door seals, and electrical insulation.',
    },

    # --- Parent: Gaskets & Packings ---
    {
        'name': 'Gaskets & Packings',
        'slug': 'gaskets-packings',
        'icon': 'Disc',
        'sort_order': 41,
        'description': 'Industrial compression packings, gasket sheets, and pre-cut gaskets in graphite, PTFE, and non-asbestos materials for leak prevention.',
        'seo_title': 'Gaskets & Gland Compression Packings Kenya | Zenco',
        'seo_description': 'Buy premium gland packing, non-asbestos gasket sheets, and spiral wound metal gaskets in Kenya and East Africa.',
    },
    {
        'name': 'Gland Packing',
        'slug': 'gland-packing',
        'icon': 'Cable',
        'sort_order': 42,
        'parent_slug': 'gaskets-packings',
        'description': 'PTFE, graphite, aramid, and carbon fiber compression gland packing ropes for industrial pumps, valves, and rotating shafts.',
        'seo_title': 'Pump & Valve Gland Compression Packing Kenya',
        'seo_description': 'Gland packing supplier in Kenya. Buy PTFE, graphite, Kevlar, and acrylic gland packing ropes for pumps and process control valves.',
    },
    {
        'name': 'Spiral Wound Gaskets',
        'slug': 'spiral-wound-gaskets',
        'icon': 'Disc',
        'sort_order': 43,
        'parent_slug': 'gaskets-packings',
        'description': 'Metallic spiral wound gaskets with graphite or PTFE filler for high-pressure pipeline flanges in oil, gas, and power plants.',
        'seo_title': 'Spiral Wound Metallic Flange Gaskets Kenya',
        'seo_description': 'Buy ASME/EN spiral wound gaskets with stainless steel rings and graphite/PTFE filler in Kenya. Ideal for high pressure steam pipelines.',
    },
    {
        'name': 'Gasket Sheets',
        'slug': 'gasket-sheets',
        'icon': 'Sheet',
        'sort_order': 44,
        'parent_slug': 'gaskets-packings',
        'description': 'Non-asbestos fiber sheets, pure graphite sheets, and PTFE gasket sheet rolls for cutting custom industrial flange gaskets.',
        'seo_title': 'Gasket Sheet Rolls & Jointing Materials Kenya',
        'seo_description': 'Buy pure graphite sheet jointing, PTFE sheet rolls, and non-asbestos gasket sheets in Kenya. High quality seal manufacturing materials.',
    },
    {
        'name': 'Graphite Gaskets',
        'slug': 'graphite-gaskets',
        'icon': 'Disc',
        'sort_order': 45,
        'parent_slug': 'gaskets-packings',
        'description': 'Pure flexible graphite gaskets reinforced with stainless steel foil for high-temperature and high-pressure steam and valve seal applications.',
        'seo_title': 'Reinforced Flexible Graphite Gaskets Kenya',
        'seo_description': 'Shop flexible graphite gaskets with tanged SS inserts in Kenya. High heat, high pressure gaskets for steam headers and heat exchangers.',
    },

    # --- Parent: Refractory Accessories ---
    {
        'name': 'Refractory Accessories',
        'slug': 'refractory-accessories',
        'icon': 'Activity',
        'sort_order': 46,
        'description': 'Anchor systems, metallic anchors, and ceramic locking clips for securing refractory castable and ceramic fiber linings.',
        'seo_title': 'Refractory Anchors & Accessories Supplier Kenya',
        'seo_description': 'Refractory anchoring systems in Kenya. Buy V-anchors, Y-anchors, ceramic anchor grips, and SS studs for refractory castable installation.',
    },
    {
        'name': 'Refractory Anchors',
        'slug': 'refractory-anchors',
        'icon': 'Activity',
        'sort_order': 47,
        'parent_slug': 'refractory-accessories',
        'description': 'Stainless steel V-anchors, Y-anchors, and crook anchors for monolithic refractory castable anchoring on steel shells.',
        'seo_title': 'Stainless Steel Refractory Anchors (SS310/SS316) Kenya',
        'seo_description': 'Buy SS310 and SS304 refractory anchors in Kenya. Sturdy V-shaped and Y-shaped anchors to secure castable concrete linings on furnace walls.',
    },
    {
        'name': 'Ceramic Anchors',
        'slug': 'ceramic-anchors',
        'icon': 'Activity',
        'sort_order': 48,
        'parent_slug': 'refractory-accessories',
        'description': 'High alumina ceramic anchor bricks and metallic hangers for anchoring heavy furnace roof refractory linings.',
        'seo_title': 'Ceramic Hanger Bricks & Anchors Kenya | Zenco',
        'seo_description': 'Alumina ceramic anchor blocks and hanger brackets in Kenya. Ideal for securing suspended furnace arch brickwork and heavy castable ceilings.',
    },

    # --- Parent: Expansion Joints ---
    {
        'name': 'Expansion Joints',
        'slug': 'expansion-joints',
        'icon': 'FoldHorizontal',
        'sort_order': 49,
        'description': 'Industrial duct and piping expansion bellows in metallic and fabric configurations to absorb thermal expansion and vibration.',
        'seo_title': 'Industrial Duct & Pipeline Expansion Joints Kenya',
        'seo_description': 'Buy metallic bellows and fabric duct expansion joints in Kenya and East Africa. Absorb pipe expansion, thermal movements and vibration.',
    },
    {
        'name': 'Fabric Expansion Joints',
        'slug': 'fabric-expansion-joints',
        'icon': 'FoldHorizontal',
        'sort_order': 50,
        'parent_slug': 'expansion-joints',
        'description': 'Flexible multi-layer fabric expansion joints for hot gas and duct lines in cement, power plants, and ventilation ducts.',
        'seo_title': 'Fabric Duct Expansion Joints Supplier Kenya',
        'seo_description': 'Shop multi-layer non-metallic fabric expansion joints in Kenya. Engineered for exhaust ducting, flue gas ducts, and blower systems.',
    },
    {
        'name': 'Metallic Expansion Joints',
        'slug': 'metallic-expansion-joints',
        'icon': 'FoldHorizontal',
        'sort_order': 51,
        'parent_slug': 'expansion-joints',
        'description': 'Stainless steel metal bellows expansion joints for thermal absorption in piping, steam pipes, and heating loops.',
        'seo_title': 'Metal Bellows & SS Expansion Joints Kenya | Zenco',
        'seo_description': 'Buy stainless steel metal bellows expansion joints in Kenya. Designed to handle high temperature and high pressure thermal expansion in piping.',
    },

    # --- Standalone / Accessories ---
    {
        'name': 'Accessories',
        'slug': 'accessories',
        'icon': 'Package',
        'sort_order': 99,
        'description': 'Industrial engineering accessories, fasteners, and auxiliary installation materials.',
        'seo_title': 'Industrial Engineering Accessories & Spares Kenya',
        'seo_description': 'Buy industrial engineering accessories, fasteners, and spare parts from Zenco Systems in Kenya and East Africa.',
    }
]


class Command(BaseCommand):
    help = 'Seed comprehensive engineering and refractory categories into the Category model.'

    def add_arguments(self, parser):
        parser.add_argument(
            '--flush',
            action='store_true',
            help='Delete all existing categories before seeding (safe migration preserves linked products).',
        )

    def handle(self, *args, **options):
        if options['flush']:
            from apps.products.models import Product
            # Find or create fallback category
            default_cat, _ = Category.objects.get_or_create(
                slug='accessories',
                defaults={
                    'name': 'Accessories',
                    'icon': 'Package',
                    'sort_order': 99,
                    'description': 'Industrial engineering accessories, fasteners, and auxiliary installation materials.',
                    'seo_title': 'Industrial Engineering Accessories & Spares Kenya',
                    'seo_description': 'Buy industrial engineering accessories, fasteners, and spare parts from Zenco Systems in Kenya and East Africa.'
                }
            )
            # Re-map all products to default_cat
            products_count = Product.objects.all().count()
            if products_count > 0:
                updated = Product.objects.all().update(category=default_cat)
                self.stdout.write(self.style.WARNING(f'Re-mapped {updated} products to default category "Accessories" to prevent deletion.'))
            
            # Now delete all categories except the default one
            deleted, _ = Category.objects.exclude(id=default_cat.id).delete()
            self.stdout.write(self.style.WARNING(f'Flushed {deleted} legacy category records.'))

        created_count = 0
        updated_count = 0

        # First pass: seed all categories without setting parents yet
        for data in CATEGORIES_DATA:
            obj, created = Category.objects.update_or_create(
                slug=data['slug'],
                defaults={
                    'name': data['name'],
                    'icon': data.get('icon', ''),
                    'sort_order': data.get('sort_order', 0),
                    'description': data.get('description', ''),
                    'seo_title': data.get('seo_title', ''),
                    'seo_description': data.get('seo_description', ''),
                    'is_active': True,
                    'is_deleted': False,
                },
            )
            if created:
                created_count += 1
                self.stdout.write(self.style.SUCCESS(f'  Created: {obj.name}'))
            else:
                updated_count += 1
                self.stdout.write(f'  Updated: {obj.name}')

        # Second pass: establish parent-child relationships
        linked_count = 0
        for data in CATEGORIES_DATA:
            parent_slug = data.get('parent_slug')
            if parent_slug:
                try:
                    parent_cat = Category.objects.get(slug=parent_slug)
                    Category.objects.filter(slug=data['slug']).update(parent=parent_cat)
                    linked_count += 1
                except Category.DoesNotExist:
                    self.stdout.write(self.style.ERROR(f"Parent category slug '{parent_slug}' does not exist for child '{data['name']}'."))

        self.stdout.write(
            self.style.SUCCESS(
                f'\nDone. {created_count} created, {updated_count} updated, {linked_count} parent-child links set. '
                f'Total categories: {Category.objects.count()}'
            )
        )

