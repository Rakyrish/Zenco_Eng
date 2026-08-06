from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('operations', '0003_apirequestlog_faqentry_loginattempt_mediafile_and_more'),
    ]

    operations = [
        migrations.AlterField(
            model_name='performancesnapshot',
            name='performance_score',
            field=models.PositiveSmallIntegerField(blank=True, null=True),
        ),
        migrations.AlterField(
            model_name='performancesnapshot',
            name='accessibility_score',
            field=models.PositiveSmallIntegerField(blank=True, null=True),
        ),
        migrations.AlterField(
            model_name='performancesnapshot',
            name='best_practices_score',
            field=models.PositiveSmallIntegerField(blank=True, null=True),
        ),
        migrations.AlterField(
            model_name='performancesnapshot',
            name='largest_contentful_paint',
            field=models.FloatField(blank=True, null=True),
        ),
        migrations.AlterField(
            model_name='performancesnapshot',
            name='first_contentful_paint',
            field=models.FloatField(blank=True, null=True),
        ),
        migrations.AlterField(
            model_name='performancesnapshot',
            name='interaction_to_next_paint',
            field=models.FloatField(blank=True, null=True),
        ),
        migrations.AlterField(
            model_name='performancesnapshot',
            name='cumulative_layout_shift',
            field=models.FloatField(blank=True, null=True),
        ),
        migrations.AlterField(
            model_name='performancesnapshot',
            name='server_response_time',
            field=models.FloatField(blank=True, null=True),
        ),
        migrations.AlterField(
            model_name='performancesnapshot',
            name='image_optimization_status',
            field=models.CharField(blank=True, max_length=80, null=True),
        ),
        migrations.AlterField(
            model_name='performancesnapshot',
            name='caching_status',
            field=models.CharField(blank=True, max_length=80, null=True),
        ),
    ]
