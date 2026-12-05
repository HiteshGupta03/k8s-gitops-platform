output "repository_names" {
  description = "Names of all ECR repositories"

  value = {
    for service, repository in aws_ecr_repository.this :
    service => repository.name
  }
}

output "repository_urls" {
  description = "URLs of all ECR repositories"

  value = {
    for service, repository in aws_ecr_repository.this :
    service => repository.repository_url
  }
}

output "repository_arns" {
  description = "ARNs of all ECR repositories"

  value = {
    for service, repository in aws_ecr_repository.this :
    service => repository.arn
  }
}