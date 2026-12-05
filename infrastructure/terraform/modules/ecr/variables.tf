variable "project_name" {
  description = "Name of the capstone project"
  type        = string
}

variable "environment" {
  description = "Deployment environment"
  type        = string
}

variable "services" {
  description = "Microservices requiring ECR repositories"
  type        = set(string)

  default = [
    "auth-service",
    "catalog-service",
    "order-service",
    "frontend"
  ]
}