// ─── Category Pillar & Cluster Content ────────────────────────────────────
//
// Long-form content for /products/category/[slug]. Without this the category
// pages carry only the seeded description, which is the same templated
// sentence on all nine with the name swapped — near-duplicate content across
// nine indexable URLs.
//
// The hierarchy is expressed through `role` and `relatedCategories`:
//   thermal-insulation  → pillar for the insulation topic
//   refractory-bricks   → pillar for the refractory topic
//   everything else     → cluster pages linking up to their pillar
//
// This is why the catalogue's lopsided category sizes are left alone. The
// 11-product thermal-insulation catch-all works as the pillar; splitting it
// would weaken the hub rather than improve it.
//
// Category and industry slugs referenced below are verified against the live
// catalogue — a broken internal link costs more than it earns.

export type MaterialVariant = {
  name: string
  detail: string
}

export type ComparisonRow = {
  against: string
  verdict: string
}

export type CategoryFaq = {
  question: string
  answer: string
}

export type CategoryDepth = {
  role: 'pillar' | 'cluster'
  intro: string
  variantsHeading: string
  variants: MaterialVariant[]
  selectionGuide: string
  comparisonHeading: string
  comparison: ComparisonRow[]
  installation: string[]
  faqs: CategoryFaq[]
  relatedCategories: string[]
  relatedIndustries: string[]
  semanticTerms: string[]
}

export const CATEGORY_DEPTH: Record<string, CategoryDepth> = {
  'thermal-insulation': {
    role: 'pillar',
    intro:
      'Industrial thermal insulation exists to slow the movement of heat across a boundary — out of a furnace, a boiler, a steam line, or a process vessel — and every material that does this works the same way: by trapping air or gas in a structure that resists conduction, convection, and radiation. What separates one insulation material from another is not whether it insulates but the conditions it survives while doing so. Temperature is the first constraint, but rarely the only one. Load-bearing capability determines whether a material holds its thickness under cladding and pipe supports or crushes into a thermal bridge. Moisture resistance determines whether it keeps working outdoors and whether it causes corrosion under insulation on the pipe beneath. Thermal mass determines how much fuel is spent reheating the lining itself on every cycle. Zenco Systems supplies the full range of industrial insulation across Kenya and East Africa — ceramic fibre for the highest temperatures, calcium silicate where rigidity is needed, mineral wool for large-area economy, and foil-faced systems where moisture control governs.',
    variantsHeading: 'Insulation Material Families and Where Each Fits',
    variants: [
      {
        name: 'Ceramic fibre',
        detail:
          'The highest temperature capability at up to 1260°C, with very low thermal mass. The default for furnace and kiln linings, especially on equipment that cycles, because little fuel is wasted reheating the lining itself. Soft and not load-bearing.',
      },
      {
        name: 'Calcium silicate',
        detail:
          'Rigid, load-bearing board to 1000°C. Chosen where the insulation must hold its thickness under compression — pipe supports, high-pressure steam lines, structural backup behind a hot face. It does not settle the way soft blankets do.',
      },
      {
        name: 'Mineral wool / rockwool',
        detail:
          'The best cost per square metre across large low- and medium-temperature areas to around 1000°C. Standard for ducting, casings, vessels, and general pipework. Loses most of its performance permanently if it gets wet.',
      },
      {
        name: 'High temperature textiles',
        detail:
          'Woven cloth, rope, and tape to 1260°C for irregular geometry — joints, seals, expansion gaps, and anything that cannot be wrapped with board or blanket. Flexible where rigid products cannot conform.',
      },
      {
        name: 'Foil-faced insulation',
        detail:
          'Insulation with an integral vapour barrier for service below roughly 200°C. Specified where moisture exclusion matters as much as thermal performance, particularly in the 60–150°C band where corrosion under insulation develops.',
      },
      {
        name: 'Fire-rated products',
        detail:
          'Sealants and foams that maintain a fire barrier rating at penetrations. Selected on rating retention rather than on thermal conductivity, and required wherever a service passes through a rated wall or floor.',
      },
    ],
    selectionGuide:
      'Work down from the hot face. Establish the maximum continuous service temperature at the surface being insulated, then select the highest-temperature layer to sit against it — ceramic fibre above 1000°C, calcium silicate or mineral wool below. Next ask whether the insulation carries load: at pipe supports, under cladding, and behind a structural hot face, a rigid board is required or the material will crush and become a permanent thermal bridge. Then ask about moisture. Outdoors, or anywhere between roughly 60°C and 150°C, the specification must include a continuous vapour barrier and sealed laps, because wet insulation both stops working and corrodes the steel beneath it. Finally, consider duty cycle: on equipment that starts and stops frequently, low thermal mass materials such as ceramic fibre cut the fuel spent reheating the lining on every cycle, which on a batch kiln or furnace often outweighs the difference in steady-state conductivity.',
    comparisonHeading: 'Choosing Between Insulation Materials',
    comparison: [
      {
        against: 'Ceramic fibre vs mineral wool',
        verdict:
          'Ceramic fibre handles far higher temperatures — up to 1260°C against roughly 1000°C — and has much lower thermal mass, making it the choice for furnace and kiln linings. Mineral wool is substantially more economical per square metre and is the better answer for the large low- and medium-temperature areas of ducting, casings, and general pipework.',
      },
      {
        against: 'Ceramic fibre vs calcium silicate',
        verdict:
          'Ceramic fibre goes hotter and has lower thermal mass; calcium silicate is rigid and load-bearing. Use fibre at the hot face and where cycling matters, and calcium silicate wherever the insulation must resist compression or provide structural backup. They are frequently used together rather than as alternatives.',
      },
      {
        against: 'Calcium silicate vs mineral wool',
        verdict:
          'Calcium silicate holds its thickness under load and reaches 1000°C, which is why it is standard on high-pressure steam lines and at pipe supports. Mineral wool is cheaper and easier to fit over large areas but compresses under sustained load, so it should not carry structural duty.',
      },
      {
        against: 'Foil-faced vs unfaced insulation',
        verdict:
          'Below about 200°C the deciding factor is usually moisture rather than thermal performance. Foil facing provides an integral vapour barrier that keeps water off the steel, which is what prevents corrosion under insulation. Above that range, where condensation is not a concern, unfaced material is normally sufficient.',
      },
    ],
    installation: [
      'Butt joints with slight compression rather than flush — insulation settles in service, and flush joints open into direct heat-loss paths.',
      'Use rigid, load-bearing insulation at pipe supports; soft material crushed at a support becomes a permanent thermal bridge.',
      'Maintain a continuous vapour barrier below 150°C and seal every lap and penetration, or moisture will reach the steel and corrode it out of sight.',
      'Orient cladding laps to shed water on outdoor and horizontal runs; upward-facing laps are the most common route for water ingress.',
      'Replace wet insulation rather than drying it in place, and fix the moisture route at the same time or the replacement fails the same way.',
    ],
    faqs: [
      {
        question: 'How do I choose the right industrial insulation material?',
        answer:
          'Start with the maximum continuous service temperature at the surface, then check three further constraints: whether the insulation must carry load (which calls for rigid board rather than blanket), whether moisture is a factor (which calls for a vapour barrier), and how often the equipment cycles (which favours low thermal mass materials such as ceramic fibre). Temperature alone rarely determines the right answer.',
      },
      {
        question: 'What is the maximum temperature for industrial insulation?',
        answer:
          'It depends on the material family. Ceramic fibre products reach 1260°C, calcium silicate and rockwool board around 1000°C, standard rockwool blanket about 600°C, and foil-faced products roughly 120–200°C. Above 1260°C the requirement moves from insulation to refractory materials such as bricks and castables.',
      },
      {
        question: 'Why does insulation stop working when it gets wet?',
        answer:
          'Because the insulating effect comes from air trapped in the material\'s structure, and water displaces that air. Worse, once wetting causes fibre settlement and binder degradation, the original thickness and performance do not return on drying. Persistently wet sections should be replaced and the cause of ingress corrected.',
      },
      {
        question: 'What is corrosion under insulation and how is it prevented?',
        answer:
          'CUI is corrosion of the pipe or vessel wall caused by water held against the steel beneath insulation. It is most aggressive between roughly 60°C and 150°C. Prevention is a continuous vapour barrier, every lap and penetration sealed, cladding detailed to shed water, and load-bearing insulation at supports so the material is not crushed into a moisture trap.',
      },
      {
        question: 'How much fuel can industrial insulation save?',
        answer:
          'The recoverable saving is a function of surface area, how far surface temperature sits above ambient, and operating hours — so it varies widely and is worth measuring with a thermal survey before committing to a scope. On continuously operating plant, even a modest reduction in surface temperature across a large area compounds into a significant annual figure.',
      },
      {
        question: 'Does insulation thickness matter more than material choice?',
        answer:
          'Only within a material\'s valid operating range. Adding thickness to a material that is above its temperature limit, crushed under load, or waterlogged will not fix any of those problems. Get the material family right for the conditions first, then optimise thickness for heat loss or personnel protection.',
      },
      {
        question: 'When does insulation become a safety requirement rather than an efficiency measure?',
        answer:
          'Accessible surfaces above roughly 60°C present a contact burn hazard, so personnel protection insulation is specified on a safety basis in occupied areas. This can call for different thickness than a heat-loss calculation would produce, and the two requirements should be checked separately.',
      },
    ],
    relatedCategories: [
      'ceramic-fibre-products',
      'calcium-silicate-products',
      'mineral-wool-products',
      'high-temperature-textiles',
    ],
    relatedIndustries: ['power-plants', 'petrochemical-industry', 'sugar-industry', 'oil-gas'],
    semanticTerms: [
      'industrial thermal insulation',
      'high temperature insulation',
      'heat loss reduction',
      'furnace insulation',
      'boiler insulation',
      'energy saving insulation',
      'thermal insulation supplier Kenya',
    ],
  },

  'ceramic-fibre-products': {
    role: 'cluster',
    intro:
      'Ceramic fibre is the highest-temperature insulation material in general industrial use, rated for continuous service to 1260°C, and it owes its position to two properties that no other insulation family combines. The first is temperature capability itself. The second, and often the more commercially important, is extremely low thermal mass: ceramic fibre stores very little heat, so on equipment that heats and cools repeatedly, far less fuel is spent warming the lining rather than the product. On a shuttle kiln or a batch furnace this can transform the fuel bill, which is why fibre conversions frequently pay back faster than any adjustment to the burner or control system. The trade-off is mechanical. Ceramic fibre is soft, does not carry load, and settles in service if joints are not correctly compressed. It belongs at the hot face and behind it, with rigid materials such as calcium silicate providing structural backup where load must be carried.',
    variantsHeading: 'Ceramic Fibre Product Forms',
    variants: [
      {
        name: 'Ceramic fibre blanket',
        detail:
          'The most widely used form — flexible needled blanket to 1260°C for furnace and kiln linings, boiler walls, and reheat furnace roofs. Supplied in rolls and cut to width, and compressed at joints to allow for settlement in service.',
      },
      {
        name: 'Ceramic fibre cloth',
        detail:
          'Woven fabric to 1260°C for wrapping, lagging, heat shields, and protective curtains. Used where the material must conform closely to an irregular shape or be handled repeatedly.',
      },
      {
        name: 'Ceramic cloth',
        detail:
          'Woven high-temperature cloth for sealing, wrapping, and joint packing to 1260°C, including expansion gaps, doghouse openings, and inspection ports where a flexible closure is needed.',
      },
      {
        name: 'High temperature insulation blanket',
        detail:
          'Blanket insulation to 1260°C for kiln and furnace lining duty, particularly on intermittent and shuttle kilns where low thermal mass reduces fuel consumption on every firing cycle.',
      },
      {
        name: 'Modules and folded assemblies',
        detail:
          'Pre-compressed blanket assemblies anchored directly to the casing for furnace roofs and walls. Faster to install than layered blanket and better at resisting gas erosion at the hot face.',
      },
    ],
    selectionGuide:
      'Ceramic fibre is the right answer when the service temperature exceeds what calcium silicate or mineral wool can handle, or when the equipment cycles often enough that thermal mass dominates the fuel calculation. Choose the form by geometry rather than by performance: blanket for flat and gently curved surfaces, modules where installation speed and gas erosion resistance matter, cloth and rope for joints, seals, and anything irregular. Density matters more than most buyers expect — a higher-density blanket resists gas erosion and settlement better and holds its insulating value longer in service, which usually outweighs the lower purchase price of a light grade. Where the lining must carry load, ceramic fibre is not the answer on its own; pair it with calcium silicate board as structural backup behind the fibre hot face. Above 1260°C the requirement moves out of insulation entirely and into refractory bricks and castables.',
    comparisonHeading: 'Ceramic Fibre Compared to Other Materials',
    comparison: [
      {
        against: 'Ceramic fibre vs mineral wool',
        verdict:
          'Ceramic fibre reaches 1260°C against roughly 1000°C for rockwool board, and has far lower thermal mass. Mineral wool is considerably cheaper and is the better choice for large low- and medium-temperature areas where the extra temperature capability is not needed.',
      },
      {
        against: 'Ceramic fibre vs calcium silicate',
        verdict:
          'Fibre goes hotter and cycles better; calcium silicate is rigid and load-bearing. In practice they are complementary — fibre at the hot face, calcium silicate as structural backup — rather than competing options.',
      },
      {
        against: 'Ceramic fibre vs refractory brick',
        verdict:
          'For a cycling kiln, a fibre lining consumes dramatically less fuel because dense brick absorbs and then wastes a large quantity of heat on every cycle. Brick remains necessary where the lining must resist abrasion, mechanical impact, slag attack, or temperatures beyond 1260°C.',
      },
      {
        against: 'Blanket vs module construction',
        verdict:
          'Layered blanket is cheaper in material and suits smaller or simpler geometry. Modules install faster, resist gas erosion better at the hot face, and hold their compression more reliably over a long campaign, which usually favours them on large furnace roofs and walls.',
      },
    ],
    installation: [
      'Compress blanket at joints rather than butting flush; fibre settles in service and flush joints open into direct heat-loss paths.',
      'Check and maintain anchor systems — most fibre lining failures trace back to anchor corrosion or distortion rather than to the fibre itself.',
      'Specify density deliberately. Light grades cost less but erode and settle faster under gas flow, losing performance well before a denser grade would.',
      'Keep fibre off load-bearing duty; back it with calcium silicate board wherever the lining carries weight or must stay dimensionally stable.',
      'Observe handling precautions during cutting and installation, and follow the manufacturer\'s guidance on ventilation and personal protective equipment.',
    ],
    faqs: [
      {
        question: 'What temperature can ceramic fibre withstand?',
        answer:
          'Standard ceramic fibre products are rated for continuous service to 1260°C. That is a continuous service rating rather than a brief peak figure, and the practical limit in a given application also depends on gas velocity, atmosphere, and whether the fibre carries any mechanical load.',
      },
      {
        question: 'Is ceramic fibre waterproof?',
        answer:
          'No. Ceramic fibre absorbs water, and wet fibre loses its insulating value because water displaces the trapped air that provides the effect. It should be stored dry and protected from ingress in service. On first heat-up after wetting, trapped moisture also has to leave the lining gradually.',
      },
      {
        question: 'Why does a ceramic fibre lining save fuel compared to brick?',
        answer:
          'Because far less of the fuel goes into heating the lining itself. Dense brick has high thermal mass and absorbs a large quantity of heat on every cycle, releasing it uselessly during cooling. Ceramic fibre stores very little, so more of the fuel reaches the product. The saving is largest on intermittent and cycling equipment.',
      },
      {
        question: 'How long does a ceramic fibre lining last?',
        answer:
          'Service life is governed mainly by gas velocity, atmosphere, and anchor condition rather than by temperature alone. Linings degrade through erosion at the hot face and through settlement that opens joints. Higher-density grades and correctly maintained anchors extend life considerably, and anchor failure is a more common root cause than fibre degradation.',
      },
      {
        question: 'Can ceramic fibre be used in contact with molten metal or glass?',
        answer:
          'No. Ceramic fibre is an insulation material with no resistance to molten metal or molten glass corrosion. Contact positions require refractory bricks or castables selected for chemical resistance; fibre belongs in the superstructure, backup, and roof insulation around those areas.',
      },
      {
        question: 'What density of ceramic fibre blanket should I specify?',
        answer:
          'Higher density resists gas erosion and settlement better and holds its insulating value longer, which usually outweighs the lower purchase price of a light grade. High gas velocity, long campaigns, and load-exposed positions all argue for a denser blanket. It is worth specifying against the service conditions rather than defaulting to the cheapest grade.',
      },
      {
        question: 'Can an existing brick kiln be converted to a ceramic fibre lining?',
        answer:
          'Frequently yes, and on intermittent kilns the fuel saving per cycle often makes conversion the better option at reline time compared with a like-for-like brick rebuild. The conversion has to account for anchoring, the structural design, and the firing atmosphere, so it is worth reviewing the specific equipment rather than assuming it transfers.',
      },
    ],
    relatedCategories: ['thermal-insulation', 'high-temperature-textiles', 'calcium-silicate-products'],
    relatedIndustries: ['ceramics-industry', 'steel-industry', 'glass-industry', 'cement-industry'],
    semanticTerms: [
      'ceramic fibre blanket',
      'ceramic fibre insulation',
      'kiln insulation',
      'furnace lining insulation',
      '1260C insulation',
      'refractory ceramic fibre',
      'ceramic fibre supplier Kenya',
    ],
  },

  'calcium-silicate-products': {
    role: 'cluster',
    intro:
      'Calcium silicate is the insulation material chosen when the product has to hold its shape. Most industrial insulation is soft — blankets and wools that insulate well but compress under any sustained load — and that becomes a problem at pipe supports, beneath cladding, on high-pressure steam lines, and anywhere a lining carries weight. Crushed insulation is not merely thinner; it becomes a permanent thermal bridge that conducts heat straight through the system at exactly the points hardest to inspect. Calcium silicate solves this by being a rigid, machinable board with real compressive strength, rated to 1000°C, that keeps its thickness for the life of the installation. It is more expensive per square metre than mineral wool and does not reach the temperatures ceramic fibre does, so it is not a general-purpose material — it is specified deliberately where rigidity or load-bearing capability governs. Zenco Systems supplies calcium silicate board across Kenya and East Africa for steam lines, structural backup insulation, and load-bearing positions throughout process industry.',
    variantsHeading: 'Calcium Silicate Product Forms',
    variants: [
      {
        name: 'Calcium silicate board (1000°C)',
        detail:
          'Rigid board for high-temperature backup insulation behind refractory hot faces, on preheater and cooler shells, and wherever the insulation must be structurally stable at up to 1000°C.',
      },
      {
        name: 'Calcium silicate insulation board (650°C)',
        detail:
          'Lower-temperature rigid board for steam lines, vessel insulation, and load-bearing positions where the service temperature does not justify the higher-rated grade.',
      },
      {
        name: 'Pipe sections and preformed shapes',
        detail:
          'Preformed to pipe diameter for steam and process lines, giving a rigid, load-bearing enclosure that resists the compression imposed by cladding and pipe supports.',
      },
      {
        name: 'Machined and cut-to-shape pieces',
        detail:
          'Calcium silicate machines cleanly, so it can be cut to fit vessel heads, irregular geometry, and support saddles where a soft product would deform out of shape.',
      },
    ],
    selectionGuide:
      'Specify calcium silicate when rigidity or load-bearing capability is the governing requirement, not simply when a high temperature is involved. The clearest cases are pipe supports, where soft insulation crushes into a thermal bridge; high-pressure steam lines, where cladding and support loads act on the insulation continuously; and structural backup behind a refractory hot face, where the insulation forms part of the lining system rather than a wrap around it. Choose the temperature grade against the actual surface temperature — the 650°C board covers most steam and process duty economically, and the 1000°C grade is reserved for backup insulation behind hot faces and on high-temperature shells. Where the requirement is simply to cover a large low-temperature area with no load, mineral wool is more economical and equally effective. Above 1000°C, calcium silicate is out of range and ceramic fibre or refractory materials are required at the hot face.',
    comparisonHeading: 'Calcium Silicate Compared to Other Materials',
    comparison: [
      {
        against: 'Calcium silicate vs mineral wool',
        verdict:
          'Calcium silicate is rigid and holds thickness under sustained load; mineral wool compresses. Use calcium silicate at supports, on high-pressure steam, and in load-bearing positions, and mineral wool across large unloaded areas where its lower cost per square metre wins.',
      },
      {
        against: 'Calcium silicate vs ceramic fibre',
        verdict:
          'Ceramic fibre reaches 1260°C and has much lower thermal mass; calcium silicate stops at 1000°C but carries load. They are usually combined — fibre at the hot face, calcium silicate as rigid backup — rather than chosen against each other.',
      },
      {
        against: '1000°C board vs 650°C board',
        verdict:
          'The higher grade is for backup insulation behind refractory hot faces and on high-temperature shells. The 650°C grade covers most steam line and vessel duty at lower cost, and specifying the higher grade where it is not needed adds expense without extending service life.',
      },
      {
        against: 'Calcium silicate vs foil-faced insulation',
        verdict:
          'Below about 150°C the controlling issue is usually moisture rather than load, and foil-faced insulation with a sealed vapour barrier is the better answer. Calcium silicate is specified where the mechanical requirement dominates, typically at higher temperatures and at support points.',
      },
    ],
    installation: [
      'Use calcium silicate specifically at pipe supports and load-bearing points; this is where soft insulation crushes and creates permanent thermal bridges.',
      'Butt board joints tightly and stagger them between layers so no joint runs straight through the insulation thickness.',
      'Keep boards dry before and during installation — calcium silicate absorbs water and needs to dry out fully before the system reaches service temperature.',
      'Machine and cut boards to fit irregular geometry rather than forcing them; forced board cracks and loses its structural function.',
      'Clad and seal outdoor installations properly; rigidity does not protect against moisture ingress, which still degrades performance.',
    ],
    faqs: [
      {
        question: 'What is calcium silicate insulation used for?',
        answer:
          'It is specified where insulation must be rigid or carry load — pipe supports, high-pressure steam lines, vessel insulation, and structural backup behind refractory hot faces. Soft insulation compresses at these points and becomes a permanent thermal bridge, which is the problem calcium silicate exists to solve.',
      },
      {
        question: 'What temperature can calcium silicate board withstand?',
        answer:
          'Our calcium silicate board is rated to 1000°C and the calcium silicate insulation board to 650°C. The higher grade is normally used for backup insulation behind refractory hot faces and on high-temperature shells, while the 650°C grade covers most steam line and process vessel duty.',
      },
      {
        question: 'Why use calcium silicate instead of cheaper mineral wool?',
        answer:
          'Because mineral wool compresses under sustained load. At pipe supports, under cladding, and on high-pressure steam lines, compressed insulation loses thickness permanently and conducts heat through the system at those points. Where there is no load, mineral wool is the more economical choice and performs perfectly well.',
      },
      {
        question: 'Is calcium silicate waterproof?',
        answer:
          'No. It absorbs water and must be kept dry before and during installation, then allowed to dry fully before the system reaches service temperature. Outdoor installations need proper cladding and sealing — the material\'s rigidity does not protect it against moisture ingress.',
      },
      {
        question: 'Can calcium silicate be cut and machined on site?',
        answer:
          'Yes. It machines cleanly, which is one of its practical advantages — boards can be cut to fit vessel heads, support saddles, and irregular geometry where a soft product would simply deform out of shape. Cut to fit rather than forcing boards into place, since forced board cracks and loses its structural function.',
      },
      {
        question: 'Does calcium silicate replace refractory materials?',
        answer:
          'No. It is a backup insulation material, not a hot face refractory. It has no resistance to molten metal, slag, or direct flame impingement, and its 1000°C limit is well below furnace hot face conditions. It sits behind refractory bricks or castables, not in place of them.',
      },
      {
        question: 'How thick should calcium silicate insulation be?',
        answer:
          'Thickness follows from the surface temperature, the target heat loss or personnel protection requirement, and the available space. Because the material is rigid and holds its thickness for the life of the installation, the specified thickness is what you keep — unlike soft insulation, which loses effective thickness as it compresses and settles.',
      },
    ],
    relatedCategories: ['thermal-insulation', 'mineral-wool-products', 'ceramic-fibre-products'],
    relatedIndustries: ['power-plants', 'petrochemical-industry', 'cement-industry', 'sugar-industry'],
    semanticTerms: [
      'calcium silicate board',
      'calcium silicate insulation',
      'steam line insulation',
      'load bearing insulation',
      'high temperature board insulation',
      'pipe support insulation',
      'calcium silicate supplier Kenya',
    ],
  },

  'mineral-wool-products': {
    role: 'cluster',
    intro:
      'Mineral wool — including rockwool — is the workhorse of industrial insulation, and its case rests on cost per square metre rather than on any exceptional property. Most of the insulated surface area in a typical plant is not furnace hot face; it is ducting, casings, vessels, tanks, and long runs of pipework operating well below 1000°C. Insulating that area with a premium high-temperature product would be a poor use of budget, and mineral wool covers it economically while still delivering good thermal performance, non-combustibility, and useful acoustic attenuation. It has two real limitations that determine where it should not be used. It compresses under sustained load, so it is the wrong material at pipe supports and on high-pressure steam lines where rigid board is required. And it loses most of its insulating value permanently if it gets wet, which makes vapour barrier integrity and cladding detail as important as the specification itself. Zenco Systems supplies rockwool blanket, board, and roll across Kenya and East Africa.',
    variantsHeading: 'Mineral Wool Product Forms',
    variants: [
      {
        name: 'Rockwool insulation board (1000°C)',
        detail:
          'Semi-rigid board for duct casings, vessel walls, and equipment enclosures where the insulation needs to hold shape over a flat surface but is not carrying structural load.',
      },
      {
        name: 'Rockwool insulation blanket (600°C)',
        detail:
          'Flexible blanket for wrapping ducting, tanks, and curved surfaces where conformability matters more than rigidity. The most economical option across large areas.',
      },
      {
        name: 'Rockwool insulation (1000°C)',
        detail:
          'General-purpose rockwool for pipework, vessels, and process equipment across the medium-temperature range, and the default for most non-load-bearing plant insulation.',
      },
      {
        name: 'Mineral wool blanket',
        detail:
          'Flexible mineral wool for general thermal and acoustic insulation duty on ducting, casings, and equipment where both heat loss and noise attenuation are relevant.',
      },
      {
        name: 'Thermal insulation roll',
        detail:
          'Roll form for long continuous runs of pipework and ducting, reducing the number of joints across an extended installation and speeding up fitting.',
      },
    ],
    selectionGuide:
      'Mineral wool is the default for any surface below its temperature rating that does not carry load and is not in a wet environment without proper protection. Choose the form by geometry: board for flat casings and duct walls, blanket for curved and irregular surfaces, roll for long continuous pipe runs where minimising joints matters. Check the temperature grade carefully, because the range within the family is wide — rockwool blanket at 600°C and rockwool board at 1000°C are not interchangeable, and specifying the blanket grade on a hotter surface will degrade it quickly. Where insulation sits at a pipe support, beneath cladding under sustained load, or on a high-pressure steam line, switch to calcium silicate for those positions rather than accepting the compression. And in any outdoor or humid installation, treat the vapour barrier and cladding detail as part of the specification, because wet mineral wool does not recover.',
    comparisonHeading: 'Mineral Wool Compared to Other Materials',
    comparison: [
      {
        against: 'Rock wool vs glass wool',
        verdict:
          'Rockwool generally handles higher temperatures and has better fire performance and density, making it the standard choice for industrial plant. Glass wool is lighter and cheaper but its lower temperature capability limits it largely to building services rather than process duty.',
      },
      {
        against: 'Mineral wool vs ceramic fibre',
        verdict:
          'Ceramic fibre reaches 1260°C against roughly 1000°C for rockwool board, and has far lower thermal mass. Mineral wool costs considerably less per square metre, which is decisive across the large medium-temperature areas that make up most of a plant\'s insulated surface.',
      },
      {
        against: 'Mineral wool vs calcium silicate',
        verdict:
          'Calcium silicate is rigid and carries load; mineral wool compresses. Use calcium silicate at pipe supports and on high-pressure steam, and mineral wool everywhere the insulation is simply covering area without structural duty.',
      },
      {
        against: 'Board vs blanket vs roll',
        verdict:
          'Board holds shape on flat casings and duct walls, blanket conforms to curved and irregular surfaces, and roll minimises joints on long continuous pipe runs. The choice is driven by the geometry being covered rather than by thermal performance, which is comparable across the forms.',
      },
    ],
    installation: [
      'Fit a continuous vapour barrier and seal all laps in humid or outdoor installations — wet mineral wool does not recover its performance on drying.',
      'Orient cladding laps to shed water, particularly on horizontal runs where upward-facing laps admit rain directly into the insulation.',
      'Switch to rigid board at pipe supports rather than compressing mineral wool, which crushes into a permanent thermal bridge at exactly those points.',
      'Check the temperature grade against the actual surface temperature; 600°C blanket and 1000°C board are not interchangeable.',
      'Replace persistently wet sections rather than drying them in place, and correct the ingress route at the same time.',
    ],
    faqs: [
      {
        question: 'How long does mineral wool insulation last?',
        answer:
          'In a dry, correctly clad installation within its temperature range, mineral wool has a long service life and degrades slowly. In practice, life is usually determined by moisture ingress and mechanical damage rather than by thermal ageing — a wet or crushed installation loses performance long before the material would otherwise wear out.',
      },
      {
        question: 'What is the difference between rock wool and glass wool?',
        answer:
          'Rockwool generally handles higher temperatures and offers better fire performance and density, which is why it is standard for industrial plant. Glass wool is lighter and cheaper but its lower temperature capability restricts it largely to building services rather than process applications.',
      },
      {
        question: 'What temperature can rockwool insulation withstand?',
        answer:
          'It varies by product form. Our rockwool insulation board and general rockwool insulation are rated to 1000°C, while rockwool insulation blanket is rated to 600°C. These are not interchangeable, so the grade should be checked against the actual surface temperature before specifying.',
      },
      {
        question: 'Does wet mineral wool need to be replaced?',
        answer:
          'Yes. Water displaces the trapped air that provides the insulating effect, and once wetting has caused fibre settlement and binder degradation the original performance does not return on drying. Replace persistently wet sections and correct the moisture route, or the replacement will fail the same way.',
      },
      {
        question: 'Can mineral wool be used at pipe supports?',
        answer:
          'It should not be. Mineral wool compresses under sustained load, and crushed insulation at a support becomes a permanent thermal bridge conducting heat straight through the system. Use rigid calcium silicate at support points and mineral wool over the general run of the line.',
      },
      {
        question: 'Is mineral wool fire resistant?',
        answer:
          'Mineral wool is non-combustible and performs well in fire, which is one reason it is widely specified in industrial plant. Where a specific fire rating must be maintained — particularly at penetrations through rated barriers — dedicated fire sealants and rated systems are required rather than insulation alone.',
      },
      {
        question: 'Which mineral wool form should I use for pipework?',
        answer:
          'Thermal insulation roll suits long continuous runs because it minimises the number of joints, while blanket conforms well to valves, bends, and irregular fittings. Board is generally reserved for flat casings and duct walls. Thermal performance is comparable across the forms, so the decision follows the geometry.',
      },
    ],
    relatedCategories: ['thermal-insulation', 'calcium-silicate-products', 'ceramic-fibre-products'],
    relatedIndustries: ['power-plants', 'sugar-industry', 'textile-industry', 'oil-gas'],
    semanticTerms: [
      'rockwool insulation',
      'mineral wool insulation',
      'duct insulation',
      'pipe insulation',
      'acoustic thermal insulation',
      'non combustible insulation',
      'rockwool supplier Kenya',
    ],
  },

  'high-temperature-textiles': {
    role: 'cluster',
    intro:
      'High temperature textiles solve the problem that rigid and semi-rigid insulation cannot: sealing and covering shapes that will not accept board or blanket. Every furnace, kiln, and boiler has joints, expansion gaps, door frames, inspection ports, flange faces, and duct connections where the geometry is irregular, moves thermally, or must be opened routinely for access. Insulating the flat areas and leaving these points open is a common and expensive mistake, because air in-leakage at seals raises fuel consumption continuously and disturbs the temperature profile in ways that are difficult to diagnose from the control system. Woven textile products — cloth, rope, tape, and gaskets rated to 1260°C — conform to these shapes, tolerate the thermal movement, and can be replaced quickly at a shutdown. They are inexpensive relative to what they save. Zenco Systems supplies high temperature textiles across Kenya and East Africa for sealing, joint packing, heat shielding, and personnel protection duty.',
    variantsHeading: 'High Temperature Textile Product Forms',
    variants: [
      {
        name: 'High temperature textile (1260°C)',
        detail:
          'Woven fabric for heat shielding, lagging, protective curtains, and wrapping duty where the material must conform closely and tolerate handling.',
      },
      {
        name: 'High temperature textile rope (1000°C)',
        detail:
          'Rope for packing joints, door seals, expansion gaps, and inspection openings. The standard answer for sealing a gap that opens and closes with thermal movement.',
      },
      {
        name: 'High temperature textile tape (1260°C)',
        detail:
          'Woven tape for wrapping pipework, sealing seams, and protecting cabling and instrumentation runs near hot surfaces.',
      },
      {
        name: 'High temperature textile roll (1260°C)',
        detail:
          'Roll form for covering larger areas and long runs, reducing joints and speeding up installation on extended sections.',
      },
      {
        name: 'High-temperature textile gasket (1000°C)',
        detail:
          'Cut gaskets for flange faces, access doors, and covers where a compressible seal must hold at elevated temperature through repeated opening.',
      },
    ],
    selectionGuide:
      'Select by function and by the temperature at the joint face, which is often considerably lower than the process temperature inside the equipment. Rope is the standard choice for packing gaps that move — furnace and kiln doors, expansion joints, inspection openings — because it compresses to fill an irregular space and tolerates repeated opening. Tape suits wrapping duty on pipework, cabling, and seams. Cloth and roll cover larger areas for heat shielding, lagging, and personnel protection curtains. Cut gaskets belong on flange faces and access covers where a defined, compressible seal is needed. Check the temperature rating against the joint rather than the process: a 1000°C rope is entirely adequate on a door frame even where the furnace interior is hotter. Because these items are cheap and degrade steadily, replacing them on a scheduled basis at each shutdown is far more economical than waiting for the in-leakage to become obvious.',
    comparisonHeading: 'Choosing Between Sealing and Textile Products',
    comparison: [
      {
        against: 'Textile rope vs ceramic fibre blanket for joints',
        verdict:
          'Rope is purpose-made for packing a defined gap and holds its position through repeated opening and thermal movement. Blanket can be used to fill large irregular voids but tends to be displaced at joints that move, so rope is the more reliable seal.',
      },
      {
        against: 'Textile gasket vs cut sheet gasket',
        verdict:
          'A woven textile gasket handles higher temperatures and tolerates thermal cycling better at furnace doors and covers. Conventional sheet gaskets are appropriate at lower-temperature flange duty where chemical resistance and pressure sealing matter more.',
      },
      {
        against: 'Textile tape vs foil tape',
        verdict:
          'Textile tape is for high-temperature wrapping and seam protection near hot surfaces. Foil tape is a vapour barrier product for sealing insulation laps below roughly 120°C — the two serve entirely different purposes and are not substitutes.',
      },
      {
        against: 'Textile cloth vs rigid heat shield',
        verdict:
          'Cloth conforms to irregular shapes, can be moved or removed for access, and is quick to fit. A rigid shield is more durable where mechanical protection is the priority and the geometry is fixed.',
      },
    ],
    installation: [
      'Replace door and joint seals on a schedule rather than on failure; degraded seals leak continuously and the resulting fuel loss far exceeds the material cost.',
      'Size rope to compress into the gap rather than merely fill it — an uncompressed rope migrates out of the joint under thermal movement.',
      'Check the temperature at the joint face rather than the process temperature inside; joint faces usually run considerably cooler.',
      'Fit textile gaskets so they are evenly compressed across the face, since uneven compression opens a leak path at the least loaded point.',
      'Keep replacement rope and tape in stock for shutdowns — these are low-cost items whose absence commonly delays a restart.',
    ],
    faqs: [
      {
        question: 'What temperature can high temperature textiles withstand?',
        answer:
          'It depends on the product. Our high temperature textile, textile tape, and textile roll are rated to 1260°C, while textile rope and textile gaskets are rated to 1000°C. The relevant figure is the temperature at the joint or surface being sealed, which is usually well below the process temperature inside the equipment.',
      },
      {
        question: 'What is high temperature rope used for?',
        answer:
          'Packing and sealing joints that move — furnace and kiln door seals, expansion gaps, inspection openings, and duct connections. It compresses to fill an irregular gap and tolerates repeated opening, which is why it is used in preference to blanket at joints that are regularly disturbed.',
      },
      {
        question: 'How often should furnace door seals be replaced?',
        answer:
          'On a scheduled basis, typically every campaign or planned shutdown, rather than waiting for failure. Rope and gasket seals degrade progressively, and the air in-leakage they allow raises fuel consumption continuously between outages. It is one of the cheapest efficiency measures available.',
      },
      {
        question: 'Why does air in-leakage at seals matter so much?',
        answer:
          'Because it acts continuously. Leaking seals dilute furnace or flue gas, increase fan load, and disturb the temperature profile in ways that are hard to diagnose from control system data alone. The cost accumulates every operating hour, while the fix is typically a few metres of rope and an hour at a shutdown.',
      },
      {
        question: 'Can high temperature textiles be used for personnel protection?',
        answer:
          'Yes. Cloth and roll products are used as heat shielding, protective curtains, and lagging around hot surfaces in occupied areas. Where the requirement is to prevent contact burns on accessible surfaces above roughly 60°C, this is a safety measure rather than an efficiency one.',
      },
      {
        question: 'What is the difference between textile tape and foil tape?',
        answer:
          'They serve different purposes entirely. Textile tape is for high-temperature wrapping and seam protection near hot surfaces. Aluminium foil tape is a vapour barrier product for sealing insulation laps below roughly 120°C to prevent moisture ingress. Substituting one for the other will fail.',
      },
      {
        question: 'Do you supply cut-to-size gaskets and custom lengths?',
        answer:
          'Yes. Gaskets are commonly required cut to a specific flange, door, or cover profile, and rope and tape are supplied in lengths to suit the joint being sealed. Send the dimensions and the temperature at the joint face with your enquiry and the sales team will confirm the appropriate product and quantity.',
      },
    ],
    relatedCategories: ['gaskets-packings', 'ceramic-fibre-products', 'thermal-insulation'],
    relatedIndustries: ['steel-industry', 'ceramics-industry', 'cement-industry', 'glass-industry'],
    semanticTerms: [
      'high temperature textiles',
      'ceramic fibre rope',
      'furnace door seal',
      'high temperature tape',
      'heat resistant cloth',
      'expansion joint sealing',
      'high temperature textile supplier Kenya',
    ],
  },

  'gaskets-packings': {
    role: 'cluster',
    intro:
      'Gaskets and packings are the smallest items in an industrial materials budget and among the most consequential, because they are the point at which containment is either maintained or lost. A packing that fails on a pump shaft leaks product; a gasket that fails on a furnace door admits air that raises fuel consumption every hour the plant runs; a flange seal that fails on a hot line becomes a safety issue rather than an efficiency one. What makes selection harder than it appears is that three variables interact — temperature, pressure, and the medium being sealed — and a product that performs well against two of them can fail quickly against the third. Temperature ratings alone are a poor guide, particularly at flange faces and door frames, where the actual joint temperature is usually well below the process temperature inside. Zenco Systems supplies graphite packing, high temperature gaskets, and gasket tapes across Kenya and East Africa for valve, pump, flange, and access door duty.',
    variantsHeading: 'Gasket and Packing Product Forms',
    variants: [
      {
        name: 'Graphite packing (450°C)',
        detail:
          'Braided graphite packing for valve stems and pump shafts, where a dynamic seal must hold against pressure while accommodating shaft movement and wear.',
      },
      {
        name: 'High-temperature gasket (300°C)',
        detail:
          'Flange gasket for hot process lines, sized and cut to the flange profile and compressed evenly across the face to maintain a pressure-tight seal.',
      },
      {
        name: 'High temperature gasket tape (1200°C)',
        detail:
          'Tape form for sealing furnace and kiln joints, duct connections, and access doors where a continuous compressible seal is needed along an extended joint.',
      },
      {
        name: 'High-temperature insulation gasket (1000°C)',
        detail:
          'Combined sealing and insulating duty at joints where both air exclusion and heat loss reduction are required, typically on furnace covers and hot access points.',
      },
      {
        name: 'High-temperature textile gasket (1000°C)',
        detail:
          'Woven gasket for furnace doors, covers, and inspection openings, tolerating repeated opening and thermal cycling better than rigid sheet materials.',
      },
    ],
    selectionGuide:
      'Specify against three variables together rather than temperature alone: the temperature at the joint face, the pressure being contained, and the medium. For dynamic seals — valve stems and pump shafts — graphite packing is the standard choice because it accommodates shaft movement while sealing against pressure, and its 450°C rating covers most valve duty. For static flange joints on hot lines, a high temperature gasket cut to the flange profile is appropriate, with the rating checked against the actual flange face temperature rather than the process temperature. For furnace and kiln joints, doors, and duct connections, gasket tape and textile gaskets rated to 1000–1200°C handle the combination of high temperature, thermal movement, and repeated opening that would destroy a conventional sheet gasket. Where a joint must both seal and insulate — furnace covers and hot access points — an insulation gasket serves both requirements in one item.',
    comparisonHeading: 'Choosing Between Sealing Products',
    comparison: [
      {
        against: 'Graphite packing vs gasket',
        verdict:
          'Packing is for dynamic seals where a shaft or stem moves — valves and pumps — and is designed to be adjusted and replaced as it wears. Gaskets are static seals compressed between two fixed faces. Substituting one for the other fails quickly in either direction.',
      },
      {
        against: 'Textile gasket vs sheet gasket',
        verdict:
          'Woven textile gaskets handle much higher temperatures and tolerate repeated opening and thermal cycling, which suits furnace doors and covers. Sheet gaskets are better at lower-temperature flange duty where pressure sealing and chemical resistance dominate.',
      },
      {
        against: 'Gasket tape vs cut gasket',
        verdict:
          'Tape suits long or irregular joints — duct connections, furnace door frames, access openings — where a continuous seal is needed along an extended run. Cut gaskets are appropriate for defined flange profiles requiring even compression across a known face.',
      },
      {
        against: 'Insulation gasket vs standard gasket',
        verdict:
          'An insulation gasket seals and reduces heat loss at the same joint, which is worthwhile on furnace covers and hot access points where both matter. A standard gasket is sufficient where the only requirement is to exclude air or contain pressure.',
      },
    ],
    installation: [
      'Compress gaskets evenly across the full face; uneven compression opens a leak path at the least loaded point regardless of how good the material is.',
      'Check the temperature at the joint face rather than the process temperature — flange faces and door frames usually run considerably cooler.',
      'Adjust and replace valve and pump packing on a maintenance schedule; packing is a wearing item and over-tightening a worn packing damages the stem.',
      'Replace furnace and duct joint seals at every shutdown — the material cost is trivial against the fuel lost to continuous in-leakage.',
      'Match the product to whether the seal is static or dynamic; a gasket on a moving shaft, or packing on a flange face, will fail quickly.',
    ],
    faqs: [
      {
        question: 'What is the difference between a gasket and a packing?',
        answer:
          'A gasket is a static seal compressed between two fixed faces, such as a flange joint or a door frame. A packing is a dynamic seal around a moving component, such as a valve stem or pump shaft, and is designed to be adjusted and replaced as it wears. They are not interchangeable.',
      },
      {
        question: 'What temperature can graphite packing withstand?',
        answer:
          'Our graphite packing is rated to 450°C, which covers the great majority of valve stem and pump shaft duty. Selection should also account for the pressure being contained and the medium being sealed, since a packing adequate on temperature can still fail on chemical compatibility or pressure.',
      },
      {
        question: 'Which gasket should I use on a furnace door?',
        answer:
          'A high-temperature textile gasket rated to 1000°C, or gasket tape rated to 1200°C for a longer or irregular joint. These tolerate the repeated opening and thermal cycling that a furnace door imposes, which would quickly destroy a conventional sheet gasket.',
      },
      {
        question: 'How do I choose a gasket temperature rating?',
        answer:
          'Rate against the temperature at the joint face, not the process temperature inside the equipment — flange faces and door frames typically run considerably cooler. Then check pressure and the medium being sealed, because a gasket adequate on temperature alone can still fail on either of the other two.',
      },
      {
        question: 'Why do gaskets leak even when correctly rated?',
        answer:
          'Most often because compression is uneven across the face, which opens a leak path at the least loaded point regardless of material quality. Bolt tightening sequence, flange face condition, and correct gasket sizing matter as much as the specification itself.',
      },
      {
        question: 'How often should valve packing be replaced?',
        answer:
          'On a maintenance schedule, since packing is a wearing item. Repeatedly tightening a worn packing to stop a leak damages the valve stem and turns an inexpensive replacement into a much larger repair, so scheduled replacement is more economical than adjusting until failure.',
      },
      {
        question: 'Do you supply gaskets cut to a specific flange profile?',
        answer:
          'Yes. Gaskets are commonly needed cut to a specific flange, door, or cover profile. Send the dimensions along with the joint face temperature, the pressure, and the medium being sealed, and the sales team will confirm the appropriate product and quantity.',
      },
    ],
    relatedCategories: ['high-temperature-textiles', 'thermal-insulation', 'refractory-accessories'],
    relatedIndustries: ['petrochemical-industry', 'oil-gas', 'power-plants', 'sugar-industry'],
    semanticTerms: [
      'industrial gaskets',
      'graphite packing',
      'valve packing',
      'high temperature gasket',
      'furnace door gasket',
      'flange sealing',
      'gaskets and packings supplier Kenya',
    ],
  },

  'refractory-bricks': {
    role: 'pillar',
    intro:
      'Refractory bricks are shaped, fired ceramic blocks that form the structural hot face of a furnace, kiln, or reactor — the layer that takes direct flame, molten material contact, abrasion, and chemical attack. Where insulation slows the movement of heat, refractory withstands the conditions, and the two do different jobs in the same lining system: brick at the hot face, insulation behind it. Brick selection is more demanding than insulation selection because the wear mechanisms are more varied. A lining can be lost to thermal spalling from cycling, to chemical attack from alkalis or slag, to mechanical abrasion from moving material, or to structural failure from incorrect expansion allowance — and the brick that best resists one of these is often not the best against another. This is why specifying on temperature rating alone so reliably produces short campaign life. Zenco Systems supplies dense and high alumina refractory bricks across Kenya and East Africa, together with the mortars and castables that complete the lining.',
    variantsHeading: 'Refractory Brick Types and Their Duty',
    variants: [
      {
        name: 'High alumina refractory brick (1400°C)',
        detail:
          'Higher alumina content for improved resistance to chemical attack and higher-temperature duty. Specified for burning zones, furnace hot faces, and positions exposed to slag or alkali attack.',
      },
      {
        name: 'Refractory brick (1400°C)',
        detail:
          'General dense refractory brick for furnace, kiln, and boiler hot face linings where abrasion resistance and structural strength are the priority.',
      },
      {
        name: 'Dense vs insulating brick',
        detail:
          'Dense brick resists abrasion, impact, and chemical attack at the hot face. Insulating firebrick has higher porosity and lower conductivity, serving as backup where mechanical duty is light.',
      },
      {
        name: 'Shaped and cut brick',
        detail:
          'Standard shapes cover most ring and arch construction; cut and special shapes address kiln inlets, burner surrounds, and legacy equipment where original profiles are no longer catalogue items.',
      },
    ],
    selectionGuide:
      'Specify from the failure mode rather than the temperature rating, because most short lining lives are caused by the wrong resistance property rather than an inadequate rating. If the lining is lost to chemical penetration — alkalis in a cement preheater, slag at a ladle line — the answer is a denser, lower-porosity, higher-alumina brick. If it is lost to spalling in a cycling zone, thermal shock resistance and correct expansion allowance in the ring matter more than cold crushing strength. If it is lost to erosion in ore or clinker handling, hardness and density govern. Dense brick belongs at the hot face where mechanical and chemical duty is real; insulating firebrick belongs behind it where the duty is thermal. Where geometry is irregular or the repair window is short, a castable is usually the better choice than cut brick, since it conforms to the shape and can be placed and dried within a single outage.',
    comparisonHeading: 'Refractory Brick Compared to Alternatives',
    comparison: [
      {
        against: 'Fire brick vs insulating brick',
        verdict:
          'Dense fire brick takes the hot face duty — abrasion, impact, chemical attack — while insulating firebrick has higher porosity and lower conductivity but much less mechanical strength. Insulating brick sits behind the hot face, not at it, and using it in a working position will fail quickly.',
      },
      {
        against: 'Refractory brick vs castable',
        verdict:
          'Brick suits regular geometry and gives a structurally sound ring or arch with predictable campaign life. Castable conforms to irregular shapes, needs no shaped inventory, and can be placed within a short outage, which makes it the better answer for kiln inlets, burner surrounds, and repairs.',
      },
      {
        against: 'High alumina vs standard refractory brick',
        verdict:
          'Higher alumina content improves chemical resistance and high-temperature performance, which justifies the cost at slag lines, burning zones, and alkali-exposed positions. Elsewhere in a lining, standard dense brick performs adequately at lower cost.',
      },
      {
        against: 'Refractory brick vs ceramic fibre lining',
        verdict:
          'On a cycling kiln with no mechanical duty, a fibre lining consumes far less fuel because brick wastes a large quantity of heat on every cycle. Brick remains necessary wherever the lining faces abrasion, impact, molten contact, or temperatures beyond fibre\'s 1260°C limit.',
      },
    ],
    installation: [
      'Confirm ring closure and expansion allowance before bedding — an over-tight ring buckles on first heat, and an under-tight one loses support.',
      'Bed brick on a mortar matched to the brick grade; a mortar with a lower service temperature becomes the weak plane in the lining.',
      'Keep joints tight and fully mortared, since an open joint is a direct chemical penetration path and will progress faster than face wear.',
      'Bring new linings up on a controlled heat-up curve to let expansion occur uniformly and residual moisture leave safely.',
      'Inspect and replace the backup insulation at reline; a degraded backup layer raises shell temperature even behind a sound hot face.',
    ],
    faqs: [
      {
        question: 'What is the difference between fire brick and insulating brick?',
        answer:
          'Dense fire brick forms the hot face and resists abrasion, impact, and chemical attack. Insulating firebrick has much higher porosity and lower thermal conductivity but far less mechanical strength, so it belongs behind the hot face as backup. Using insulating brick in a working hot face position will fail quickly.',
      },
      {
        question: 'What temperature can refractory bricks withstand?',
        answer:
          'Our refractory brick and high alumina refractory brick are rated to 1400°C. In service, the practical limit is usually set by chemical attack, abrasion, or thermal cycling rather than by the temperature rating itself, which is why specifying on temperature alone often produces disappointing campaign life.',
      },
      {
        question: 'Can refractory bricks crack?',
        answer:
          'Yes, most commonly through thermal spalling caused by rapid heating or cooling, or through structural stress from incorrect expansion allowance in the ring. Both are largely preventable — controlled heat-up and cool-down rates and correct expansion provision address the majority of cracking that gets attributed to material quality.',
      },
      {
        question: 'Should I use brick or castable for a furnace repair?',
        answer:
          'Castable is usually better for irregular geometry and short outage windows, since it conforms to the shape and can be placed and dried within a single shutdown. Cut brick is appropriate where the surrounding ring is sound and a like-for-like replacement maintains the lining\'s structural integrity.',
      },
      {
        question: 'How long should a refractory brick lining last?',
        answer:
          'It varies enormously with duty. Severe positions such as a cement kiln burning zone may run 6–12 months, while lower-duty zones can last several years. Life substantially shorter than expected for the position usually indicates a specification mismatch — chemical attack or thermal cycling — rather than normal wear.',
      },
      {
        question: 'Why does high alumina brick cost more, and when is it worth it?',
        answer:
          'Higher alumina content improves chemical resistance and high-temperature performance. It is worth the cost at slag lines, burning zones, and alkali-exposed positions where chemical attack is the life-limiting mechanism. Elsewhere in the same lining, standard dense brick generally performs adequately for less.',
      },
      {
        question: 'Can you supply brick for older furnaces with non-standard shapes?',
        answer:
          'Yes. Many plants run legacy equipment whose original refractory shapes are no longer catalogue items. We cross-reference against current equivalents, and where a shaped replacement genuinely does not exist, specify a castable repair approach instead — a decision much better made before the shutdown than during it.',
      },
    ],
    relatedCategories: ['refractory-accessories', 'ceramic-fibre-products', 'calcium-silicate-products'],
    relatedIndustries: ['cement-industry', 'steel-industry', 'glass-industry', 'mining'],
    semanticTerms: [
      'refractory bricks',
      'fire brick supplier',
      'high alumina brick',
      'furnace lining brick',
      'kiln refractory brick',
      'insulating firebrick',
      'refractory brick supplier Kenya',
    ],
  },

  'refractory-accessories': {
    role: 'cluster',
    intro:
      'Castables, mortars, and refractory cements are the monolithic side of refractory practice — materials placed wet and cured in position rather than laid as shaped units. Their advantage is geometric freedom. A furnace does not consist only of regular rings and arches; it has burner throats, kiln inlets and outlets, hoods, launders, tundishes, and dozens of irregular transitions where cutting brick to fit is slow, wasteful, and structurally weak. A castable conforms to any of these shapes, needs no inventory of special shapes, and can often be placed and dried within a single outage window, which matters enormously when the cost of the shutdown exceeds the cost of the materials many times over. Mortars serve a different but equally important role: they bond brickwork and close the joints that would otherwise be direct chemical penetration paths into the lining. Zenco Systems supplies refractory castables to 1750°C, mortars to 1500°C, and refractory cement concrete across Kenya and East Africa.',
    variantsHeading: 'Castable, Mortar and Cement Product Forms',
    variants: [
      {
        name: 'High alumina refractory castable (1750°C)',
        detail:
          'The highest-temperature castable, for severe duty — electric arc furnace positions, ladles, tundishes, thermal oxidisers, and abrasive kiln and calciner service.',
      },
      {
        name: 'Refractory castable (1600°C)',
        detail:
          'General-purpose castable for combustion chambers, burner blocks, fired heaters, furnace repairs, and irregular geometry across most industrial duty.',
      },
      {
        name: 'Refractory mortar (1500°C)',
        detail:
          'Bonding mortar for laying and jointing refractory brickwork, matched to the brick grade so the joint is not the weakest plane in the lining.',
      },
      {
        name: 'Refractory mortar Maxset-50 Fine (1500°C)',
        detail:
          'Fine-grade mortar for thin joints and precision brickwork where a close, uniform joint is required across the ring.',
      },
      {
        name: 'Refractory cement concrete (1000°C)',
        detail:
          'Lower-temperature refractory concrete for structural hot-face surrounds, foundations, and positions where moderate heat resistance and bulk placement are needed.',
      },
    ],
    selectionGuide:
      'Choose a castable over brick wherever geometry is irregular or the outage window is short, and choose the grade against the dominant wear mechanism rather than the peak temperature. High alumina castable at 1750°C is justified where chemical attack, molten contact, or severe abrasion govern — ladles, tundishes, EAF positions, and ore-handling kilns. The 1600°C general-purpose grade covers most combustion chamber, burner block, and fired heater duty at lower cost. Refractory cement concrete suits bulk placement and structural surrounds up to 1000°C where the duty is moderate. For mortars, the essential rule is to match the mortar to the brick grade: a mortar with a lower service temperature than the brick it beds becomes the weak plane in the lining and will fail first. Use the fine grade where thin, uniform joints are needed. In all cases the dry-out schedule is part of the specification, not an optional refinement.',
    comparisonHeading: 'Castable and Mortar Selection Compared',
    comparison: [
      {
        against: 'Castable vs refractory brick',
        verdict:
          'Castable conforms to irregular geometry, needs no shaped inventory, and can be placed and dried inside a short outage. Brick gives a structurally sound ring with predictable campaign life on regular geometry. Most linings use both, in the positions each suits.',
      },
      {
        against: 'High alumina vs standard castable',
        verdict:
          'The 1750°C high alumina grade earns its cost where chemical attack, molten contact, or severe abrasion govern — ladles, tundishes, EAF positions, abrasive kilns. The 1600°C grade is adequate and more economical for general combustion chamber and fired heater duty.',
      },
      {
        against: 'Refractory mortar vs refractory cement concrete',
        verdict:
          'Mortar is a jointing material for bedding brickwork in thin layers. Refractory cement concrete is a bulk placement material for structural surrounds and foundations up to 1000°C. They are not substitutes for one another.',
      },
      {
        against: 'Standard vs fine grade mortar',
        verdict:
          'Fine grade produces thin, uniform joints suited to precision brickwork where close jointing matters across the ring. Standard grade is appropriate for general bedding where joint thickness is less critical.',
      },
    ],
    installation: [
      'Follow the published dry-out and curing schedule exactly — rapid heat-up traps free water and causes explosive spalling, the most common cause of premature castable failure.',
      'Match mortar service temperature to the brick grade; a lower-rated mortar becomes the weak plane and fails before the brick does.',
      'Check anchor condition and spacing before placing castable, since anchor failure is a frequent root cause misdiagnosed as material failure.',
      'Mix to the specified water content. Excess water is the single most common on-site error and permanently reduces the cured strength.',
      'Place castable in a continuous operation where possible; cold joints between placements become preferential wear and penetration paths.',
    ],
    faqs: [
      {
        question: 'When should I use a castable instead of refractory brick?',
        answer:
          'Where geometry is irregular — kiln inlets and outlets, burner throats, hoods, launders, tundishes — and where the outage window is short. Castable conforms to the shape, requires no inventory of special shapes, and can usually be placed and dried within a single shutdown, which matters when downtime costs far exceed material costs.',
      },
      {
        question: 'Why does refractory castable spall or explode on heat-up?',
        answer:
          'Because free water trapped in the cured castable flashes to steam faster than it can escape. This is almost always caused by heating faster than the published dry-out schedule allows, particularly in thick sections. Following the schedule is part of the specification, not an optional refinement.',
      },
      {
        question: 'What temperature rating do refractory castables have?',
        answer:
          'Our refractory castable is rated to 1600°C and the high alumina refractory castable to 1750°C, with refractory cement concrete at 1000°C for lower-temperature structural duty. Grade selection should follow the dominant wear mechanism — chemical attack, abrasion, or molten contact — rather than peak temperature alone.',
      },
      {
        question: 'Does refractory mortar need to match the brick grade?',
        answer:
          'Yes, and this is a common and costly oversight. A mortar with a lower service temperature than the brick it beds becomes the weakest plane in the lining and fails first, opening joints that then act as direct chemical penetration paths. Match the mortar to the brick rather than treating it as a generic consumable.',
      },
      {
        question: 'How much water should be added when mixing castable?',
        answer:
          'Exactly the specified amount. Excess water is the most common on-site error and permanently reduces cured strength and density — the material will never reach its rated performance regardless of how well it is subsequently installed and dried. Mix by measure rather than by consistency.',
      },
      {
        question: 'What is the difference between refractory mortar and refractory cement concrete?',
        answer:
          'Mortar is a jointing material applied in thin layers to bed brickwork. Refractory cement concrete is a bulk placement material for structural surrounds, foundations, and hot-face supports up to 1000°C. They serve different functions and cannot substitute for each other.',
      },
      {
        question: 'Can castable repairs be done during a short shutdown?',
        answer:
          'Often yes, which is a large part of their appeal — but the dry-out schedule has to be included in the outage plan rather than compressed at the end of it. Rushing heat-up to recover time typically causes spalling and costs far more time than the schedule would have taken.',
      },
    ],
    relatedCategories: ['refractory-bricks', 'ceramic-fibre-products', 'gaskets-packings'],
    relatedIndustries: ['cement-industry', 'steel-industry', 'mining', 'petrochemical-industry'],
    semanticTerms: [
      'refractory castable',
      'refractory mortar',
      'high alumina castable',
      'monolithic refractory',
      'furnace repair castable',
      'refractory cement',
      'refractory castable supplier Kenya',
    ],
  },

  accessories: {
    role: 'cluster',
    intro:
      'Insulation and refractory systems depend on a range of supporting products that rarely appear in a specification but frequently determine whether the installation performs as designed. Fire-rated foams and sealants maintain barrier ratings at penetrations. Foil tapes seal vapour barriers, and a vapour barrier is only as good as the tape holding it closed. Insulating mats provide electrical safety at switchgear and panels. Fixings, anchors, and cladding accessories hold linings in position, and anchor failure is one of the most common root causes of refractory and fibre lining loss — routinely misdiagnosed as a material problem. What these items share is a poor ratio of cost to consequence: they are inexpensive, easily omitted under schedule pressure, and their absence undermines materials many times their value. Zenco Systems supplies accessories and ancillary products across Kenya and East Africa alongside the insulation, refractory, and sealing ranges they support.',
    variantsHeading: 'Accessory and Ancillary Product Types',
    variants: [
      {
        name: 'Fire retardant foam (100°C)',
        detail:
          'Expanding foam for sealing penetrations and voids where a fire barrier rating must be maintained through a wall or floor.',
      },
      {
        name: 'Fire sealant',
        detail:
          'High-temperature sealant for penetrations, joints, and gaps requiring fire stopping, specified on rating retention rather than on thermal conductivity.',
      },
      {
        name: 'Aluminium foil tape',
        detail:
          'Vapour barrier tape for sealing insulation laps and joints below roughly 120°C — the component that makes a vapour barrier continuous and therefore effective.',
      },
      {
        name: 'Insulating mats',
        detail:
          'Electrical safety matting for switchgear rooms, panel frontages, and workshop positions where operators work near live equipment.',
      },
      {
        name: 'Anchors, fixings and cladding accessories',
        detail:
          'The hardware that holds linings and cladding in position. Anchor condition is a leading cause of lining failure and is worth inspecting at every reline.',
      },
    ],
    selectionGuide:
      'Treat accessories as part of the system specification rather than as items picked up at installation. Where a service passes through a fire-rated wall or floor, the penetration seal must be specified to maintain that rating, and any penetration disturbed during later maintenance has to be resealed to the same standard or the barrier quietly loses its rating. Where insulation operates below about 150°C, foil tape is not optional — an unsealed lap makes the vapour barrier discontinuous and admits the moisture that causes corrosion under insulation. Where refractory or fibre linings are installed, the anchor system deserves as much scrutiny as the lining material, because anchors fail more often than the linings they hold. And where personnel work near live electrical equipment, insulating matting is a safety requirement determined by the equipment and the working position rather than by preference.',
    comparisonHeading: 'Accessory Selection Compared',
    comparison: [
      {
        against: 'Fire sealant vs fire retardant foam',
        verdict:
          'Sealant suits defined joints and smaller penetrations needing a durable high-temperature seal. Foam expands to fill larger or irregular voids. Both must be specified to maintain the barrier rating rather than chosen on convenience.',
      },
      {
        against: 'Foil tape vs textile tape',
        verdict:
          'Foil tape is a vapour barrier product for sealing insulation laps below roughly 120°C. Textile tape is for high-temperature wrapping and seam protection near hot surfaces. They serve entirely different purposes and substituting one for the other will fail.',
      },
      {
        against: 'Sealing at installation vs after maintenance',
        verdict:
          'A correctly sealed penetration at commissioning is only as good as the last person to disturb it. Resealing after maintenance is the step most often skipped, and it is why fire ratings and vapour barriers degrade quietly across a facility\'s life.',
      },
    ],
    installation: [
      'Reseal any fire-rated penetration disturbed during maintenance to the original specification — an unsealed penetration voids the barrier rating.',
      'Seal every insulation lap and joint with foil tape below 150°C; a vapour barrier with unsealed laps does not function as a barrier.',
      'Inspect anchors at every reline. Anchor corrosion and distortion cause more lining failures than the lining materials themselves.',
      'Match sealant and foam temperature ratings to the actual service conditions at the penetration, not to the ambient of the surrounding area.',
      'Keep accessories in stock alongside the primary materials; their absence commonly delays completion of an otherwise finished installation.',
    ],
    faqs: [
      {
        question: 'Why do accessories matter if they are such a small part of the cost?',
        answer:
          'Because their absence undermines materials worth many times more. An unsealed vapour barrier lap admits the moisture that ruins the insulation and corrodes the pipe beneath; a failed anchor drops a lining that was otherwise correctly specified. The ratio of cost to consequence is exactly why they get omitted and exactly why they should not be.',
      },
      {
        question: 'When is foil tape required on insulation?',
        answer:
          'On any installation below roughly 150°C where a vapour barrier is specified, which covers most condensate, low-pressure steam, and chilled service. The barrier only works if it is continuous, so every lap, joint, and penetration must be sealed — an unsealed lap makes the barrier ineffective.',
      },
      {
        question: 'What happens if a fire-rated penetration is not resealed after maintenance?',
        answer:
          'The barrier loses its rating at that point, usually without anyone recording it. This is a compliance exposure that accumulates quietly, because the penetration was correct at commissioning and nothing visible changes when it is disturbed. Resealing to the original specification is the step most often skipped.',
      },
      {
        question: 'How often should refractory anchors be inspected?',
        answer:
          'At every reline, and after any significant thermal upset. Anchor corrosion and distortion are among the most common root causes of lining loss, and because the failure presents as fallen refractory it is frequently misdiagnosed as a material quality problem rather than a fixing problem.',
      },
      {
        question: 'What temperature can fire retardant foam withstand?',
        answer:
          'Our fire retardant foam is rated to 100°C. It is specified for maintaining a fire barrier rating at penetrations rather than for thermal insulation duty, so the selection criterion is rating retention rather than thermal conductivity or peak temperature capability.',
      },
      {
        question: 'Where are insulating mats used?',
        answer:
          'At switchgear, panel frontages, and workshop positions where personnel work near live electrical equipment. The requirement is determined by the equipment voltage and the working position, so it is specified as a safety measure rather than chosen on preference.',
      },
    ],
    relatedCategories: ['thermal-insulation', 'gaskets-packings', 'high-temperature-textiles'],
    relatedIndustries: ['oil-gas', 'petrochemical-industry', 'power-plants', 'textile-industry'],
    semanticTerms: [
      'insulation accessories',
      'fire sealant',
      'fire retardant foam',
      'aluminium foil tape',
      'vapour barrier tape',
      'refractory anchors',
      'insulation accessories Kenya',
    ],
  },
}

export function categoryDepthBySlug(slug: string): CategoryDepth | undefined {
  return CATEGORY_DEPTH[slug]
}
