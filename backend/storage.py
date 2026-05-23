"""
storage.py – AWS S3 helpers for Xenvue backend.

All configuration is read from environment variables (never hardcoded):
  AWS_ACCESS_KEY_ID      – IAM access key with S3 permissions
  AWS_SECRET_ACCESS_KEY  – Matching IAM secret key
  AWS_REGION             – e.g. ap-south-1
  S3_BUCKET_NAME         – Target S3 bucket name
"""

import os
import io
import boto3
from botocore.exceptions import ClientError


def _get_s3_client():
    """
    Build and return a boto3 S3 client from environment variables.

    Credentials are passed as explicit keyword arguments, which takes
    the highest precedence in boto3's credential chain — this intentionally
    prevents boto3 from falling back to ~/.aws/credentials, EC2 instance
    profiles, or any other ambient credential source.  Safe on Render and
    every other PaaS platform.
    """
    key_id     = os.environ.get("AWS_ACCESS_KEY_ID")
    secret_key = os.environ.get("AWS_SECRET_ACCESS_KEY")
    region     = os.environ.get("AWS_REGION", "ap-south-1")

    missing = [name for name, val in [
        ("AWS_ACCESS_KEY_ID",     key_id),
        ("AWS_SECRET_ACCESS_KEY", secret_key),
        ("AWS_REGION",            region),
    ] if not val]

    if missing:
        raise RuntimeError(
            f"Missing required AWS environment variable(s): {', '.join(missing)}"
        )

    return boto3.client(
        "s3",
        aws_access_key_id=key_id,
        aws_secret_access_key=secret_key,
        region_name=region,
    )


def upload_file_to_s3(file_obj, filename: str) -> str:
    """
    Upload a file-like object to S3.

    Parameters
    ----------
    file_obj : file-like object
        An open binary file or werkzeug FileStorage object.
    filename : str
        The desired object name inside the S3 bucket
        (e.g. "uploads/my_dataset.csv").

    Returns
    -------
    str
        The S3 object key that was used for the upload.

    Raises
    ------
    RuntimeError
        If S3_BUCKET_NAME env var is not set, or the upload fails.
    """
    bucket = os.environ.get("S3_BUCKET_NAME")
    if not bucket:
        raise RuntimeError("S3_BUCKET_NAME environment variable is not set.")

    s3 = _get_s3_client()
    key = f"uploads/{filename}"

    try:
        s3.upload_fileobj(file_obj, bucket, key)
    except ClientError as exc:
        raise RuntimeError(f"S3 upload failed for key '{key}': {exc}") from exc

    return key


def get_file_from_s3(key: str) -> io.BytesIO:
    """
    Download an object from S3 and return it as an in-memory BytesIO stream.

    Parameters
    ----------
    key : str
        The S3 object key to retrieve (e.g. "uploads/my_dataset.csv").

    Returns
    -------
    io.BytesIO
        A seeked-to-start BytesIO buffer containing the object's bytes.

    Raises
    ------
    RuntimeError
        If S3_BUCKET_NAME env var is not set, or the download fails.
    """
    bucket = os.environ.get("S3_BUCKET_NAME")
    if not bucket:
        raise RuntimeError("S3_BUCKET_NAME environment variable is not set.")

    s3 = _get_s3_client()
    buf = io.BytesIO()

    try:
        s3.download_fileobj(bucket, key, buf)
    except ClientError as exc:
        raise RuntimeError(f"S3 download failed for key '{key}': {exc}") from exc

    buf.seek(0)
    return buf
