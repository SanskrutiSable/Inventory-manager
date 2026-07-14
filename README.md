# 📦 Dockerized Inventory Management System

## 📌 **Overview**

This project demonstrates the complete lifecycle of containerizing and deploying a Node.js application using Docker and AWS Cloud Services.

The application is packaged into a custom Docker image, published to Docker Hub, and deployed on an Amazon EC2 instance while using Amazon DynamoDB as the managed NoSQL database.

The primary objective of this project is to showcase Docker containerization, cloud deployment, and portable application delivery.

---

## 🚀 Features
- Containerized Node.js & Express application
- Custom Docker image built from scratch
- Docker Hub image publishing
- Cloud deployment on Amazon EC2
- Amazon DynamoDB integration
- Environment-based configuration using .env
- Product CRUD operations
- Responsive Inventory Dashboard
- REST API support

---

## 🖥️ Tech Stack

| Layer              | Technology                          |
|--------------------|-------------------------------------|
| Frontend           | EJS, Bootstrap                      |
| Backend            | Node.js ≥ 18                        |
| Containerization   | Docker                              |
| Image Registry     | Docker Hub                          |
| Cloud Compute      | Amazon EC2                          |
| Database           | Amazon DynamoDB                     |
| Cloud SDK          | AWS SDK v3                          |
| Version Control    | Git, GitHub                         |

---

## 🏗️ Deployment Architecture

```
GitHub Repository
        │
        ▼
 Docker Build
        │
        ▼
 Docker Image
        │
        ▼
 Docker Hub
        │
        ▼
 Amazon EC2
        │
        ▼
 Docker Container
        │
        ▼
 Amazon DynamoDB
```
---

## 🐳 Docker Image

Docker Hub Repository: [sablesanskruti/inventory-manager](https://hub.docker.com/r/sablesanskruti/inventory-manager)

## 📥 Pull the Docker Image

 #docker pull sablesanskruti/inventory-manager

## ▶️ Run the Container

1. Create a .env file containing the contents of ".env.example" file
2. Run the container: docker run -d \
                        --name inventory-management-app \
                        --env-file .env \
                        -p 3000:3000 \
                        <sablesanskruti>/inventory-manager:v1
3. Verify: docker ps 


---

## 📂 Project Structure

```
inventory-manager/
│
├── config/
├── controllers/
├── models/
├── public/
│   ├── css/
│   └── js/
├── routes/
├── services/
├── views/
│   ├── errors/
│   ├── partials/
│   └── products/
│
├── app.js
├── package.json
├── package-lock.json
├── Dockerfile
├── .dockerignore
├── .gitignore
├── .env.example
├── README.md
└── LICENSE (optional)
```
---

## ⚙️ Environment Variables

Copy `.env.example` to `.env` and configure:

```env
# Server
PORT=3000

# AWS Credentials
AWS_REGION=ap-southeast-2
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=

# DynamoDB Table Name
TABLE_NAME=Products
```

---
## 📚 Key Concepts Demonstrated

- Docker Image Creation
- Docker Containerization
- Docker Hub Image Publishing
- AWS EC2 Deployment
- Amazon DynamoDB Integration
- Environment Variable Management
- Cloud-based Application Deployment
- Git & GitHub Version Control
- Node.js & Express.js Backend Development
---

