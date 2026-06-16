import json

from django.conf import settings
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import AffiliateGraphic
from .permissions import CanManageAffiliateGraphics, CanViewAffiliateGraphics
from .serializers import AffiliateGraphicSerializer
from .services.matching import build_saved_filename, match_affiliate, parse_filename
from .services.s3 import build_s3_key, delete_file_from_s3, generate_presigned_url, upload_file_to_s3

ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/png", "image/gif", "image/webp"}
MAX_SIZE = settings.AFFILIATE_GRAPHICS_MAX_FILE_SIZE


def error_row(filename, error):
    return {
        "filename": filename,
        "status": "unmatched",
        "error": error,
        "affiliate_id": None,
        "affiliate_name": None,
        "affiliate_email": None,
        "coupon_code": None,
        "graphic_type": "other",
    }


class AffiliateGraphicMatchView(APIView):
    permission_classes = [CanManageAffiliateGraphics]

    def post(self, request):
        files = request.FILES.getlist("files")
        if not files:
            return Response({"detail": "No files provided."}, status=status.HTTP_400_BAD_REQUEST)

        results = []
        for file_obj in files:
            if file_obj.content_type not in ALLOWED_CONTENT_TYPES:
                results.append(error_row(file_obj.name, f"Invalid type: {file_obj.content_type}"))
                continue
            if file_obj.size > MAX_SIZE:
                results.append(error_row(file_obj.name, "File exceeds 5 MB limit."))
                continue

            affiliate, graphic_type, error = match_affiliate(file_obj.name)
            results.append(
                {
                    "filename": file_obj.name,
                    "status": "matched" if affiliate else "unmatched",
                    "error": error,
                    "affiliate_id": affiliate.id if affiliate else None,
                    "affiliate_name": affiliate.name if affiliate else None,
                    "affiliate_email": affiliate.email if affiliate else None,
                    "coupon_code": affiliate.coupon_code if affiliate else None,
                    "graphic_type": graphic_type,
                }
            )

        return Response(results)


class AffiliateGraphicBulkSaveView(APIView):
    permission_classes = [CanManageAffiliateGraphics]

    def get(self, request):
        graphics = AffiliateGraphic.objects.filter(is_deleted=False).select_related(
            "affiliate",
            "affiliate__user",
        )
        serializer = AffiliateGraphicSerializer(graphics, many=True)
        return Response(serializer.data)

    def post(self, request):
        files_map = {file_obj.name: file_obj for file_obj in request.FILES.getlist("files")}
        try:
            items = json.loads(request.data.get("items", "[]"))
        except json.JSONDecodeError:
            return Response({"detail": "Invalid items JSON."}, status=status.HTTP_400_BAD_REQUEST)

        saved = []
        errors = []

        for item in items:
            affiliate_id = item.get("affiliate_id")
            graphic_type = item.get("graphic_type", "other")
            original_filename = item.get("original_filename", "")
            file_obj = files_map.get(original_filename)

            if not affiliate_id:
                errors.append({"filename": original_filename, "error": "Affiliate is required."})
                continue

            if not file_obj:
                errors.append({"filename": original_filename, "error": "File missing from upload."})
                continue

            parsed = parse_filename(original_filename)
            final_filename = build_saved_filename(affiliate_id, graphic_type, parsed["extension"])
            s3_key = build_s3_key(affiliate_id, final_filename)

            try:
                upload_file_to_s3(file_obj, s3_key, file_obj.content_type)
            except Exception as exc:
                errors.append({"filename": original_filename, "error": f"S3 error: {exc}"})
                continue

            graphic = AffiliateGraphic.objects.create(
                affiliate_id=affiliate_id,
                graphic_type=graphic_type,
                s3_key=s3_key,
                original_filename=original_filename,
                file_size=file_obj.size,
                content_type=file_obj.content_type,
                uploaded_by=request.user,
            )
            saved.append(AffiliateGraphicSerializer(graphic).data)

        response_status = status.HTTP_201_CREATED if saved else status.HTTP_400_BAD_REQUEST
        return Response({"saved": saved, "errors": errors}, status=response_status)


class AffiliateGraphicDeleteView(APIView):
    permission_classes = [CanManageAffiliateGraphics]

    def delete(self, request, graphic_id):
        try:
            graphic = AffiliateGraphic.objects.get(id=graphic_id, is_deleted=False)
        except AffiliateGraphic.DoesNotExist:
            return Response({"detail": "Not found."}, status=status.HTTP_404_NOT_FOUND)

        try:
            delete_file_from_s3(graphic.s3_key)
        except Exception as exc:
            return Response({"detail": f"S3 deletion failed: {exc}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        graphic.soft_delete()
        return Response({"detail": "Graphic deleted."})


class AffiliateMyGraphicView(APIView):
    permission_classes = [CanViewAffiliateGraphics]

    def get(self, request):
        graphics = AffiliateGraphic.objects.filter(
            affiliate=request.user.affiliate,
            is_deleted=False,
        )
        result = {}
        for graphic_type in ["banner", "marketing_graphic"]:
            graphic = graphics.filter(graphic_type=graphic_type).first()
            if graphic:
                result[graphic_type] = {
                    "id": graphic.id,
                    "url": generate_presigned_url(graphic.s3_key),
                    "filename": graphic.original_filename,
                    "created_at": graphic.created_at,
                }
            else:
                result[graphic_type] = None
        return Response(result)


class AffiliateMyGraphicDownloadView(APIView):
    permission_classes = [CanViewAffiliateGraphics]

    def get(self, request):
        raw_ids = request.query_params.get("ids", "")
        try:
            ids = [int(item) for item in raw_ids.split(",") if item.strip()]
        except ValueError:
            return Response({"detail": "Invalid IDs."}, status=status.HTTP_400_BAD_REQUEST)

        graphics = AffiliateGraphic.objects.filter(
            id__in=ids,
            affiliate=request.user.affiliate,
            is_deleted=False,
        )

        data = []
        for graphic in graphics:
            data.append(
                {
                    "id": graphic.id,
                    "filename": graphic.original_filename,
                    "download_url": generate_presigned_url(graphic.s3_key, filename=graphic.original_filename),
                }
            )
        return Response(data)
