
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

output "ebs_csi_role_arn" {
  description = "EBS CSI Driver Pod Identity IAM role ARN"
  value       = aws_iam_role.ebs_csi.arn

  depends_on = [
    aws_iam_role_policy_attachment.ebs_csi_policy
  ]
}

output "load_balancer_controller_role_arn" {
  description = "AWS Load Balancer Controller Pod Identity IAM role ARN"
  value       = aws_iam_role.load_balancer_controller.arn

  depends_on = [
    aws_iam_role_policy_attachment.load_balancer_controller
  ]
}