"""
AI Services layer for Zenco Systems Ltd – Engineering Division Blog Automation
"""
import re
import json
import base64
import logging
from django.conf import settings
from django.utils import timezone
from apps.products.models import Product, Category
from apps.services.models import Service
from apps.industries.models import Industry
from openai import OpenAI

logger = logging.getLogger(__name__)


def get_openai_client():
    """Initializes and returns the OpenAI client."""
    api_key = getattr(settings, 'OPENAI_API_KEY', '')
    if not api_key:
        raise ValueError("OPENAI_API_KEY is not configured in settings.")
    return OpenAI(api_key=api_key)


def generate_blog_article(topic_or_keywords, image_file=None):
    """
    Generates a comprehensive, professional engineering article (1500-2500 words)
    using GPT-4o-mini. Supports multi-modal image input if provided.
    """
    client = get_openai_client()
    model = getattr(settings, 'OPENAI_MODEL', 'gpt-4o-mini')

    system_prompt = """
You are an expert senior engineering content writer and SEO strategist for Zenco Systems Ltd (Engineering Division), the leading supplier of industrial thermal insulation, refractory materials, and high-temperature thermal management solutions across Kenya and East Africa.

Your task is to write a highly detailed, technically accurate, and compelling B2B engineering article (1500–2500 words) that showcases engineering excellence in thermal insulation and refractories, builds deep trust with industrial buyers/managers, and ranks highly on AI-driven and traditional search engines.

## TECHNICAL ACCURACY & QUALITY GUIDELINES:
- Use precise, professional engineering terms. Explain complex topics clearly.
- Provide real-world engineering contexts, standards (e.g., ASTM, ISO, DIN, BS), and best practices.
- Structure the content logically with clear headings (H2, H3), bullet points, and numbered lists.
- Avoid generic filler or fluff. Every paragraph must offer real technical value.
- Target audience: Plant managers, furnace operators, boiler contractors, engineering directors, procurement officers.

## OUTPUT FORMAT:
You MUST return a valid JSON object ONLY. Do not wrap the JSON in markdown code blocks or add any leading/trailing text.
The JSON structure must be:
{
  "title": "A compelling, SEO-friendly headline (60-70 chars)",
  "excerpt": "A high-CTR summary of the article (140-160 chars) suitable for search results",
  "seo_title": "Optimized title tag (under 60 chars)",
  "seo_description": "Meta description containing the focus keyword (under 160 chars)",
  "focus_keyword": "The primary SEO keyword for this article",
  "tags": ["tag1", "tag2", "tag3", "tag4", "tag5"],
  "category_suggestion": "The name of the most fitting category (e.g. Thermal Insulation, Refractory Bricks, Castables & Mortars, Ceramic Fibre Products, Calcium Silicate Products, Mineral Wool Products, High Temperature Textiles, Gaskets & Packings, Refractory Accessories, Expansion Joints)",
  "faq_data": [
    {
      "question": "An extremely relevant, common technical question about this thermal/refractory solution",
      "answer": "A detailed, technically robust answer (2-3 sentences)"
    }
  ],
  "content_html": "The full, rich HTML content of the article (1500-2500 words). Use <h2>, <h3>, <p>, <ul>, <ol>, <li>, <strong>, <em>, and <blockquote>. Include detailed technical tables/specifications where appropriate. Conclude with a clear Call to Action (CTA) encouraging the reader to contact Zenco Systems Ltd for technical consultation or a quote."
}

## CONTENT WRITING REQUIREMENTS:
1. Focus Keyword: Incorporate the focus keyword naturally in the title, first paragraph, multiple subheadings, and throughout the text.
2. Length: The `content_html` must be extremely comprehensive, ranging between 1500 and 2500 words of actual text (excluding HTML tags).
3. Localized Authority: Natural references to Zenco Systems Ltd as the premier supplier/service partner in Kenya and East Africa (Uganda, Tanzania, Rwanda, Burundi, South Sudan).
4. Formatting: Write clean, semantic HTML. Ensure all paragraphs are well-spaced. Use bold text to highlight key takeaways.
5. Technical Depth: Include formulas, standards, parameters, or structured troubleshooting tables where relevant to make the post highly authoritative.
"""

    user_prompt = f"Please generate a complete B2B engineering article on the following topic or keywords:\n\n{topic_or_keywords}"

    messages = [
        {"role": "system", "content": system_prompt}
    ]

    if image_file:
        # Multi-modal input
        try:
            # Read and encode image to base64
            image_data = image_file.read()
            # Reset file pointer just in case
            image_file.seek(0)
            base64_image = base64.b64encode(image_data).decode('utf-8')
            mime_type = "image/jpeg"
            if image_file.name.endswith('.png'):
                mime_type = "image/png"
            elif image_file.name.endswith('.gif'):
                mime_type = "image/gif"

            messages.append({
                "role": "user",
                "content": [
                    {
                        "type": "text",
                        "text": f"{user_prompt}\n\nI have attached an engineering image related to this topic. Please analyze it and integrate insights from the image (equipment, layout, or issues shown) directly into the generated article, referencing the details professionally."
                    },
                    {
                        "type": "image_url",
                        "image_url": {
                            "url": f"data:{mime_type};base64,{base64_image}"
                        }
                    }
                ]
            })
        except Exception as e:
            logger.error(f"Error processing image for multi-modal OpenAI generation: {e}")
            messages.append({"role": "user", "content": user_prompt})
    else:
        messages.append({"role": "user", "content": user_prompt})

    try:
        response = client.chat.completions.create(
            model=model,
            messages=messages,
            response_format={"type": "json_object"},
            temperature=0.7,
            max_tokens=4000
        )
        raw_json = response.choices[0].message.content
        return json.loads(raw_json)
    except Exception as e:
        logger.error(f"Failed to generate AI blog article: {e}")
        raise e


def evaluate_content_quality(title, content, excerpt, faq_data, seo_title, seo_description):
    """
    Evaluates the blog post quality and returns a score (0-100) and structured audit report.
    """
    client = get_openai_client()
    model = getattr(settings, 'OPENAI_MODEL', 'gpt-4o-mini')

    prompt = f"""
You are an expert editorial auditor for industrial engineering publications.
Analyze the following blog post draft and provide a rigorous quality assessment.

## DRAFT DETAILS:
- Title: {title}
- Excerpt: {excerpt}
- SEO Title: {seo_title}
- SEO Description: {seo_description}
- FAQs Count: {len(faq_data) if faq_data else 0}
- Content Length: {len(content.split())} words

## CONTENT PREVIEW:
{content[:3000]}...

## AUDIT CRITERIA:
1. Grammar & Style (0-100): Sentence structure, professional tone, readability.
2. Technical Engineering Accuracy (0-100): Real engineering substance, standards, no generic placeholders.
3. SEO Optimization (0-100): Keyphrase placement, headers structure, metadata readiness.
4. FAQ Quality (0-100): Depth and practicality of questions and answers.

You MUST return a valid JSON object ONLY. Do not add markdown blocks.
JSON format:
{{
  "overall_score": 88.5,
  "scores": {{
    "grammar": 90,
    "technical_accuracy": 85,
    "seo": 92,
    "faqs": 87
  }},
  "recommendations": [
    "Increase technical depth in section X by mentioning ISO 9001 standard.",
    "Add more transition words to improve sentence flow.",
    "Place the focus keyword in the first sentence of the article."
  ]
}}
"""
    try:
        response = client.chat.completions.create(
            model=model,
            messages=[{"role": "user", "content": prompt}],
            response_format={"type": "json_object"},
            temperature=0.2
        )
        return json.loads(response.choices[0].message.content)
    except Exception as e:
        logger.error(f"Failed to evaluate blog quality: {e}")
        return {
            "overall_score": 75.0,
            "scores": {"grammar": 75, "technical_accuracy": 75, "seo": 75, "faqs": 75},
            "recommendations": [f"Could not complete automated audit due to: {str(e)}"]
        }


def internal_linking_engine(html_content):
    """
    Scans the HTML content for product and service keywords and automatically
    inserts anchor tags linking to their detail pages. Ensures no over-linking
    (only links the first occurrence) and does not link inside existing tags.
    """
    # 1. Fetch active products, services, categories, and industries
    products = Product.objects.filter(is_active=True, is_deleted=False).only('name', 'slug')
    services = Service.objects.filter(is_active=True).only('name', 'slug')
    categories = Category.objects.filter(is_active=True).only('name', 'slug')
    industries = Industry.objects.filter(is_active=True).only('name', 'slug')

    # 2. Build a sorted list of keywords (longer first, to prevent partial matches like "Centrifugal Pump" matching "Pump")
    keyword_map = {}
    for p in products:
        keyword_map[p.name] = f"/products/{p.slug}"
        # Add common variations
        if "pump" in p.name.lower():
            keyword_map[p.name.replace("Pump", "pumps")] = f"/products/{p.slug}"
            keyword_map[p.name.replace("pump", "pumps")] = f"/products/{p.slug}"
    for s in services:
        keyword_map[s.name] = f"/services/{s.slug}"
    for cat in categories:
        keyword_map[cat.name] = f"/products/category/{cat.slug}"
    for ind in industries:
        keyword_map[ind.name] = f"/industries/{ind.slug}"

    # Sort by keyword length descending
    sorted_keywords = sorted(keyword_map.keys(), key=len, reverse=True)

    # We track which URLs we have already linked to avoid multiple links to the same page
    linked_urls = set()

    def replace_in_text(text):
        nonlocal linked_urls
        # To avoid replacing inside words, we use regex with word boundaries.
        # We replace one keyword at a time.
        for kw in sorted_keywords:
            url = keyword_map[kw]
            if url in linked_urls:
                continue

            pattern = re.compile(rf'\b({re.escape(kw)})\b', re.IGNORECASE)
            match = pattern.search(text)
            if match:
                # Replace only the first occurrence in the entire article
                text = pattern.sub(f'<a href="{url}">\\1</a>', text, count=1)
                linked_urls.add(url)
        return text

    # Split HTML by tags to avoid replacing text inside tag attributes
    # e.g., <img alt="Centrifugal Pump"> or <a href="...">
    parts = re.split(r'(<[^>]+>)', html_content)
    in_anchor = False

    for i in range(len(parts)):
        part = parts[i]
        if i % 2 == 1:
            # This is an HTML tag
            tag_lower = part.lower()
            if tag_lower.startswith('<a ') or tag_lower == '<a>':
                in_anchor = True
            elif tag_lower == '</a>':
                in_anchor = False
        else:
            # This is plain text between tags
            if not in_anchor and part.strip():
                parts[i] = replace_in_text(part)

    return "".join(parts)


def external_authority_linking(html_content):
    """
    Scans HTML anchors and ensures any external links (not starting with / or zencoengineering.com)
    have target="_blank" and rel="noopener noreferrer" for safety and SEO compliance.
    """
    def replace_anchor(match):
        tag = match.group(0)
        # Check if it is an external link
        href_match = re.search(r'href=["\']([^"\']+)["\']', tag)
        if href_match:
            href = href_match.group(1)
            # If it doesn't start with '/' and doesn't contain zencoengineering.com or localhost, it's external
            if href.startswith('http') and 'zencoengineering.com' not in href and 'localhost' not in href:
                # Add target="_blank" if not present
                if 'target=' not in tag:
                    tag = tag.replace('<a ', '<a target="_blank" ')
                else:
                    tag = re.sub(r'target=["\']?[^"\'>\s]+["\']?', 'target="_blank"', tag)

                # Add rel="noopener noreferrer"
                if 'rel=' not in tag:
                    tag = tag.replace('<a ', '<a rel="noopener noreferrer" ')
                else:
                    tag = re.sub(r'rel=["\']?[^"\'>\s]+["\']?', 'rel="noopener noreferrer"', tag)
        return tag

    # Find all <a ...> tags
    return re.sub(r'<a\s+[^>]+>', replace_anchor, html_content)
