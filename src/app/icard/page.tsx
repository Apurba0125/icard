"use client";

import { useEffect, useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { toast } from "react-hot-toast";
import { FaPrint, FaTimes, FaSpinner } from "react-icons/fa";
import { toPng } from "html-to-image";
import "./card.css";

// Define types for form data
interface FormData {
  studentName: string;
  studentId: string;
  department: string;
  course: string;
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
  "B.Tech in Computer Science and Engineering",
  "B.Tech in Computer Science and Engineering (Lateral)",
  "B.Tech in Electrical Engineering",
  "B.Tech in Electrical Engineering (Lateral)",
  "B.Tech in Mechanical Engineering",
  "B.Tech in Mechanical Engineering (Lateral)",
  "B.Tech in Civil Engineering",
  "B.Tech in Civil Engineering (Lateral)",
  "B.Tech in Electronics & Communication Engineering",
  "B.Tech in Electronics & Communication Engineering (Lateral)",

  "Diploma in Computer Science & Technology",
  "Diploma in Computer Science & Technology (Lateral)",
  "Diploma in Electrical Engineering",
  "Diploma in Electrical Engineering (Lateral)",
  "Diploma in Mechanical Engineering",
  "Diploma in Mechanical Engineering (Lateral)",

  "Bachelor of Computer Applications",
  "B.Sc.(H) in Advanced Networking & Cyber Security",
  "Master of Computer Applications",
  "M.Sc. in Advanced Networking & Cyber Security",

  "B.Sc.(H) in Biotechnology",
  "B.Sc.(H) in Microbiology",
  "M.Sc. In Biotechnology",
  "M.Sc. In Microbiology",

  "B.Sc. In Medical Laboratory Technology",
  "B.Sc. In Medical Radiology & Imaging Technology",

  "Bachelor of Optometry",
  "Bachelor of Physiotherapy",
  "B.Sc.(H) in Clinical Nutrition & Dietetics",
  "M.Sc. In Food & Nutrition",
  "M.Sc./M.A. In Applied Psychology",

  "BBA",
  "BBA (Digital Marketing)",
  "BBA (Hospital Management)",
  "BBA (Hospitality & Hotel Management)",

  "MBA",
  "MBA (Hospital Management)",

  "BBA LL.B. (Hons.)",
  "B.A. LL.B. (Hons.)",
  "LL.B. (Hons.)",
];


// map every course to its session range
const courseSessionMap: Record<string, string> = {
  "B.Tech in Computer Science and Engineering": "2025-2029",
  "B.Tech in Computer Science and Engineering (Lateral)": "2025-2028",
  "B.Tech in Electrical Engineering": "2025-2029",
  "B.Tech in Electrical Engineering (Lateral)": "2025-2028",
  "B.Tech in Mechanical Engineering": "2025-2029",
  "B.Tech in Mechanical Engineering (Lateral)": "2025-2028",
  "B.Tech in Civil Engineering": "2025-2029",
  "B.Tech in Civil Engineering (Lateral)": "2025-2028",
  "B.Tech in Electronics & Communication Engineering": "2025-2029",
  "B.Tech in Electronics & Communication Engineering (Lateral)": "2025-2028",

  "Diploma in Computer Science & Technology": "2025-2028",
  "Diploma in Computer Science & Technology (Lateral)": "2025-2027",
  "Diploma in Electrical Engineering": "2025-2028",
  "Diploma in Electrical Engineering (Lateral)": "2025-2027",
  "Diploma in Mechanical Engineering": "2025-2028",
  "Diploma in Mechanical Engineering (Lateral)": "2025-2027",

  "Bachelor of Computer Applications": "2025-2029",
  "B.Sc.(H) in Advanced Networking & Cyber Security": "2025-2029",
  "Master of Computer Applications": "2025-2027",
  "M.Sc. in Advanced Networking & Cyber Security": "2025-2027",

  "B.Sc.(H) in Biotechnology": "2025-2029",
  "B.Sc.(H) in Microbiology": "2025-2029",
  "M.Sc. In Biotechnology": "2025-2027",
  "M.Sc. In Microbiology": "2025-2027",

  "B.Sc. In Medical Laboratory Technology": "2025-2028",
  "B.Sc. In Medical Radiology & Imaging Technology": "2025-2028",

  "Bachelor of Optometry": "2025-2029",
  "Bachelor of Physiotherapy": "2025-2030",
  "B.Sc.(H) in Clinical Nutrition & Dietetics": "2025-2029",
  "M.Sc. In Food & Nutrition": "2025-2027",
  "M.Sc./M.A. In Applied Psychology": "2025-2027",

  "BBA": "2025-2029",
  "BBA (Digital Marketing)": "2025-2029",
  "BBA (Hospital Management)": "2025-2029",
  "BBA (Hospitality & Hotel Management)": "2025-2029",

  "MBA": "2025-2027",
  "MBA (Hospital Management)": "2025-2027",

  "BBA LL.B. (Hons.)": "2025-2030",
  "B.A. LL.B. (Hons.)": "2025-2030",
  "LL.B. (Hons.)": "2025-2028",
};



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
  const CARD_WIDTH = 640;
  const CARD_HEIGHT = 1006;
  const ASSETS = [
    "/logo-main.png",
    "/register-sig.jpeg",
    "/web-qr-svu.png",
    "/fb-qr-svu.png",
    "/insta-qr-svu.png",
  ];
  const { register, handleSubmit, setValue, watch, formState: { errors } } =
    useForm<FormData>({
      // resolver: yupResolver(schema),
    });

  const watchPhoto = watch("photo");

  const selectedCourse = watch("department");

  useEffect(() => {
    if (selectedCourse && courseSessionMap[selectedCourse]) {
      setValue("session", courseSessionMap[selectedCourse]);
    }
  }, [selectedCourse, setValue]);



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

  const preloadAssets = async () => {
    if (typeof window === "undefined") return;
    await Promise.all(
      ASSETS.map(
        (src) =>
          new Promise<void>((resolve) => {
            const img = new window.Image();
            img.onload = () => resolve();
            img.onerror = () => resolve(); // fail-safe to avoid blocking
            img.src = src;
          })
      )
    );
  };

  const handleDownload = async (
    ref: React.RefObject<HTMLDivElement>,
    type: string
  ) => {
    if (!ref.current || !formData) return;

    try {
      await preloadAssets();
      const dataUrl = await toPng(ref.current, {
        cacheBust: true,
        pixelRatio: 2,
        canvasWidth: CARD_WIDTH,
        canvasHeight: CARD_HEIGHT,
        style: {
          width: `${CARD_WIDTH}px`,
          height: `${CARD_HEIGHT}px`,
        },
      });

      const safe = (str: string) =>
        str
          .toLowerCase()
          .replace(/[^a-z0-9]+/gi, "-")
          .replace(/--+/g, "-")
          .replace(/(^-|-$)/g, "");

      // build filename
      const studentName = safe(formData.studentName || "student");
      const studentId = safe(formData.studentId || "id");

      // final name format: name-id-type.png
      const fileName = `${studentName}-${studentId}-${type}.png`;

      const link = document.createElement("a");
      link.download = fileName;
      link.href = dataUrl;
      link.click();

      toast.success(`Downloaded: ${fileName}`);
    } catch (error) {
      toast.error("Could not generate the image. Please try again.");
      console.error("Download error", error);
    }
  };


  // ID Card Preview Component
  const IdCardPreview = () => {
    if (!formData) return null;

    const fields = [
      { label: "ID", value: formData.studentId },
      { label: "Course", value: formData.department },
      { label: "Session", value: formData.session },
      { label: "Father Name", value: formData.fatherName },
      { label: "Contact Number", value: formData.contactNumber },
      { label: "Blood Group", value: formData.bloodGroup },
      { label: "Emergency Contact", value: formData.emergencyContact },
    ];

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg p-6 max-w-[90vw] w-full max-h-[90vh] overflow-y-auto"
          style={{
            fontWeight: 700,
            fontFamily:
              'system-ui, "Segoe UI", Roboto, Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol"',
          }}>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-gray-800">ID Card Preview</h2>
            <button
              onClick={() => setShowPreview(false)}
              className="text-gray-500 hover:text-gray-700"
            >
              <FaTimes className="h-6 w-6" />
            </button>
          </div>

          <div className="flex flex-col items-center">
            {/* Card Container */}
            <div className="flex flex-wrap gap-6 justify-center w-full mb-6">
              {/* Card Front */}
              <div
                ref={frontRef}
                className="idcard_Front bg-white rounded-lg shadow-md border border-gray-300 flex flex-col relative p-4 overflow-hidden"
                style={{ width: `${CARD_WIDTH}px`, height: `${CARD_HEIGHT}px` }}
              >
                <span
                  className="absolute top-0 right-0 
                  w-0 h-0
                  border-l-[644px] border-l-transparent
                  border-r-0
                  border-t-[540px] border-t-[#35aff0] opacity-50"
                ></span>

                <div className="relative z-10 flex flex-col h-full">
                  {/* Header */}
                  <div className="flex items-start gap-2 p-3 relative z-10">
                    <img src="/logo-main.png" alt="logo" width={100} height={100} />
                    <div className="text-[#1a237e] leading-tight">
                      <h2 className="text-[25px] font-bold uppercase" style={{ fontWeight: '800' }}>
                        SWAMI VIVEKANANDA UNIVERSITY
                      </h2>
                      <h3 className="text-[22px] text-gray-700" style={{ fontWeight: '800' }}>
                        Excellence - Innovation - Entrepreneurship
                      </h3>
                      <p className="text-[18px] text-gray-600" style={{ fontWeight: '800' }}>
                        Barasat - Barrackpore Road, Telini Para <br />
                        Bara Kanthalia, Kolkata - 700 121
                      </p>
                    </div>
                  </div>

                  {/* Title */}
                  <div className="mt-3 mb-3 text-center font-bold text-[22px] text-red-700 border-b-2 border-red-700 pb-1 tracking-wide" style={{ fontWeight: '800' }}>
                    STUDENT IDENTITY CARD
                  </div>

                  {/* Photo */}
                  <div className="flex justify-center mt-4">
                    <div className="w-[130px] h-[150px] border-2 border-[#0c3837] rounded-sm overflow-hidden">
                      {previewImage ? (
                        <img
                          src={previewImage}
                          alt="student"
                          width={95}
                          height={115}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gray-100">
                          <span className="text-[10px] text-gray-500">No Photo</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Name */}
                  <div className="text-center mt-5 mb-5 border-gray-300 py-1">
                    <h3 className="text-[26px] text-[#000] uppercase" style={{ fontWeight: '800' }}>
                      {formData.studentName}
                    </h3>
                  </div>

                  {/* Details */}
                  <div className="flex flex-col gap-[12px] text-black px-6 py-3 flex-1">
                    {fields.map((field, index) => (
                      <div
                        key={index}
                        className="grid grid-cols-[230px_16px_1fr] gap-2 items-start leading-snug"
                      >
                        <span className="font-bold text-[24px]" style={{ fontWeight: '800', }}>{field.label}</span>
                        <span className="font-bold text-center text-[26px]" style={{ fontWeight: '800', }}>:</span>
                        <span className="font-bold break-words whitespace-normal text-[25px]" style={{ fontWeight: '800', }}>
                          {field.value}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Signature */}
                  <div className="flex justify-end items-center px-6 pb-1 absolute bottom-0 right-0">
                    <div className="text-[15px] text-black text-center">
                      <img
                        src="/register-sig-png.png"
                        alt="Authorized signature"
                        width={100}
                        height={100}
                        className="mx-auto mb-1 object-contain"
                      />
                      Authorized Signature
                      <div className="w-[100px] border-t-2 border-black mx-auto mt-0.5"></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card Back */}
              <div
                ref={backRef}
                className="bg-gray-50 rounded-lg shadow-md border border-gray-300 relative p-5 flex flex-col justify-between"
                style={{ width: `${CARD_WIDTH}px`, height: `${CARD_HEIGHT}px` }}
              >
                {/* Watermark */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-50">
                  <img src="/logo-main.png" alt="logo" width={200} height={200} />
                </div>

                {/* Rules */}
                <div className="relative">
                  <div className="text-center font-bold text-[22px] text-red-700 mb-4" style={{ fontWeight: '800' }}>
                    RULES & REGULATIONS
                  </div>
                  <ul className="text-[23px] leading-snug text-black space-y-[10px] px-3" style={{ fontWeight: '800', listStyleType: 'disc', paddingLeft: '40px' }}>
                    {rules.map((rule, i) => (
                      <li key={i} className="relative">
                        {/* <span className="absolute left-0 text-[#1a237e]">•</span> */}
                        {rule}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* QR + Website */}
                <div className="w-full relative z-10">
                  <div className="flex justify-center gap-8 mb-4" style={{ fontWeight: '800' }}>
                    {[
                      { title: "Web", qr: "/web-qr-svu.png" },
                      { title: "Facebook", qr: "/fb-qr-svu.png" },
                      { title: "Instagram", qr: "/insta-qr-svu.png" },
                    ].map((item, i) => (
                      <div key={i} className="flex flex-col items-center gap-2">
                        <div className="w-[100px] h-[100px] border border-gray-300 bg-white flex items-center justify-center overflow-hidden">
                          <img
                            src={item.qr}
                            alt={`${item.title} QR`}
                            width={100}
                            height={100}
                            className="object-cover w-full h-full"
                          />
                        </div>
                        <div className="text-[17px] font-bold text-[#1a237e]" style={{ fontWeight: '800' }}>{item.title}</div>
                      </div>
                    ))}
                  </div>

                  <div className="bg-[#1a237e] rounded py-2 px-3">
                    <div className="text-center font-bold text-[18px] text-white truncate">
                      www.swamivivekanandauriversity.ac.in
                    </div>
                  </div>
                </div>
              </div>


            </div>

            {/* Print Buttons */}
            <div className="flex gap-4">
              {/* <button
                onClick={() => handlePrint(frontRef)}
                className="bg-[#1a237e] text-white px-4 py-2 text-sm rounded shadow hover:bg-[#283593] transition flex items-center gap-2"
              >
                <FaPrint className="mr-1" />
                Print Front
              </button> */}
              {/* <button
                onClick={() => handlePrint(backRef)}
                className="bg-[#1a237e] text-white px-4 py-2 text-sm rounded shadow hover:bg-[#283593] transition flex items-center gap-2"
              >
                <FaPrint className="mr-1" />
                Print Back
              </button> */}
              <button
                onClick={() => handleDownload(frontRef, "front")}
                className="bg-green-600 text-white px-4 py-2 text-sm rounded shadow hover:bg-green-700 transition flex items-center gap-2 cursor-pointer"
              >
                Download Front PNG
              </button>
              <button
                onClick={() => handleDownload(backRef, "back")}
                className="bg-green-600 text-white px-4 py-2 text-sm rounded shadow hover:bg-green-700 transition flex items-center gap-2 cursor-pointer"
              >
                Download Back PNG
              </button>
              <button
                onClick={() => setShowPreview(false)}
                className="bg-gray-500 text-white px-4 py-2 text-sm rounded shadow hover:bg-gray-600 transition cursor-pointer"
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
                    <img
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
                    Course *
                  </label>
                  <select
                    {...register("department")}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select Course</option>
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
                    value={watch("session") ?? ""}
                    onChange={(e) => setValue("session", e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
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
