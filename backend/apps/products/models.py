"""
Products & Categories models for Zenco Systems Ltd – Engineering Division
"""
from django.core.exceptions import ValidationError
from django.db import models
from django.utils.text import slugify
import uuid

from .naming import derive_display_name, derive_seo_title, find_duplicate_product, generate_slug_base, is_valid_slug


class Category(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    parent = models.ForeignKey(
        'self', on_delete=models.SET_NULL, null=True, blank=True,
        related_name='subcategories'
    )
    name = models.CharField(max_length=150, unique=True)
    slug = models.SlugField(max_length=170, unique=True, blank=True)
    description = models.TextField(blank=True)
    icon = models.CharField(max_length=100, blank=True, help_text="Lucide icon name")
    image = models.ImageField(upload_to='categories/', blank=True, null=True)
    sort_order = models.PositiveIntegerField(default=0)
    seo_title = models.CharField(max_length=70, blank=True)
    seo_description = models.CharField(max_length=160, blank=True)
    is_active = models.BooleanField(default=True)
    is_deleted = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name_plural = 'Categories'
        ordering = ['sort_order', 'name']

    def __str__(self):
        if self.parent:
            return f"{self.parent.name} > {self.name}"
        return self.name

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    @property
    def product_count(self):
        return self.products.filter(is_active=True, is_deleted=False).count()


class Supplier(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255, unique=True)
    contact_name = models.CharField(max_length=150, blank=True)
    email = models.EmailField(blank=True)
    phone = models.CharField(max_length=50, blank=True)
    address = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


class Product(models.Model):
    AVAILABILITY_CHOICES = [
        ('in_stock', 'In Stock'),
        ('limited', 'Limited Stock'),
        ('out_of_stock', 'Out of Stock'),
        ('on_order', 'Available on Order'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    category = models.ForeignKey(
        Category, on_delete=models.SET_NULL, null=True,
        related_name='products'
    )
    name = models.CharField(max_length=255)
    display_name = models.CharField(max_length=255, blank=True,
        help_text='Clean product name for H1/cards/breadcrumbs/WhatsApp (no geo-keyphrase). '
                  'Auto-derived from name if left blank — set manually to override.')
    slug = models.SlugField(max_length=280, unique=True, blank=True)
    short_description = models.CharField(max_length=700, blank=True)
    description = models.TextField()
    overview = models.TextField(blank=True,
        help_text='350-450 word buying-guidance section (usage, packaging, selection '
                  'guidance, regional availability, quotation CTA) — replaces the old '
                  'templated "Available Across..." block on the product page.')
    specifications = models.JSONField(default=dict, blank=True,
        help_text='{"CAS Number": "64-17-5", "Purity": "99.5%", ...}')
    applications = models.JSONField(default=list, blank=True,
        help_text='["Cleaning", "Industrial solvent", ...]')
    image = models.ImageField(upload_to='products/', blank=True, null=True)
    gallery = models.JSONField(default=list, blank=True,
        help_text='List of additional image URLs')
    datasheet = models.FileField(upload_to='datasheets/', blank=True, null=True,
        help_text='Product technical datasheet PDF')
    packaging = models.CharField(max_length=255, blank=True)
    price_per_unit = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    price_currency = models.CharField(max_length=8, default='KES')
    stock_quantity = models.PositiveIntegerField(default=0)
    reorder_level = models.PositiveIntegerField(default=0)
    unit = models.CharField(max_length=50, default='units')
    sku = models.CharField(max_length=80, blank=True)
    
    # Supplier assignment
    supplier = models.ForeignKey(
        Supplier, on_delete=models.SET_NULL, null=True, blank=True,
        related_name='products'
    )
    supplier_name = models.CharField(max_length=180, blank=True, help_text="Legacy/backup supplier name")
    
    cost_per_unit = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    last_restocked = models.DateTimeField(null=True, blank=True)
    availability = models.CharField(
        max_length=20, choices=AVAILABILITY_CHOICES, default='in_stock'
    )
    status = models.CharField(
        max_length=20,
        choices=[('published', 'Published'), ('draft', 'Draft'), ('archived', 'Archived')],
        default='published',
    )
    is_featured = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    is_deleted = models.BooleanField(default=False)
    sort_order = models.PositiveIntegerField(default=0)

    # SEO
    seo_title = models.CharField(max_length=70, blank=True)
    seo_description = models.CharField(max_length=160, blank=True)
    schema_data = models.JSONField(default=dict, blank=True,
        help_text='Additional schema.org structured data overrides')

    # Geography
    regions_available = models.JSONField(
        default=list, blank=True,
        help_text='["Kenya", "Uganda", "Tanzania", "East Africa"]'
    )

    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['sort_order', 'name']
        indexes = [
            models.Index(fields=['slug']),
            models.Index(fields=['is_featured', 'is_active', 'is_deleted']),
            models.Index(fields=['category']),
        ]

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        skip_duplicate_check = kwargs.pop('skip_duplicate_check', False)
        # Defense-in-depth for the AI generator's duplicate-check instruction (Phase 6) —
        # holds even if the LLM or an admin form ignores it. Only applies on creation;
        # editing an existing row obviously matches itself and must not self-block.
        if self._state.adding and not skip_duplicate_check:
            duplicate = find_duplicate_product(self.name, exclude_pk=self.pk)
            if duplicate:
                raise ValidationError(
                    f"A product matching '{self.name}' already exists "
                    f"('{duplicate.name}', slug: {duplicate.slug}, id: {duplicate.id}). "
                    f"Update that product instead of creating a duplicate. If this is "
                    f"deliberate, save with skip_duplicate_check=True."
                )
        # Validate (not just fill) the slug — an admin form or the AI's own slug
        # suggestion can supply a non-blank but malformed value, so blank-only
        # generation isn't enough to keep the doorway/concatenation bugs out.
        if not self.slug or not is_valid_slug(self.slug):
            base_slug = generate_slug_base(self.name)
            slug = base_slug
            counter = 1
            while Product.objects.filter(slug=slug).exclude(pk=self.pk).exists():
                slug = f"{base_slug}-{counter}"
                counter += 1
            self.slug = slug
        if not self.display_name:
            self.display_name = derive_display_name(self.name, self.schema_data)
        if not self.seo_title:
            self.seo_title = derive_seo_title(self.name)
        if not self.seo_description:
            apps_str = ""
            if isinstance(self.applications, list) and self.applications:
                apps_str = f" Used for {', '.join(self.applications[:2])}."
            desc = self.short_description or self.description or ""
            self.seo_description = f"Buy {self.name} from Zenco Systems Ltd.{apps_str} {desc}".replace("  ", " ")[:160]
        if not isinstance(self.schema_data, dict):
            self.schema_data = {}
        if 'seo_keywords' not in self.schema_data:
            keywords = [self.name.lower()]
            if self.category:
                keywords.append(self.category.name.lower())
            keywords.extend(["industrial equipment", "kenya supplier", "east africa"])
            self.schema_data['seo_keywords'] = keywords
        super().save(*args, **kwargs)

    @property
    def related_products(self):
        return Product.objects.filter(
            category=self.category, is_active=True, is_deleted=False, status='published'
        ).exclude(pk=self.pk)[:4]

    @property
    def is_low_stock(self):
        return self.stock_quantity <= self.reorder_level


class StockMovement(models.Model):
    MOVEMENT_TYPES = [
        ('restock', 'Restock / Inbound'),
        ('sale', 'Sale / Outbound'),
        ('adjustment', 'Manual Adjustment'),
        ('return', 'Customer Return'),
        ('damaged', 'Damaged / Write-off'),
    ]
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='stock_movements')
    quantity = models.IntegerField(help_text='Positive for inbound, negative for outbound')
    movement_type = models.CharField(max_length=20, choices=MOVEMENT_TYPES)
    reference = models.CharField(max_length=255, blank=True, help_text='Invoice #, Order #, or Reason')
    notes = models.TextField(blank=True)
    user = models.ForeignKey(
        'accounts.ZencoUser', on_delete=models.SET_NULL, null=True, blank=True,
        related_name='stock_movements'
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.product.name} ({self.quantity}) - {self.movement_type}"
