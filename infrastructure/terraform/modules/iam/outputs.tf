
output "cluster_role_name" {
  description = "EKS cluster IAM role name"
  value       = aws_iam_role.cluster.name
}

output "cluster_role_arn" {
  description = "EKS cluster IAM role ARN"
  value       = aws_iam_role.cluster.arn
}

output "node_role_name" {
  description = "EKS worker node IAM role name"
  value       = aws_iam_role.node.name
}

output "node_role_arn" {
  description = "EKS worker node IAM role ARN"
  value       = aws_iam_role.node.arn
}

output "cni_role_name" {
  description = "VPC CNI Pod Identity IAM role name"
  value       = aws_iam_role.cni.name
}

output "cni_role_arn" {
  description = "VPC CNI Pod Identity IAM role ARN"
  value       = aws_iam_role.cni.arn
}
