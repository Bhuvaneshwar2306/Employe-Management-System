# Employee Management System (Spring Boot Full-Stack)

A full-stack **Employee Management System** built with **Java 17**, **Spring Boot**, **Spring Data JPA**, **MySQL**, **HTML5**, **CSS3**, **Bootstrap 5**, and **Vanilla JavaScript**. The backend follows a clean layered architecture separating controllers, DTOs, entities, exception handlers, repositories, and service implementations, paired with a responsive frontend under `src/main/resources/static/`.

---
## PROJECT LINK: https://employe-management-system-production.up.railway.app/

## System Architecture & Flowchart

The application processes client interactions from the Bootstrap 5 + JavaScript frontend through RESTful endpoints and Spring Boot's layered backend into MySQL:

##OUTPUT(

1. [AddEmployee]
(https://github.com/Bhuvaneshwar2306/SpringBoot-Employe-Management-System-/blob/main/docs/screenshots/AddEmployee(output).png)

2. [DashBoard]
(https://github.com/Bhuvaneshwar2306/SpringBoot-Employe-Management-System-/blob/main/docs/screenshots/DashBoard(output).png)

3. [Directory]
(https://github.com/Bhuvaneshwar2306/SpringBoot-Employe-Management-System-/blob/main/docs/screenshots/Directory(output).png)

4. [Experience Report]
(https://github.com/Bhuvaneshwar2306/SpringBoot-Employe-Management-System-/blob/main/docs/screenshots/Experience%20Report(output).png)

5. [Name Prefix Report]
(https://github.com/Bhuvaneshwar2306/SpringBoot-Employe-Management-System-/blob/main/docs/screenshots/Name%20Prefix%20Report(output).png)

6. [Salary Report]
(https://github.com/Bhuvaneshwar2306/SpringBoot-Employe-Management-System-/blob/main/docs/screenshots/Salary%20Report(output).png)
)

### Request & Data Flow
1. **Frontend (`src/main/resources/static/`)**: `index.html`, `css/style.css`, and `js/app.js` render the UI, validate user inputs client-side, send asynchronous `fetch()` requests (including `URLSearchParams` for query/filter parameters), and update DOM state and alert/status badges.
2. **Controller Layer (`EmployeeController`)**: Exposes REST endpoints, handles HTTP methods and status codes (`200`, `201`, `204`, `400`, `404`), and delegates business operations to the service layer.
3. **DTO & Validation Layer (`EmployeeDTO`, Jakarta/Bean Validation)**: Transfers structured request/response payloads and enforces field/domain constraints alongside client checks.
4. **Service Layer (`EmployeeService`, `EmployeeServiceImpl`)**: Implements business logic, entity-DTO mapping, filtering/reporting rules, and transactional boundaries.
5. **Repository & Entity Layer (`EmployeeRepository`, `Employee`)**: Uses Spring Data JPA to persist and query employee records in MySQL.
6. **Exception Handling (`ResourceNotFoundException`, `GlobalExceptionHandler`)**: Catches missing resources and validation/runtime errors to return structured JSON error responses.

---

## Features & Rubric Highlights

- **Frontend (HTML5, CSS3, Bootstrap 5, JS)**: Responsive layout, CRUD controls, filter/search query handling via `URLSearchParams`, status/alert messages, and clean client-side feedback.
- **Backend (Spring Boot REST API & Spring Data JPA)**: Structured 4-layer architecture (`controller`, `service`/`service.impl`, `repository`, `entity` + `dto` + `exception`) backed by MySQL.
- **Validation & Error Handling**: Combined client-side and server-side validation with consistent HTTP status codes and structured JSON error responses via `@ControllerAdvice` / `@RestControllerAdvice`.
- **Documentation & Verification**: Complete setup steps, endpoint reference, and live execution/database output screenshots.

---

## Project Structure

```text
employee-management/
├── docs/
│   └── screenshots/
│       ├── AddEmployee(output).png
│       ├── DashBoard(output).png
│       ├── Directory(output).png
│       ├── Experience Report(output).png
│       ├── Name Prefix Report(output).png
│       └── Salary Report(output).png
├── src/
│   ├── main/
│   │   ├── java/
│   │   │   └── com/example/employeemanagement/
│   │   │       ├── EmployeeManagementApplication.java
│   │   │       ├── controller/
│   │   │       │   └── EmployeeController.java
│   │   │       ├── dto/
│   │   │       │   └── EmployeeDTO.java
│   │   │       ├── entity/
│   │   │       │   └── Employee.java
│   │   │       ├── exception/
│   │   │       │   ├── GlobalExceptionHandler.java
│   │   │       │   └── ResourceNotFoundException.java
│   │   │       ├── repository/
│   │   │       │   └── EmployeeRepository.java
│   │   │       └── service/
│   │   │           ├── EmployeeService.java
│   │   │           └── impl/
│   │   │               └── EmployeeServiceImpl.java
│   │   └── resources/
│   │       ├── static/
│   │       │   ├── css/
│   │       │   │   └── style.css
│   │       │   ├── js/
│   │       │   │   └── app.js
│   │       │   └── index.html
│   │       ├── templates/
│   │       └── application.properties
│   └── test/
│       └── java/
│           └── com/example/employeemanagement/
│               └── EmployeeManagementApplicationTests.java
├── target/
├── HELP.md
├── mvnw
├── mvnw.cmd
├── pom.xml
└── README.md
```[cite: 6, 15]


```markdown
![Dashboard](<docs/screenshots/DashBoard(output).png>)
![Add Employee](<docs/screenshots/AddEmployee(output).png>)
![Directory](<docs/screenshots/Directory(output).png>)
![Experience Report](<docs/screenshots/Experience Report(output).png>)
![Name Prefix Report](<docs/screenshots/Name Prefix Report(output).png>)
![Salary Report](<docs/screenshots/Salary Report(output).png>)
```[cite: 15]


