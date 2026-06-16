from django.contrib.auth import get_user_model
from django.db import models
from django.utils import timezone

User = get_user_model()


class AffiliateGraphic(models.Model):
    GRAPHIC_TYPES = [
        ("banner", "Banner"),
        ("marketing_graphic", "Marketing Graphic"),
        ("other", "Other"),
    ]

    affiliate = models.ForeignKey(
        "users.Affiliate",
        on_delete=models.CASCADE,
        related_name="graphics",
    )
    graphic_type = models.CharField(max_length=32, choices=GRAPHIC_TYPES, default="other")
    s3_key = models.CharField(max_length=512)
    original_filename = models.CharField(max_length=255)
    file_size = models.PositiveIntegerField(null=True)
    content_type = models.CharField(max_length=100, default="image/jpeg")
    uploaded_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        related_name="uploaded_graphics",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    is_deleted = models.BooleanField(default=False)
    deleted_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "affiliate_graphics"
        ordering = ["-created_at"]

    def soft_delete(self):
        self.is_deleted = True
        self.deleted_at = timezone.now()
        self.save(update_fields=["is_deleted", "deleted_at"])
