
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
variable "cluster_endpoint_public_access_cidrs" {
  description = "Allowed public IPv4 CIDRs for EKS API access"
  type        = set(string)
}
variable "node_instance_types" {
  description = "EC2 instance types for EKS worker nodes"
  type        = list(string)
  default     = ["m7i-flex.large"]
}
variable "node_min_size" {
  description = "Minimum number of EKS worker nodes"
  type        = number
  default     = 2
}

variable "node_desired_size" {
  description = "Desired number of EKS worker nodes"
  type        = number
  default     = 2
}

variable "node_max_size" {
  description = "Maximum number of EKS worker nodes"
  type        = number
  default     = 3
}
variable "access_trusted_principal_arn" {
  description = "IAM principal permitted to assume the restricted EKS access roles"
  type        = string
}
