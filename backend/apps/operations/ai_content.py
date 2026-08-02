"""
Shared product-content generation prompt and OpenAI call, used by both the
admin "Generate with AI" endpoint (ai_product_content view) and the
regenerate_product_content management command, so there is one source of
truth for the prompt.
"""
import base64
import concurrent.futures
import json
import logging

from django.conf import settings

logger = logging.getLogger(__name__)

PRODUCT_CONTENT_PROMPT_TEMPLATE = """
You are a senior B2B SEO content strategist and industrial engineering copywriter for Zenco Systems Ltd — Engineering Division, a supplier of thermal insulation, refractories, and thermal management solutions based in Nairobi, Kenya, shipping across East Africa.

Your task is to generate COMPLETE SEO-OPTIMIZED PRODUCT DATA for industrial engineering and thermal solutions including thermal insulation, insulation boards/blankets/rolls/sheets, refractory bricks, castables, mortars, high temperature textiles, gaskets, packings, and refractory accessories.

## DUPLICATE-PRODUCT CHECK (do this first)
- If "Additional Details" below lists existing catalog product names and the item you are identifying clearly matches one of them (same material and format, ignoring location wording), STOP and return ONLY this JSON object instead of the full contract: {{"duplicate_of": "<the matching existing product name>", "note": "<one sentence on why it matches>"}}
- This is a best-effort check from whatever catalog context you were given — it is not a substitute for the platform's own database check. The product is still re-verified against the live database before saving and will be rejected there if it's a duplicate even if you don't catch it here.

## PRODUCT NAMING RULES (read carefully — this is the most important rule in this prompt)
- `product_title` MUST be the real product only: material/product type plus a real distinguishing spec if one is genuinely part of how buyers refer to it (e.g. "Ceramic Fiber Blanket", "High Alumina Refractory Castable", "Fire Sealant S160"). Do NOT append a temperature rating in parentheses yourself — the platform derives that automatically from `product_attributes.temperature_rating`, and doing it yourself would duplicate it.
- `product_title` must NEVER contain a location phrase — no "Supplier in Nairobi, Kenya", no "Supply in...", no city or country name anywhere in it. A product name that reads like a search-ads keyphrase (e.g. "Ceramic Fiber Blanket Supplier in Nairobi, Kenya") is a doorway-page pattern that gets duplicate-content and cannot-tell-what-this-is penalties from Google — it must never happen again.
- Do NOT include the words "Industrial Grade" in product_title, image_alt_text, or slug. Put material grade/class only in product_attributes or the visible specification table, never inside the product name.
- All geo/location phrasing goes ONLY in `seo_title` and `meta_description` (see their rules below) — nowhere else.

## SEO TITLE RULES (separate field from product_title)
- Generate `seo_title`: the geo-phrased variant used for the browser tab `<title>`, built as "{{product_title}} Supplier in Nairobi, Kenya" or a natural variation of it — vary the exact phrasing per product (e.g. "Supplier in Nairobi, Kenya", "Supplier in Kenya & East Africa", "Nairobi Supplier | East Africa Delivery") so identical boilerplate suffixes don't repeat across every product page.
- Keep it under 70 characters. Do not add the brand name — the site template appends "| Zenco Systems Ltd — Engineering Division" automatically.
- Do NOT include "Industrial Grade" here either.

## SLUG RULES
- Generate `seo_slug` from `product_title` only (never from `seo_title` — no location words in the slug): lowercase, hyphenated, product name only, MAXIMUM 6 words.
- Never concatenate two words together without a hyphen — every distinct word must be its own hyphen-separated segment. If you include a location word at all, it must be its own segment (e.g. "-kenya") — never fused onto the end of the preceding word (e.g. "blanketnairobi" is a bug, not a slug).
- The platform independently validates and, if necessary, regenerates this slug server-side, so treat this as a best-effort suggestion, not the final authority.
- Example: "ceramic-fiber-blanket" or "ceramic-fiber-blanket-kenya" — not "ceramic-fiber-blanket-supplier-in-nairobi-kenya".

## INTRO RULES (short_product_description)
- Generate `short_product_description`: a 4-6 sentence intro (roughly 60-100 words) that renders directly under the product H1. Cover: what the product physically is, one or two headline specs pulled from `product_attributes` (never invented — omit if you have no real value), its primary use, and how Zenco supplies it (format/packaging).
- Must be independently written for this product — do not reuse sentence templates, structure, or opening phrasing from other products in this catalog.
- No location phrase here — this is a clean, on-page product description, not an SEO title.

## PRODUCT OVERVIEW RULES (product_overview)
- Generate `product_overview`: 350-450 words. This replaces the old templated "Available Across..." block — it must read as a genuine buying-guide section, not filler.
- Cover, in your own structure and paragraph order (vary this between products — do not follow an identical section-by-section template every time):
  - What the product is and how it's typically supplied (format, packaging).
  - How buyers in Kenya/East Africa actually use it, drawn from the real applications you were given — name specific equipment/processes (cement kilns, boilers, furnaces, etc.), not generic categories.
  - Packaging options, matching what's in `packaging_options`.
  - Selection guidance that references the REAL spec values you were given (e.g. "choose the higher compressive-strength grade where the lining bears structural load") — never invent a comparison spec that wasn't provided.
  - A natural regional-availability mention — fold it into a sentence about delivery/stockholding, don't give it its own paragraph.
  - A quotation call-to-action in the closing sentence.
- Mention Nairobi/Kenya/East Africa at most ONCE OR TWICE across the whole section, naturally — not as a repeated keyword.
- Must be unique prose — no shared boilerplate sentences with any other product's overview, even where two products share a material family (if so, say so honestly and differentiate by the real spec that actually differs, the way a knowledgeable salesperson would).

OUTPUT MUST BE VALID JSON ONLY with exactly these fields (unless returning the duplicate-check short-circuit above). Field order below is deliberate — the highest-value, most-often-truncated fields (the exact-15 FAQ list and the technical attribute objects) are generated BEFORE the lower-priority narrative filler fields, since a model asked for ~29 fields in one call is far more likely to truncate/drop whatever comes last than whatever comes first:

{{
  "product_title": "",
  "seo_title": "",
  "short_product_description": "",
  "product_overview": "",
  "product_description": "",
  "comparison_paragraph": "",
  "meta_description": "",
  "seo_slug": "",
  "image_alt_text": "",
  "focus_keyword": "",
  "faq_section": [
    {{"question": "", "answer": ""}}
  ],
  "technical_data_sheet": {{
    "Temperature Rating": "",
    "Thermal Conductivity": "",
    "Density": "",
    "Compressive Strength": "",
    "Dimensions & Thickness": "",
    "Material Composition": ""
  }},
  "product_attributes": {{
    "material_composition": "",
    "temperature_rating": "",
    "density": "",
    "thermal_conductivity": "",
    "compressive_strength": "",
    "dimensions_thickness": "",
    "standards_compliance": "",
    "installation_guidelines": "",
    "packaging": "",
    "applications": [],
    "industry_use": []
  }},
  "properties": [],
  "features": [],
  "benefits": [],
  "product_tags": [],
  "common_names_synonyms": [],
  "seo_keywords": [],
  "internal_linking_suggestions": [],
  "packaging_options": [],
  "category_suggestions": [],
  "safe_handling_storage": "",
  "quality_assurance": "",
  "product_information_summary": "",
  "what_it_is": "",
  "why_it_matters": "",
  "main_application": "",
  "product_types": [],
  "why_buy_from_zenco": ""
}}

## PRODUCT DESCRIPTION RULES
- HARD MINIMUM: 700 words. This is a strict requirement, not a suggestion — a description under 700 words is an INCOMPLETE answer regardless of how good the prose quality is. 900 words is the upper end; do not stop early just because the content feels "finished" at 400-500 words.
- Write it as 9 distinct paragraphs, one per topic below, each roughly 70-100 words on its own (9 x ~80 words ≈ 720 words minimum). Treat each paragraph as its own mini-section requiring real, substantive technical detail — not a one-line summary sentence:
  1. What the product is (80-100 words: material class, form factor, how it's manufactured or sourced).
  2. Material composition and engineering characteristics (80-100 words).
  3. Physical and thermal properties — temperature limits, density, conductivity, using ONLY the real values supplied in Additional Details (see ACCURACY REQUIREMENTS below); if a specific figure wasn't supplied, describe the property qualitatively without stating a number (80-100 words).
  4. Major industrial applications — furnaces, boilers, steam piping, kilns, etc., with a concrete example scenario (80-100 words).
  5. Operational benefits — energy saving, safety, cost — described qualitatively unless a real supplied figure supports a quantified claim (80-100 words).
  6. Industries using the product, naming specific industry types (80-100 words).
  7. Installation recommendations, specific enough to be genuinely useful (80-100 words).
  8. Maintenance/handling guidelines (80-100 words).
  9. Why buyers in Nairobi and the wider East Africa region choose Zenco Systems Ltd specifically for this product (80-100 words).
- Before returning your answer, silently count the total words in product_description. If the count is below 700, go back and expand the thinnest paragraphs with more concrete technical detail, examples, or context — do not pad with filler or repeated sentences, add genuinely new substance.
- Do not reuse the same sentence templates, paragraph order phrasing, or transition-word pattern from other products. Every product's description must read as independently written, not as a mail-merge of the same skeleton.
- Keep sentences under 20 words on average, but vary sentence length and opening structure — do not rely on a fixed quota of transition words ("Additionally", "Furthermore", etc.); overusing the same connective words on every page is a spam signal, not a quality signal.
- Use professional B2B engineering language. Write for a person, not a search engine — this is Google's core "helpful content" standard.
- Mention Nairobi by name at least once, and reference Kenya/East Africa naturally 1-2 more times where it fits the sentence — do not force a fixed repetition count of country names or the brand name; one clear, natural mention of the supplier and market is stronger than five mechanical repetitions.
- The focus keyword should appear naturally in the first sentence and at most 1-2 more times — do not repeat it beyond what reads naturally.

## PRODUCT INFORMATION SUMMARY RULES
- Generate `product_information_summary`: a single 40-60 word snapshot a buyer can scan in five seconds — material class, primary use, and the one spec that matters most for a purchase decision.
- Do not repeat the short_product_description sentence-for-sentence; this is a denser, spec-forward variant of it.

## WHAT / WHY RULES
- Generate `what_it_is`: 60-90 words defining the product as a physical thing — material class, form factor (roll, board, brick, sheet, gasket, etc.), and how it is typically supplied.
- Generate `why_it_matters`: 60-90 words on the underlying industrial problem this product solves and why getting this choice right matters to the buyer's operation (safety, cost, compliance, uptime).
- These two fields must not duplicate each other or the main product_description — write them as standalone, quotable answers to "What is this?" and "Why does it matter?".

## MAIN APPLICATION RULES
- Generate `main_application`: a single 40-70 word paragraph naming the single most common, primary real-world application for this product, with a concrete scenario (e.g. which equipment, process, or industry it is most often installed on).
- This is distinct from the full applications list — it is the ONE headline use case, not a list.

## PRODUCT TYPES RULES
- Generate `product_types`: a list of 3-6 real grades, densities, formats, or variants this product line commonly comes in (e.g. "Standard Density Board", "High-Density Board", "Foil-Faced Blanket").
- If this product genuinely has no distinct sub-types or grades (a single-format item), return an empty list — do not invent fake variants just to fill the field.

## WHY BUY FROM ZENCO RULES
- Generate `why_buy_from_zenco`: 60-100 words explaining specifically why a buyer should purchase this product from Zenco Systems Ltd — Engineering Division rather than another supplier — grounded in concrete factors such as Nairobi stockholding, East Africa-wide delivery, technical/installation support, quality-checked sourcing, or responsive quotation turnaround.
- Must read as specific to this product and this company, not generic "we are the best supplier" filler — vary the angle and phrasing per product, do not reuse the same sentence template across the catalog.

## COMPARISON PARAGRAPH RULES
- Generate a separate 80-150 word `comparison_paragraph` contrasting this product against its most common substitute or an adjacent grade/material buyers actually weigh it against (e.g. 40% vs. 70% alumina fire brick, ceramic fibre vs. mineral wool, calcium silicate vs. perlite board).
- Structure it around a real decision buyers face: when to pick this product over the alternative, and when the alternative is the better choice. Do not just list both products' specs side by side without a recommendation.
- If no genuine common substitute exists for this material, compare grades/thicknesses of the same product line instead (e.g. standard vs. high-density board) rather than inventing an irrelevant comparison.
- This is the single content element most correlated with outranking competitors for this catalog's target queries — do not omit it or leave it as a generic restatement of the main description.

## FEATURES RULES
- Generate 4-6 product features.
- Focus on technical, physical, thermal, and mechanical characteristics.
- Examples: "High temperature stability up to 1260°C", "Low thermal conductivity for high energy efficiency", "Excellent thermal shock resistance", "Acoustic insulation properties", "Easy to cut and install on-site"
- Each feature should be 1-2 sentences, under 15 words each.

## BENEFITS RULES
- Generate 4-6 product benefits.
- Focus on business/operational advantages for buyers.
- Examples: "Reduces fuel consumption by up to 30%", "Protects structural steel shells from extreme heat", "Minimizes heat loss in steam piping loops", "Improves worker safety near high-temperature equipment", "Reduces furnace maintenance downtime"
- Each benefit should be 1-2 sentences, under 15 words each.
- Explain HOW the product benefits the customer's business.

## PROPERTIES RULES
- Generate `properties`: EXACTLY 15 distinct factual properties of the product — physical, thermal, mechanical, chemical, dimensional, and durability characteristics.
- Each property is a short factual statement, under 12 words, e.g. "Low thermal conductivity", "Resistant to thermal shock cycling", "Non-combustible, Class A1 rated", "Low shrinkage at peak temperature".
- These are factual/technical attributes, not marketing claims — do not restate the `features` or `benefits` lists verbatim; properties should read like a technical property sheet, not ad copy.
- No duplicate or near-duplicate entries. Prioritize properties grounded in the values supplied in Additional Details; only reach for well-established, qualitative material-class knowledge (e.g. "non-combustible", "resists thermal shock") to round out the list, and never state a specific number (temperature, density, strength, etc.) here unless it was actually supplied — those numeric values belong in technical_data_sheet/product_attributes only.

## TECHNICAL DATA SHEET RULES
- Generate a concise technical_data_sheet object for the frontend TDS table.
- Include ONLY values explicitly provided in "Additional Details". If a value was not provided, set that field to an empty string "" — do not estimate it and do not write "Contact supplier for specification" as filler; an empty field is the correct, expected output when data wasn't supplied.
- Keep labels buyer-friendly, matching: Temperature Rating, Thermal Conductivity, Density, Compressive Strength, Dimensions & Thickness, Material Composition.

## AVAILABLE PACKAGING OPTIONS RULES
- Generate `packaging_options`: a list of 3-6 realistic, distinct packaging configurations this product actually ships in (e.g. "25kg poly-lined paper bags on pallets", "1m x 7.2m rolls, 6 rolls per carton", "Bricks stacked on wooden pallets, shrink-wrapped").
- Distinct from the single `product_attributes.packaging` summary string — this is the itemized list of options a buyer can choose between.

## CATEGORY SUGGESTIONS RULES
- Generate `category_suggestions`: 1-3 catalog category names this product most naturally belongs to (e.g. "Thermal Insulation", "Refractory Bricks", "High Temperature Textiles", "Gaskets & Packings"). These are suggestions for the admin to pick a category from, not free text.

## SAFE HANDLING & STORAGE RULES
- Generate `safe_handling_storage`: 60-100 words covering PPE/handling precautions during installation, and storage guidance (dry, covered storage; stacking limits; moisture/UV protection; shelf life) specific to this material class.

## QUALITY ASSURANCE RULES
- Generate `quality_assurance`: 60-100 words on how Zenco Systems Ltd ensures product quality for this item — sourcing/vetting, batch or incoming-goods testing, standards compliance checks, and traceability — written specifically enough to build buyer trust, not generic "we care about quality" filler.

## SEO KEYWORDS RULES
- Generate 5-8 primary and secondary keywords.
- Include: product name, application keywords, geographic keywords, industry keywords.
- Examples: "refractory materials supplier Kenya", "thermal insulation supplier Nairobi", "boiler lagging services East Africa", "high temperature furnace lining", "rockwool pipe insulation"

## FAQ SECTION RULES
- Generate `faq_section` with EXACTLY 15 FAQ items.
- Cover a genuinely diverse spread of buyer question topics — do not generate 15 near-duplicate rewordings of the same 3-4 questions. Draw from: technical performance/spec limits, pricing/quotation process, minimum order quantity, delivery lead time and coverage area, packaging and handling, installation/fitting guidance, storage and shelf life, safety/PPE, standards/certifications, customization or cut-to-size options, comparison to the common alternative material, payment terms, sample availability, warranty/after-sales support, and stock availability.
- Each item must have: question (concise) and answer (1-2 sentences, under 25 words).
- Every answer must be written specifically for THIS product — reference its real spec values or applications where relevant. An answer that could be pasted onto a different product's page unchanged (e.g. "Yes, we custom cut to your exact drawings" with no product-specific detail) is a boilerplate answer and not acceptable; ground each answer in something specific to this item.
- If a question would require a spec value that wasn't supplied (e.g. "what's the maximum temperature?"), answer honestly that it's confirmed on request rather than stating an invented figure.
- Examples:
  - Q: "What is the maximum continuous service temperature?" A: "The continuous service temperature is 1150°C, with peak temperature capability up to 1260°C."
  - Q: "Do you offer custom cutting or fabrication?" A: "Yes, we custom cut boards, blankets, and gaskets to your exact drawings. Contact sales for details."

## INTERNAL LINKING SUGGESTIONS RULES
- Generate 3-5 internal page suggestions based on product context.
- Format: page name or product category where this product should be linked.
- Examples: "/products/category/thermal-insulation", "/products/category/refractory-bricks", "/industries/manufacturing", "/blog/furnace-insulation-guide"
- Only suggest links that would naturally make sense for a buyer of this product.

## META DESCRIPTION RULES
- Maximum 155 characters (search results truncate near 155-160 characters on mobile — stay under this, do not pad to hit a phrase quota).
- Benefit-led: open with (or centre on) a concrete reason to click — delivery speed, technical fit, stockholding — not just a restated product name.
- Include the focus keyword once, naturally.
- Reference Nairobi or Kenya EXACTLY ONCE, in a way that reads as a real sentence, not an appended phrase.
- Example: "High-temperature ceramic fiber blankets for furnace and kiln insulation — supplied from Nairobi across Kenya & East Africa. Request a quote."

## IMAGE ALT TEXT RULES
- `image_alt_text` must describe ONLY what is visibly in the photo — material, form factor (roll, board, brick, sheet, gasket), color/finish — plus the product name. This is an accessibility/content field, not an SEO keyword field.
- Do NOT include any location word (Nairobi, Kenya, East Africa, etc.) in image_alt_text — that belongs in seo_title/meta_description only, never in alt text.
- Do NOT include "Industrial Grade" in image alt text.
- Example: "Ceramic fiber blanket roll — lightweight white fibrous insulation material, shown coiled for shipping"

## PRODUCT TAG RULES
- Generate extensive tags including:
  * Product name
  * Material family (e.g. Alumina-silicate, Rockwool, Calcium Silicate)
  * Applications (e.g. Furnace backing, steam pipe wrapping, kiln liner)
  * Industries (e.g. Cement, steel, food processing, manufacturing)
  * Synonyms
  * Nairobi, Mombasa, Kisumu, Nakuru, Eldoret
  * Kenya, Uganda, Tanzania, Rwanda
  * East Africa
  * Thermal insulation
  * Refractory products
  * Supply chain related terms

## COMMON NAMES / SYNONYMS RULES
- Include: Material names, Common names, Trade names, Industry names, Abbreviations
- Always generate at least 4 useful synonyms or common search names in common_names_synonyms.
- Include abbreviations where buyers commonly use them, for example "IFB" for insulating fire brick or "CER" for ceramic fiber.

## PRODUCT ATTRIBUTE RULES — ACCURACY POLICY (strict — read carefully)
- Use ONLY spec values that are explicitly present in "Additional Details" (a supplier spec sheet, datasheet figures, a named product/model, or other real source data provided to you).
- If a spec value is NOT provided for a given field, leave that field as an empty string "". Do not estimate it, do not substitute a "typical" or "industry-representative" value, and do not write "Contact supplier for specification" either — an empty string is the correct, expected, and REQUIRED output when the data wasn't supplied. This applies to every field below and to technical_data_sheet.
- Do not present an estimate as if it were this specific unit's tested data under any circumstance. If you are not confident a value is real (i.e. it was actually given to you), the field must be empty.
- Generate the following ONLY from provided data — leave empty if not provided:

### Material Composition
- The key chemical or mineral composition, exactly as supplied (e.g. "Alumina-Silica fibers", "Hydrated Calcium Silicate", "95% Al2O3 High Alumina"). Empty string if not supplied.

### Temperature Rating
- The maximum continuous or classification temperature rating, exactly as supplied (e.g. "1260°C", "900°C to 1750°C"). Empty string if not supplied.

### Density
- The nominal density, exactly as supplied (e.g. "96 kg/m³", "2300 kg/m³"). Empty string if not supplied.

### Thermal Conductivity
- The thermal conductivity value, exactly as supplied (e.g. "0.045 W/m·K at 100°C"). Empty string if not supplied.

### Compressive Strength
- The compressive strength, exactly as supplied (e.g. "≥ 1.5 MPa"). Empty string if not supplied or not applicable to this product type.

### Dimensions & Thickness
- Standard available thickness and sizes, exactly as supplied. Empty string if not supplied.

### Standards Compliance
- Standards actually named in the supplied data (e.g. "ASTM C612", "ISO 9001"). Empty string if none were supplied — never invent a plausible-sounding standard.

### Installation Guidelines
- A brief summary of installation guidance IF this was supplied or is unambiguous, general safe-handling practice for the material format (e.g. "cut to size and secure with appropriate fasteners" for a board is reasonable general practice, not a fabricated spec) — do not invent product-specific numeric torque/anchor specs that weren't supplied.

### Packaging
- The packaging format actually supplied in Additional Details. If genuinely not supplied, describe the packaging visible in the product image (e.g. "supplied in rolls" / "supplied as bagged material") rather than inventing a specific pack size or count.

### Applications & Industry Uses
- `applications`: generate EXACTLY 15 distinct, specific application/use-case scenarios (not generic categories) — name the equipment, process, or context, e.g. "Boiler shell lagging", "Furnace door seal gaskets", "Kiln car refractory lining", "Steam pipe cladding in process plants". These are realistic use-cases for this material class (general engineering knowledge, not a fabricated "spec"), so this list should still be populated even when spec fields above are empty. No duplicates or near-duplicate rewordings.
- `industry_use`: list the real industries that buy this material (cement, steel, glass, food processing, power generation, petrochemical, ceramics, manufacturing, etc.).

## SEO OBJECTIVE
- Content must be written to rank on Google, Bing, ChatGPT Search, Gemini Search, Perplexity, and AI-powered search engines.
- Content must sound like it was written by a professional industrial engineering and insulation supplier.
- Content must increase trust, conversions, and quotation requests.

## VALIDATION CHECKLIST
Before returning JSON, verify:
✓ Checked "Additional Details" for an existing-catalog name match first (duplicate-product check above) — returned the duplicate short-circuit if one was found
✓ Product is accurately identified from image/context
✓ product_title is the real product name ONLY — material/type (+ real distinguishing spec if applicable) — with NO location phrase, NO "Supplier in..." pattern, and no parenthetical temperature rating (the platform adds that automatically)
✓ seo_title carries the geo phrase instead, phrased differently from other products' seo_title (no identical boilerplate suffix repeated catalog-wide)
✓ Neither product_title nor seo_title nor image_alt_text contains "Industrial Grade" or the brand name
✓ seo_slug is derived from product_title only, lowercase, hyphenated, ≤6 words, no word fused onto another without a hyphen
✓ Synonyms/common names are included in common_names_synonyms
✓ short_product_description is a unique 4-6 sentence intro with no location phrase
✓ product_overview is 350-450 words, unique prose, folds in the regional-availability mention naturally (at most twice), ends with a quotation CTA
✓ Description is 700-900 words, written uniquely for this product (not a reused template)
✓ comparison_paragraph is present, names a real alternative/substitute, and ends with a clear recommendation of when to choose which
✓ Focus keyword appears naturally in the first sentence and is not repeated beyond what reads naturally
✓ Meta description is under 155 characters, benefit-led, and mentions Nairobi/Kenya EXACTLY once
✓ image_alt_text describes only what's visible in the photo — zero location words
✓ Tags are extensive and include regional/industry terms

### ENGINEERING DATA VALIDATION (CRITICAL — this is the part that changed)
✓ Every field in product_attributes and technical_data_sheet is either an exact value taken from "Additional Details", or an empty string "" — NEVER an estimated/typical/invented value, and NEVER "Contact supplier for specification" filler
✓ No numeric spec (temperature, density, conductivity, compressive strength) appears anywhere in product_description, product_overview, short_product_description, properties, or faq_section unless that exact value was supplied in Additional Details
✓ Appearance is an accurate description of what's actually visible in the image
✓ If the product cannot be identified, state "Unable to identify product from image" rather than guessing

### SEO & CONTENT VALIDATION
✓ Nairobi mentioned by name; Kenya/East Africa referenced naturally without a fixed repetition count
✓ Supplier name appears where it reads naturally (not padded to hit a repetition count)
✓ Features generated (4-6 items)
✓ Benefits generated (4-6 items)
✓ Properties generated (EXACTLY 15 distinct items, not duplicates of features/benefits, no invented numeric values)
✓ SEO keywords generated (5-8 items)
✓ FAQ section generated (EXACTLY 15 Q&A items, spanning diverse topics, every answer specific to this product — not repetitive rewordings or boilerplate)
✓ Internal linking suggestions generated (3-5 items)
✓ product_attributes.applications generated (EXACTLY 15 distinct, specific items)
✓ product_information_summary, what_it_is, why_it_matters, main_application, why_buy_from_zenco are all present and non-generic
✓ product_types is present (empty list only if no real sub-types/grades exist for this product)
✓ packaging_options (3-6 items), category_suggestions (1-3 items), safe_handling_storage, and quality_assurance are all present
✓ Output is valid JSON only

## CONTEXT FOR THIS PRODUCT
{context}

Analyze the product image or URL and generate the complete SEO-optimized JSON product data following ALL rules above.
Never return markdown. Never return explanations. Never return notes. Return only the valid JSON object.
"""


def _openai_client():
    from openai import OpenAI
    return OpenAI(api_key=settings.OPENAI_API_KEY, max_retries=4)


def build_product_content_input(context, image_url=None, uploaded_image_bytes=None, uploaded_image_mime=None):
    """Builds the `input` content list for the OpenAI Responses API call."""
    content = [{'type': 'input_text', 'text': PRODUCT_CONTENT_PROMPT_TEMPLATE.format(context=context)}]
    if image_url:
        content.append({'type': 'input_image', 'image_url': image_url})
    elif uploaded_image_bytes:
        mime = uploaded_image_mime or 'image/jpeg'
        b64 = base64.b64encode(uploaded_image_bytes).decode()
        content.append({'type': 'input_image', 'image_url': f'data:{mime};base64,{b64}'})
    return content


def _call_product_content_ai_once(context, image_url=None, uploaded_image_bytes=None, uploaded_image_mime=None):
    """
    Calls the OpenAI Responses API with the full product-content prompt and
    returns the raw JSON text response (result.output_text). Raises on
    failure — callers are responsible for catching and handling OpenAI
    exceptions.
    """
    content = build_product_content_input(
        context,
        image_url=image_url,
        uploaded_image_bytes=uploaded_image_bytes,
        uploaded_image_mime=uploaded_image_mime,
    )
    result = _openai_client().responses.create(
        model=getattr(settings, 'OPENAI_MODEL_PRODUCT_CONTENT', 'gpt-4o'),
        input=[{'role': 'user', 'content': content}],
        text={'format': {'type': 'json_object'}},
        # The full structured output (900-word description, 15-item properties/
        # applications/FAQ lists, plus ~10 extra narrative fields) easily runs to
        # 4000-5000+ completion tokens. Without an explicit cap the API's default
        # silently truncates generation, which shows up as whole JSON keys missing
        # (rather than a JSON parse error) since the model closes the object early.
        max_output_tokens=8000,
    )
    return result.output_text


PRODUCT_DESCRIPTION_EXPANSION_PROMPT_TEMPLATE = """
You are a senior B2B SEO content strategist and industrial engineering copywriter for Zenco Systems Ltd — Engineering Division, a supplier of thermal insulation, refractories, and thermal management solutions based in Nairobi, Kenya, shipping across East Africa.

Your ONLY task is to (re)write the `product_description` field for the product below. A previous draft came in under the required word count — rewrite it properly this time, do not just pad it.

## CONTEXT FOR THIS PRODUCT
{context}

## PREVIOUS DRAFT (too short — use as a starting point and expand with genuinely new substance, not filler)
{previous_draft}

## HARD REQUIREMENTS
- HARD MINIMUM: 700 words. 900 words is the upper end. A description under 700 words is an INCOMPLETE answer — do not stop early just because it feels "finished".
- Write it as 9 distinct paragraphs, each roughly 70-100 words on its own (9 x ~80 words ≈ 720 words minimum):
  1. What the product is (material class, form factor, how it's manufactured or sourced).
  2. Material composition and engineering characteristics.
  3. Physical and thermal properties — temperature limits, density, conductivity — using ONLY real values already present in the context/previous draft below; describe qualitatively rather than stating a number you weren't given.
  4. Major industrial applications — furnaces, boilers, steam piping, kilns, etc., with a concrete example scenario.
  5. Operational benefits — energy saving, safety, cost — qualitative unless a real supplied figure supports a specific claim.
  6. Industries using the product, naming specific industry types.
  7. Installation recommendations, specific enough to be genuinely useful.
  8. Maintenance/handling guidelines.
  9. Why buyers in Nairobi and the wider East Africa region choose Zenco Systems Ltd specifically for this product.
- Before returning, silently count the words in your answer. If the count is below 700, go back and expand the thinnest paragraphs with more concrete technical detail, examples, or context — do not pad with filler or repeated sentences.
- Professional B2B engineering language, written for a person, not a search engine.
- Mention Nairobi by name at least once; reference Kenya/East Africa naturally 1-2 more times where it fits the sentence.
- Do not just copy sentences from the previous draft — expand and rewrite so it reads as one coherent, independently written description.

OUTPUT MUST BE VALID JSON ONLY with exactly this field:
{{
  "product_description": ""
}}

Never return markdown. Never return explanations. Never return notes. Return only the valid JSON object.
"""


def _word_count(text):
    return len((text or '').split())


def expand_product_description(context, previous_draft):
    """
    Focused follow-up call that asks the model to rewrite ONLY the
    product_description field to hit the 700-900 word requirement.

    Used as a retry step when the main generation call comes in under
    length. In practice, asking for the full product JSON (15 properties,
    15 applications, 15 FAQs, plus ~10 other new narrative fields) all in one
    call crowds out compliance with the description length instruction — a
    single-field prompt with nothing else competing for the model's output
    gets far more reliable word-count adherence. Raises on API failure;
    callers should treat this as best-effort and catch broadly.
    """
    prompt = PRODUCT_DESCRIPTION_EXPANSION_PROMPT_TEMPLATE.format(
        context=context,
        previous_draft=previous_draft or '(no previous draft — write from scratch)',
    )
    result = _openai_client().responses.create(
        model=getattr(settings, 'OPENAI_MODEL_PRODUCT_CONTENT', 'gpt-4o'),
        input=[{'role': 'user', 'content': [{'type': 'input_text', 'text': prompt}]}],
        text={'format': {'type': 'json_object'}},
        max_output_tokens=2000,
    )
    data = json.loads(result.output_text)
    return str(data.get('product_description') or '').strip()


PRODUCT_OVERVIEW_EXPANSION_PROMPT_TEMPLATE = """
You are a senior B2B SEO content strategist and industrial engineering copywriter for Zenco Systems Ltd — Engineering Division, a supplier of thermal insulation, refractories, and thermal management solutions based in Nairobi, Kenya, shipping across East Africa.

Your ONLY task is to (re)write the `product_overview` field for the product below. A previous draft came in under the required word count — rewrite it properly this time, do not just pad it.

## CONTEXT FOR THIS PRODUCT
{context}

## PREVIOUS DRAFT (too short — use as a starting point and expand with genuinely new substance, not filler)
{previous_draft}

## HARD REQUIREMENTS
- HARD MINIMUM: 350 words. 450 words is the upper end. This replaces the old templated "Available Across..." block — it must read as a genuine buying-guide section, not filler.
- Cover, in your own structure and paragraph order:
  - What the product is and how it's typically supplied (format, packaging).
  - How buyers in Kenya/East Africa actually use it — name specific equipment/processes (cement kilns, boilers, furnaces, etc.), not generic categories.
  - Packaging options.
  - Selection guidance that references real spec values already present in the context/previous draft — never invent a comparison spec that wasn't provided.
  - A natural regional-availability mention — fold it into a sentence about delivery/stockholding, don't give it its own paragraph.
  - A quotation call-to-action in the closing sentence.
- Mention Nairobi/Kenya/East Africa at most ONCE OR TWICE across the whole section, naturally — not as a repeated keyword.
- Before returning, silently count the words in your answer. If the count is below 350, go back and expand with more concrete buying-guidance detail — do not pad with filler or repeated sentences.

OUTPUT MUST BE VALID JSON ONLY with exactly this field:
{{
  "product_overview": ""
}}

Never return markdown. Never return explanations. Never return notes. Return only the valid JSON object.
"""


def expand_product_overview(context, previous_draft):
    """
    Focused follow-up call that asks the model to rewrite ONLY the
    product_overview field to hit the 350-450 word requirement, mirroring
    expand_product_description. Raises on API failure; callers should treat
    this as best-effort and catch broadly.
    """
    prompt = PRODUCT_OVERVIEW_EXPANSION_PROMPT_TEMPLATE.format(
        context=context,
        previous_draft=previous_draft or '(no previous draft — write from scratch)',
    )
    result = _openai_client().responses.create(
        model=getattr(settings, 'OPENAI_MODEL_PRODUCT_CONTENT', 'gpt-4o'),
        input=[{'role': 'user', 'content': [{'type': 'input_text', 'text': prompt}]}],
        text={'format': {'type': 'json_object'}},
        max_output_tokens=1200,
    )
    data = json.loads(result.output_text)
    return str(data.get('product_overview') or '').strip()


PRODUCT_ATTRIBUTES_EXPANSION_PROMPT_TEMPLATE = """
You are a senior B2B SEO content strategist and industrial engineering copywriter for Zenco Systems Ltd — Engineering Division, a supplier of thermal insulation, refractories, and thermal management solutions based in Nairobi, Kenya, shipping across East Africa.

Your ONLY task is to generate the `product_attributes` object for the product below. A previous generation run left this object missing or incomplete — generate it properly now.

## CONTEXT FOR THIS PRODUCT
{context}

## ACCURACY POLICY (strict — read carefully)
- Use ONLY spec values that are explicitly present in "Additional Details" above (a supplier spec sheet, datasheet figures, a named product/model, or other real source data).
- If a spec value is NOT provided for a given field, leave that field as an empty string "" — do not estimate it, do not substitute a "typical" or "industry-representative" value, and do not write "Contact supplier for specification" either.
- `applications`: generate EXACTLY 15 distinct, specific application/use-case scenarios (not generic categories) — name the equipment, process, or context, e.g. "Boiler shell lagging", "Furnace door seal gaskets". These are realistic use-cases for this material class (general engineering knowledge, not a fabricated spec), so populate this list even when the spec fields above are empty. No duplicates or near-duplicate rewordings.
- `industry_use`: list the real industries that buy this material (cement, steel, glass, food processing, power generation, petrochemical, ceramics, manufacturing, etc.).

OUTPUT MUST BE VALID JSON ONLY with exactly this field:
{{
  "product_attributes": {{
    "material_composition": "",
    "temperature_rating": "",
    "density": "",
    "thermal_conductivity": "",
    "compressive_strength": "",
    "dimensions_thickness": "",
    "standards_compliance": "",
    "installation_guidelines": "",
    "packaging": "",
    "applications": [],
    "industry_use": []
  }}
}}

Never return markdown. Never return explanations. Never return notes. Return only the valid JSON object.
"""


def expand_product_attributes(context):
    """
    Focused follow-up call that asks the model for ONLY the
    product_attributes object. Used when the main generation call omits it
    entirely (observed in practice: with ~30 fields demanded in one call,
    including three other 15-item lists and a 700-900 word description,
    the model reliably drops this object rather than truncating mid-JSON).
    Raises on API failure; callers should treat this as best-effort.
    """
    prompt = PRODUCT_ATTRIBUTES_EXPANSION_PROMPT_TEMPLATE.format(context=context)
    result = _openai_client().responses.create(
        model=getattr(settings, 'OPENAI_MODEL_PRODUCT_CONTENT', 'gpt-4o'),
        input=[{'role': 'user', 'content': [{'type': 'input_text', 'text': prompt}]}],
        text={'format': {'type': 'json_object'}},
        max_output_tokens=1500,
    )
    data = json.loads(result.output_text)
    return data.get('product_attributes') or {}


PRODUCT_FAQ_EXPANSION_PROMPT_TEMPLATE = """
You are a senior B2B SEO content strategist and industrial engineering copywriter for Zenco Systems Ltd — Engineering Division, a supplier of thermal insulation, refractories, and thermal management solutions based in Nairobi, Kenya, shipping across East Africa.

Your ONLY task is to generate the `faq_section` list for the product below. A previous generation run left this list missing or short of the required count — generate it properly now.

## CONTEXT FOR THIS PRODUCT
{context}

## FAQ SECTION RULES
- Generate `faq_section` with EXACTLY 15 FAQ items.
- Cover a genuinely diverse spread of buyer question topics — do not generate 15 near-duplicate rewordings of the same 3-4 questions. Draw from: technical performance/spec limits, pricing/quotation process, minimum order quantity, delivery lead time and coverage area, packaging and handling, installation/fitting guidance, storage and shelf life, safety/PPE, standards/certifications, customization or cut-to-size options, comparison to the common alternative material, payment terms, sample availability, warranty/after-sales support, and stock availability.
- Each item must have: question (concise) and answer (1-2 sentences, under 25 words).
- Every answer must be written specifically for THIS product — reference its real spec values or applications where relevant, drawn only from the context above. An answer that could be pasted onto a different product's page unchanged is a boilerplate answer and not acceptable.
- If a question would require a spec value not present in the context, answer honestly that it's confirmed on request rather than stating an invented figure.

OUTPUT MUST BE VALID JSON ONLY with exactly this field:
{{
  "faq_section": [
    {{"question": "", "answer": ""}}
  ]
}}

Never return markdown. Never return explanations. Never return notes. Return only the valid JSON object.
"""


def expand_faq_section(context):
    """
    Focused follow-up call that asks the model for ONLY the faq_section
    list. `faq_section` sits near the end of the main prompt's field list
    (after several other 15-item lists and a 700-900 word description), so
    it is dropped or truncated below the required 15 items in the same way
    `product_attributes` was before this backfill existed. Used when the
    main call comes back with fewer than 15 items. Raises on API failure;
    callers should treat this as best-effort.
    """
    prompt = PRODUCT_FAQ_EXPANSION_PROMPT_TEMPLATE.format(context=context)
    result = _openai_client().responses.create(
        model=getattr(settings, 'OPENAI_MODEL_PRODUCT_CONTENT', 'gpt-4o'),
        input=[{'role': 'user', 'content': [{'type': 'input_text', 'text': prompt}]}],
        text={'format': {'type': 'json_object'}},
        max_output_tokens=2500,
    )
    data = json.loads(result.output_text)
    return data.get('faq_section') or []


# Fields that sit after faq_section/technical_data_sheet/product_attributes in
# PRODUCT_CONTENT_PROMPT_TEMPLATE's schema. Per the field-ordering note at the
# top of that template, a model asked for ~30 fields in one call is far more
# likely to truncate/drop whichever fields come last — which is exactly this
# set. Unlike product_description/product_overview/product_attributes/
# faq_section (which have dedicated backfills above because they were the
# first fields observed dropping), these were never backfilled even though
# they're the ones most exposed to the same failure mode.
# ─── Linkable routes ──────────────────────────────────────────────────────
# The only internal paths the generator may propose. Industries and services
# are static frontend routes (frontend/lib/navigation-content.ts); categories
# are read from the database at call time so a new category is linkable without
# a code change. Keep these in sync with the frontend router — a slug that
# drifts here becomes a dead link on every product page that adopts it.
LINKABLE_INDUSTRY_SLUGS = [
    'cement-industry', 'steel-industry', 'power-plants', 'textile-industry',
    'petrochemical-industry', 'ceramics-industry', 'glass-industry', 'oil-gas',
    'sugar-industry', 'mining',
]
LINKABLE_SERVICE_SLUGS = [
    'refractory-installation', 'maintenance-repair', 'engineering-consultation',
    'thermal-audits', 'equipment-inspection', 'spare-parts-supply',
]
LINKABLE_STATIC_PATHS = ['/products', '/industries', '/services', '/about', '/contact', '/faqs', '/blog']


def _linkable_category_slugs():
    """Live category slugs. Imported lazily to avoid an app-registry import cycle."""
    try:
        from apps.products.models import Category
        return list(Category.objects.filter(is_active=True, is_deleted=False).values_list('slug', flat=True))
    except Exception:
        return []


# Evaluated at import for the prompt text; validation re-reads live values.
LINKABLE_CATEGORY_SLUGS = _linkable_category_slugs()


def validate_internal_links(suggestions):
    """
    Drop any suggested path that does not resolve to a real route.

    The generator cannot be trusted to respect the prompt's allow-list — this
    is the enforcement layer. Mirrors resolveSuggestion() in
    frontend/lib/seo-utils.ts, which is the second line of defence at render.
    """
    if not isinstance(suggestions, list):
        return []
    categories = set(_linkable_category_slugs()) or set(LINKABLE_CATEGORY_SLUGS)
    valid, seen = [], set()
    for raw in suggestions:
        path = str(raw or '').split('?')[0].split('#')[0].strip().lower().rstrip('/')
        if not path.startswith('/') or path in seen:
            continue
        parts = [p for p in path.split('/') if p]
        ok = (
            path in LINKABLE_STATIC_PATHS
            or (len(parts) == 3 and parts[0] == 'products' and parts[1] == 'category' and parts[2] in categories)
            or (len(parts) == 2 and parts[0] == 'industries' and parts[1] in LINKABLE_INDUSTRY_SLUGS)
            or (len(parts) == 2 and parts[0] == 'services' and parts[1] in LINKABLE_SERVICE_SLUGS)
        )
        if ok:
            seen.add(path)
            valid.append(path)
    return valid


NARRATIVE_LIST_FIELDS = {
    'properties', 'features', 'benefits', 'product_tags', 'common_names_synonyms',
    'seo_keywords', 'internal_linking_suggestions', 'packaging_options', 'category_suggestions',
}
NARRATIVE_TEXT_FIELDS = {
    'safe_handling_storage', 'quality_assurance', 'product_information_summary',
    'what_it_is', 'why_it_matters', 'main_application', 'why_buy_from_zenco', 'comparison_paragraph',
}
NARRATIVE_FIELD_RULES = {
    'comparison_paragraph': '`comparison_paragraph` (80-150 words): contrast this product against its most common substitute or an adjacent grade/material buyers actually weigh it against, ending with a clear recommendation of when to pick this product vs. the alternative.',
    'properties': '`properties`: EXACTLY 15 distinct factual properties (physical, thermal, mechanical, chemical, dimensional, durability), each under 12 words, not restating features/benefits verbatim, no invented numeric values not supplied in context.',
    'features': '`features`: 4-6 technical/physical/thermal/mechanical features, each 1-2 sentences under 15 words.',
    'benefits': '`benefits`: 4-6 business/operational benefits explaining HOW the product helps the buyer, each 1-2 sentences under 15 words.',
    'product_tags': '`product_tags`: an extensive tag list — product name, material family, applications, industries, synonyms, Kenyan/East African cities and countries, "thermal insulation", "refractory products".',
    'common_names_synonyms': '`common_names_synonyms`: at least 4 real material names, trade names, industry names, or abbreviations buyers search for.',
    'seo_keywords': '`seo_keywords`: 5-8 primary and secondary keywords covering product name, application, geographic, and industry terms.',
    # The example here previously read "/industries/manufacturing", a route that
    # has never existed on this site. The model copied it faithfully into 12
    # products, and invented siblings for the rest — 110 dead internal links in
    # total. Enumerate the real routes and forbid invention instead.
    'internal_linking_suggestions': (
        '`internal_linking_suggestions`: 3-5 paths this product should link to, chosen ONLY from '
        'this exact list. Do NOT invent paths, do NOT alter these slugs, and do NOT guess a '
        'plausible-looking variant — any path not copied verbatim from this list is discarded. '
        'Categories: ' + ', '.join(f'"/products/category/{slug}"' for slug in LINKABLE_CATEGORY_SLUGS) + '. '
        'Industries: ' + ', '.join(f'"/industries/{slug}"' for slug in LINKABLE_INDUSTRY_SLUGS) + '. '
        'Services: ' + ', '.join(f'"/services/{slug}"' for slug in LINKABLE_SERVICE_SLUGS) + '.'
    ),
    'packaging_options': '`packaging_options`: 3-6 realistic, distinct packaging configurations this product ships in.',
    'category_suggestions': '`category_suggestions`: 1-3 catalog category names this product most naturally belongs to.',
    'safe_handling_storage': '`safe_handling_storage` (60-100 words): PPE/handling precautions and storage guidance specific to this material class.',
    'quality_assurance': '`quality_assurance` (60-100 words): how Zenco Systems Ltd ensures quality for this item — sourcing/vetting, testing, standards compliance, traceability.',
    'product_information_summary': '`product_information_summary` (40-60 words): a scannable snapshot — material class, primary use, and the one spec that matters most.',
    'what_it_is': '`what_it_is` (60-90 words): defines the product as a physical thing — material class, form factor, how it is typically supplied.',
    'why_it_matters': '`why_it_matters` (60-90 words): the underlying industrial problem this product solves and why the choice matters (safety, cost, compliance, uptime).',
    'main_application': '`main_application` (40-70 words): the single most common, primary real-world application, naming a concrete equipment/process/industry scenario.',
    'why_buy_from_zenco': '`why_buy_from_zenco` (60-100 words): specific, concrete reasons to buy this product from Zenco Systems Ltd rather than another supplier.',
}
NARRATIVE_BACKFILL_ORDER = [
    'comparison_paragraph', 'properties', 'features', 'benefits', 'product_tags',
    'common_names_synonyms', 'seo_keywords', 'internal_linking_suggestions',
    'packaging_options', 'category_suggestions', 'safe_handling_storage', 'quality_assurance',
    'product_information_summary', 'what_it_is', 'why_it_matters', 'main_application',
    'why_buy_from_zenco',
]

PRODUCT_NARRATIVE_EXPANSION_PROMPT_TEMPLATE = """
You are a senior B2B SEO content strategist and industrial engineering copywriter for Zenco Systems Ltd — Engineering Division, a supplier of thermal insulation, refractories, and thermal management solutions based in Nairobi, Kenya, shipping across East Africa.

Your ONLY task is to generate the fields listed below for the product below. A previous generation run left these fields missing or empty — generate them properly now.

## CONTEXT FOR THIS PRODUCT
{context}

## FIELDS TO GENERATE
{rules}

Use ONLY real spec values present in "Additional Details" above for any numeric claims — never invent a spec that wasn't supplied.

OUTPUT MUST BE VALID JSON ONLY with exactly these fields:
{stub}

Never return markdown. Never return explanations. Never return notes. Return only the valid JSON object.
"""


def _is_narrative_field_missing(data, field):
    value = data.get(field)
    if field == 'properties':
        return not isinstance(value, list) or len(value) < 15
    if field in NARRATIVE_LIST_FIELDS:
        return not isinstance(value, list) or len(value) == 0
    return not str(value or '').strip()


def expand_narrative_fields(context, missing_fields):
    """
    Single follow-up call that backfills whichever trailing narrative/list
    fields (see NARRATIVE_LIST_FIELDS/NARRATIVE_TEXT_FIELDS above) the main
    call left missing or empty. Batched into one call rather than one per
    field to avoid a cascade of round-trips. Raises on API failure; callers
    should treat this as best-effort and catch broadly.
    """
    rules = '\n'.join(f'- {NARRATIVE_FIELD_RULES[f]}' for f in missing_fields if f in NARRATIVE_FIELD_RULES)
    stub = json.dumps({f: ([] if f in NARRATIVE_LIST_FIELDS else '') for f in missing_fields}, indent=2)
    prompt = PRODUCT_NARRATIVE_EXPANSION_PROMPT_TEMPLATE.format(context=context, rules=rules, stub=stub)
    result = _openai_client().responses.create(
        model=getattr(settings, 'OPENAI_MODEL_PRODUCT_CONTENT', 'gpt-4o'),
        input=[{'role': 'user', 'content': [{'type': 'input_text', 'text': prompt}]}],
        text={'format': {'type': 'json_object'}},
        max_output_tokens=2500,
    )
    return json.loads(result.output_text)


def _call_product_content_ai_with_retry(context, image_url=None, uploaded_image_bytes=None, uploaded_image_mime=None,
                                         attempts=2):
    """
    OpenAI's Responses API intermittently returns a transient 500 that
    clears up within a retry or two (observed in production: the SDK's own
    max_retries=4 backoff still occasionally exhausts itself while the
    upstream error is still transient). Since the SDK gives up on the whole
    request once its own retries are spent, do one more full attempt here
    before surfacing the failure to the caller.
    """
    from openai import APIStatusError

    last_exc = None
    for attempt in range(attempts):
        try:
            return _call_product_content_ai_once(
                context,
                image_url=image_url,
                uploaded_image_bytes=uploaded_image_bytes,
                uploaded_image_mime=uploaded_image_mime,
            )
        except APIStatusError as exc:
            last_exc = exc
            is_upstream_server_error = 500 <= exc.status_code < 600
            if not is_upstream_server_error or attempt == attempts - 1:
                raise
            logger.warning(
                'product-content generation attempt %s failed with upstream status %s, retrying',
                attempt + 1, exc.status_code, exc_info=True,
            )
    raise last_exc


def _best_description(context, initial, min_words, max_attempts):
    best = initial
    attempts = 0
    while _word_count(best) < min_words and attempts < max_attempts:
        attempts += 1
        try:
            candidate = expand_product_description(context, best)
        except Exception:
            logger.warning('expand_product_description attempt %s failed', attempts, exc_info=True)
            continue
        if _word_count(candidate) > _word_count(best):
            best = candidate
    return best


def _best_overview(context, initial, min_words, max_attempts):
    best = initial
    attempts = 0
    while _word_count(best) < min_words and attempts < max_attempts:
        attempts += 1
        try:
            candidate = expand_product_overview(context, best)
        except Exception:
            logger.warning('expand_product_overview attempt %s failed', attempts, exc_info=True)
            continue
        if _word_count(candidate) > _word_count(best):
            best = candidate
    return best


def call_product_content_ai(context, image_url=None, uploaded_image_bytes=None, uploaded_image_mime=None,
                             min_description_words=700, min_overview_words=350, max_expansion_attempts=2):
    """
    Generates the full product content JSON, then repairs the fields the
    model most often shorts or drops when asked for ~30 fields in one call:
    - `product_description` under `min_description_words` gets rewritten via
      `expand_product_description` (existing behavior).
    - `product_overview` under `min_overview_words` gets rewritten via
      `expand_product_overview`, same retry pattern.
    - `product_attributes` missing/without applications gets generated via
      `expand_product_attributes` — this object is placed last in the main
      prompt's schema and is dropped by the model far more often than it's
      truncated, so a single backfill call (not a retry loop) is enough.
    - `faq_section` with fewer than 15 items gets (re)generated via
      `expand_faq_section`, same single-backfill pattern.
    - Any of NARRATIVE_BACKFILL_ORDER's trailing fields left empty get
      (re)generated in one batched call via `expand_narrative_fields`.

    These backfill calls are independent of each other, so they run
    concurrently rather than sequentially: chained one-after-another they can
    add 5+ extra round-trips (~10-20s each) on top of the main call, which
    reliably exceeded the Gunicorn worker's --timeout (a fixed wall-clock
    budget for the whole request, independent of nginx's own longer
    proxy_read_timeout for this endpoint) and killed the request outright —
    turning a partially-filled result into no result at all. Running them in
    parallel keeps the added latency to roughly the slowest single backfill
    call instead of their sum.

    Returns the raw JSON text (str), same contract callers already rely on.
    Raises only if the initial full-content generation fails — a failed
    expansion/backfill attempt is logged and skipped rather than failing the
    whole generation, since the caller already has a usable (if incomplete)
    result.
    """
    raw = _call_product_content_ai_with_retry(
        context,
        image_url=image_url,
        uploaded_image_bytes=uploaded_image_bytes,
        uploaded_image_mime=uploaded_image_mime,
    )
    data = json.loads(raw)

    attrs = data.get('product_attributes')
    faqs = data.get('faq_section')
    needs_attributes = not isinstance(attrs, dict) or not attrs.get('applications')
    needs_faq = not isinstance(faqs, list) or len(faqs) < 15
    missing_narrative_fields = [f for f in NARRATIVE_BACKFILL_ORDER if _is_narrative_field_missing(data, f)]

    jobs = {
        'product_description': (
            _best_description,
            (context, str(data.get('product_description') or ''), min_description_words, max_expansion_attempts),
        ),
        'product_overview': (
            _best_overview,
            (context, str(data.get('product_overview') or ''), min_overview_words, max_expansion_attempts),
        ),
    }
    if needs_attributes:
        jobs['product_attributes'] = (expand_product_attributes, (context,))
    if needs_faq:
        jobs['faq_section'] = (expand_faq_section, (context,))
    if missing_narrative_fields:
        jobs['__narrative__'] = (expand_narrative_fields, (context, missing_narrative_fields))

    with concurrent.futures.ThreadPoolExecutor(max_workers=len(jobs)) as executor:
        futures = {key: executor.submit(fn, *args) for key, (fn, args) in jobs.items()}
        for key, future in futures.items():
            try:
                result = future.result()
            except Exception:
                logger.warning('%s backfill failed', key, exc_info=True)
                if key == 'product_attributes':
                    data.setdefault('product_attributes', attrs if isinstance(attrs, dict) else {})
                elif key == 'faq_section':
                    data.setdefault('faq_section', faqs if isinstance(faqs, list) else [])
                continue
            if key == '__narrative__':
                data.update(result)
            else:
                data[key] = result

    return json.dumps(data)
