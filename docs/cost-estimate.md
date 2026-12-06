# AWS Cost Estimate and Cost-Control Plan

## Purpose and limitation

This document is a cost model, not an AWS invoice. Actual charges depend on deployed instance types and hours, EKS cluster hours, load balancers, EBS volume sizes/types, public IPv4 allocations, data transfer, logging, snapshots and region pricing. Use AWS Cost Explorer and the Billing console for authoritative amounts.

## Cost components to review

| Resource | Cost behavior | Current action |
|---|---|---|
| EKS control plane (`k8s-capstone-dev`) | Hourly cluster charge while cluster exists | Still present; scaling workers to zero does not remove it |
| EC2 managed workers | Instance-hours while instances run | Node group desired/min set to zero; verify ASG instances are terminated |
| Application Load Balancer | ALB-hours and capacity units while provisioned | Inspect and remove only after confirming no required ingress/demo dependency |
| EBS application PVCs | Provisioned GB-month while volumes exist | Preserve MySQL data; do not delete without snapshot/restore plan |
| EBS monitoring PVCs | Provisioned GB-month while volumes exist | Preserve until final teardown decision; monitoring pods need workers to run |
| Public IPv4 addresses | Hourly charge for applicable public IPv4 allocations | Inspect EC2 and load balancer address allocations |
| NAT Gateway (if any) | Hourly plus data processing | Inspect VPC resources; do not assume one exists |
| ECR | Image storage and transfer | Keep images for rebuild/redeploy; review lifecycle/retention |
| CloudWatch logs/metrics | Ingestion, retention and custom metric charges | Review log groups and retention |
| S3 Terraform state | Storage and requests | Keep remote state; low usage but still a retained resource |
| Snapshots | Snapshot GB-month | Retain database backups according to project needs |

## Monthly estimate formula

Use Cost Explorer's unblended or amortized cost view consistently. A rough model is:

```text
Monthly total = EKS cluster hours
              + EC2 instance hours × each instance rate
              + ALB hours and capacity units
              + EBS provisioned GB-month
              + public IPv4 hours
              + NAT Gateway hours/data processing (if present)
              + data transfer
              + CloudWatch/ECR/S3/snapshot charges
```

Do not multiply an estimated instance rate by 730 unless the instance actually ran for the full month. For the current month, use actual usage dates and Cost Explorer service/usage-type breakdowns.

## Cost pause performed

On 6 December 2026 the managed node group `k8s-capstone-dev-workers` was successfully updated to:

- minimum size: 0
- desired size: 0
- maximum size: 3

AWS reported the node-group configuration update as `Successful`. One EC2 worker had terminated; the other was observed in `Terminating:Wait` under the EKS termination lifecycle hook. Verify the Auto Scaling Group and EC2 state before assuming worker compute charges have ended.

## Recommended next steps

1. In Cost Explorer, group current month by Service and then Usage type; inspect EKS, EC2-Other, EC2-Instances, ELB, EBS, VPC and CloudWatch.
2. Verify both managed worker instances are terminated and ASG desired capacity remains zero.
3. Identify the ALB and decide whether to delete the Ingress/ALB after capturing all evidence. Deleting an ALB will interrupt the public application URL.
4. Create and verify EBS snapshots for MySQL PVCs before any cluster teardown. Record snapshot IDs and restore mapping.
5. Keep the Terraform S3 state bucket and repository contents. Do not delete remote state as part of cost cleanup.
6. If the project will not be demonstrated live for an extended period, consider deleting the EKS cluster and remaining infrastructure only after an explicit backup, dependency review and Terraform plan review. EKS control-plane charges continue while the cluster exists.
7. Do not run `terraform destroy` blindly. It may remove networking, databases, IAM and other resources, and may not clean up resources created outside Terraform.

## Cost-pause verification commands

```powershell
aws eks describe-nodegroup --cluster-name k8s-capstone-dev --nodegroup-name k8s-capstone-dev-workers --region ap-south-1 --query 'nodegroup.scalingConfig' --output table
aws autoscaling describe-auto-scaling-groups --region ap-south-1 --query "AutoScalingGroups[?contains(AutoScalingGroupName, 'k8s-capstone-dev')].{Name:AutoScalingGroupName,Desired:DesiredCapacity,Instances:Instances[*].InstanceId}" --output json
aws ec2 describe-instances --region ap-south-1 --filters Name=instance-state-name,Values=running,pending,stopping,stopped --query 'Reservations[].Instances[].[InstanceId,InstanceType,State.Name,PublicIpAddress]' --output table
```
