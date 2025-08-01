# Task-KPI Management System

Hệ thống quản lý Task và KPI với giao diện web hiện đại và backend Spring Boot.

## 📋 Mục lục

- [Tổng quan hệ thống](#tổng-quan-hệ-thống)
- [Yêu cầu hệ thống](#yêu-cầu-hệ-thống)
- [Cài đặt và cấu hình](#cài-đặt-và-cấu-hình)
- [Chạy ứng dụng](#chạy-ứng-dụng)
- [Cấu trúc dự án](#cấu-trúc-dự-án)
- [API Documentation](#api-documentation)
- [Troubleshooting](#troubleshooting)
- [Đóng góp](#đóng-góp)

## 🎯 Tổng quan hệ thống

Task-KPI Management System là một hệ thống quản lý công việc và KPI với các tính năng:

### Tính năng chính:
- **Quản lý người dùng**: Đăng ký, đăng nhập với 3 role: Admin, Manager, Staff
- **Quản lý team**: Tạo và quản lý các team
- **Quản lý task**: Tạo, cập nhật, theo dõi tiến độ task
- **Báo cáo KPI**: Theo dõi hiệu suất và tạo báo cáo
- **Giao diện responsive**: Hỗ trợ đa thiết bị

### Kiến trúc hệ thống:
- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Backend**: Spring Boot 3.5.4, Java 21
- **Database**: MySQL 8.0
- **Security**: JWT Authentication
- **Documentation**: Swagger/OpenAPI

## 💻 Yêu cầu hệ thống

### Phần mềm cần thiết:
- **Java**: JDK 21 hoặc cao hơn
- **Maven**: 3.6+ 
- **MySQL**: 8.0 hoặc cao hơn
- **Node.js**: 14+ (để chạy frontend nếu cần)

### Kiểm tra phiên bản:
```bash
java -version
mvn -version
mysql --version
```

## ⚙️ Cài đặt và cấu hình

### 1. Clone repository
```bash
git clone <repository-url>
cd Task_KPI
```

### 2. Cấu hình Database

#### Tạo database MySQL:
```sql
CREATE DATABASE Task_KPI CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'taskkpi_user'@'localhost' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON Task_KPI.* TO 'taskkpi_user'@'localhost';
FLUSH PRIVILEGES;
```

#### Cấu hình biến môi trường:
Tạo file `.env` trong thư mục gốc của dự án:

```env
# Database Configuration
DB_USERNAME=taskkpi_user
DB_PASSWORD=your_password

# JWT Configuration
JWT_SIGNER_KEY=your_super_secret_jwt_key_at_least_256_bits_long_for_security
```

### 3. Cấu hình ứng dụng

File cấu hình chính: `Task_KPI/src/main/resources/application.yml`

```yaml
server:
  port: 8080
  servlet:
    context-path: /Task_KPI
    session:
      cookie:
        secure: true
        http-only: true
        same-site: strict

spring:
  application:
    name: Task_KPI
  datasource:
    url: "jdbc:mysql://localhost:3306/Task_KPI"
    username: ${DB_USERNAME}
    password: ${DB_PASSWORD}
    driver-class-name: com.mysql.cj.jdbc.Driver

  jpa:
    hibernate:
      ddl-auto: update
    show-sql: true
    database-platform: org.hibernate.dialect.MySQL8Dialect
    properties:
      hibernate:
        format_sql: true

jwt:
  signerKey: ${JWT_SIGNER_KEY}

springdoc:
  api-docs:
    enabled: true
    path: /v3/api-docs
  swagger-ui:
    path: /swagger-ui.html
```

## 🚀 Chạy ứng dụng

### 1. Build và chạy Backend

```bash
# Di chuyển vào thư mục backend
cd Task_KPI

# Clean và build project
mvn clean install

# Chạy ứng dụng Spring Boot
mvn spring-boot:run
```

Hoặc sử dụng Maven wrapper:
```bash
./mvnw clean install
./mvnw spring-boot:run
```

### 2. Chạy Frontend

Frontend được thiết kế để chạy trực tiếp từ file HTML. Mở file `index.html` trong trình duyệt hoặc sử dụng local server:

```bash
# Sử dụng Python (nếu có)
python -m http.server 8000

# Hoặc sử dụng Node.js (nếu có)
npx http-server -p 8000
```

### 3. Truy cập ứng dụng

- **Frontend**: http://localhost:8000 (hoặc mở trực tiếp file index.html)
- **Backend API**: http://localhost:8080/Task_KPI
- **Swagger UI**: http://localhost:8080/Task_KPI/swagger-ui.html
- **API Docs**: http://localhost:8080/Task_KPI/v3/api-docs

## 📁 Cấu trúc dự án

```
Task_KPI/
├── Task_KPI/                    # Backend Spring Boot
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/taskKpi/
│   │   │   │   ├── configuration/     # Cấu hình Security, JWT
│   │   │   │   ├── controller/        # REST Controllers
│   │   │   │   ├── dto/              # Data Transfer Objects
│   │   │   │   ├── entity/           # JPA Entities
│   │   │   │   ├── enums/            # Enums
│   │   │   │   ├── exception/        # Exception handling
│   │   │   │   ├── mapper/           # MapStruct mappers
│   │   │   │   ├── repository/       # JPA Repositories
│   │   │   │   ├── service/          # Business logic
│   │   │   │   └── utils/            # Utility classes
│   │   │   └── resources/
│   │   │       ├── application.yml   # Cấu hình ứng dụng
│   │   │       ├── static/           # Static resources
│   │   │       └── templates/        # Templates
│   │   └── test/                     # Unit tests
│   ├── pom.xml                       # Maven dependencies
│   └── mvnw                          # Maven wrapper
├── index.html                        # Trang chủ/Login
├── admin.html                        # Giao diện Admin
├── manager.html                      # Giao diện Manager
├── staff.html                        # Giao diện Staff
├── styles.css                        # CSS styles
├── script.js                         # JavaScript chung
├── admin.js                          # Logic Admin
├── manager.js                        # Logic Manager
├── staff.js                          # Logic Staff
└── utils.js                          # Utility functions
```

## 🔧 API Documentation

### Authentication Endpoints:
- `POST /Task_KPI/api/auth/login` - Đăng nhập
- `POST /Task_KPI/api/auth/register` - Đăng ký
- `POST /Task_KPI/api/auth/introspect` - Kiểm tra token

### User Management:
- `GET /Task_KPI/api/users` - Lấy danh sách users
- `POST /Task_KPI/api/users` - Tạo user mới
- `PUT /Task_KPI/api/users/{id}` - Cập nhật user
- `DELETE /Task_KPI/api/users/{id}` - Xóa user

### Team Management:
- `GET /Task_KPI/api/teams` - Lấy danh sách teams
- `POST /Task_KPI/api/teams` - Tạo team mới
- `PUT /Task_KPI/api/teams/{id}` - Cập nhật team
- `DELETE /Task_KPI/api/teams/{id}` - Xóa team

### Task Management:
- `GET /Task_KPI/api/tasks` - Lấy danh sách tasks
- `POST /Task_KPI/api/tasks` - Tạo task mới
- `PUT /Task_KPI/api/tasks/{id}` - Cập nhật task
- `DELETE /Task_KPI/api/tasks/{id}` - Xóa task

### KPI Management:
- `GET /Task_KPI/api/kpi` - Lấy báo cáo KPI
- `GET /Task_KPI/api/kpi/team/{teamId}` - KPI theo team

## 🔍 Troubleshooting

### Lỗi thường gặp:

#### 1. Lỗi kết nối database:
```
Error: Could not create connection to database server
```
**Giải pháp:**
- Kiểm tra MySQL service đang chạy
- Kiểm tra thông tin kết nối trong `.env`
- Đảm bảo database `Task_KPI` đã được tạo

#### 2. Lỗi JWT:
```
JWT signature verification failed
```
**Giải pháp:**
- Kiểm tra `JWT_SIGNER_KEY` trong file `.env`
- Đảm bảo key có độ dài ít nhất 256 bits

#### 3. Lỗi port đã được sử dụng:
```
Web server failed to start. Port 8080 was already in use
```
**Giải pháp:**
- Thay đổi port trong `application.yml`
- Hoặc tắt ứng dụng đang sử dụng port 8080

#### 4. Lỗi CORS:
```
Access to fetch at 'http://localhost:8080' from origin 'http://localhost:8000' has been blocked by CORS policy
```
**Giải pháp:**
- Backend đã được cấu hình CORS
- Đảm bảo frontend và backend chạy đúng port

### Logs và Debug:
```bash
# Xem logs Spring Boot
tail -f logs/spring-boot.log

# Debug mode
mvn spring-boot:run -Dspring-boot.run.jvmArguments="-Ddebug=true"
```

## 👥 Roles và Permissions

### Admin:
- Quản lý tất cả users
- Quản lý teams
- Xem tất cả tasks và KPI
- Tạo báo cáo tổng hợp

### Manager:
- Quản lý team của mình
- Tạo và quản lý tasks
- Xem KPI của team
- Phân công công việc

### Staff:
- Xem tasks được giao
- Cập nhật trạng thái task
- Xem KPI cá nhân

## 🔒 Security

- **JWT Authentication**: Token-based authentication
- **Password Encryption**: BCrypt hashing
- **CORS Configuration**: Cross-origin resource sharing
- **Input Validation**: Bean validation
- **SQL Injection Protection**: JPA/Hibernate

## 📊 Database Schema

### Users Table:
- id, email, password, firstName, lastName, role, createdAt, updatedAt

### Teams Table:
- id, name, description, managerId, createdAt, updatedAt

### Tasks Table:
- id, title, description, status, priority, assigneeId, teamId, dueDate, createdAt, updatedAt

### TaskHistory Table:
- id, taskId, status, comment, updatedBy, updatedAt

### KpiRecord Table:
- id, userId, teamId, month, year, completedTasks, totalTasks, performance, createdAt

## 🚀 Deployment

### Production Deployment:

1. **Build JAR file:**
```bash
mvn clean package -DskipTests
```

2. **Run JAR file:**
```bash
java -jar target/Task_KPI-0.0.1-SNAPSHOT.jar
```

3. **Environment Variables:**
```bash
export DB_USERNAME=prod_user
export DB_PASSWORD=prod_password
export JWT_SIGNER_KEY=prod_jwt_key
```
