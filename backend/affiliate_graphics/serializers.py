from rest_framework import serializers

from .models import AffiliateGraphic
from .services.s3 import generate_presigned_url


class AffiliateGraphicSerializer(serializers.ModelSerializer):
    affiliate_name = serializers.CharField(source="affiliate.name", read_only=True)
    affiliate_email = serializers.CharField(source="affiliate.email", read_only=True)
    coupon_code = serializers.CharField(source="affiliate.coupon_code", read_only=True)
    preview_url = serializers.SerializerMethodField()

    class Meta:
        model = AffiliateGraphic
        fields = [
            "id",
            "affiliate",
            "affiliate_name",
            "affiliate_email",
            "coupon_code",
            "graphic_type",
            "s3_key",
            "original_filename",
            "file_size",
            "content_type",
            "created_at",
            "preview_url",
        ]

    def get_preview_url(self, obj):
        return generate_presigned_url(obj.s3_key)
