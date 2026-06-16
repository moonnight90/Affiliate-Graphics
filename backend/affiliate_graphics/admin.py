from django.contrib import admin

from .models import AffiliateGraphic


@admin.register(AffiliateGraphic)
class AffiliateGraphicAdmin(admin.ModelAdmin):
    list_display = ["id", "affiliate", "graphic_type", "original_filename", "created_at", "is_deleted", "deleted_at"]
    search_fields = ["original_filename", "affiliate__name", "affiliate__coupon_code", "affiliate__user__email"]
