// Simple test script to verify API functionality
// Run with: node test-api.js (after starting the Next.js dev server)

const testAPI = async () => {
  try {
    // Test GET endpoint
    console.log("Testing GET /api/students...");
    const getResponse = await fetch("http://localhost:3000/api/students");
    const getData = await getResponse.json();
    console.log("GET Response:", getData);

    // Test POST with sample data (without file upload)
    console.log("\nTesting POST /api/students...");
    const formData = new FormData();
    formData.append("studentName", "Test Student");
    formData.append("studentId", "SVU/BTCSE/2024/001");
    formData.append("department", "B.Tech in Computer Science and Engineering");
    formData.append("session", "2024-2025");
    formData.append("fatherName", "Test Father");
    formData.append("contactNumber", "9876543210");
    formData.append("bloodGroup", "A+");
    formData.append("emergencyContact", "9876543211");

    const postResponse = await fetch("http://localhost:3000/api/students", {
      method: "POST",
      body: formData,
    });

    const postData = await postResponse.json();
    console.log("POST Response:", postData);
  } catch (error) {
    console.error("Test failed:", error);
  }
};

// Only run if this file is executed directly
if (require.main === module) {
  testAPI();
}
