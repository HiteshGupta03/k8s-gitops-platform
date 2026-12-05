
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
variable "ebs_csi_namespace" {
  description = "Kubernetes namespace for the EBS CSI controller"
  type        = string
  default     = "kube-system"
}

variable "ebs_csi_service_account" {
  description = "Kubernetes service account for the EBS CSI controller"
  type        = string
  default     = "ebs-csi-controller-sa"
}

variable "load_balancer_controller_namespace" {
  description = "Kubernetes namespace for AWS Load Balancer Controller"
  type        = string
  default     = "kube-system"
}

variable "load_balancer_controller_service_account" {
  description = "Service account used by AWS Load Balancer Controller"
  type        = string
  default     = "aws-load-balancer-controller"
}