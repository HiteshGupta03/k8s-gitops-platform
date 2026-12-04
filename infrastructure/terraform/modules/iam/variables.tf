
variable "cluster_name" {
  description = "EKS cluster name for IAM role naming and trust policies"
  type        = string

  validation {
    condition     = length(var.cluster_name) <= 40
    error_message = "Cluster name must not exceed 40 characters."
  }
}

variable "cni_namespace" {
  description = "Kubernetes namespace for the VPC CNI service account"
  type        = string
  default     = "kube-system"
}

variable "cni_service_account" {
  description = "Kubernetes service account used by VPC CNI"
  type        = string
  default     = "aws-node"
}
