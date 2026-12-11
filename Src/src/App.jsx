
import React, { useEffect, useMemo, useState } from "react";
import "./Style.css";

// DEFAULT STUDENT DATA
const initialStudents = [
  {
    id: 1,
    name: "Aarav Sharma",
    email: "aarav@gmail.com",
    phone: "9876543210",
    course: "BCA",
    year: "Third Year",
    status: "Active"
  },
  {
    id: 2,
    name: "Priya Patil",
    email: "priya@gmail.com",
    phone: "9876543211",
    course: "BBA",
    year: "Second Year",
    status: "Active"
  },
  {
    id: 3,
    name: "Rahul Verma",
    email: "rahul@gmail.com",
    phone: "9876543212",
    course: "BSc Computer Science",
    year: "First Year",
    status: "Inactive"
  },
  {
    id: 4,
    name: "Sneha Joshi",
    email: "sneha@gmail.com",
    phone: "9876543213",
    course: "BCA",
    year: "Third Year",
    status: "Active"
  }
];

// EMPTY FORM
const emptyForm = {
  name: "",
  email: "",
  phone: "",
  course: "BCA",
  year: "First Year",
  status: "Active"
};

// SAFE STUDENT DATA
function normalizeStudent(student, index) {
  return {
    id: student.id ?? Date.now() + index,
    name: String(student.name || "Unknown Student"),
    email: String(student.email || ""),
    phone: String(student.phone || ""),
    course: String(student.course || "BCA"),
    year: String(student.year || "First Year"),
    status: String(student.status || "Active")
  };
}

function App() {

  // LOAD STUDENTS FROM LOCAL STORAGE
  const [students, setStudents] = useState(() => {
    try {
      const saved = localStorage.getItem("studentRecords");

      if (!saved) {
        return initialStudents;
      }

      const parsed = JSON.parse(saved);

      if (!Array.isArray(parsed)) {
        return initialStudents;
      }

      return parsed.map(normalizeStudent);

    } catch (error) {
      console.error("Error loading students:", error);
      return initialStudents;
    }
  });

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("All");
  const [message, setMessage] = useState("");

  // SAVE STUDENTS
  useEffect(() => {
    try {
      localStorage.setItem(
        "studentRecords",
        JSON.stringify(students)
      );
    } catch (error) {
      console.error("Error saving students:", error);
      setMessage("Unable to save student records.");
    }
  }, [students]);

  // SEARCH AND FILTER
  const filteredStudents = useMemo(() => {
    return students.filter((student) => {

      const keyword = search.toLowerCase();

      const matchesSearch =
        student.name.toLowerCase().includes(keyword) ||
        student.email.toLowerCase().includes(keyword) ||
        student.course.toLowerCase().includes(keyword);

      const matchesCourse =
        courseFilter === "All" ||
        student.course === courseFilter;

      return matchesSearch && matchesCourse;
    });
  }, [students, search, courseFilter]);

  // DASHBOARD STATISTICS
  const activeStudents = students.filter(
    (student) => student.status.toLowerCase() === "active"
  ).length;

  const courses = [
    ...new Set(students.map((student) => student.course))
  ];

  // FORM INPUT HANDLING
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // SHOW ADD FORM
  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  // DISPLAY SUCCESS MESSAGE
  const showSuccess = (text) => {
    setMessage(text);

    setTimeout(() => {
      setMessage("");
    }, 3000);
  };

  // REGISTER OR UPDATE STUDENT
  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.phone.trim()
    ) {
      alert("Please fill in all required fields.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phonePattern = /^[0-9]{10}$/;

    if (!emailPattern.test(form.email.trim())) {
      alert("Please enter a valid email address.");
      return;
    }

    if (!phonePattern.test(form.phone.trim())) {
      alert("Phone number must contain exactly 10 digits.");
      return;
    }

    const duplicateEmail = students.some(
      (student) =>
        student.email.toLowerCase() ===
          form.email.trim().toLowerCase() &&
        student.id !== editingId
    );

    if (duplicateEmail) {
      alert("This email is already registered.");
      return;
    }

    const studentData = {
      ...form,
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim()
    };

    if (editingId !== null) {

      setStudents((previous) =>
        previous.map((student) =>
          student.id === editingId
            ? { ...studentData, id: editingId }
            : student
        )
      );

      showSuccess("Student details updated successfully!");

    } else {

      const newStudent = {
        ...studentData,
        id: Date.now()
      };

      setStudents((previous) => [
        newStudent,
        ...previous
      ]);

      showSuccess("New student registered successfully!");
    }

    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  // EDIT STUDENT
  const handleEdit = (student) => {

    setForm({
      name: student.name,
      email: student.email,
      phone: student.phone,
      course: student.course,
      year: student.year,
      status: student.status
    });

    setEditingId(student.id);
    setShowForm(true);
  };

  // DELETE STUDENT
  const handleDelete = (id) => {

    const confirmed = window.confirm(
      "Are you sure you want to delete this student?"
    );

    if (confirmed) {

      setStudents((previous) =>
        previous.filter((student) => student.id !== id)
      );

      showSuccess("Student deleted successfully!");
    }
  };

  // CLOSE FORM
  const closeForm = () => {
    setShowForm(false);
    setForm(emptyForm);
    setEditingId(null);
  };

  // GET STUDENT INITIALS
  const getInitials = (name) => {
    return String(name || "Unknown")
      .split(" ")
      .map((word) => word[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  return (
    <div className="app-layout">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">S</div>

          <div>
            <h2>StudentHub</h2>
            <span>MANAGEMENT SYSTEM</span>
          </div>
        </div>

        <p className="menu-label">MAIN MENU</p>

        <div className="menu-item active">
          <span>▦</span> Dashboard
        </div>

        <div className="menu-item" onClick={openAddForm}>
          <span>＋</span> Add Student
        </div>

        <div
          className="menu-item"
          onClick={() =>
            document
              .getElementById("student-list")
              ?.scrollIntoView({ behavior: "smooth" })
          }
        >
          <span>♙</span> Students
        </div>

        <div className="sidebar-bottom">

          <div className="admin-card">
            <div className="admin-avatar">GC</div>

            <div>
              <strong>Administrator</strong>
              <small>Admin Account</small>
            </div>
          </div>

          <p>© 2026 StudentHub</p>

        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        {/* TOPBAR */}
        <header className="topbar">

          <div>
            <span className="breadcrumb">
              Pages / Dashboard
            </span>

            <h2>Student Dashboard</h2>
          </div>

          <button className="profile-button">
            <span className="profile-circle">GC</span>
            <span>Admin</span>
            <span>⌄</span>
          </button>

        </header>

        {/* WELCOME SECTION */}
        <section className="welcome-section">

          <div>
            <span className="welcome-tag">OVERVIEW</span>

            <h1>Welcome back, Admin! 👋</h1>

            <p>
              Manage your students, registrations and academic records.
            </p>
          </div>

          <button
            className="primary-button"
            onClick={openAddForm}
          >
            + Register New Student
          </button>

        </section>

        {/* SUCCESS MESSAGE */}
        {message && (
          <div className="success-message">
            ✓ {message}
          </div>
        )}

        {/* DASHBOARD STATISTICS */}
        <section className="stats-grid">

          <div className="stat-card">
            <div className="stat-top">
              <span>Total Students</span>
              <div className="stat-icon purple">♙</div>
            </div>

            <h2>{students.length}</h2>
            <p>Registered students</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Active Students</span>
              <div className="stat-icon green">✓</div>
            </div>

            <h2>{activeStudents}</h2>
            <p>Currently active</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Inactive Students</span>
              <div className="stat-icon orange">◷</div>
            </div>

            <h2>{students.length - activeStudents}</h2>
            <p>Currently inactive</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Total Courses</span>
              <div className="stat-icon blue">▤</div>
            </div>

            <h2>{courses.length}</h2>
            <p>Available courses</p>
          </div>

        </section>

        {/* STUDENT MANAGEMENT */}
        <section
          className="table-section"
          id="student-list"
        >

          <div className="section-heading">

            <div>
              <h2>Student Management</h2>

              <p>
                View, search, edit and manage student records.
              </p>
            </div>

            <button
              className="outline-button"
              onClick={openAddForm}
            >
              + Add Student
            </button>

          </div>

          {/* SEARCH AND FILTER */}
          <div className="filter-bar">

            <div className="search-box">

              <span>⌕</span>

              <input
                type="text"
                placeholder="Search by name, email or course..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              {search && (
                <button onClick={() => setSearch("")}>
                  ×
                </button>
              )}

            </div>

            <select
              value={courseFilter}
              onChange={(e) =>
                setCourseFilter(e.target.value)
              }
            >
              <option value="All">All Courses</option>

              {courses.map((course) => (
                <option key={course} value={course}>
                  {course}
                </option>
              ))}

            </select>

          </div>

          {/* STUDENT TABLE */}
          <div className="table-wrapper">

            <table>

              <thead>
                <tr>
                  <th>STUDENT</th>
                  <th>EMAIL ADDRESS</th>
                  <th>PHONE</th>
                  <th>COURSE</th>
                  <th>YEAR</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>

                {filteredStudents.map((student) => (

                  <tr key={student.id}>

                    <td>
                      <div className="student-profile">

                        <div className="student-avatar">
                          {getInitials(student.name)}
                        </div>

                        <strong>{student.name}</strong>

                      </div>
                    </td>

                    <td>{student.email}</td>
                    <td>{student.phone}</td>
                    <td>{student.course}</td>
                    <td>{student.year}</td>

                    <td>
                      <span
                        className={`status ${
                          String(student.status || "Active").toLowerCase()
                        }`}
                      >
                        {student.status || "Active"}
                      </span>
                    </td>

                    <td>
                      <div className="actions">

                        <button
                          className="edit-button"
                          title="Edit student"
                          onClick={() => handleEdit(student)}
                        >
                          ✎
                        </button>

                        <button
                          className="delete-button"
                          title="Delete student"
                          onClick={() => handleDelete(student.id)}
                        >
                          ⌫
                        </button>

                      </div>
                    </td>

                  </tr>

                ))}

                {filteredStudents.length === 0 && (

                  <tr>
                    <td colSpan="7" className="empty-state">

                      <div>🔍</div>

                      <strong>No students found</strong>

                      <p>
                        Try another search or register a new student.
                      </p>

                    </td>
                  </tr>

                )}

              </tbody>

            </table>

          </div>

          <div className="table-footer">
            Showing {filteredStudents.length} of {students.length} students
          </div>

        </section>

        {/* COURSE OVERVIEW */}
        <section className="course-section">

          <div className="section-heading">

            <div>
              <h2>Course Overview</h2>

              <p>
                Student distribution across courses.
              </p>
            </div>

          </div>

          <div className="course-grid">

            {courses.map((course) => {

              const count = students.filter(
                (student) => student.course === course
              ).length;

              const percentage = students.length
                ? (count / students.length) * 100
                : 0;

              return (

                <div className="course-card" key={course}>

                  <div className="course-symbol">▤</div>

                  <h3>{course}</h3>

                  <p>{count} Students</p>

                  <div className="progress-track">

                    <div
                      className="progress-fill"
                      style={{
                        width: `${percentage}%`
                      }}
                    />

                  </div>

                  <small>
                    {Math.round(percentage)}% of total students
                  </small>

                </div>

              );

            })}

            {courses.length === 0 && (
              <p>No course data available.</p>
            )}

          </div>

        </section>

        {/* FOOTER */}
        <footer className="footer">
          StudentHub © 2026 | Student Registration & Management System
        </footer>

      </main>

      {/* REGISTRATION AND EDIT MODAL */}
      {showForm && (

        <div
          className="modal-overlay"
          onClick={closeForm}
        >

          <div
            className="modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="modal-header">

              <div>
                <span className="welcome-tag">
                  STUDENT DETAILS
                </span>

                <h2>
                  {editingId
                    ? "Edit Student"
                    : "Register New Student"}
                </h2>

                <p>
                  Enter the student information below.
                </p>
              </div>

              <button
                className="close-button"
                onClick={closeForm}
              >
                ×
              </button>

            </div>

            {/* STUDENT FORM */}
            <form onSubmit={handleSubmit}>

              <div className="form-grid">

                <div className="form-group full-width">
                  <label>Full Name *</label>

                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter full name"
                    required
                    maxLength="60"
                  />
                </div>

                <div className="form-group full-width">
                  <label>Email Address *</label>

                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="example@gmail.com"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Phone Number *</label>

                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="10 digit number"
                    maxLength="10"
                    pattern="[0-9]{10}"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Course *</label>

                  <select
                    name="course"
                    value={form.course}
                    onChange={handleChange}
                  >
                    <option>BCA</option>
                    <option>BBA</option>
                    <option>BSc Computer Science</option>
                    <option>BA</option>
                    <option>BCom</option>
                    <option>MCA</option>
                    <option>B.Tech</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Academic Year *</label>

                  <select
                    name="year"
                    value={form.year}
                    onChange={handleChange}
                  >
                    <option>First Year</option>
                    <option>Second Year</option>
                    <option>Third Year</option>
                    <option>Final Year</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Status</label>

                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                  >
                    <option>Active</option>
                    <option>Inactive</option>
                  </select>
                </div>

              </div>

              {/* FORM BUTTONS */}
              <div className="modal-actions">

                <button
                  type="button"
                  className="cancel-button"
                  onClick={closeForm}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                >
                  {editingId
                    ? "Save Changes"
                    : "Register Student"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}

export default App;
