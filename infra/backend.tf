terraform {
  backend "s3" {
    bucket       = "surabhi-terraform-state-001"
    key          = "dev/terraform.tfstate"
    region       = "us-east-1"
    encrypt      = true
    use_lockfile = true
  }
}