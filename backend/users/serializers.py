from django.contrib.auth import get_user_model
from rest_framework import serializers

from .models import Affiliate

User = get_user_model()


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    coupon_code = serializers.CharField(write_only=True)
    affiliate_name = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = [
            "email",
            "password",
            "first_name",
            "last_name",
            "coupon_code",
            "affiliate_name",
        ]

    def validate_coupon_code(self, value):
        normalized = value.strip().upper()
        if Affiliate.objects.filter(coupon_code__iexact=normalized).exists():
            raise serializers.ValidationError("Coupon code already taken.")
        return normalized

    def create(self, validated_data):
        coupon_code = validated_data.pop("coupon_code")
        affiliate_name = validated_data.pop("affiliate_name")
        validated_data["role"] = "affiliate"
        user = User.objects.create_user(**validated_data)
        Affiliate.objects.create(
            user=user,
            name=affiliate_name,
            coupon_code=coupon_code,
        )
        return user


class AffiliateProfileSerializer(serializers.ModelSerializer):
    email = serializers.EmailField(source="user.email", read_only=True)
    first_name = serializers.CharField(source="user.first_name")
    last_name = serializers.CharField(source="user.last_name")

    class Meta:
        model = Affiliate
        fields = [
            "id",
            "email",
            "first_name",
            "last_name",
            "name",
            "coupon_code",
            "website",
            "bio",
            "phone",
            "country",
            "is_active",
            "joined_at",
        ]
        read_only_fields = ["id", "coupon_code", "is_active", "joined_at"]
