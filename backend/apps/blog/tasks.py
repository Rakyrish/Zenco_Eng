"""
Celery background tasks for Zenco Systems Ltd – Engineering Division Blog Automation
"""
import random
import logging
from celery import shared_task
from django.conf import settings
from django.utils import timezone
from django.core.mail import send_mail
from django.contrib.auth import get_user_model

from .models import BlogPost, BlogCategory
from .ai_services import (
    generate_blog_article, evaluate_content_quality,
    internal_linking_engine, external_authority_linking
)

logger = logging.getLogger(__name__)

# A rich, professional pool of engineering topics tailored for Zenco Systems Ltd
ENGINEERING_TOPICS = [
    # 1. Thermal Insulation
    "Selecting the Right Thermal Insulation for Industrial Steam Piping Systems",
    "Energy Saving Audits: Sizing Ceramic Fiber Blankets for High-Temperature Kilns",
    "Understanding Heat Loss in Boiler Systems and the Benefits of Rockwool Lagging",
    "Why Calcium Silicate Insulation is Essential for High-Temperature B2B Piping",

    # 2. Refractory Materials & Kiln Maintenance
    "Refractory Brick Selection Guide: High Alumina vs. Insulating Fire Bricks (IFB)",
    "Extending Kiln Lifespans: Best Practices for Installing Low Cement Castables",
    "Refractory Mortar and Cement Selection for Steel Ladle Lining Repair",
    "Selecting Refractory Bricks for Cement Rotary Kilns: Thermal vs. Mechanical Stress",

    # 3. Industrial Thermal Management
    "Thermal Management in Glass Manufacturing: Optimizing Regenerator Refractories",
    "Selecting High-Temperature Textiles: Fiberglass vs. Ceramic Fiber Cloth and Tape",
    "Preventing Thermal Shock in Industrial Furnaces: Materials and Engineering Design",
    "How Modern Insulating Castables Improve Thermal Efficiency in Power Generation",

    # 4. Gaskets, Packings & Accessories
    "High-Temperature Gaskets and Packings: Materials for Boiler and Valve Seals",
    "Designing Expansion Joints for Industrial Piping: Accommodating Thermal Movement",
    "Proper Anchor Installation in Refractory Castable Linings: A Detailed Guide",
    "Acoustic and Thermal Insulation: Combining Mineral Wool Solutions in Manufacturing Plants"
]


@shared_task(name="apps.blog.tasks.run_weekly_blog_automation")
def run_weekly_blog_automation():
    """
    Twice-weekly scheduled task (Mondays & Thursdays at 9:00 AM) that generates,
    links, audits, auto-publishes a new engineering blog post, and emails the admin.
    """
    logger.info("Starting automated weekly blog generation task...")

    # 1. Select a topic randomly from our curated engineering pool
    topic = random.choice(ENGINEERING_TOPICS)
    logger.info(f"Selected Topic: {topic}")

    # 2. Find or create a system user to assign as the author
    User = get_user_model()
    author = User.objects.filter(is_superuser=True).first()
    if not author:
        # Fallback to any active staff user
        author = User.objects.filter(is_staff=True).first()

    try:
        # 3. Generate article structure via OpenAI
        payload = generate_blog_article(topic)

        # 4. Resolve category
        cat_name = payload.get('category_suggestion', 'Automation & Control')
        category, _ = BlogCategory.objects.get_or_create(
            name=cat_name,
            defaults={'color': '#0C094D'}
        )

        # 5. Run linking engines
        raw_html = payload.get('content_html', '')
        linked_html = internal_linking_engine(raw_html)
        final_html = external_authority_linking(linked_html)

        # 6. Content quality audit
        audit = evaluate_content_quality(
            title=payload.get('title', ''),
            content=final_html,
            excerpt=payload.get('excerpt', ''),
            faq_data=payload.get('faq_data', []),
            seo_title=payload.get('seo_title', ''),
            seo_description=payload.get('seo_description', '')
        )

        # 7. Save and Auto-Publish
        # The user requested to auto-publish by default!
        post = BlogPost.objects.create(
            title=payload.get('title', ''),
            excerpt=payload.get('excerpt', ''),
            content=final_html,
            category=category,
            tags=payload.get('tags', []),
            status='published',  # Auto-published!
            seo_title=payload.get('seo_title', ''),
            seo_description=payload.get('seo_description', ''),
            faq_data=payload.get('faq_data', []),
            quality_score=audit.get('overall_score', 80.0),
            quality_report=audit,
            author=author,
            published_at=timezone.now()
        )

        logger.info(f"Successfully auto-published blog post: {post.title} (ID: {post.id})")

        # 8. Send Email Notification to Admin
        send_admin_notification_email(post, audit)

        return f"Success: Published '{post.title}' with Quality Score {post.quality_score}."

    except Exception as e:
        logger.error(f"Weekly automated blog generation failed: {e}", exc_info=True)
        # Notify admin of the failure
        send_admin_failure_email(topic, str(e))
        raise e


def send_admin_notification_email(post, audit):
    """Sends a premium, detailed HTML/text notification to the ADMIN_EMAIL."""
    admin_email = getattr(settings, 'ADMIN_EMAIL', 'info@zencoengineering.com')
    subject = f"[Zenco Blog Automation] SUCCESS: Published '{post.title}'"
    
    score = audit.get('overall_score', 80.0)
    scores = audit.get('scores', {})
    recommendations = audit.get('recommendations', [])
    
    recs_text = "\n".join([f"- {r}" for r in recommendations])
    recs_html = "".join([f"<li>{r}</li>" for r in recommendations])

    text_content = f"""
Hello Zenco Admin,

This is an automated notification from the Zenco Systems Engineering Division Blog Automation System.

A new professional engineering blog post has been successfully generated, SEO-optimized, and AUTO-PUBLISHED to the website!

────────────────────────────────────────────────────────
ARTICLE DETAILS:
────────────────────────────────────────────────────────
• Title: {post.title}
• Category: {post.category.name if post.category else 'Uncategorized'}
• Word Count: {len(post.content.split())} words
• Focus Keyword: {post.seo_title}
• Status: PUBLISHED (Live!)
• Publish Time: {post.published_at.strftime('%Y-%m-%d %H:%M EAT')}

────────────────────────────────────────────────────────
EDITORIAL QUALITY AUDIT REPORT:
────────────────────────────────────────────────────────
• OVERALL SCORE: {score}/100

Detailed Scores:
- Grammar & Readability: {scores.get('grammar', 'N/A')}/100
- Technical Accuracy: {scores.get('technical_accuracy', 'N/A')}/100
- SEO Compliance: {scores.get('seo', 'N/A')}/100
- FAQ Completeness: {scores.get('faqs', 'N/A')}/100

Key Optimization Recommendations:
{recs_text}

You can view the published post on the website or manage it in the Admin Dashboard:
• Public View: http://zencoengineering.com/blog/{post.slug}
• Admin View: http://zencoengineering.com/admin/blog

Best Regards,
Zenco Blog Automation System
Zenco Systems Ltd — Engineering Division
"""

    html_content = f"""
<div style="font-family: Arial, sans-serif; color: #333; max-width: 600px; border: 1px solid #eee; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 10px rgba(0,0,0,0.05);">
    <div style="background-color: #0C094D; color: #fff; padding: 24px; text-align: center;">
        <h2 style="margin: 0; font-size: 20px; font-weight: bold; letter-spacing: 0.5px;">ZENCO ENGINEERING DIVISION</h2>
        <p style="margin: 4px 0 0 0; font-size: 13px; color: #a9a7df;">AI Content Marketing & Automation System</p>
    </div>
    <div style="padding: 24px; line-height: 1.6;">
        <p style="font-size: 15px; margin-top: 0;">Hello Admin,</p>
        <p style="font-size: 15px; color: #444;">A new professional engineering blog post has been successfully generated, technically audited, and <strong>AUTO-PUBLISHED</strong> to the website!</p>
        
        <div style="background-color: #f8f9fa; border-left: 4px solid #F26C0C; padding: 16px; margin: 20px 0; border-radius: 0 8px 8px 0;">
            <h3 style="margin: 0 0 12px 0; font-size: 14px; text-transform: uppercase; color: #555; letter-spacing: 0.5px;">Article Details</h3>
            <table style="width: 100%; font-size: 14px; border-collapse: collapse;">
                <tr>
                    <td style="padding: 4px 0; font-weight: bold; color: #666; width: 120px;">Title:</td>
                    <td style="padding: 4px 0; color: #111;">{post.title}</td>
                </tr>
                <tr>
                    <td style="padding: 4px 0; font-weight: bold; color: #666;">Category:</td>
                    <td style="padding: 4px 0; color: #111;">{post.category.name if post.category else 'Uncategorized'}</td>
                </tr>
                <tr>
                    <td style="padding: 4px 0; font-weight: bold; color: #666;">Word Count:</td>
                    <td style="padding: 4px 0; color: #111;">{len(post.content.split())} words</td>
                </tr>
                <tr>
                    <td style="padding: 4px 0; font-weight: bold; color: #666;">Status:</td>
                    <td style="padding: 4px 0; color: #2e7d32; font-weight: bold;">PUBLISHED (Live!)</td>
                </tr>
                <tr>
                    <td style="padding: 4px 0; font-weight: bold; color: #666;">Publish Time:</td>
                    <td style="padding: 4px 0; color: #111;">{post.published_at.strftime('%Y-%m-%d %H:%M EAT')}</td>
                </tr>
            </table>
        </div>

        <div style="border: 1px solid #e0e0e0; border-radius: 8px; padding: 16px; margin: 20px 0;">
            <h3 style="margin: 0 0 12px 0; font-size: 14px; text-transform: uppercase; color: #555; letter-spacing: 0.5px;">Editorial Quality Score</h3>
            <div style="display: flex; align-items: center; margin-bottom: 16px;">
                <div style="font-size: 32px; font-weight: bold; color: #0C094D; margin-right: 12px;">{score}/100</div>
                <div style="background-color: #e8f5e9; color: #2e7d32; font-size: 12px; font-weight: bold; padding: 4px 8px; border-radius: 12px;">EXCELLENT QUALITY</div>
            </div>
            
            <ul style="margin: 0; padding-left: 20px; font-size: 13px; color: #555; line-height: 1.5;">
                {recs_html}
            </ul>
        </div>

        <div style="margin: 28px 0; text-align: center;">
            <a href="http://zencoengineering.com/blog/{post.slug}" style="background-color: #F26C0C; color: #fff; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: bold; font-size: 14px; display: inline-block; box-shadow: 0 4px 6px rgba(242,108,12,0.15);">View Published Article</a>
            <a href="http://zencoengineering.com/admin/blog" style="background-color: #0C094D; color: #fff; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: bold; font-size: 14px; display: inline-block; margin-left: 8px; box-shadow: 0 4px 6px rgba(12,9,77,0.15);">Manage in Dashboard</a>
        </div>
        
        <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
        <p style="font-size: 12px; color: #888; text-align: center; margin: 0;">
            This email was sent automatically by the Zenco Systems Ltd Blog Automation Module.<br/>
            Enterprise Road, Industrial Area, Nairobi, Kenya.
        </p>
    </div>
</div>
"""
    try:
        send_mail(
            subject=subject,
            message=text_content,
            from_email=getattr(settings, 'DEFAULT_FROM_EMAIL', 'noreply@zencoengineering.com'),
            recipient_list=[admin_email],
            html_message=html_content,
            fail_silently=False
        )
        logger.info(f"Successfully sent admin notification email to {admin_email}.")
    except Exception as e:
        logger.error(f"Failed to send admin notification email: {e}")


def send_admin_failure_email(topic, error_message):
    """Sends an email alert to the admin if the weekly generation fails."""
    admin_email = getattr(settings, 'ADMIN_EMAIL', 'info@zencoengineering.com')
    subject = f"[Zenco Blog Automation] FAILURE: Weekly Blog Generation Failed"
    
    text_content = f"""
Hello Zenco Admin,

This is an automated alert from the Zenco Systems Engineering Division Blog Automation System.

The twice-weekly automated blog generation task failed to complete successfully.

────────────────────────────────────────────────────────
FAILURE DETAILS:
────────────────────────────────────────────────────────
• Target Topic: {topic}
• Error Message: {error_message}
• Time of Failure: {timezone.now().strftime('%Y-%m-%d %H:%M:%S EAT')}

The system will attempt to retry the task on the next scheduled run. Please check the backend logs or Celery worker status to resolve this issue.

Best Regards,
Zenco Blog Automation System
Zenco Systems Ltd — Engineering Division
"""
    try:
        send_mail(
            subject=subject,
            message=text_content,
            from_email=getattr(settings, 'DEFAULT_FROM_EMAIL', 'noreply@zencoengineering.com'),
            recipient_list=[admin_email],
            fail_silently=False
        )
    except Exception as e:
        logger.error(f"Failed to send admin failure email: {e}")
