# Resource 1 Create S3 bucket
resource "aws_s3_bucket" "website" {
  bucket = var.bucket_name

  tags = {
    Name        = "Surabhi Dairy and Sweets Website"
    Environment = var.env
    Project     = var.project_name
  }
}

# Resource 2 Bucket Object Ownership Controls, disable ACLs manage using bucket policies.
resource "aws_s3_bucket_ownership_controls" "website" {
  bucket = aws_s3_bucket.website.id

  rule {
    object_ownership = "BucketOwnerEnforced"
  }
}
# Resource 3 - Allow public access through bucket policies
# while blocking public ACLs
resource "aws_s3_bucket_public_access_block" "website" {
  bucket = aws_s3_bucket.website.id

  block_public_acls       = true
  ignore_public_acls      = true
  block_public_policy     = false
  restrict_public_buckets = false
}
# Resource 4 Enable S3 Versioning to keep track of object versions.
resource "aws_s3_bucket_versioning" "website" {
  bucket = aws_s3_bucket.website.id

  versioning_configuration {
    status = "Enabled"
  }
}
# Resource 5 Create S3 Bucket Policy to allow access to Allow customers to read website files anonymously.
resource "aws_s3_bucket_policy" "website" {
  bucket = aws_s3_bucket.website.id

  depends_on = [
    aws_s3_bucket_public_access_block.website
  ]
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect    = "Allow"
        Principal = "*"
        Action    = "s3:GetObject"
        Resource  = "${aws_s3_bucket.website.arn}/*"
      }
    ]
  })
}
# Resource 5 — Static website configuration Enable S3 static website hosting and configure the default pages.

resource "aws_s3_bucket_website_configuration" "website" {
  bucket = aws_s3_bucket.website.id

  index_document {
    suffix = "index.html"
  }

  error_document {
    key = "error.html"
  }
}


locals {
  website_path = "${path.module}/../website"
}

resource "terraform_data" "upload_website" {

  triggers_replace = {
    bucket = aws_s3_bucket.website.id

    files = {
      for file in fileset(local.website_path, "**") :
      file => filemd5("${local.website_path}/${file}")
    }
  }

  depends_on = [
    aws_s3_bucket_versioning.website
  ]

  provisioner "local-exec" {
    command = "aws s3 sync ${local.website_path}/ s3://${aws_s3_bucket.website.id}/"
  }
}