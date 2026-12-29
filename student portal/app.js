import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyB5YeekDOKa3w4uXdsgpf7ALcfR-dQ7m8U",
  authDomain: "hostel-issue-tracker-3dff5.firebaseapp.com",
  projectId: "hostel-issue-tracker-3dff5",
  storageBucket: "hostel-issue-tracker-3dff5.firebasestorage.app",
  messagingSenderId: "476105146352",
  appId: "1:476105146352:web:b75122b8a41ed358f4e735",
  measurementId: "G-EW9KN9F9FS"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const entrySection = document.getElementById("entry-section");
const complaintSection = document.getElementById("complaint-section");

const photoInput = document.getElementById("damage-photo");
const photoPreviewWrap = document.getElementById("photo-preview-wrap");
const photoPreviewImg = document.getElementById("photo-preview-img");
const removePhotoBtn = document.getElementById("remove-photo-btn");

let compressedPhotoBase64 = "";
let currentStudent = { name: "", dept: "", year: "" };

function showSection(section) {
  entrySection.classList.add("hidden");
  complaintSection.classList.add("hidden");
  section.classList.remove("hidden");
}

function resetPhotoUI() {
  compressedPhotoBase64 = "";
  photoInput.value = "";
  photoPreviewImg.src = "";
  photoPreviewWrap.classList.add("hidden");
}

function compressImageFile(file, maxWidth = 800, quality = 0.65) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

photoInput.addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    compressedPhotoBase64 = await compressImageFile(file);
    photoPreviewImg.src = compressedPhotoBase64;
    photoPreviewWrap.classList.remove("hidden");
  } catch {
    alert("Camera photo load panna mudiyala, meendum try pannu.");
    resetPhotoUI();
  }
});

removePhotoBtn.addEventListener("click", resetPhotoUI);

// Always start on login/entry page when link is opened
try {
  localStorage.removeItem("studentInfo");
} catch (_) {}
showSection(entrySection);

// 1. Student Login / Entry
document.getElementById("entry-form").addEventListener("submit", (e) => {
  e.preventDefault();
  currentStudent = {
    name: document.getElementById("student-name").value.trim(),
    dept: document.getElementById("student-dept").value,
    year: document.getElementById("student-year").value
  };
  showSection(complaintSection);
});

// 2. Submit Complaint
document.getElementById("complaint-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const statusMsg = document.getElementById("status-msg");
  const submitBtn = document.getElementById("submit-complaint-btn");
  statusMsg.style.color = "#15803d";
  statusMsg.textContent = "";

  submitBtn.disabled = true;
  submitBtn.textContent = "Submitting...";

  try {
    await addDoc(collection(db, "complaints"), {
      studentName: currentStudent.name || "Unknown",
      department: currentStudent.dept || "Unknown",
      year: currentStudent.year || "Unknown",
      hostelBlock: document.getElementById("hostel-block").value.trim(),
      roomNumber: document.getElementById("room-number").value.trim(),
      category: document.getElementById("category").value,
      priority: document.getElementById("priority").value,
      issueTitle: document.getElementById("issue-title").value.trim(),
      details: document.getElementById("issue-details").value.trim(),
      damagePhoto: compressedPhotoBase64 || "",
      status: "Pending",
      createdAt: serverTimestamp()
    });

    statusMsg.textContent = "Complaint submitted successfully!";
    document.getElementById("complaint-form").reset();
    resetPhotoUI();
  } catch (error) {
    statusMsg.style.color = "#dc2626";
    statusMsg.textContent = "Error: " + error.message;
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Submit Complaint";
  }
});

// 3. Logout -> back to login/entry page
document.getElementById("logout-btn").addEventListener("click", () => {
  currentStudent = { name: "", dept: "", year: "" };
  document.getElementById("entry-form").reset();
  document.getElementById("complaint-form").reset();
  document.getElementById("status-msg").textContent = "";
  resetPhotoUI();
  showSection(entrySection);
});