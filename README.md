# BorrowBox

Library borrowing management system. Django REST Framework backend + HTML/JS frontend.

## How to Run

```bash
cd Backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_data
python manage.py runserver &
cd ../frontend
python3 -m http.server 5500
```

If you get "Address already in use", change `5500` to another number like `5501`.

Then open: **http://localhost:5500/admindashboard.html**

## Pages

- http://localhost:5500/admindashboard.html — Dashboard
- http://localhost:5500/students.html — Students (full CRUD)
- http://localhost:5500/employees.html — Employees (full CRUD)
- http://localhost:5500/returns.html — Returns

## CRUD Features

| Action | Students | Employees |
|--------|----------|-----------|
| Create | Add Student button → fill form → Save | Add Employee button → fill form → Save |
| Read | Table loads all records from API | Table loads all records from API |
| Update | Edit icon → modify → Update | Edit icon → modify → Update |
| Delete | Delete icon → confirm → Deleted | Delete icon → confirm → Deleted |

## API Endpoints

Base URL: `http://127.0.0.1:8000/api/`

| Method | URL | Description |
|--------|-----|-------------|
| GET/POST | /api/students/ | List or create students |
| GET/PATCH | /api/students/1/ | View or update a student |
| DELETE | /api/students/1/delete/ | Delete a student |
| GET/POST | /api/employees/ | List or create employees |
| GET/PATCH | /api/employees/1/ | View or update an employee |
| DELETE | /api/employees/1/delete/ | Delete an employee |
| GET | /api/colleges/ | List colleges |
| GET | /api/departments/ | List departments |
| GET | /api/courses/ | List courses |

## Tech Stack

- **Backend:** Python 3, Django 6, Django REST Framework, SQLite
- **Frontend:** HTML, Tailwind CSS (CDN), vanilla JavaScript
