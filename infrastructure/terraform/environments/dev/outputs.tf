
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
