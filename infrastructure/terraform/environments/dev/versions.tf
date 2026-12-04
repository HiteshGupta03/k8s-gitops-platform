
terraform {
  required_version = ">= 1.5.0"

  backend "s3" {
    bucket       = "k8s-capstone-tfstate-597692077614-ap-south-1"
    key          = "k8s-capstone/dev/terraform.tfstate"
    region       = "ap-south-1"
    encrypt      = true
    use_lockfile = true
  }

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.75.0"
    }
  }
}
