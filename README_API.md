# Student ID Card API Setup

This Next.js application includes a MySQL API for submitting and retrieving student ID card applications.

## Setup Instructions

### 1. Database Setup

1. Install MySQL on your system
2. Create a database named `icard_db` (or use your preferred name)
3. Update the `.env.local` file with your database credentials:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password_here
DB_NAME=icard_db
```

### 2. Install Dependencies

The required packages are already installed:
- `mysql2` - MySQL driver for Node.js
- `multer` - File upload handling

### 3. Database Schema

The API will automatically create the `students` table with the following structure:

```sql
CREATE TABLE students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_name VARCHAR(255) NOT NULL,
  student_id VARCHAR(50) UNIQUE NOT NULL,
  department VARCHAR(255) NOT NULL,
  session VARCHAR(20) NOT NULL,
  father_name VARCHAR(255) NOT NULL,
  contact_number VARCHAR(10) NOT NULL,
  blood_group ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-') NOT NULL,
  emergency_contact VARCHAR(10) NOT NULL,
  photo_path VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

## API Endpoints

### POST /api/students
Submit a new student ID card application.

**Request:** FormData with the following fields:
- `studentName` (string, required)
- `studentId` (string, required, format: SVU/BTCSE/YYYY/XXX)
- `department` (string, required)
- `session` (string, required, format: YYYY-YYYY)
- `fatherName` (string, required)
- `contactNumber` (string, required, 10 digits)
- `bloodGroup` (string, required, one of: A+, A-, B+, B-, AB+, AB-, O+, O-)
- `emergencyContact` (string, required, 10 digits)
- `photo` (file, optional, max 5MB, JPG/PNG only)

**Response:**
```json
{
  "message": "Student data saved successfully",
  "studentId": "SVU/BTCSE/2024/001",
  "id": 1
}
```

### GET /api/students
Retrieve student records.

**Query Parameters:**
- `studentId` (optional) - Get specific student by ID

**Response:**
```json
{
  "students": [
    {
      "id": 1,
      "student_name": "John Doe",
      "student_id": "SVU/BTCSE/2024/001",
      "department": "B.Tech in Computer Science and Engineering",
      "session": "2024-2025",
      "father_name": "John's Father",
      "contact_number": "9876543210",
      "blood_group": "A+",
      "emergency_contact": "9876543211",
      "photo_path": "/uploads/SVU_BTCSE_2024_001_1234567890.jpg",
      "created_at": "2024-01-01T00:00:00.000Z",
      "updated_at": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

## File Upload

- Photos are stored in the `public/uploads/` directory
- File names are generated as: `{studentId}_{timestamp}.{extension}`
- Maximum file size: 5MB
- Allowed formats: JPG, PNG, JPEG

## Running the Application

1. Start the development server:
```bash
npm run dev
```

2. The form is available at: `http://localhost:3000/icard/add`
3. API endpoints are available at: `http://localhost:3000/api/students`

## Testing

You can test the API using the included test script:
```bash
# Make sure the dev server is running first
npm run dev

# In another terminal, run:
node test-api.js
```

## Error Handling

The API includes comprehensive error handling for:
- Missing required fields
- Invalid file types/sizes
- Duplicate student IDs
- Database connection issues
- File upload errors