import boto3
from django.conf import settings


def get_s3_client():
    return boto3.client(
        "s3",
        region_name=settings.AWS_S3_REGION_NAME,
        aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
        aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
    )


def build_s3_key(affiliate_id, filename):
    return f"{settings.AFFILIATE_GRAPHICS_S3_PREFIX}/{affiliate_id}/{filename}"


def upload_file_to_s3(file_obj, s3_key, content_type):
    client = get_s3_client()
    client.upload_fileobj(
        file_obj,
        settings.AWS_STORAGE_BUCKET_NAME,
        s3_key,
        ExtraArgs={"ContentType": content_type},
    )
    return s3_key


def delete_file_from_s3(s3_key):
    client = get_s3_client()
    client.delete_object(Bucket=settings.AWS_STORAGE_BUCKET_NAME, Key=s3_key)


def generate_presigned_url(s3_key, expiry=None, filename=None):
    if not settings.AWS_STORAGE_BUCKET_NAME:
        return ""
    client = get_s3_client()
    params = {"Bucket": settings.AWS_STORAGE_BUCKET_NAME, "Key": s3_key}

    if filename:
        params["ResponseContentDisposition"] = f'attachment; filename="{filename}"'
    

    return client.generate_presigned_url(
        "get_object",
        Params=params,
        ExpiresIn=expiry or settings.AFFILIATE_GRAPHICS_PRESIGN_EXPIRY,
    )
