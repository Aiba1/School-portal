# School Portal

A full-stack web application for managing school schedules, built with Django REST Framework and Angular 17.

## 🎓 Features

- **Role-based Access Control**: Admin, Teacher, and Student roles with specific permissions
- **Schedule Management**: View and manage class schedules with Lecture/Practice differentiation
- **News & Updates**: Announcement system for schedule changes and notifications
- **JWT Authentication**: Secure token-based authentication
- **Responsive UI**: Clean, modern interface with Angular Material

## 📁 Project Structure

```
/school-portal/
├── backend/                 # Django REST Framework API
│   ├── core/               # Main Django app
│   ├── school_portal/      # Django project settings
│   └── manage.py
├── frontend/               # Angular 17 application
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/
│   │   │   ├── services/
│   │   │   ├── guards/
│   │   │   └── models/
│   │   └── environments/
│   └── angular.json
├── docker-compose.yml
└── README.md
```

## 🗄️ Entity Relationship Diagram

```mermaid
erDiagram
    User {
        int id PK
        string email UK
        string password
        string full_name
        enum role "ADMIN|TEACHER|STUDENT"
        datetime created_at
        datetime updated_at
    }
    
    Subject {
        int id PK
        string name
    }
    
    ClassSession {
        int id PK
        string class_name
        int subject_id FK
        int teacher_id FK
        enum day_of_week "MON|TUE|WED|THU|FRI|SAT|SUN"
        time start_time
        time end_time
        string room
        enum session_type "LECTURE|PRACTICE"
        datetime created_at
        datetime updated_at
    }
    
    NewsPost {
        int id PK
        string title
        text content
        int author_id FK
        int related_session_id FK "nullable"
        datetime created_at
    }
    
    ChangeRequest {
        int id PK
        int teacher_id FK
        int session_id FK
        text request_text
        enum status "PENDING|APPROVED|REJECTED"
        text admin_comment
        datetime created_at
        datetime updated_at
    }
    
    SessionStudents {
        int session_id FK
        int student_id FK
    }
    
    User ||--o{ ClassSession : "teaches"
    User ||--o{ NewsPost : "authors"
    User ||--o{ ChangeRequest : "requests"
    User }o--o{ ClassSession : "enrolled_in"
    Subject ||--o{ ClassSession : "has"
    ClassSession ||--o| NewsPost : "related_to"
    ClassSession ||--o{ ChangeRequest : "has"
```

## 📊 Use Case Diagrams

### Admin Use Cases
```plantuml
@startuml Admin Use Cases
left to right direction
skinparam packageStyle rectangle

actor Admin

rectangle "School Portal" {
    usecase "Login" as UC1
    usecase "Manage Users" as UC2
    usecase "Create User" as UC2a
    usecase "Update User" as UC2b
    usecase "Delete User" as UC2c
    usecase "Manage Schedules" as UC3
    usecase "Create Schedule" as UC3a
    usecase "Update Schedule" as UC3b
    usecase "Delete Schedule" as UC3c
    usecase "Assign Students" as UC3d
    usecase "Manage News" as UC4
    usecase "Create News Post" as UC4a
    usecase "Update News Post" as UC4b
    usecase "Delete News Post" as UC4c
    usecase "View All Schedules" as UC5
    usecase "Approve/Reject Change Requests" as UC6
    usecase "Logout" as UC7
}

Admin --> UC1
Admin --> UC2
Admin --> UC3
Admin --> UC4
Admin --> UC5
Admin --> UC6
Admin --> UC7

UC2 ..> UC2a : <<include>>
UC2 ..> UC2b : <<include>>
UC2 ..> UC2c : <<include>>
UC3 ..> UC3a : <<include>>
UC3 ..> UC3b : <<include>>
UC3 ..> UC3c : <<include>>
UC3 ..> UC3d : <<include>>
UC4 ..> UC4a : <<include>>
UC4 ..> UC4b : <<include>>
UC4 ..> UC4c : <<include>>
@enduml
```

### Teacher Use Cases
```plantuml
@startuml Teacher Use Cases
left to right direction
skinparam packageStyle rectangle

actor Teacher

rectangle "School Portal" {
    usecase "Login" as UC1
    usecase "View Own Schedule" as UC2
    usecase "Update Session Type" as UC3
    usecase "Create Change Request" as UC4
    usecase "View Change Requests" as UC5
    usecase "View News" as UC6
    usecase "Logout" as UC7
}

Teacher --> UC1
Teacher --> UC2
Teacher --> UC3
Teacher --> UC4
Teacher --> UC5
Teacher --> UC6
Teacher --> UC7

UC3 ..> UC2 : <<extend>>
@enduml
```

### Student Use Cases
```plantuml
@startuml Student Use Cases
left to right direction
skinparam packageStyle rectangle

actor Student

rectangle "School Portal" {
    usecase "Login" as UC1
    usecase "View Assigned Schedule" as UC2
    usecase "Filter Schedule by Day" as UC3
    usecase "View News" as UC4
    usecase "Logout" as UC5
}

Student --> UC1
Student --> UC2
Student --> UC3
Student --> UC4
Student --> UC5

UC3 ..> UC2 : <<extend>>
@enduml
```

## 📈 Activity Diagrams

### Login Activity
```plantuml
@startuml Login Activity
start
:User opens School Portal;
:Display Login Page;
:User enters email and password;
:Click Sign In;

if (Credentials valid?) then (yes)
    :Generate JWT tokens;
    :Store tokens in localStorage;
    :Get user role;
    
    if (Role == ADMIN?) then (yes)
        :Redirect to Admin Dashboard;
    elseif (Role == TEACHER?) then (yes)
        :Redirect to Teacher Dashboard;
    else (STUDENT)
        :Redirect to Student Dashboard;
    endif
else (no)
    :Display error message;
    :Stay on Login Page;
endif

stop
@enduml
```

### View Schedule Activity
```plantuml
@startuml View Schedule Activity
start
:User navigates to Dashboard;
:System checks JWT token;

if (Token valid?) then (yes)
    :Get user role from token;
    
    if (Role == ADMIN?) then (yes)
        :Fetch all schedules;
    elseif (Role == TEACHER?) then (yes)
        :Fetch schedules where teacher = current user;
    else (STUDENT)
        :Fetch schedules where student is enrolled;
    endif
    
    :Display schedules in cards;
    :Show session type (Lecture/Practice);
    :Show day, time, room info;
else (no)
    :Redirect to Login;
endif

stop
@enduml
```

### Admin Creates Schedule Activity
```plantuml
@startuml Admin Creates Schedule
start
:Admin clicks "Add New Schedule";
:Display schedule form;
:Admin fills form fields;
note right
  - Class name
  - Subject
  - Teacher
  - Day of week
  - Start/End time
  - Room
  - Session type
  - Students
end note

:Admin clicks Submit;

if (Form valid?) then (yes)
    :Send POST /api/sessions;
    
    if (API success?) then (yes)
        :Display success message;
        :Refresh schedules list;
    else (no)
        :Display API error;
    endif
else (no)
    :Show validation errors;
endif

stop
@enduml
```

### Admin Posts News Activity
```plantuml
@startuml Admin Posts News
start
:Admin navigates to News tab;
:Display existing news posts;
:Admin clicks "Add News Post";
:Display news form;
:Admin enters title and content;
:Admin clicks Submit;

if (Form valid?) then (yes)
    :Send POST /api/news;
    
    if (API success?) then (yes)
        :Display success message;
        :Add new post to list;
        :Post visible to all users on Home page;
    else (no)
        :Display error message;
    endif
else (no)
    :Show validation errors;
endif

stop
@enduml
```

## 🚀 Getting Started

### Prerequisites

- Python 3.10+
- Node.js 18+ and npm
- PostgreSQL (optional, SQLite works for development)

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run migrations
python manage.py migrate

# Create seed data (demo users and sample data)
python manage.py seed_data

# Run development server
python manage.py runserver
```

The API will be available at `http://localhost:8000`
API Documentation at `http://localhost:8000/api/docs/`

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Run development server
ng serve
```

The application will be available at `http://localhost:4200`

## 🔑 Demo Accounts

| Role    | Email              | Password    |
|---------|-------------------|-------------|
| Admin   | admin@school.com  | admin123    |
| Teacher | john@school.com   | teacher123  |
| Student | sarah@school.com  | student123  |

## 🐳 Docker Setup (Optional)

```bash
# Build and run all services
docker-compose up --build

# Backend: http://localhost:8000
# Frontend: http://localhost:4200
```

## 📚 API Endpoints

### Authentication
- `POST /api/auth/login/` - Login with email/password
- `POST /api/auth/refresh/` - Refresh access token
- `POST /api/auth/logout/` - Logout (blacklist token)

### Users (Admin only)
- `GET /api/users/` - List users (filter by role)
- `POST /api/users/` - Create user
- `PATCH /api/users/{id}/` - Update user
- `DELETE /api/users/{id}/` - Delete user

### Subjects
- `GET /api/subjects/` - List subjects
- `POST /api/subjects/` - Create subject (Admin)

### Sessions/Schedules
- `GET /api/sessions/` - List sessions (filtered by role)
- `POST /api/sessions/` - Create session (Admin)
- `PATCH /api/sessions/{id}/` - Update session
- `DELETE /api/sessions/{id}/` - Delete session (Admin)
- `POST /api/sessions/{id}/assign-students/` - Assign students (Admin)
- `POST /api/sessions/{id}/unassign-students/` - Remove students (Admin)

### News
- `GET /api/news/` - List news posts
- `POST /api/news/` - Create post (Admin)
- `PATCH /api/news/{id}/` - Update post (Admin)
- `DELETE /api/news/{id}/` - Delete post (Admin)

### Change Requests
- `GET /api/change-requests/` - List requests
- `POST /api/change-requests/` - Create request (Teacher)
- `PATCH /api/change-requests/{id}/` - Update status (Admin)

## 🛡️ Security Features

- JWT-based authentication with access and refresh tokens
- Role-based access control (RBAC)
- CORS configuration for frontend
- Password hashing with Django's PBKDF2
- Token blacklisting on logout

## 📝 License

MIT License
