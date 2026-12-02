# Citizen Complaint Management System (CCMS)

##  Project Objective

The objective of this project is to develop a centralized Citizen Complaint Management System using Java 25, Spring Boot, and MongoDB. The system enables citizens to register and track complaints while allowing government departments and officers to manage, assign, and resolve them efficiently.

The application implements CRUD operations, RESTful APIs, and relationship mapping between Citizens, Complaints, Departments, Officers, and Complaint History. It also provides dashboard reports and complaint tracking to improve transparency, accountability, and service delivery.

---

## Problem Statement

Traditional complaint management systems often rely on manual records and disconnected processes, making it difficult to track complaints, monitor department performance, and maintain transparency.

The Citizen Complaint Management System addresses these challenges by providing a centralized platform for complaint registration, status tracking, officer assignment, and complaint resolution using Spring Boot and MongoDB.

##  Project Overview

The Citizen Complaint Management System (CCMS) is a full-stack web application featuring a **Java 25 / Spring Boot 3.5.x / MongoDB 8.3** backend and a **React + TypeScript + Tailwind CSS** frontend (`frontend/`). The system provides a centralized platform for citizens to register and track complaints related to public services such as water supply, electricity, road maintenance, garbage collection, and public parks/sanitation.
Government departments and officers can manage complaints, assign responsibilities, update complaint status, view complaint lifecycle history, and monitor department-wise resolution metrics through an interactive dashboard.

---

## Technology Stack

| Component            | Technology                         |
| -------------------- | ---------------------------------- |
| Frontend Framework   | React 19 + TypeScript (Vite)       |
| Frontend Styling     | Tailwind CSS v4 + Lucide Icons     |
| Backend Language     | Java 25                            |
| Backend Framework    | Spring Boot 3.5.x                  |
| Database             | MongoDB 8.3                        |
| Build Tools          | Maven (Backend) / Vite & npm (UI)  |
| IDE                  | IntelliJ IDEA 2026.1.2             |
| API Testing          | Postman                            |
| Database Tool        | MongoDB Compass                    |
| Backend Port         | 8081                               |
| Frontend Port        | 5173                               |

---

##  System Architecture

```text
React Web Frontend (:5173) / Postman Client
      │  (/api proxied to :8081)
      ▼
Controller Layer (:8081)
      │
      ▼
Service Layer
      │
      ▼
Repository Layer
      │
      ▼
MongoDB Database (:27017)
```

### Architecture Flow

* React Frontend provides the Citizen Portal, Command Center Dashboard, Complaints Registry, and Entity CRUD views (with automatic Demo Sandbox fallback if `:8081` is offline).
* Controller Layer handles HTTP requests and responses.
* Service Layer contains business logic.
* Repository Layer performs MongoDB operations.
* MongoDB stores all application data as documents.

---

##  Project Structure

```text
CITIZEN-COMPLAINT-MANAGEMENT-SYSTEM/
├── start-ccms.bat                # 1-click Windows launcher for frontend + browser
├── pom.xml                       # Spring Boot Maven configuration
├── README.md
├── CCMS PROJECT REPORT.pdf
│
├── frontend/                     # React + TypeScript + Tailwind CSS UI
│   ├── package.json
│   ├── vite.config.ts            # Proxies /api -> http://localhost:8081
│   └── src/
│       ├── App.tsx
│       ├── api/
│       │   ├── ccmsClient.ts     # REST API client + Demo Sandbox fallback
│       │   └── mockData.ts
│       ├── components/
│       │   ├── AuthModal.tsx
│       │   ├── CitizenPortalView.tsx
│       │   ├── ComplaintDetailDrawer.tsx
│       │   ├── ComplaintModal.tsx
│       │   ├── ComplaintsView.tsx
│       │   ├── DashboardView.tsx
│       │   ├── EntitiesViews.tsx
│       │   ├── SettingsModal.tsx
│       │   └── StatusBadge.tsx
│       ├── types/ccms.ts
│       └── utils/helpers.ts
│
└── src/main/java                 # Spring Boot backend structure
    └── com
        └── cms
            ├── CitizenComplaintApplication.java
            ├── config
            ├── controller
            │   ├── AuthController.java
            │   ├── CitizenController.java
            │   ├── ComplaintController.java
            │   ├── DepartmentController.java
            │   ├── DashboardController.java
            │   └── OfficerController.java
            ├── dto
            ├── exception
            ├── model
            │   ├── Citizen.java
            │   ├── Complaint.java
            │   ├── ComplaintHistory.java
            │   ├── Department.java
            │   └── Officer.java
            ├── repository
            │   ├── CitizenRepository.java
            │   ├── ComplaintHistoryRepository.java
            │   ├── ComplaintRepository.java
            │   ├── DepartmentRepository.java
            │   └── OfficerRepository.java
            └── service
                ├── CitizenService.java
                ├── ComplaintService.java
                ├── DepartmentService.java
                ├── DashboardService.java
                └── OfficerService.java
```

## Database Design

### Collection: Citizen

```json
{
  "_id": "6a2e336ccbaad8f7486e33ee",
  "name": "Uday Patil",
  "email": "uday@gmail.com",
  "mobile": "9876543210"
}
```

### Collection: Department

```json
{
  "_id": "6a2ee2f1002da6b42b742efb",
  "departmentName": "Water Supply"
}
```

### Collection: Officer

```json
{
  "_id": "6a2ee512002da6b42b742f01",
  "officerName": "Rajesh Kumar",
  "departmentId": "6a2ee2f1002da6b42b742efb"
}
```

### Collection: Complaint

```json
{
  "_id": "6a2e33d8cbaad8f7486e33ef",
  "title": "Water Leakage",
  "description": "Water leakage near Main Road",
  "status": "Pending",
  "citizenId": "6a2e336ccbaad8f7486e33ee",
  "departmentId": "WATER_DEPT_01"
}
```

---

## Relationship Mapping

### One Citizen → Many Complaints

```text
Citizen (1) ───────► Complaint (M)
```

### One Department → Many Complaints

```text
Department (1) ───────► Complaint (M)
```

### One Department → Many Officers

```text
Department (1) ───────► Officer (M)
```

---

##  Application Configuration

### application.properties

```properties
server.port=8081

spring.data.mongodb.uri=mongodb://localhost:27017/citizen_complaint_db
```

---

##  REST API Endpoints

### Authentication APIs

| Method | Endpoint           |
| ------ | ------------------ |
| POST   | /api/auth/register |
| POST   | /api/auth/login    |

### Citizen APIs

| Method | Endpoint           |
| ------ | ------------------ |
| POST   | /api/citizens      |
| GET    | /api/citizens      |
| GET    | /api/citizens/{id} |
| PUT    | /api/citizens/{id} |
| DELETE | /api/citizens/{id} |

### Department APIs

| Method | Endpoint              |
| ------ | --------------------- |
| POST   | /api/departments      |
| GET    | /api/departments      |
| PUT    | /api/departments/{id} |
| DELETE | /api/departments/{id} |

### Officer APIs

| Method | Endpoint           |
| ------ | ------------------ |
| POST   | /api/officers      |
| GET    | /api/officers      |
| PUT    | /api/officers/{id} |
| DELETE | /api/officers/{id} |

### Complaint APIs

| Method | Endpoint                                  |
| ------ | ----------------------------------------- |
| POST   | /api/complaints                           |
| GET    | /api/complaints                           |
| GET    | /api/complaints/{id}                      |
| PUT    | /api/complaints/{id}                      |
| DELETE | /api/complaints/{id}                      |
| PUT    | /api/complaints/{id}/assign/{officerId}   |
| PUT    | /api/complaints/{id}/status/{status}      |
| GET    | /api/complaints/status/{status}           |
| GET    | /api/complaints/citizen/{citizenId}       |
| GET    | /api/complaints/department/{departmentId} |
| GET    | /api/complaints/{id}/history              |

### Dashboard APIs

| Method | Endpoint                              |
| ------ | ------------------------------------- |
| GET    | /api/dashboard/total-complaints       |
| GET    | /api/dashboard/pending-complaints     |
| GET    | /api/dashboard/assigned-complaints    |
| GET    | /api/dashboard/resolved-complaints    |
| GET    | /api/dashboard/department-wise-report |

### Base URL

```text
http://localhost:8081
```

---

##  Setup & Installation

### Step 1: Clone Project

```bash
git clone <repository-url>
```

### Step 2: Navigate to Project

```bash
cd cms
```

### Step 3: Configure MongoDB

Ensure MongoDB 8.3 is running locally:

```text
mongodb://localhost:27017
```

### Step 4: Build Project

```bash
mvn clean install
```

### Step 5: Run Application

```bash
mvn spring-boot:run
```

Application starts on:

```text
http://localhost:8081
```

---

## Frontend Web Application (`frontend/`)

A React + TypeScript + Tailwind CSS frontend is attached in the `frontend/` directory and integrates with all CCMS REST endpoints on `http://localhost:8081` via Vite's `/api` proxy (avoiding CORS issues during local development).

### Features
* **Command Center Dashboard**: Live KPI cards (`/api/dashboard/total-complaints`, `pending-complaints`, `assigned-complaints`, `resolved-complaints`), department-wise load chart (`/api/dashboard/department-wise-report`), and priority triage queue.
* **Complaints Registry & Lifecycle Drawer**: Search, filter by status/department/citizen, register/edit/delete complaints, assign officers (`PUT /api/complaints/{id}/assign/{officerId}`), transition status (`PUT /api/complaints/{id}/status/{status}`), and inspect timestamped lifecycle timelines (`GET /api/complaints/{id}/history`).
* **Citizen Self-Service Portal**: Allows citizens to register or pick an existing profile, lodge a grievance, and track complaint status by ID.
* **Department, Officer & Citizen Management**: Full CRUD interfaces for `/api/departments`, `/api/officers`, and `/api/citizens`.
* **Authentication Modal**: Connects to `/api/auth/register` and `/api/auth/login`.
* **Automatic Demo Sandbox Fallback**: If the Spring Boot server on `:8081` is offline, the UI automatically runs in a pre-seeded local browser sandbox (and lets you switch back to Live mode anytime via **API Settings**).

### Running the Frontend

**Option 1: 1-Click Launcher (Windows)**

Double-click [`start-ccms.bat`](./start-ccms.bat) in the repository root. It automatically installs dependencies (if needed), starts the Vite server on port `5173`, and opens the portal in your browser.

**Option 2: Terminal**

```bash
cd frontend
npm install
npm run dev
```

Frontend starts on:

```text
http://localhost:5173
```

---

##  API Testing

All APIs are tested using Postman.

Testing includes:

* Create Operations
* Read Operations
* Update Operations
* Delete Operations
* MongoDB Data Verification
* Endpoint Validation

---

##  Expected Outcomes

* Centralized Complaint Management
* Easy Complaint Registration
* Complaint Status Tracking
* Efficient Department Management
* Improved Public Service Transparency
* Faster Complaint Resolution

---

##  Future Enhancements

* Authentication & Authorization
* Complaint Priority Levels
* Email Notifications
* SMS Notifications
* Image Upload Support
* Analytics Dashboard
* MongoDB Replication
* MongoDB Sharding

---

##  Developer Information

**Project Title:** Citizen Complaint Management System (CCMS)

**Developer:** Udayraj Patil

**Roll Number:** 24BCE11159

**Course:** B.Tech CSE Core

**Institution:** VIT Bhopal University

**Academic Year:** 2024–2028
