# Surabhi — S3 Static Website Hosting

## Objective
Host the Surabhi Dairy & Sweets static website on Amazon S3 using Terraform. Start locally, then extend to automated deployment using GitHub Actions.

## Architecture
Browser → S3 Website Endpoint → HTML, CSS, JavaScript and images

## Prerequisites
- Terraform and AWS CLI
- Python 3 (optional, for local website testing)
- AWS account and authorized credentials (required later for deployment)

## Project Structure

```text
surabhi-project/
├── infra/
│   ├── versions.tf
│   ├── main.tf
│   ├── variables.tf
│   └── outputs.tf
├── website/
│   ├── index.html
│   ├── error.html
│   ├── styles.css
│   ├── app.js
│   ├── config.js
│   └── assets/
└── .gitignore
```

## S3 Setup — Manual to Terraform

| Step | Terraform resource | Purpose |
|---|---|---|
| Create bucket | `aws_s3_bucket` | Store website files |
| Object ownership | `aws_s3_bucket_ownership_controls` | Disable ACLs |
| Public access | `aws_s3_bucket_public_access_block` | Permit public bucket policy |
| Bucket policy | `aws_s3_bucket_policy` | Allow public `s3:GetObject` |
| Static hosting | `aws_s3_bucket_website_configuration` | Configure index.html and error.html |
| Website URL | `output` | Display bucket name and endpoint |

Region: `ap-south-1`. Bucket name must be globally unique. Keep ACL-based public access blocked; account-level public access settings must permit the bucket policy.

## Local Terraform Validation

```bash
cd infra
terraform fmt
terraform init
terraform validate
```

- `fmt`: format Terraform code.
- `init`: initialize and download provider dependencies.
- `validate`: check configuration validity without creating AWS resources.

Expected: `Success! The configuration is valid.`

## Local Website Test

From the project root:

```bash
cd website
python3 -m http.server 8080
```

Open http://localhost:8080.

## Important Notes
- Local Terraform state for now; do not commit state files, credentials or `.terraform/`.
- Commit `.terraform.lock.hcl` to Git.
- Never upload secrets or Terraform files to the public website bucket.
- Direct S3 website hosting is HTTP-only. Use private S3 + CloudFront for production HTTPS.

## Next Steps
1. Configure authorized AWS credentials and verify identity.
2. Run `terraform plan` and `terraform apply`.
3. Upload website files with `aws s3 sync` and test the endpoint.
4. Introduce S3 remote state and locking, GitHub OIDC and CI/CD.
5. Extend to CloudFront, custom domain and dynamic features.

**Current stage:** local Terraform setup and validation; AWS deployment is not yet confirmed.
