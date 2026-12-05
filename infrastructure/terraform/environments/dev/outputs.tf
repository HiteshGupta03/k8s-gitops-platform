
output "vpc_id" {
  description = "Existing VPC selected for EKS"
  value       = module.networking.vpc_id
}

output "vpc_cidr_block" {
  description = "VPC CIDR block"
  value       = module.networking.vpc_cidr_block
}

output "public_subnet_ids" {
  description = "Public subnet IDs"
  value       = module.networking.public_subnet_ids
}

output "private_subnet_ids" {
  description = "Private subnet IDs"
  value       = module.networking.private_subnet_ids
}

output "availability_zones" {
  description = "Availability Zones"
  value       = module.networking.availability_zones
}

output "cluster_iam_role_arn" {
  description = "EKS cluster IAM role ARN"
  value       = module.iam.cluster_role_arn
}

output "node_iam_role_arn" {
  description = "EKS worker node IAM role ARN"
  value       = module.iam.node_role_arn
}

output "cni_iam_role_arn" {
  description = "VPC CNI Pod Identity IAM role ARN"
  value       = module.iam.cni_role_arn
}
output "eks_cluster_name" {
  description = "EKS cluster name"
  value       = module.eks.cluster_name
}

output "eks_cluster_arn" {
  description = "EKS cluster ARN"
  value       = module.eks.cluster_arn
}

output "eks_cluster_endpoint" {
  description = "EKS Kubernetes API endpoint"
  value       = module.eks.cluster_endpoint
}

output "eks_cluster_version" {
  description = "EKS Kubernetes version"
  value       = module.eks.cluster_version
}

output "eks_node_group_name" {
  description = "EKS managed node group name"
  value       = module.eks.node_group_name
}

output "eks_node_group_arn" {
  description = "EKS managed node group ARN"
  value       = module.eks.node_group_arn
}
output "ecr_repository_names" {
  description = "Names of all ECR repositories"
  value       = module.ecr.repository_names
}

output "ecr_repository_urls" {
  description = "URLs of all ECR repositories"
  value       = module.ecr.repository_urls
}

output "ecr_repository_arns" {
  description = "ARNs of all ECR repositories"
  value       = module.ecr.repository_arns
}