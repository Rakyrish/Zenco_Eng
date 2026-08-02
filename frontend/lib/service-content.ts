// ─── Service Page Depth Content ───────────────────────────────────────────
//
// Long-form content for /services/[slug]. Without it each service page
// rendered ~130 unique words from a shared template, and all six scored
// identically in the audit — the signature of a template with no
// differentiation.
//
// `process` steps are genuinely sequential (a real order of work), which is
// why they are numbered on the page. Nothing else here is numbered.
//
// Product, category, industry, and service slugs referenced below are verified
// against the live routes.

export type ProcessStep = {
  title: string
  detail: string
}

export type ServiceFaq = {
  question: string
  answer: string
}

export type ServiceDepth = {
  intro: string
  scopeHeading: string
  scope: { title: string; detail: string }[]
  process: ProcessStep[]
  deliverables: string[]
  whenYouNeedIt: string
  faqs: ServiceFaq[]
  relatedCategories: string[]
  relatedIndustries: string[]
  relatedServices: string[]
  semanticTerms: string[]
}

export const SERVICE_DEPTH: Record<string, ServiceDepth> = {
  'refractory-installation': {
    intro:
      'A refractory lining is only as good as its installation. The most common causes of early failure are not material defects but installation faults: castable dried too fast and spalled on first heat, brick rings closed without expansion allowance that buckled when the furnace came up, fibre joints butted flush that opened as the blanket settled, and anchors reused past their service life. Every one of those is avoidable, and every one is expensive to discover after the equipment is sealed and hot. Zenco Systems provides on-site installation supervision and technical support for refractory and insulation systems across Kenya and East Africa — brick and castable linings, ceramic fibre modules and blanket, calcium silicate backup, and the anchoring and sealing that hold them in place. The objective is a lining that reaches its designed campaign life rather than one that needs attention at the next unplanned stoppage.',
    scopeHeading: 'What Installation Support Covers',
    scope: [
      {
        title: 'Brick and castable lining supervision',
        detail:
          'Ring closure and expansion allowance, bedding on a mortar matched to the brick grade, joint tightness, and correct placement sequence for monolithic sections.',
      },
      {
        title: 'Ceramic fibre module and blanket fitting',
        detail:
          'Joint compression to allow for in-service settlement, layer staggering, and hot-face orientation on furnace roofs, walls, and reheat furnace linings.',
      },
      {
        title: 'Anchor system installation and inspection',
        detail:
          'Anchor type, spacing, and condition assessment. Anchor failure causes more lining loss than material degradation and is routinely misdiagnosed as a material fault.',
      },
      {
        title: 'Dry-out and curing schedules',
        detail:
          'Published heat-up curves for castable sections, with hold points. The single most common cause of premature castable failure is heating faster than free water can leave the lining.',
      },
      {
        title: 'Backup insulation and shell sealing',
        detail:
          'Calcium silicate and mineral wool backup fitted without gaps, plus door, hatch, and duct joint sealing with high-temperature rope and gasket tape.',
      },
    ],
    process: [
      {
        title: 'Pre-installation review',
        detail:
          'Confirm material grades against the duty, check quantities against the take-off, and verify anchors and shell condition before anything is placed.',
      },
      {
        title: 'Surface and anchor preparation',
        detail:
          'Remove degraded lining and scale, assess and replace anchors, and confirm the substrate is sound enough to carry the new lining.',
      },
      {
        title: 'Placement supervision',
        detail:
          'Supervise brick bedding, castable mixing and placement, or fibre module fitting, with attention to mix water, joint treatment, and cold-joint avoidance.',
      },
      {
        title: 'Controlled dry-out',
        detail:
          'Apply the published heat-up curve with hold points, so trapped water leaves gradually rather than flashing to steam and spalling the lining.',
      },
      {
        title: 'Handover and record',
        detail:
          'Document what was installed where, with grades, quantities, and dates — the baseline that makes the next inspection meaningful.',
      },
    ],
    deliverables: [
      'On-site supervision through placement and dry-out',
      'Material grade confirmation against the actual service duty',
      'Anchor condition assessment and replacement guidance',
      'Documented dry-out schedule with hold points',
      'As-installed record by zone for future inspections',
    ],
    whenYouNeedIt:
      'Any full reline, a first installation on new equipment, a conversion from brick to fibre lining, or a repair large enough that getting the dry-out wrong would cost more than the materials. It is also worth having supervision on a first castable placement with an unfamiliar crew, since mix water and cold joints are where inexperienced installations most often go wrong.',
    faqs: [
      {
        question: 'Why does refractory fail shortly after installation?',
        answer:
          'Most often because of the dry-out. Free water trapped in a thick castable section flashes to steam if the lining is heated faster than the published schedule, causing explosive spalling. The other frequent causes are anchor failure and incorrect expansion allowance in a brick ring — none of which are material defects.',
      },
      {
        question: 'Can the dry-out schedule be shortened to save outage time?',
        answer:
          'No. Rushing heat-up to recover schedule typically causes spalling and costs far more time than the schedule would have taken. The dry-out has to be built into the outage plan from the start rather than compressed at the end of it.',
      },
      {
        question: 'Do you install, or supervise our own crew?',
        answer:
          'Both are possible. Many plants have capable maintenance crews who need technical direction on grade selection, joint treatment, anchoring, and heat-up rather than additional labour. Supervision is often the more economical arrangement and leaves the knowledge in-house.',
      },
      {
        question: 'How important are anchors?',
        answer:
          'They are one of the most common root causes of lining loss and among the most frequently overlooked. A correctly specified lining on corroded or distorted anchors will still fall. Anchors should be inspected at every reline and after any significant thermal upset.',
      },
      {
        question: 'What goes wrong with ceramic fibre installation?',
        answer:
          'Joints butted flush rather than compressed. Fibre settles in service, so a flush joint opens into a direct heat-loss path within a campaign. Under-specified density is the other common issue — light grades erode faster under gas flow and lose insulating value early.',
      },
      {
        question: 'Do you supply the materials as well?',
        answer:
          'Yes. We supply refractory bricks, castables, mortars, ceramic fibre, calcium silicate, mineral wool, and sealing materials across Kenya and East Africa, and can handle supply and installation support together or either separately.',
      },
    ],
    relatedCategories: ['refractory-bricks', 'refractory-accessories', 'ceramic-fibre-products'],
    relatedIndustries: ['cement-industry', 'steel-industry', 'glass-industry'],
    relatedServices: ['maintenance-repair', 'engineering-consultation'],
    semanticTerms: [
      'refractory installation',
      'furnace lining installation',
      'castable dry out schedule',
      'refractory anchor installation',
      'ceramic fibre lining installation',
      'kiln reline supervision',
      'refractory installation Kenya',
    ],
  },

  'maintenance-repair': {
    intro:
      'In high-temperature plant, the cost of a shutdown almost always exceeds the cost of the materials installed during it. A day of lost clinker production, a delayed sugar crushing season, or an extended petrochemical turnaround dwarfs the price of the brick and castable going in. That asymmetry should drive the whole approach to refractory maintenance: the objective is not to minimise material spend but to make sure the work finishes inside the window. In practice, refractory programmes overrun on material availability far more often than on labour — a shortfall discovered mid-shutdown, a legacy brick shape no longer catalogued, or a mortar with an unsuitable setting time. Zenco Systems supports planned shutdowns and emergency repairs across Kenya and East Africa with quantity take-off before the window opens, rapid material dispatch, and technical direction on repair method.',
    scopeHeading: 'What Shutdown Support Covers',
    scope: [
      {
        title: 'Shutdown scope and quantity take-off',
        detail:
          'Measured remaining thickness by zone, wear mechanism assessment, and a material list confirmed against supplier stock before the outage begins.',
      },
      {
        title: 'Hot and cold repair materials',
        detail:
          'Gunning and ramming mixes for hot repairs, castables and brick for cold work, with grades matched to the wear mechanism rather than the temperature rating.',
      },
      {
        title: 'Emergency material dispatch',
        detail:
          'Rapid supply when a lining fails unplanned, including cross-referencing legacy shapes to current equivalents or switching to a castable repair approach.',
      },
      {
        title: 'Repair versus reline assessment',
        detail:
          'An informed call on whether the remaining lining will survive to the next planned outage, based on measured thickness rather than estimate.',
      },
      {
        title: 'Seal and joint replacement',
        detail:
          'Door, hatch, kiln end, and duct joint seals — cheap items whose degradation costs fuel continuously between outages.',
      },
    ],
    process: [
      {
        title: 'Pre-shutdown inspection',
        detail:
          'Measure remaining lining thickness by zone and record wear patterns, so the material list reflects the equipment rather than the last order.',
      },
      {
        title: 'Take-off and material confirmation',
        detail:
          'Convert the inspection into quantities and confirm availability before the window opens. This is where most programmes are won or lost.',
      },
      {
        title: 'Pre-positioning',
        detail:
          'Get materials on site ahead of the outage, particularly for remote locations where a shortfall means days rather than hours of lost production.',
      },
      {
        title: 'Repair execution',
        detail:
          'Supervise placement, joint treatment, and anchoring, with the dry-out curve built into the schedule rather than appended to it.',
      },
      {
        title: 'Record for next campaign',
        detail:
          'Log grades, quantities, zones, and observed wear so the next shutdown starts from data instead of memory.',
      },
    ],
    deliverables: [
      'Measured pre-shutdown condition report by zone',
      'Costed material take-off confirmed against stock',
      'Materials pre-positioned before the window opens',
      'Repair-versus-reline recommendation with reasoning',
      'Campaign record for the next inspection cycle',
    ],
    whenYouNeedIt:
      'Ahead of any planned outage where refractory work is in scope, and immediately after an unplanned lining failure. It is also worth engaging when a zone is consistently achieving well below its expected campaign life — that usually indicates a specification mismatch rather than normal wear, and it is fixable.',
    faqs: [
      {
        question: 'Why do refractory shutdowns overrun?',
        answer:
          'Usually on material availability rather than labour. A shortfall discovered mid-shutdown, incorrect brick sizes, or a mortar with unsuitable setting time all extend the outage, and expedited delivery rarely recovers the time. Accurate take-off before the window opens is what keeps relines on schedule.',
      },
      {
        question: 'Should we repair or do a full reline?',
        answer:
          'Repair makes sense when wear is localised and the surrounding lining has measurable thickness left. A full reline becomes better economics when wear is general, remaining thickness is uncertain, or a repair would need repeating before the next scheduled outage — an unplanned stoppage costs more than deferring the reline saved.',
      },
      {
        question: 'Can you supply materials during an active shutdown?',
        answer:
          'Yes, and we hold stock of common bricks, castables, mortars, and sealing materials for exactly that reason. That said, emergency dispatch is always slower and more expensive than pre-positioning, so we prefer to do the take-off in advance where the outage is planned.',
      },
      {
        question: 'What if the original refractory shape is no longer available?',
        answer:
          'Many plants run legacy equipment whose original shapes are no longer catalogued. We cross-reference to current equivalents, and where no shaped replacement exists, specify a castable repair approach instead. That decision is far better made before the shutdown than improvised during it.',
      },
      {
        question: 'How often should refractory be inspected?',
        answer:
          'At every planned shutdown, and additionally after any significant thermal upset. Trips, flame impingement, and rapid cooldowns cause damage that accumulates by event rather than by operating hours, so calendar-based inspection alone will miss it.',
      },
      {
        question: 'Do you work around fixed maintenance calendars?',
        answer:
          'Yes — sugar mills have off-crop windows, petrochemical plants have turnarounds costed to the day, and cement kilns lose clinker production for every extra reline day. Planning against those constraints is a large part of the work.',
      },
    ],
    relatedCategories: ['refractory-accessories', 'refractory-bricks', 'gaskets-packings'],
    relatedIndustries: ['cement-industry', 'sugar-industry', 'petrochemical-industry'],
    relatedServices: ['equipment-inspection', 'spare-parts-supply'],
    semanticTerms: [
      'refractory shutdown repair',
      'kiln reline planning',
      'furnace hot repair',
      'refractory maintenance',
      'turnaround refractory',
      'emergency refractory supply',
      'shutdown repair Kenya',
    ],
  },

  'engineering-consultation': {
    intro:
      'Most short refractory and insulation campaigns are caused by specifying the wrong resistance property, not by an inadequate temperature rating. A lining lost to alkali attack in a cement preheater will not last longer because someone specified a higher temperature grade; it needs lower porosity. A lining spalling in a cycling zone needs thermal shock resistance, not compressive strength. A kiln burning ore needs hardness. Temperature is a threshold to clear, not the selection criterion — and treating it as the criterion is the single most common and expensive error in this field. Zenco Systems provides technical consultation on material selection, lining design, and thermal specification for furnaces, kilns, boilers, and process equipment across Kenya and East Africa. The work starts from the observed wear pattern and the actual service conditions rather than from a catalogue.',
    scopeHeading: 'What Technical Consultation Covers',
    scope: [
      {
        title: 'Wear mechanism diagnosis',
        detail:
          'Reading the wear pattern to identify whether the lining is being lost to chemical attack, thermal spalling, abrasion, or structural failure — each of which calls for a different material property.',
      },
      {
        title: 'Material specification by zone',
        detail:
          'Zoning the lining so premium grades go where the mechanism justifies them, rather than lining a whole vessel in a material only one zone needs.',
      },
      {
        title: 'Heat loss and thermal calculations',
        detail:
          'Surface temperature, thickness, and material layering assessed against the target — for energy saving, personnel protection, or shell temperature limits.',
      },
      {
        title: 'Lining system design',
        detail:
          'Hot face, backup insulation, and anchoring designed as one system, including expansion allowance and joint treatment.',
      },
      {
        title: 'Campaign life and cost review',
        detail:
          'Comparing achieved campaign life against expectation by zone, which is where specification mismatches show up as a pattern rather than an incident.',
      },
    ],
    process: [
      {
        title: 'Establish the service conditions',
        detail:
          'Continuous operating temperature at the surface in question, atmosphere, fuel and feed chemistry, duty cycle, and mechanical loading.',
      },
      {
        title: 'Diagnose the wear mechanism',
        detail:
          'Assess the wear pattern and campaign history to determine what is actually consuming the lining.',
      },
      {
        title: 'Specify against that mechanism',
        detail:
          'Select for the property that governs — low porosity for chemical attack, thermal shock resistance for cycling, hardness for abrasion.',
      },
      {
        title: 'Design the layered system',
        detail:
          'Hot face, backup insulation, anchoring, expansion allowance, and sealing considered together rather than component by component.',
      },
      {
        title: 'Document the specification',
        detail:
          'A written basis for the selection, so the next reline starts from reasoning rather than repeating a purchase order.',
      },
    ],
    deliverables: [
      'Wear mechanism assessment with supporting reasoning',
      'Zone-by-zone material specification',
      'Heat loss or surface temperature calculations where relevant',
      'Lining system design including backup and anchoring',
      'Written specification basis for future relines',
    ],
    whenYouNeedIt:
      'Before a reline where the previous campaign underperformed, when commissioning new equipment, after a fuel or feed change that alters the chemical environment, or when the same zone keeps failing early despite using a nominally correct material. It is also worth doing before a large insulation capital spend, since a thermal survey often redirects the budget to where the recoverable loss actually is.',
    faqs: [
      {
        question: 'Why do linings fail before their temperature rating suggests?',
        answer:
          'Because temperature is rarely the wear mechanism. Linings are lost to chemical attack, thermal spalling, or abrasion, and a material chosen only for its temperature rating may have poor resistance to whichever of those actually governs in that position.',
      },
      {
        question: 'Does a higher temperature rating always mean longer life?',
        answer:
          'No, and assuming it does wastes money. Once a material is comfortably above the service temperature, further increases in rating buy nothing unless they come with the resistance property that matters. A denser, lower-porosity grade at the same rating often lasts several times longer in chemical service.',
      },
      {
        question: 'Should the whole vessel use the same grade?',
        answer:
          'Usually not. Different positions face different mechanisms — a ladle slag line is lost to chemical dissolution while the barrel below faces much milder duty. Zoning the lining is more economical than lining everything in the grade only one zone needs.',
      },
      {
        question: 'What information do you need to advise?',
        answer:
          'Equipment type and zone, continuous operating temperature at the surface, fuel and feed chemistry, duty cycle, achieved campaign life, and ideally photographs of the wear pattern. The wear pattern is often the most informative single input.',
      },
      {
        question: 'Can you help with insulation as well as refractory?',
        answer:
          'Yes. The two are part of one lining system — hot face refractory, backup insulation, anchoring, and sealing. Specifying them separately is how gaps in backup insulation and degraded seals end up undoing an otherwise sound reline.',
      },
      {
        question: 'Do you charge for technical consultation?',
        answer:
          'Specification support on material we supply is part of the service. Larger scopes — full thermal audits, lining system design for new equipment, or campaign life reviews across multiple vessels — are quoted separately. Contact the technical team with the scope and we will confirm.',
      },
    ],
    relatedCategories: ['refractory-bricks', 'thermal-insulation', 'calcium-silicate-products'],
    relatedIndustries: ['cement-industry', 'steel-industry', 'mining'],
    relatedServices: ['thermal-audits', 'equipment-inspection'],
    semanticTerms: [
      'refractory material selection',
      'lining design consultation',
      'thermal conductivity calculation',
      'refractory specification',
      'furnace lining design',
      'material selection engineering',
      'refractory consultant Kenya',
    ],
  },

  'thermal-audits': {
    intro:
      'Insulation fails silently. There is no trip, no alarm, and no dramatic event — just a lining that gradually stops doing its job while the equipment continues to run normally. Fibre settles and opens joints, mineral wool absorbs water and never recovers, cladding admits rain at failed laps, and compressed insulation at pipe supports conducts heat straight through the system. None of it triggers anything. The cost accumulates quietly in the fuel bill, often for years, and is usually only identified when someone finally measures surface temperatures against design. A thermal audit converts that vague sense that efficiency has drifted into a specific, prioritised, costed scope of work. Zenco Systems carries out thermal surveys of furnaces, kilns, boilers, steam networks, and process pipework across Kenya and East Africa.',
    scopeHeading: 'What a Thermal Audit Covers',
    scope: [
      {
        title: 'Shell and casing surveys',
        detail:
          'Surface temperature measured across the full surface in a consistent grid rather than at convenient points, since losses concentrate where nobody walks.',
      },
      {
        title: 'Steam and process pipework',
        detail:
          'Surface temperature along the run, with particular attention at supports where insulation is crushed into permanent thermal bridges.',
      },
      {
        title: 'Uninsulated item count',
        detail:
          'Valves, flanges, traps, and fittings commonly left bare for maintenance access. Individually trivial, collectively one of the larger recoverable losses in most plants.',
      },
      {
        title: 'Moisture and cladding assessment',
        detail:
          'Staining, damp lagging, and failed cladding laps — the most common cause of insulation underperformance in outdoor and humid installations.',
      },
      {
        title: 'Defect classification',
        detail:
          'Separating air in-leakage, local defects, moisture ingress, and genuine under-specification, because the remedy and cost differ enormously between them.',
      },
    ],
    process: [
      {
        title: 'Establish the baseline',
        detail:
          'Obtain design surface temperatures or previous survey data. Without a comparison point, absolute readings are difficult to interpret.',
      },
      {
        title: 'Record operating conditions',
        detail:
          'Production rate, fuel, ambient temperature, and wind exposure at the time of survey, so results are comparable against future audits.',
      },
      {
        title: 'Survey systematically',
        detail:
          'Cover the whole surface including high level and behind pipework, photographing findings with position references.',
      },
      {
        title: 'Classify and prioritise',
        detail:
          'Sort findings by defect class and order the scope from cheapest and most certain — sealing and bare fittings — to lining upgrades.',
      },
      {
        title: 'Report and register',
        detail:
          'Deliver a costed scope plus a register that becomes the baseline for the next survey. Rate of change matters more than any single snapshot.',
      },
    ],
    deliverables: [
      'Surface temperature survey with position-referenced photographs',
      'Findings classified by defect type, not just listed',
      'Prioritised scope ordered by return per unit cost',
      'Estimate of recoverable loss with stated operating assumptions',
      'Baseline register for trend comparison at the next audit',
    ],
    whenYouNeedIt:
      'Annually, or at each major outage. Also worth doing whenever specific fuel consumption has crept upward without an obvious cause, before committing to a large insulation capital spend, and after any significant change in production rate or fuel type. Surveying before specifying is what stops budget being spent on the accessible areas rather than the expensive ones.',
    faqs: [
      {
        question: 'How much fuel can better insulation actually save?',
        answer:
          'It depends entirely on current condition, which is why the survey comes first. The recoverable figure is a function of surface area, how far surface temperature sits above ambient, and annual operating hours — so continuously running plant recovers far more than equipment operating in shifts.',
      },
      {
        question: 'What equipment is used?',
        answer:
          'At minimum an infrared thermometer or thermal imaging camera, ambient and air speed readings, and design surface temperatures to compare against. The comparison matters more than instrument sophistication — a trend against previous surveys is more informative than any single absolute reading.',
      },
      {
        question: 'How often should a thermal audit be repeated?',
        answer:
          'Annually or at each major outage. Because degradation is gradual and silent, periodic measurement is the only reliable way to detect heat rate drift before it becomes a large recurring cost. The second and third surveys are more valuable than the first, because they show rate of change.',
      },
      {
        question: 'Will the audit tell us what to fix first?',
        answer:
          'Yes — that is the point of it. Findings are classified by defect type so the remedy is clear, then ordered by return per unit cost. Sealing and bare fittings typically come first because they address losses that are large relative to what they cost to fix.',
      },
      {
        question: 'Can a survey distinguish insulation problems from combustion problems?',
        answer:
          'It is the main way to do so. Both raise fuel consumption and both develop gradually, but the remedies are entirely different — replacing lagging will not fix a burner out of adjustment, and retuning combustion will not fix waterlogged duct insulation.',
      },
      {
        question: 'Do you supply the remedial materials as well?',
        answer:
          'Yes. We supply the full range of industrial insulation — ceramic fibre, calcium silicate, mineral wool, foil-faced systems, and sealing materials — so the survey findings can be actioned without a separate sourcing exercise.',
      },
    ],
    relatedCategories: ['thermal-insulation', 'mineral-wool-products', 'calcium-silicate-products'],
    relatedIndustries: ['power-plants', 'sugar-industry', 'textile-industry'],
    relatedServices: ['engineering-consultation', 'equipment-inspection'],
    semanticTerms: [
      'thermal audit',
      'heat loss survey',
      'energy audit industrial',
      'insulation survey',
      'shell temperature survey',
      'thermal imaging insulation',
      'thermal audit Kenya',
    ],
  },

  'equipment-inspection': {
    intro:
      'Refractory condition correlates poorly with time in service. A lining does not wear evenly by operating hours — it is consumed by events. Trips, flame impingement, rapid cooldowns, feed chemistry changes, and fuel switches each impose damage that accumulates unpredictably, which is why a calendar-based replacement schedule either replaces sound linings early or misses failing ones entirely. The only reliable basis for a reline decision is measured remaining thickness by zone, recorded against previous inspections so rate of change is visible. Zenco Systems provides independent refractory and insulation condition inspection ahead of planned shutdowns across Kenya and East Africa — measured rather than estimated, documented so it compounds in value, and independent of who supplies the replacement material.',
    scopeHeading: 'What Condition Inspection Covers',
    scope: [
      {
        title: 'Remaining thickness by zone',
        detail:
          'Measured, not estimated. Estimated thickness is a poor basis for a repair-versus-reline decision; measured thickness is a good one.',
      },
      {
        title: 'Wear pattern assessment',
        detail:
          'Reading the pattern to identify the mechanism — chemical penetration, thermal spalling, abrasion, or structural movement — since each implies a different remedy.',
      },
      {
        title: 'Joint and anchor condition',
        detail:
          'Open or eroded joints act as chemical penetration paths, and anchor corrosion causes lining loss that is routinely misdiagnosed as material failure.',
      },
      {
        title: 'Backup insulation condition',
        detail:
          'A degraded backup layer raises shell temperature even behind a sound hot face, and is easy to miss when attention is on the working lining.',
      },
      {
        title: 'Photographic record with references',
        detail:
          'Position-referenced images so the next inspection can compare like with like rather than starting again.',
      },
    ],
    process: [
      {
        title: 'Review campaign history',
        detail:
          'Material grades installed, dates, achieved life by zone, and any thermal upsets since the last inspection.',
      },
      {
        title: 'Measure by zone',
        detail:
          'Record remaining thickness systematically across each zone rather than sampling convenient positions.',
      },
      {
        title: 'Assess mechanism and structure',
        detail:
          'Evaluate wear pattern, joint condition, anchors, and backup insulation together, since a failure in any one undermines the rest.',
      },
      {
        title: 'Project to the next outage',
        detail:
          'Estimate whether each zone will survive to the next scheduled window, which is the decision the inspection exists to inform.',
      },
      {
        title: 'Report and take-off',
        detail:
          'Deliver the condition report with a material take-off, so the shutdown scope can be confirmed and materials pre-positioned.',
      },
    ],
    deliverables: [
      'Measured remaining thickness by zone with dates',
      'Wear mechanism assessment per zone',
      'Anchor, joint, and backup insulation condition notes',
      'Repair-versus-reline projection to the next outage',
      'Material take-off ready for pre-positioning',
    ],
    whenYouNeedIt:
      'Ahead of every planned shutdown where refractory is in scope, and after any significant thermal upset regardless of the calendar. Also worth doing when campaign life in a particular zone is consistently below expectation — inspection across successive campaigns is what turns that from an impression into evidence of a specification mismatch.',
    faqs: [
      {
        question: 'Why not just replace refractory on a schedule?',
        answer:
          'Because lining condition correlates poorly with operating hours. Damage accumulates through events — trips, flame impingement, rapid cooldowns — rather than evenly over time. A calendar schedule either replaces sound linings early or misses failing ones, and both are expensive.',
      },
      {
        question: 'How do you decide between repair and reline?',
        answer:
          'On measured remaining thickness and wear distribution. Localised wear with sound surrounding lining favours targeted repair. General wear, uncertain thickness, or a repair that would need repeating before the next outage favours a full reline, because an unplanned mid-campaign stoppage costs more than deferring saved.',
      },
      {
        question: 'What makes an inspection worth repeating?',
        answer:
          'The record. A single inspection gives a snapshot; a series gives rate of change, which is what actually predicts whether a lining reaches the next planned outage. Keeping measured thickness by zone with dates is what makes the second inspection several times more useful than the first.',
      },
      {
        question: 'Do you inspect insulation as well as refractory?',
        answer:
          'Yes. Backup insulation condition matters even when the hot face is sound — a degraded backup layer raises shell temperature and increases fuel consumption without any visible symptom on the working lining.',
      },
      {
        question: 'Is the inspection tied to buying materials from you?',
        answer:
          'No. The inspection is independent, and the report is yours regardless of who supplies the replacement material. It does include a take-off, because a condition report without quantities leaves the most useful part of the work undone.',
      },
      {
        question: 'How long does an inspection take?',
        answer:
          'It depends on equipment size and access, and it requires the equipment to be cool and safe to enter. Scheduling it early in a shutdown window — or during a preceding short stop — is what allows the findings to inform material ordering rather than arriving too late to act on.',
      },
    ],
    relatedCategories: ['refractory-bricks', 'refractory-accessories', 'thermal-insulation'],
    relatedIndustries: ['cement-industry', 'steel-industry', 'glass-industry'],
    relatedServices: ['maintenance-repair', 'thermal-audits'],
    semanticTerms: [
      'refractory inspection',
      'lining condition assessment',
      'refractory thickness measurement',
      'kiln inspection',
      'furnace condition survey',
      'reline assessment',
      'refractory inspection Kenya',
    ],
  },

  'spare-parts-supply': {
    intro:
      'Refractory and insulation supply is a logistics problem as much as a materials one. The specification may be straightforward, but if the grade is not on site when the equipment is open, the outage extends and the cost multiplies. That is particularly true in East Africa, where lead times on specialist material can be long and remote sites turn a shortfall into days rather than hours of lost production. Zenco Systems supplies the full range of refractory and insulation materials across Kenya, Uganda, and Tanzania — refractory bricks and castables, ceramic fibre, calcium silicate, mineral wool, high-temperature textiles, gaskets and packings, and the sealants and fixings that go with them. Where a legacy shape is no longer catalogued, we cross-reference to a current equivalent or specify a castable repair approach instead of leaving the problem to be improvised on site.',
    scopeHeading: 'What We Supply',
    scope: [
      {
        title: 'Refractory bricks and monolithics',
        detail:
          'Dense and high alumina brick, castables to 1750°C, mortars matched to brick grade, and refractory concrete for structural surrounds.',
      },
      {
        title: 'High-temperature insulation',
        detail:
          'Ceramic fibre to 1260°C, calcium silicate board for load-bearing positions, and mineral wool across large medium-temperature areas.',
      },
      {
        title: 'Sealing and jointing',
        detail:
          'High-temperature ropes, tapes, cloths, gaskets, graphite packing, and fire sealants for doors, flanges, penetrations, and duct joints.',
      },
      {
        title: 'Legacy cross-referencing',
        detail:
          'Identifying current equivalents for shapes and grades no longer catalogued, or specifying a castable approach where no shaped replacement exists.',
      },
      {
        title: 'Urgent and scheduled dispatch',
        detail:
          'Stock of common grades for emergency supply, plus pre-positioning against planned outages, which is always cheaper and more reliable.',
      },
    ],
    process: [
      {
        title: 'Confirm the requirement',
        detail:
          'Material, operating temperature, quantity, packaging, and destination — plus the wear mechanism where the grade is not already settled.',
      },
      {
        title: 'Verify or cross-reference the grade',
        detail:
          'Check the specification against the duty, and cross-reference legacy shapes to current equivalents where the original is unavailable.',
      },
      {
        title: 'Confirm availability and lead time',
        detail:
          'Stock position and realistic delivery date against the outage window, so the schedule is built on a confirmed date rather than an assumption.',
      },
      {
        title: 'Dispatch and delivery',
        detail:
          'Packaging, transport, and documentation confirmed before dispatch, with delivery timed against the shutdown rather than the order date.',
      },
    ],
    deliverables: [
      'Specification confirmation against the actual service duty',
      'Legacy shape cross-referencing where required',
      'Confirmed stock position and delivery date',
      'Packaging and transport suited to the destination',
      'Pre-positioning ahead of planned outages',
    ],
    whenYouNeedIt:
      'For planned shutdown material, emergency replacement after an unplanned failure, and routine consumables such as seals and mortars. The most valuable engagement is the planned one — a take-off done in advance and materials confirmed before the window opens is what prevents an outage extending on a missing line item.',
    faqs: [
      {
        question: 'Do you hold stock for emergency supply?',
        answer:
          'Yes, of common refractory bricks, castables, mortars, insulation, and sealing materials. Emergency dispatch is always slower and more expensive than pre-positioning, so where an outage is planned we prefer to confirm quantities in advance.',
      },
      {
        question: 'Can you supply for older equipment with non-standard shapes?',
        answer:
          'Yes. Many plants run legacy furnaces and kilns whose original shapes are no longer catalogue items. We cross-reference against current equivalents, and where no shaped replacement genuinely exists we specify a castable repair approach — a decision much better made before the shutdown than during it.',
      },
      {
        question: 'Which countries do you deliver to?',
        answer:
          'Kenya, Uganda, and Tanzania, and the wider East African region. Remote sites are worth planning further ahead, since a material shortfall there translates into days of lost production rather than hours.',
      },
      {
        question: 'Will you advise on grade, or only supply what we specify?',
        answer:
          'Both. If the specification is settled we supply against it. If campaign life has been disappointing, send the wear pattern and service conditions — the grade is often the reason, and a denser or more chemically resistant equivalent at the same temperature rating frequently lasts substantially longer.',
      },
      {
        question: 'What information do you need for a quotation?',
        answer:
          'Material and grade if known, operating temperature, quantity, packaging preference, and destination. Where the grade is uncertain, the equipment type, zone, and observed wear pattern let the technical team confirm a specification before quoting.',
      },
      {
        question: 'Do you supply consumables as well as major materials?',
        answer:
          'Yes — mortars, ropes, tapes, gaskets, packings, sealants, and fixings. These are inexpensive items whose absence commonly delays a restart, so they are worth holding in modest quantities against planned outages.',
      },
    ],
    relatedCategories: ['refractory-bricks', 'thermal-insulation', 'gaskets-packings'],
    relatedIndustries: ['mining', 'cement-industry', 'sugar-industry'],
    relatedServices: ['maintenance-repair', 'engineering-consultation'],
    semanticTerms: [
      'refractory supplier',
      'insulation materials supply',
      'refractory materials Kenya',
      'emergency refractory supply',
      'refractory distributor East Africa',
      'high temperature materials supplier',
      'refractory spare parts',
    ],
  },
}

export function serviceDepthBySlug(slug: string): ServiceDepth | undefined {
  return SERVICE_DEPTH[slug]
}
