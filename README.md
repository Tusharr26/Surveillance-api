# AI Surveillance Alert System

A highly scalable, end-to-end event monitoring platform. The system operates by receiving real-time detection data sequentially from a computer vision AI edge module, securely processing and validating that data in a robust backend, and reflecting continuous state changes in an interactive frontend dashboard.

---

## 1. Project Overview

The architecture behaves as a 3-tier pipeline:
`AI Edge Node ➔ Spring Boot Backend ➔ MySQL DB ➔ React UI`

1. **Python AI Module** continuously analyzes surveillance camera feeds. Upon detecting a defined event, it triggers a REST API POST request containing precision scores and event timestamps.
2. **Spring Boot Backend** catches the payload, validates structural integrity, checks for localized spam (preventing duplicate alerts for the same camera/event within customizable time windows), and writes directly to the connected SQL Database.
3. **React Frontend** continuously polls the backend API, transforming the raw paginated list into a rich, dynamically color-coded interactive web dashboard.

---

## 2. Tech Stack

- **Python**: Artificial Intelligence / Computer Vision processing.
- **Java Spring Boot 3**: RESTful API Backend handling logic, validation, and email dispatches.
- **MySQL**: Persistent relational database storage.
- **React.js (Vite)**: Component-based Frontend UI utilizing Tailwind CSS for styling.

---

## 3. System Architecture Diagram

```text
+-------------------+        JSON via HTTP POST         +-------------------------+
|                   | --------------------------------> |                         |
| Python AI Module  |                                   | Spring Boot Backend API |
| (Event Detection) | <-------------------------------- | (Validation & Logic)    |
+-------------------+        201 Created Response       +-------------------------+
                                                               |         ^
                                                               |         |
                                                     JPA/Hibernate      JDBC
                                                               |         |
                                                               v         |
+-------------------+        HTTP GET (Polling)         +-------------------------+
|                   | <-------------------------------- |                         |
| React.js Frontend |                                   | MySQL Database          |
| (Web Dashboard)   | --------------------------------> | (tbl_alert)             |
+-------------------+        JSON Response Object       +-------------------------+
```

---

## 4. Setup Instructions

### A. Backend Setup (Spring Boot)
- **Prerequisites**: Java 17+, Maven 3.6+
- **Configuration**: Open `src/main/resources/application.properties` and verify your MySQL root/password combinations. Configure your SMTP mail settings to enable Email alerts.
- **Run**: Navigate into `ai-surveillance-alerts` and execute the application through your preferred IDE or run:
  ```bash
  mvn spring-boot:run
  ```

### B. Database Setup (MySQL)
- Start your MySQL server on port `3306`.
- Create a dedicated database: 
  ```sql
  CREATE DATABASE ai_surveillance_db;
  ```
- **SQL table creation script**: Note that Hibernate `ddl-auto=update` handles the construction automatically when Spring Boot turns on, however, if running manually, here is the exact underlying schema:
  ```sql
  CREATE TABLE tbl_alert (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      camera_id VARCHAR(255) NOT NULL,
      event_type VARCHAR(255) NOT NULL,
      confidence DOUBLE NOT NULL,
      timestamp DATETIME(6) NOT NULL,
      status VARCHAR(255) NOT NULL,
      created_at DATETIME(6) NOT NULL
  );
  ```

### C. AI Integration (Python)
- **API Endpoint**: `POST http://<YOUR_BACKEND_IP>:8080/api/alerts`
- **Sample Python implementation**:
  ```python
  import requests
  import datetime

  url = "http://127.0.0.1:8080/api/alerts" # Change 127.0.0.1 to actual backend IP

  payload = {
      "cameraId": "CAM_FRONT_01",
      "eventType": "PERSON_DETECTED",
      "confidence": 0.95,
      "timestamp": datetime.datetime.utcnow().isoformat()
  }

  headers = {
      "Content-Type": "application/json"
  }

  response = requests.post(url, json=payload, headers=headers)
  print(response.json())
  ```

### D. Frontend Setup (React)
- Navigate to the frontend directory: `cd ai-surveillance-ui`
- Install dependencies:
  ```bash
  npm install
  ```
- Run the localized project:
  ```bash
  npm run dev
  ```

---

## 5. API Documentation

*Base URL*: `/api/alerts`

- **POST** `/api/alerts` — Create a new alert
  - **Request Body**:
    ```json
    {
      "cameraId": "CAM_01",
      "eventType": "UNAUTHORIZED_ACCESS",
      "confidence": 0.88,
      "timestamp": "2024-03-24T10:15:30"
    }
    ```
  - **Response** (201 Created):
    ```json
    {
      "success": true,
      "message": "Alert created",
      "data": { "id": 1, ... }
    }
    ```

- **GET** `/api/alerts?page=0&size=10&sortBy=timestamp&sortDir=desc` — Fetch paginated alerts with sorting controls mapping exactly to the React Dashboard.
- **PUT** `/api/alerts/{id}?status=ACKNOWLEDGED` — Update the status of a given alert ID. (Accepted Enums: `NEW`, `ACKNOWLEDGED`, `RESOLVED`).
- **DELETE** `/api/alerts/{id}` — Deletes the alert fully from the database pipeline.

---

## 6. JSON Format (STRICT API CONTRACT)

The Python AI module **MUST** correctly utilize this syntax to avoid `400 Bad Request` validation rejections:
- `cameraId` (String): Unique identifier of the origin camera. Cannot be null/empty.
- `eventType` (String): The category of the visual event (e.g. `MOTION`, `PERSON`, `OBJECT_LEFT`). Cannot be null/empty.
- `confidence` (Double): Decimal representing AI certainty score, severely restricted between `0.0` and `1.0`.
- `timestamp` (String): Original evaluation time represented dynamically as a standard local/UTC timestamp ISO-8601 string. Extracted properly into `LocalDateTime`.

---

## 7. Swagger UI

The backend features fully integrated OpenAPI documentation. 
- **URL to access**: `http://localhost:8080/swagger-ui.html`
- **How to test APIs**: Visit the URL in your browser while the Spring Boot application handles memory. Expand any of the visible endpoints. Click the **"Try it out"** button situated top-right of the drop-down, populate the required parameter or JSON body fields, and hit **"Execute"** to transmit real test data identical to your Python node into the system logic.

---

## 8. Folder Structure

```text
Ai_Api's/
├── ai-surveillance-alerts/          # Backend Java Spring Boot Project
│   ├── src/main/java/com/aneka/alerts/
│   │   ├── controller/              # Defines REST Endpoints
│   │   ├── dto/                     # Data Transfer Objects
│   │   ├── entity/                  # Database Models (Alert, AlertStatus)
│   │   ├── exception/               # Global Error Handlers configurations
│   │   ├── repository/              # Data JPA Interfaces
│   │   └── service/                 # Business Logic, Email, Validation Rules
│   └── src/main/resources/          # application.properties
│
└── ai-surveillance-ui/              # Frontend React Vite Project
    ├── public/                      # Static assets
    ├── src/
    │   ├── components/              # Dashboard, AlertTable, StatusBadge, Modal UI
    │   ├── services/                # Axios API connection configurations
    │   ├── App.jsx                  # Main wrapping application utilizing Toasters
    │   └── index.css                # Global styling utilizing Tailwind directives
    └── tailwind.config.js           # Base Tailwind utility framework configuration
```

---

## 9. Important Notes

- **Do not change JSON format**: The explicit structure relies on camelCase terminology mirroring the standard strict API contract mapping standard.
- **Use correct IP instead of localhost**: Within a production localized network or IoT system crossing varying network bands, ensure your Python script and Axios API base URLs resolve pointing to the literal static IPv4 Address instead of `127.0.0.1`.
- **Content-Type**: In Python `requests`, explicitly set the Header to `application/json`.

---

## 10. Troubleshooting

- **Connection Refused Error in Python**: Verify Spring Boot is fully initialized and operational tracking connections on port `8080`, and verify your target IP is correctly bound across your firewall bindings.
- **409 Conflict Errors**: The backend is functioning correctly. You triggered the intentional duplicate-alert protection logic (identical `cameraId` and `eventType` registered within the `app.alert.duplicate-window-seconds` property, defaults to 60 seconds constraint).
- **CORS Errors on Frontend Component Loads**: Generally signifies absolute IP mapping mismatch or proxy missing if the backend is actively hosted or bridged externally. Ensure backend permits CORS origins natively if crossing out of `localhost`.

---

## 11. Future Enhancements

- **Real-time alerts**: Convert standard 5-second HTTP polling to integrated WebSockets or Server-Sent Events (SSE).
- **Image/video support**: Append a byte-blob/binary conversion link inside the Alert Payload allowing the React Frontend Table to visibly load the triggering frame sequence directly.
- **Notifications**: Incorporate push notifications routing through Firebase linking seamlessly to specific mobile devices.
