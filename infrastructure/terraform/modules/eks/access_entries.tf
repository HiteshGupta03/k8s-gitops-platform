variable "staging_developer_role_arn" {
  description = "IAM role ARN for staging developer access"
  type        = string
}

variable "production_readonly_role_arn" {
  description = "IAM role ARN for production read-only access"
  type        = string
}

resource "aws_eks_access_entry" "staging_developer" {
  cluster_name      = aws_eks_cluster.this.name
  principal_arn     = var.staging_developer_role_arn
  type              = "STANDARD"
  kubernetes_groups = ["mbeautycakes-staging-developers"]

  tags = {
    Project     = "k8s-capstone-project"
    Environment = "staging"
    ManagedBy   = "Terraform"
  }
}

resource "aws_eks_access_entry" "production_readonly" {
  cluster_name      = aws_eks_cluster.this.name
  principal_arn     = var.production_readonly_role_arn
  type              = "STANDARD"
  kubernetes_groups = ["mbeautycakes-production-readonly"]

  tags = {
    Project     = "k8s-capstone-project"
    Environment = "production"
    ManagedBy   = "Terraform"
  }
}
