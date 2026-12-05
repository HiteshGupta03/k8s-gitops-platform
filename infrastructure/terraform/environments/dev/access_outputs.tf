output "staging_developer_role_arn" {
  description = "Staging developer IAM role ARN"
  value       = module.iam.staging_developer_role_arn
}

output "production_readonly_role_arn" {
  description = "Production read-only IAM role ARN"
  value       = module.iam.production_readonly_role_arn
}
