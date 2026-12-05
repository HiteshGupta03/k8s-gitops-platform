variable "access_trusted_principal_arn" {
  description = "IAM principal allowed to assume the restricted EKS access roles"
  type        = string
}

data "aws_iam_policy_document" "eks_access_role_trust" {
  statement {
    effect  = "Allow"
    actions = ["sts:AssumeRole"]

    principals {
      type        = "AWS"
      identifiers = [var.access_trusted_principal_arn]
    }
  }
}

resource "aws_iam_role" "staging_developer" {
  name                 = "k8s-capstone-staging-developer"
  description          = "Restricted EKS staging developer access"
  assume_role_policy   = data.aws_iam_policy_document.eks_access_role_trust.json
  max_session_duration = 3600

  tags = {
    Project     = "k8s-capstone-project"
    Environment = "staging"
    ManagedBy   = "Terraform"
  }
}

resource "aws_iam_role" "production_readonly" {
  name                 = "k8s-capstone-production-readonly"
  description          = "Read-only EKS production access"
  assume_role_policy   = data.aws_iam_policy_document.eks_access_role_trust.json
  max_session_duration = 3600

  tags = {
    Project     = "k8s-capstone-project"
    Environment = "production"
    ManagedBy   = "Terraform"
  }
}

output "staging_developer_role_arn" {
  description = "IAM role ARN for staging developers"
  value       = aws_iam_role.staging_developer.arn
}

output "production_readonly_role_arn" {
  description = "IAM role ARN for production read-only access"
  value       = aws_iam_role.production_readonly.arn
}
