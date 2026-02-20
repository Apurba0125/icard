"use client";

import { useEffect, useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { toast } from "react-hot-toast";
import { FaPrint, FaTimes, FaSpinner } from "react-icons/fa";
import Image from "next/image";
import "./card.css";

// Define types for form data
interface FormData {
  studentName: string;
  studentId: string;
  department: string;
  session: string;
  fatherName: string;
  contactNumber: string;
  bloodGroup: string;
  emergencyContact: string;
  photo: FileList;
}

// Validation schema
// const schema = yup.object({
//   studentName: yup
//     .string()
//     .required("Student name is required")
//     .min(2, "Name must be at least 2 characters"),
//   studentId: yup
//     .string()
//     .required("Student ID is required")
//     .matches(
//       /^SVU\/BTCSE\/\d{4}\/\d{3}$/,
//       "Student ID format should be SVU/BTCSE/YYYY/XXX"
//     ),
//   department: yup.string().required("Department is required"),
//   session: yup
//     .string()
//     .required("Session is required")
//     .matches(/^\d{4}-\d{4}$/, "Session format should be YYYY-YYYY"),
//   fatherName: yup
//     .string()
//     .required("Father name is required")
//     .min(2, "Father name must be at least 2 characters"),
//   contactNumber: yup
//     .string()
//     .required("Contact number is required")
//     .matches(/^\d{10}$/, "Contact number must be 10 digits"),
//   bloodGroup: yup
//     .string()
//     .required("Blood group is required")
//     .oneOf(
//       ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
//       "Invalid blood group"
//     ),
//   emergencyContact: yup
//     .string()
//     .required("Emergency contact is required")
//     .matches(/^\d{10}$/, "Emergency contact must be 10 digits"),
//   photo: yup
//     .mixed<FileList>()
//     .required("Photo is required")
//     .test("fileSize", "File size too large (max 5MB)", (value) => {
//       if (!value || !value[0]) return false;
//       return value[0].size <= 5000000; // 5MB
//     })
//     .test(
//       "fileType",
//       "Invalid file type (only JPG, PNG allowed)",
//       (value) => {
//         if (!value || !value[0]) return false;
//         return ["image/jpeg", "image/png", "image/jpg"].includes(value[0].type);
//       }
//     ),
// });

const rawDepartments = [
  "B.Sc(H) Clinical Nutrition & Dietetics",
  "Bachelor of Optometry",
  "B.Sc. MLT",
  "B.Sc. MRIT",
  "B.Sc. Anesthesia & OT Technology",
  "BPT (Bachelor of Physiotherapy)",
  "M.Optom (Master of Optometry)",
  "MPT (M.Sc. Physiotherapy)",
  "M.Sc. Applied Psychology",
  "M.Sc. Food & Nutrition",

  "BCA",
  "B.Sc. ANCS",
  "B.Sc. Animation & Multimedia",
  "MCA",
  "M.Sc. ANCS",
  "M.Sc. Animation",
  "Diploma CST",
  "Diploma EE",
  "Diploma ME",
  "Diploma CE",
  "Diploma CST ",
  "Diploma EE ",
  "Diploma ME ",
  "Diploma CE ",
  "B.Tech CSE",
  "B.Tech DS (Data Science)",
  "B.Tech EE",
  "B.Tech ECE",
  "B.Tech ME",
  "B.Tech CE",
  "B.Tech EE ",
  "B.Tech ECE ",
  "B.Tech ME ",
  "B.Tech CE ",
  "B.Tech CSE ",
  "M.Tech CSE",
  "M.Tech EE",
  "M.Tech ECE",
  "M.Tech ME",
  "M.Tech CE",
  "B.Tech CSE ",

  "B.Sc(H) Agriculture",
  "M.Sc. Agriculture",
  "B.Sc(H) Biotechnology",
  "B.Sc(H) Microbiology",
  "M.Sc. Biotechnology",
  "M.Sc. Microbiology",

  "BBA",
  "BBA Digital Marketing",
  "BBA Hospital Management",
  "BBA Hotel Management",
  "MBA",
  "MBA Agribusiness",
  "MHA ",

  "B.A(H) Journalism & Mass Communication",
  "M.A. Journalism & Mass Communication",
  "BA LL.B (Hons.)",
  "BBA LL.B (Hons.)",
  "LL.B (Hons.)"
];

const departments = [...new Set(rawDepartments.map(d => d.trim()))];

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const rules = [
  "Every student must carry this card with him/her for necessary identification.",
  "This card is not transferable.",
  "In case of loss of this card, the student has to file a GD and to deposit Rs. 200 for a duplicate card.",
  "This card should be preserved till the completion of the course.",
];

export default function StudentIdForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [formData, setFormData] = useState<FormData | null>(null);

  const frontRef = useRef<HTMLDivElement>(null) as React.RefObject<HTMLDivElement>;
  const backRef = useRef<HTMLDivElement>(null) as React.RefObject<HTMLDivElement>;
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<FormData>({
    // resolver: yupResolver(schema),
  });

  const watchPhoto = watch("photo");

  // Handle image preview
  useEffect(() => {
    if (watchPhoto && watchPhoto[0]) {
      const file = watchPhoto[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  }, [watchPhoto]);

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    setFormData(data);
    setShowPreview(true);
    setIsSubmitting(false);
    toast.success("Form data ready for preview!");
  };

  // Print function with proper type checking
  const handlePrint = (ref: React.RefObject<HTMLDivElement>) => {
    if (!ref.current) return;

    const cardHtml = ref.current.outerHTML;
    const styles = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
      .map((el) => el.outerHTML)
      .join('\n');

    const printWindow = window.open("", "", "width=900,height=1200");
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
        <head>
          <title>Print ID Card</title>
          ${styles}
          <style>
            @page {
              size: A4;
              margin: 0;
            }
            html, body {
              height: 100%;
              margin: 0;
              padding: 0;
              background: #f8fafc;
            }
            body {
              display: flex;
              align-items: center;
              justify-content: center;
              min-height: 100vh;
              width: 100vw;
            }
          </style>
        </head>
        <body>
          ${cardHtml}
          <script>
            window.onload = function() {
              window.print();
              window.onafterprint = function() { window.close(); }
            }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // ID Card Preview Component
  const IdCardPreview = () => {
    if (!formData) return null;

    const fields = [
      { label: "ID", value: formData.studentId },
      { label: "Department", value: formData.department },
      { label: "Session", value: formData.session },
      { label: "Father Name", value: formData.fatherName },
      { label: "Contact Number", value: formData.contactNumber },
      { label: "Blood Group", value: formData.bloodGroup },
      { label: "Emergency Contact", value: formData.emergencyContact },
    ];

    return (
      <div
        style={{
          position: "fixed",
          inset: 0,
          backgroundColor: "rgba(0,0,0,0.6)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 9999,
          padding: "16px",
          color: "rgba(0,0,0,1)",
          fontFamily: "Arial, Helvetica, sans-serif",
          fontWeight: 700,
          WebkitFontSmoothing: "none",
          MozOsxFontSmoothing: "grayscale",
        }}
      >
        <div
          style={{
            backgroundColor: "white",
            borderRadius: "8px",
            padding: "24px",
            maxWidth: "90vw",
            width: "100%",
            maxHeight: "90vh",
            overflowY: "auto",
          }}
        >
          {/* Header */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "16px",
            }}
          >
            <h2
              style={{
                fontSize: "24px",
                fontWeight: 700,
                margin: 0,
                color: "rgba(0,0,0,1)",
              }}
            >
              ID Card Preview
            </h2>

            <button
              onClick={() => setShowPreview(false)}
              style={{
                fontSize: "16px",
                color: "rgba(80,80,80,1)",
                cursor: "pointer",
                border: "none",
                background: "transparent",
              }}
            >
              <FaTimes style={{ width: "24px", height: "24px" }} />
            </button>
          </div>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            {/* Container */}
            <div
              style={{
                display: "flex",
                gap: "24px",
                flexWrap: "wrap",
                justifyContent: "center",
                width: "100%",
                marginBottom: "24px",
              }}
            >
              {/* Card Front */}
              <div
                ref={frontRef}
                style={{
                  width: "640px",
                  height: "1006px",
                  backgroundColor: "white",
                  border: "1px solid black",
                  position: "relative",
                  display: "flex",
                  flexDirection: "column",
                  padding: "16px",
                  fontFamily: 'system-ui, "Segoe UI", Roboto, Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol"',
                  fontWeight: 700,
                }}
              >
                {/* Top Gradient Shape */}
                {/* <span
                  style={{
                    position: "absolute",
                    top: 0,
                    right: 0,
                    width: 0,
                    height: 0,
                    borderLeft: "634px solid transparent",
                    borderRight: "0",
                    borderTop: "534px solid rgba(180,229,255,0.5)",
                  }}
                /> */}

                {/* <span>
                  <Image
                    src="/bg-over.jpg"
                    alt="background"
                    width={640}
                    height={1006}
                    style={{
                      width: "100%",
                      height: "auto",
                      position: "absolute",
                      top: 0,
                      left: 0,
                    }}
                  />
                </span> */}

                {/* Content Wrapper */}
                <div style={{ position: "relative", zIndex: 10, flex: 1 }}>
                  {/* Header */}
                  <div style={{ display: "flex", gap: "12px", padding: "12px" }}>
                    <Image src="/logo-main.png" alt="logo" width={60} height={105} style={{ flexShrink: '0', flexGrow: '1' }} />

                    <div style={{ color: "#000" }}>
                      <h2
                        style={{
                          fontSize: "23px",
                          fontWeight: 800,
                          margin: 0,
                          color: "rgba(0,14,161,1)",
                          textTransform: "uppercase",
                        }}
                      >
                        SWAMI VIVEKANANDA UNIVERSITY
                      </h2>

                      <h3
                        style={{
                          fontSize: "20px",
                          fontWeight: 700,
                          margin: "4px 0",
                          color: "black",
                        }}
                      >
                        Excellence - Innovation - Entrepreneurship
                      </h3>

                      <p
                        style={{
                          fontSize: "18px",
                          margin: "4px 0",
                          fontWeight: 700,
                        }}
                      >
                        Barasat - Barrackpore Road, Telini Para <br />
                        Bara Kanthatia, Kolkata - 706 424
                      </p>
                    </div>
                  </div>

                  {/* Title */}
                  <div
                    style={{
                      textAlign: "center",
                      margin: "12px 0",
                      fontSize: "20px",
                      fontWeight: 800,
                      borderBottom: "2px solid rgba(185,28,28,1)",
                      color: "rgba(185,28,28,1)",
                      paddingBottom: "4px",
                      textTransform: "uppercase",
                    }}
                  >
                    Student Identity Card
                  </div>

                  {/* Photo */}
                  <div style={{ display: "flex", justifyContent: "center", marginTop: "16px" }}>
                    <div
                      style={{
                        width: "95px",
                        height: "115px",
                        border: "2px solid black",
                        borderRadius: "4px",
                        overflow: "hidden",
                      }}
                    >
                      {previewImage ? (
                        <Image
                          src={previewImage}
                          alt="student"
                          width={95}
                          height={115}
                          style={{ objectFit: "cover", width: "100%", height: "100%" }}
                        />
                      ) : (
                        <div
                          style={{
                            width: "100%",
                            height: "100%",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            backgroundColor: "#fff",
                            fontSize: "12px",
                            color: "#000",
                          }}
                        >
                          No Photo
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Name */}
                  <div
                    style={{
                      textAlign: "center",
                      margin: "24px 0",
                      padding: "4px 0",
                      borderTop: "2px solid black",
                      borderBottom: "2px solid black",
                    }}
                  >
                    <h3
                      style={{
                        fontSize: "24px",
                        fontWeight: "bold",
                        margin: 0,
                        color: "rgba(0,14,161,1)",
                        textTransform: "uppercase",
                        fontFamily: 'system-ui, "Segoe UI", Roboto, Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol"',
                        WebkitFontSmoothing: "antialiased",
                        MozOsxFontSmoothing: "grayscale",
                        textRendering: "optimizeLegibility",
                      }}
                    >
                      {formData.studentName}
                    </h3>
                  </div>

                  {/* Details */}
                  <div style={{
                    padding: "16px",
                    fontSize: "18px",
                    fontFamily: 'Verdana, Helvetica, Arial, sans-serif',
                    color: "rgba(0,0,0,1)",
                  }}
                  >
                    {fields.map((field, index) => (
                      <div key={index} style={{ display: "flex", marginBottom: "8px" }}>
                        <span style={{ width: "250px", fontWeight: "bold" }}>{field.label}</span>
                        <span style={{ marginRight: "4px", fontWeight: "bold" }}>:</span>
                        <span style={{ fontWeight: "bold" }}>{field.value}</span>
                      </div>
                    ))}
                  </div>

                  {/* Signature */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "flex-end",
                      padding: "16px",
                      paddingBottom: "24px",
                    }}
                  >
                    <div style={{ textAlign: "center", fontSize: "18px" }}>
                      <Image
                        src="/register-sig.jpeg"
                        alt="signature"
                        width={160}
                        height={160}
                        style={{ marginBottom: "4px" }}
                      />
                      Authorized Signature
                      <div
                        style={{
                          width: "180px",
                          marginTop: "4px",
                          borderTop: "1px solid black",
                          marginLeft: "auto",
                          marginRight: "auto",
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Card Back */}
              <div
                ref={backRef}
                style={{
                  width: "640px",
                  height: "1006px",
                  backgroundColor: "white",
                  border: "1px solid black",
                  display: "flex",
                  flexDirection: "column",
                  padding: "20px",
                  fontFamily: "Arial, Helvetica, sans-serif",
                  fontWeight: 700,
                  position: "relative",
                }}
              >
                {/* Watermark */}
                <div
                  style={{
                    position: "absolute",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    opacity: 0.06,
                  }}
                >
                  <Image src="/logo-main.png" alt="logo" width={200} height={200} />
                </div>

                {/* Rules */}
                <div>
                  <div
                    style={{
                      textAlign: "center",
                      fontSize: "20px",
                      marginBottom: "12px",
                      color: "rgba(185,28,28,1)",
                    }}
                  >
                    Rules & Regulations
                  </div>

                  <ul style={{ fontSize: "16px", paddingLeft: "24px", lineHeight: "20px" }}>
                    {rules.map((rule, i) => (
                      <li key={i} style={{ marginBottom: "8px" }}>
                        {rule}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Website */}
                <div style={{ marginTop: "auto", textAlign: "center" }}>
                  <div
                    style={{
                      backgroundColor: "rgba(0,14,161,1)",
                      padding: "8px 12px",
                      borderRadius: "4px",
                      color: "white",
                      fontSize: "16px",
                      fontWeight: 700,
                    }}
                  >
                    www.swamivivekanandauriversity.ac.in
                  </div>
                </div>
              </div>
            </div>

            {/* Buttons */}
            <div style={{ display: "flex", gap: "12px" }}>
              <button
                onClick={() => handlePrint(frontRef)}
                style={{
                  backgroundColor: "rgba(0,14,161,1)",
                  color: "white",
                  padding: "8px 16px",
                  borderRadius: "6px",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  border: "none",
                  cursor: "pointer",
                  fontWeight: 700,
                }}
              >
                <FaPrint /> Print Front
              </button>

              <button
                onClick={() => handlePrint(backRef)}
                style={{
                  backgroundColor: "rgba(0,14,161,1)",
                  color: "white",
                  padding: "8px 16px",
                  borderRadius: "6px",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  border: "none",
                  cursor: "pointer",
                  fontWeight: 700,
                }}
              >
                <FaPrint /> Print Back
              </button>

              <button
                onClick={() => setShowPreview(false)}
                style={{
                  backgroundColor: "rgba(80,80,80,1)",
                  color: "white",
                  padding: "8px 16px",
                  borderRadius: "6px",
                  border: "none",
                  cursor: "pointer",
                  fontWeight: 700,
                }}
              >
                Back to Form
              </button>
            </div>
          </div>
        </div>
      </div>



    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 py-12 px-4 sm:px-6 lg:px-8">
      {showPreview && <IdCardPreview />}

      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Student ID Card Application
          </h1>
          <p className="text-gray-600">
            Swami Vivekananda University - Barasat, Kolkata
          </p>
        </div>

        {/* Form */}
        <div className="bg-white rounded-xl shadow-lg p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 text-black">
            {/* Photo Upload Section */}
            <div className="bg-gray-50 p-6 rounded-lg">
              <h3 className="text-lg font-semibold mb-4 text-gray-800">
                Student Photo (check)
              </h3>
              <div className="flex flex-col md:flex-row items-start gap-6">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Upload Photo *
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    {...register("photo")}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  {errors.photo && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.photo.message}
                    </p>
                  )}
                  <p className="mt-1 text-sm text-gray-500">
                    JPG, PNG only. Max size: 5MB
                  </p>
                </div>

                {previewImage && (
                  <div className="w-32 h-40 border-2 border-gray-200 rounded-lg overflow-hidden">
                    <Image
                      src={previewImage}
                      alt="Preview"
                      width={128}
                      height={160}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Personal Information */}
            <div className="bg-gray-50 p-6 rounded-lg">
              <h3 className="text-lg font-semibold mb-4 text-gray-800">
                Personal Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Student Name *
                  </label>
                  <input
                    type="text"
                    {...register("studentName")}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter full name"
                  />
                  {errors.studentName && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.studentName.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Father Name *
                  </label>
                  <input
                    type="text"
                    {...register("fatherName")}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter father name"
                  />
                  {errors.fatherName && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.fatherName.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Blood Group *
                  </label>
                  <select
                    {...register("bloodGroup")}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select blood group</option>
                    {bloodGroups.map((group) => (
                      <option key={group} value={group}>
                        {group}
                      </option>
                    ))}
                  </select>
                  {errors.bloodGroup && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.bloodGroup.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Academic Information */}
            <div className="bg-gray-50 p-6 rounded-lg">
              <h3 className="text-lg font-semibold mb-4 text-gray-800">
                Academic Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Student ID *
                  </label>
                  <input
                    type="text"
                    {...register("studentId")}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="SVU/BTCSE/2024/469"
                  />
                  {errors.studentId && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.studentId.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Department *
                  </label>
                  <select
                    {...register("department")}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select department</option>
                    {departments.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                  {errors.department && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.department.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Session *
                  </label>
                  <input
                    type="text"
                    {...register("session")}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="2024-2025"
                  />
                  {errors.session && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.session.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Contact Information */}
            <div className="bg-gray-50 p-6 rounded-lg">
              <h3 className="text-lg font-semibold mb-4 text-gray-800">
                Contact Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Contact Number *
                  </label>
                  <input
                    type="tel"
                    {...register("contactNumber")}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="9876543210"
                  />
                  {errors.contactNumber && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.contactNumber.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Emergency Contact *
                  </label>
                  <input
                    type="tel"
                    {...register("emergencyContact")}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="7699261793"
                  />
                  {errors.emergencyContact && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.emergencyContact.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Rules and Regulations */}
            <div className="bg-red-50 border border-red-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-4 text-red-800">
                Rules and Regulations
              </h3>
              <ul className="space-y-2 text-sm text-red-700">
                {rules.map((rule, index) => (
                  <li key={index}>• {rule}</li>
                ))}
              </ul>
            </div>

            {/* Submit Button */}
            <div className="pt-6">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isSubmitting ? (
                  <span className="flex items-center justify-center">
                    <FaSpinner className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" />
                    Processing...
                  </span>
                ) : (
                  "Preview ID Card"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}