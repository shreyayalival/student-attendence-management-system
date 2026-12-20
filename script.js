
// =====================================
// STUDENT ATTENDANCE MANAGEMENT SYSTEM
// =====================================

// Get HTML elements

const studentForm = document.getElementById("studentForm");

const studentName = document.getElementById("studentName");
const rollNumber = document.getElementById("rollNumber");

const studentTable = document.getElementById("studentTable");
const reportTable = document.getElementById("reportTable");

const searchInput = document.getElementById("searchInput");
const attendanceDate = document.getElementById("attendanceDate");

const totalStudents = document.getElementById("totalStudents");
const presentCount = document.getElementById("presentCount");
const absentCount = document.getElementById("absentCount");
const attendanceRate = document.getElementById("attendanceRate");

const emptyMessage = document.getElementById("emptyMessage");


// =====================================
// LOAD DATA FROM LOCAL STORAGE
// =====================================

let students = JSON.parse(
    localStorage.getItem("students")
) || [];

let attendance = JSON.parse(
    localStorage.getItem("attendance")
) || {};


// Set today's date

function getToday() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

attendanceDate.value = getToday();


// =====================================
// SAVE DATA
// =====================================

function saveStudents() {
    localStorage.setItem(
        "students",
        JSON.stringify(students)
    );
}

function saveAttendance() {
    localStorage.setItem(
        "attendance",
        JSON.stringify(attendance)
    );
}


// =====================================
// ADD STUDENT
// =====================================

studentForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = studentName.value.trim();
    const roll = rollNumber.value.trim();

    if (!name || !roll) {
        alert("Please enter all student details.");
        return;
    }

    // Check duplicate roll number

    const exists = students.some(function(student) {
        return student.roll.toLowerCase() === roll.toLowerCase();
    });

    if (exists) {
        alert("This roll number already exists!");
        return;
    }

    // Create student object

    const newStudent = {
        id: Date.now(),
        name: name,
        roll: roll
    };

    students.push(newStudent);

    saveStudents();

    studentForm.reset();

    displayStudents();

    updateDashboard();

    displayReport();

});


// =====================================
// DISPLAY STUDENTS
// =====================================

function displayStudents() {

    studentTable.innerHTML = "";

    const searchText = searchInput.value.toLowerCase();

    const filteredStudents = students.filter(function(student) {

        return (
            student.name.toLowerCase().includes(searchText) ||
            student.roll.toLowerCase().includes(searchText)
        );

    });

    emptyMessage.textContent = students.length === 0
        ? "No students added yet."
        : filteredStudents.length === 0
            ? "No matching students found."
            : "";

    filteredStudents.forEach(function(student) {

        const row = document.createElement("tr");

        const rollCell = document.createElement("td");
        rollCell.textContent = student.roll;

        const nameCell = document.createElement("td");
        nameCell.textContent = student.name;

        const statusCell = document.createElement("td");

        const selectedDate = attendanceDate.value;

        const status = attendance[selectedDate]?.[student.id] || "Not Marked";

        const statusBadge = document.createElement("span");

        statusBadge.className = "status";

        if (status === "Present") {
            statusBadge.classList.add("present");
        } else if (status === "Absent") {
            statusBadge.classList.add("absent");
        } else {
            statusBadge.classList.add("not-marked");
        }

        statusBadge.textContent = status;

        statusCell.appendChild(statusBadge);

        // Action buttons

        const actionCell = document.createElement("td");

        const presentButton = document.createElement("button");

        presentButton.textContent = "Present";
        presentButton.className = "action-btn present-btn";

        presentButton.addEventListener("click", function() {
            markAttendance(student.id, "Present");
        });

        const absentButton = document.createElement("button");

        absentButton.textContent = "Absent";
        absentButton.className = "action-btn absent-btn";

        absentButton.addEventListener("click", function() {
            markAttendance(student.id, "Absent");
        });

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "action-btn delete-btn";

        deleteButton.addEventListener("click", function() {
            deleteStudent(student.id);
        });

        actionCell.append(
            presentButton,
            absentButton,
            deleteButton
        );

        row.append(
            rollCell,
            nameCell,
            statusCell,
            actionCell
        );

        studentTable.appendChild(row);

    });

}


// =====================================
// MARK ATTENDANCE
// =====================================

function markAttendance(id, status) {

    const selectedDate = attendanceDate.value;

    if (!selectedDate) {
        alert("Please select a date.");
        return;
    }

    if (!attendance[selectedDate]) {
        attendance[selectedDate] = {};
    }

    attendance[selectedDate][id] = status;

    saveAttendance();

    displayStudents();

    updateDashboard();

    displayReport();

}


// =====================================
// DELETE STUDENT
// =====================================

function deleteStudent(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this student?"
    );

    if (!confirmDelete) {
        return;
    }

    students = students.filter(function(student) {
        return student.id !== id;
    });

    // Remove attendance records of deleted student

    Object.keys(attendance).forEach(function(date) {
        delete attendance[date][id];
    });

    saveStudents();
    saveAttendance();

    displayStudents();

    updateDashboard();

    displayReport();

}


// =====================================
// UPDATE DASHBOARD
// =====================================

function updateDashboard() {

    const selectedDate = attendanceDate.value;

    const todayRecords = attendance[selectedDate] || {};

    let present = 0;
    let absent = 0;

    students.forEach(function(student) {

        const status = todayRecords[student.id];

        if (status === "Present") {
            present++;
        }

        if (status === "Absent") {
            absent++;
        }

    });

    const marked = present + absent;

    let rate = 0;

    if (marked > 0) {
        rate = Math.round((present / marked) * 100);
    }

    totalStudents.textContent = students.length;

    presentCount.textContent = present;

    absentCount.textContent = absent;

    attendanceRate.textContent = rate + "%";

}


// =====================================
// ATTENDANCE REPORT
// =====================================

function displayReport() {

    reportTable.innerHTML = "";

    students.forEach(function(student) {

        let present = 0;
        let absent = 0;

        // Count attendance across all dates

        Object.values(attendance).forEach(function(records) {

            if (records[student.id] === "Present") {
                present++;
            }

            if (records[student.id] === "Absent") {
                absent++;
            }

        });

        const total = present + absent;

        let percentage = 0;

        if (total > 0) {
            percentage = Math.round((present / total) * 100);
        }

        const row = document.createElement("tr");

        const values = [
            student.roll,
            student.name,
            present,
            absent,
            percentage + "%"
        ];

        values.forEach(function(value) {

            const cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);

        });

        reportTable.appendChild(row);

    });

}


// =====================================
// SEARCH STUDENT
// =====================================

searchInput.addEventListener("input", function() {

    displayStudents();

});


// =====================================
// CHANGE ATTENDANCE DATE
// =====================================

attendanceDate.addEventListener("change", function() {

    displayStudents();

    updateDashboard();

});


// =====================================
// INITIAL DISPLAY
// =====================================

displayStudents();

updateDashboard();

displayReport();
