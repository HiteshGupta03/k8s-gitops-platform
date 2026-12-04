
variable "aws_region" {
  description = "AWS region for the development environment"
  type        = string
  default     = "ap-south-1"
}

variable "project_name" {
  description = "Capstone project name"
  type        = string
  default     = "k8s-capstone-project"
}

variable "environment" {
  description = "Deployment environment"
  type        = string
  default     = "dev"
}

variable "cluster_name" {
  description = "EKS cluster name"
  type        = string
  default     = "k8s-capstone-dev"
}

variable "vpc_id" {
  description = "Existing AWS VPC ID"
  type        = string
}

variable "public_subnet_ids" {
  description = "Existing public subnet IDs"
  type        = set(string)
}

variable "private_subnet_ids" {
  description = "Existing private subnet IDs"
  type        = set(string)
}
