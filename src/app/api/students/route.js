// import { NextRequest, NextResponse } from 'next/server';
import { getConnection, createStudentsTable } from '../../../../lib/db';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

export async function POST(request) {
  try {
    // Initialize database table if not exists
    await createStudentsTable();
    
    const formData = await request.formData();
    
    // Extract form fields
    const studentData = {
      studentName: formData.get('studentName'),
      studentId: formData.get('studentId'),
      department: formData.get('department'),
      session: formData.get('session'),
      fatherName: formData.get('fatherName'),
      contactNumber: formData.get('contactNumber'),
      bloodGroup: formData.get('bloodGroup'),
      emergencyContact: formData.get('emergencyContact'),
    };

    // Validate required fields
    const requiredFields = ['studentName', 'studentId', 'department', 'session', 'fatherName', 'contactNumber', 'bloodGroup', 'emergencyContact'];
    const missingFields = requiredFields.filter(field => !studentData[field]);
    
    if (missingFields.length > 0) {
      return NextResponse.json(
        { error: `Missing required fields: ${missingFields.join(', ')}` },
        { status: 400 }
      );
    }

    // Handle photo upload
    const photo = formData.get('photo');
    let photoPath = null;

    if (photo && photo.size > 0) {
      // Validate file type
      if (!photo.type.includes('image/')) {
        return NextResponse.json(
          { error: 'Invalid file type. Only images are allowed.' },
          { status: 400 }
        );
      }

      // Validate file size (5MB limit)
      if (photo.size > 5 * 1024 * 1024) {
        return NextResponse.json(
          { error: 'File size too large. Maximum size is 5MB.' },
          { status: 400 }
        );
      }

      // Create uploads directory if it doesn't exist
      const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
      await mkdir(uploadsDir, { recursive: true });

      // Generate unique filename
      const fileExtension = path.extname(photo.name);
      const fileName = `${studentData.studentId.replace(/\//g, '_')}_${Date.now()}${fileExtension}`;
      const filePath = path.join(uploadsDir, fileName);

      // Save file
      const bytes = await photo.arrayBuffer();
      const buffer = Buffer.from(bytes);
      await writeFile(filePath, buffer);

      photoPath = `/uploads/${fileName}`;
    }

    // Insert into database
    const connection = await getConnection();
    
    try {
      const [result] = await connection.execute(
        `INSERT INTO students (
          student_name, student_id, department, session, father_name,
          contact_number, blood_group, emergency_contact, photo_path
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          studentData.studentName,
          studentData.studentId,
          studentData.department,
          studentData.session,
          studentData.fatherName,
          studentData.contactNumber,
          studentData.bloodGroup,
          studentData.emergencyContact,
          photoPath
        ]
      );

      return NextResponse.json(
        {
          message: 'Student data saved successfully',
          studentId: studentData.studentId,
          id: result.insertId
        },
        { status: 201 }
      );

    } catch (dbError) {
      console.error('Database error:', dbError);
      
      // Check if it's a duplicate entry error
      if (dbError.code === 'ER_DUP_ENTRY') {
        return NextResponse.json(
          { error: 'Student ID already exists' },
          { status: 409 }
        );
      }
      
      throw dbError;
    } finally {
      await connection.end();
    }

  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// GET endpoint to retrieve students
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get('studentId');
    
    const connection = await getConnection();
    
    try {
      let query, params;
      
      if (studentId) {
        query = 'SELECT * FROM students WHERE student_id = ?';
        params = [studentId];
      } else {
        query = 'SELECT * FROM students ORDER BY created_at DESC';
        params = [];
      }
      
      const [rows] = await connection.execute(query, params);
      
      return NextResponse.json({
        students: rows
      });
      
    } finally {
      await connection.end();
    }
    
  } catch (error) {
    console.error('GET API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}