from django.contrib import admin

from .models import Affiliate, User


@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ["id", "email", "role", "is_staff", "is_active"]
    search_fields = ["email", "first_name", "last_name"]


@admin.register(Affiliate)
class AffiliateAdmin(admin.ModelAdmin):
    list_display = ["id", "name", "coupon_code", "is_active"]
    search_fields = ["name", "coupon_code", "user__email"]
