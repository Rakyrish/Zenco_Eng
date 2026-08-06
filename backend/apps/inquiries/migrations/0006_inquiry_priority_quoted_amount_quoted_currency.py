from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('inquiries', '0005_customer_followup_inquiry_assigned_to_and_more'),
    ]

    operations = [
        migrations.AddField(
            model_name='inquiry',
            name='priority',
            field=models.CharField(
                choices=[('low', 'Low'), ('normal', 'Normal'), ('high', 'High'), ('urgent', 'Urgent')],
                db_index=True,
                default='normal',
                max_length=10,
            ),
        ),
        migrations.AddField(
            model_name='inquiry',
            name='quoted_amount',
            field=models.DecimalField(blank=True, decimal_places=2, max_digits=12, null=True),
        ),
        migrations.AddField(
            model_name='inquiry',
            name='quoted_currency',
            field=models.CharField(default='KES', max_length=8),
        ),
    ]
