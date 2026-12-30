const STORAGE_KEY = "student-management-records";
const form = document.querySelector("#student-form");
const list = document.querySelector("#student-list");
const search = document.querySelector("#search");
const courseFilter = document.querySelector("#course-filter");
const message = document.querySelector("#form-message");
let students = loadStudents();

function loadStudents() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

function saveStudents() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[character]);
}

function updateStats() {
  document.querySelector("#total-count").textContent = students.length;
  document.querySelector("#active-count").textContent = students.length;
  document.querySelector("#course-count").textContent = new Set(students.map((student) => student.course.toLowerCase())).size;
}

function updateCourseFilter() {
  const selected = courseFilter.value;
  const courses = [...new Set(students.map((student) => student.course))].sort();
  courseFilter.innerHTML = '<option value="">All courses</option>' +
    courses.map((course) => `<option value="${escapeHtml(course)}">${escapeHtml(course)}</option>`).join("");
  courseFilter.value = courses.includes(selected) ? selected : "";
}

function renderStudents() {
  const query = search.value.trim().toLowerCase();
  const selectedCourse = courseFilter.value;
  const filtered = students.filter((student) => {
    const matchesQuery = [student.name, student.email, student.course, student.year]
      .some((value) => value.toLowerCase().includes(query));
    return matchesQuery && (!selectedCourse || student.course === selectedCourse);
  });

  list.innerHTML = filtered.length ? filtered.map((student) => `
    <tr>
      <td><span class="student-name">${escapeHtml(student.name)}</span><br><span class="muted">ID: ${escapeHtml(student.id)}</span></td>
      <td>${escapeHtml(student.email)}</td>
      <td>${escapeHtml(student.course)}</td>
      <td>${escapeHtml(student.year)}</td>
      <td><div class="actions">
        <button class="edit" type="button" data-action="edit" data-id="${escapeHtml(student.id)}">Edit</button>
        <button class="delete" type="button" data-action="delete" data-id="${escapeHtml(student.id)}">Delete</button>
      </div></td>
    </tr>
  `).join("") : '<tr><td colspan="5" class="empty">No matching students found.</td></tr>';

  updateStats();
  updateCourseFilter();
}

function resetForm() {
  form.reset();
  document.querySelector("#student-id").value = "";
  document.querySelector("#form-heading").textContent = "Add a student";
  document.querySelector("#submit-button").textContent = "Add student";
  document.querySelector("#cancel-edit").hidden = true;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const id = document.querySelector("#student-id").value;
  const record = {
    id: id || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
    name: document.querySelector("#name").value.trim(),
    email: document.querySelector("#email").value.trim(),
    course: document.querySelector("#course").value.trim(),
    year: document.querySelector("#year").value
  };

  const duplicate = students.some((student) =>
    student.email.toLowerCase() === record.email.toLowerCase() && student.id !== id
  );
  if (duplicate) {
    message.textContent = "A student with this email already exists.";
    return;
  }

  if (id) {
    students = students.map((student) => student.id === id ? record : student);
    message.textContent = "Student record updated.";
  } else {
    students.push(record);
    message.textContent = "Student added successfully.";
  }

  saveStudents();
  resetForm();
  renderStudents();
});

list.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const student = students.find((item) => item.id === button.dataset.id);
  if (!student) return;

  if (button.dataset.action === "edit") {
    document.querySelector("#student-id").value = student.id;
    document.querySelector("#name").value = student.name;
    document.querySelector("#email").value = student.email;
    document.querySelector("#course").value = student.course;
    document.querySelector("#year").value = student.year;
    document.querySelector("#form-heading").textContent = "Edit student";
    document.querySelector("#submit-button").textContent = "Save changes";
    document.querySelector("#cancel-edit").hidden = false;
    message.textContent = "";
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else if (button.dataset.action === "delete") {
    if (!window.confirm(`Delete the record for ${student.name}?`)) return;
    students = students.filter((item) => item.id !== student.id);
    saveStudents();
    message.textContent = "Student record deleted.";
    renderStudents();
  }
});

document.querySelector("#cancel-edit").addEventListener("click", resetForm);
search.addEventListener("input", renderStudents);
courseFilter.addEventListener("change", renderStudents);
renderStudents();
