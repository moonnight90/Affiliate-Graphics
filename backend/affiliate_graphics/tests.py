from unittest.mock import patch

from django.core.files.uploadedfile import SimpleUploadedFile
from rest_framework import status
from rest_framework.test import APITestCase

from affiliate_graphics.models import AffiliateGraphic
from affiliate_graphics.services.matching import match_affiliate, parse_filename
from users.models import Affiliate, User


class MatchingServiceTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email="affiliate@example.com",
            password="secret123",
            role="affiliate",
        )
        self.affiliate = Affiliate.objects.create(
            user=self.user,
            name="Testing",
            coupon_code="JK390",
        )

    def test_parse_filename_detects_coupon_and_graphic_type(self):
        parsed = parse_filename("jk390_graphic.png")

        self.assertEqual(parsed["prefix"], "jk390")
        self.assertEqual(parsed["graphic_type"], "marketing_graphic")
        self.assertEqual(parsed["extension"], ".png")

    def test_match_affiliate_supports_coupon_code(self):
        affiliate, graphic_type, error = match_affiliate("jk390_banner.png")

        self.assertEqual(affiliate.id, self.affiliate.id)
        self.assertEqual(graphic_type, "banner")
        self.assertIsNone(error)


class AffiliateGraphicApiTests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_user(
            email="admin@example.com",
            password="secret123",
            role="admin",
        )
        self.affiliate_user = User.objects.create_user(
            email="affiliate@example.com",
            password="secret123",
            role="affiliate",
        )
        self.affiliate = Affiliate.objects.create(
            user=self.affiliate_user,
            name="Testing",
            coupon_code="JK390",
        )

    def test_admin_can_preview_matched_upload(self):
        self.client.force_authenticate(user=self.admin)
        file_obj = SimpleUploadedFile("jk390_banner.png", b"image-bytes", content_type="image/png")

        response = self.client.post("/api/affiliate-image/match/", {"files": [file_obj]}, format="multipart")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data[0]["status"], "matched")
        self.assertEqual(response.data[0]["affiliate_id"], self.affiliate.id)
        self.assertEqual(response.data[0]["graphic_type"], "banner")

    @patch("affiliate_graphics.views.generate_presigned_url")
    def test_affiliate_can_fetch_only_their_current_graphics(self, mock_generate_presigned_url):
        mock_generate_presigned_url.return_value = "https://example.com/file.png"
        AffiliateGraphic.objects.create(
            affiliate=self.affiliate,
            graphic_type="banner",
            s3_key="affiliates/1/1_banner.png",
            original_filename="jk390_banner.png",
            uploaded_by=self.admin,
            is_deleted=False,
        )
        other_user = User.objects.create_user(
            email="other@example.com",
            password="secret123",
            role="affiliate",
        )
        other_affiliate = Affiliate.objects.create(
            user=other_user,
            name="Other",
            coupon_code="OTHER1",
        )
        AffiliateGraphic.objects.create(
            affiliate=other_affiliate,
            graphic_type="banner",
            s3_key="affiliates/2/2_banner.png",
            original_filename="other_banner.png",
            uploaded_by=self.admin,
            is_deleted=False,
        )
        self.client.force_authenticate(user=self.affiliate_user)

        response = self.client.get("/api/affiliate-my-graphic/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["banner"]["filename"], "jk390_banner.png")
        self.assertIsNone(response.data["marketing_graphic"])

    @patch("affiliate_graphics.views.delete_file_from_s3")
    def test_delete_marks_graphic_as_deleted(self, mock_delete_file_from_s3):
        graphic = AffiliateGraphic.objects.create(
            affiliate=self.affiliate,
            graphic_type="banner",
            s3_key="affiliates/1/1_banner.png",
            original_filename="jk390_banner.png",
            uploaded_by=self.admin,
        )
        self.client.force_authenticate(user=self.admin)

        response = self.client.delete(f"/api/affiliate-image/{graphic.id}/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        graphic.refresh_from_db()
        self.assertTrue(graphic.is_deleted)
        self.assertIsNotNone(graphic.deleted_at)
