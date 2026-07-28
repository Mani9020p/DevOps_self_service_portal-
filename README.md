🚀 DevOps Self-Service Developer Portal

Provision AWS Infrastructure with a Single Click using Flask, Terraform, Docker & GitHub Actions.
=====================================================================================================================================================================================
📌 Overview

The DevOps Self-Service Developer Portal is a web-based automation platform that allows developers to provision AWS infrastructure without manually accessing the AWS Console.

The portal integrates Flask, Terraform, Docker, and GitHub Actions to automate infrastructure deployment while following Infrastructure as Code (IaC) and DevOps best practices.

This project demonstrates how organizations can empower developers through self-service infrastructure while maintaining consistency, scalability, and automation.
=======================================================================================================================================================================================
✨ Features

✅ Secure Login Authentication

✅ Self-Service Infrastructure Provisioning

✅ AWS VPC Creation

✅ Multi-AZ Subnet Provisioning

✅ Internet Gateway Configuration

✅ Infrastructure as Code using Terraform

✅ Dockerized Application

✅ GitHub Actions CI/CD Pipeline

✅ Environment Configuration

✅ Real-Time Terraform Output

✅ Temporary Terraform Workspace Isolation

✅ Modular Infrastructure Design
===========================================================================================================================================================================================
🏗 System Architecture
               Developer

                    │

            Web Browser (UI)

                    │

            Flask Web Portal

                    │

      Terraform Provisioning Engine

                    │

      Terraform Init → Plan → Apply

                    │

          AWS Cloud Infrastructure

       ├── VPC
       ├── Subnets
       ├── Internet Gateway
       └── Networking Resources
⚙ Tech Stack
Category	Technology
Backend	Python, Flask
Frontend	HTML5, CSS3, JavaScript
Infrastructure	Terraform
Cloud	AWS
Authentication	Flask-Login
Containerization	Docker
CI/CD	GitHub Actions
Version Control	Git & GitHub
============================================================================================================================================================================================
📂 Project Structure
DevOps-Self-Service-Developer-Portal/

│
├── backend/
│      ├── app.py
│      ├── requirements.txt
│
├── frontend/
│      ├── index.html
│      ├── login.html
│      ├── styles.css
│
├── terraform/
│      ├── main.tf
│      ├── variables.tf
│      ├── outputs.tf
│
├── docker/
│      ├── Dockerfile
│      ├── docker-compose.yml
│
├── .github/
│      └── workflows/
│             terraform-ci.yml
│
└── README.md
================================================================================================================================================================================================
🔥 Workflow
User Login

      │

Select Infrastructure

      │

Submit Request

      │

Flask API

      │

Create Temporary Workspace

      │

Terraform Init

      │

Terraform Plan

      │

Terraform Apply

      │

Provision AWS Resources

      │

Return Results
====================================================================================================================================================================================================
🚀 Getting Started
Clone Repository
git clone https://github.com/yourusername/devops-self-service-developer-portal.git

cd devops-self-service-developer-portal
Install Dependencies
pip install -r requirements.txt
Configure Environment
export TERRAFORM_ROOT=/terraform

export FLASK_SECRET=your_secret_key

aws configure
Run Application
python app.py

Application URL

http://localhost:5000
========================================================================================================================================================================================================
🐳 Docker Deployment

Build

docker-compose up --build

Stop

docker-compose down
☁ AWS Resources Provisioned
Amazon VPC
Private Subnets
Internet Gateway
Route Tables
Networking Components
⚡ CI/CD Pipeline

The GitHub Actions workflow automatically performs:

Terraform Format Check
Terraform Initialization
Terraform Validation
Pull Request Validation
Infrastructure Verification
=======================================================================================================================================================================================================
🔒 Security
Flask Session Authentication
Protected API Routes
Input Validation
Temporary Terraform Workspaces
Environment Variables
Infrastructure Isolation
=========================================================================================================================================================================================================
📈 Future Improvements
Kubernetes Deployment
PostgreSQL Database
OAuth2 Authentication
RBAC (Role-Based Access Control)
Cost Estimation
AWS ECS Support
Azure Support
Google Cloud Support
Monitoring Dashboard
GitOps Integration
========================================================================================================================================================================================================
Docker Deployment
📊 Project Highlights
🌩 Automated AWS Infrastructure Provisioning
🚀 Infrastructure as Code (Terraform)
🐳 Dockerized Deployment
⚙ CI/CD using GitHub Actions
🔐 Authentication System
☁ Cloud Automation
📦 Modular Architecture
📈 Scalable Design
🤝 Contributing

Contributions are welcome!

Fork the repository
Create a new feature branch
git checkout -b feature/new-feature
Commit your changes
git commit -m "Add new feature"
Push
git push origin feature/new-feature
Create a Pull Request
========================================================================================================================================================================================================
👨‍💻 Author

Maniprashath KS

🎓 Bachelor of Computer Applications (DevOps)

📍 Rathinam Global deemed to be University. 

💻 DevOps | Cloud | AWS | Terraform | Docker | Python | CI/CD
