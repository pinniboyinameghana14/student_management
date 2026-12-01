const form = document.getElementById("student-form");
const idInput = document.getElementById("student-id");
const nameInput = document.getElementById("student-name");
const emailInput = document.getElementById("student-email");
const courseInput = document.getElementById("student-course");
const tableBody = document.getElementById("student-table-body");
const totalCount = document.getElementById("total-count");
const searchInput = document.getElementById("search-input");
const emptyMessage = document.getElementById("empty-message");
const formMessage = document.getElementById("form-message");
const formHeading = document.getElementById("form-heading");
const saveButton = document.getElementById("save-button");
const cancelButton = document.getElementById("cancel-button");

let students = JSON.parse(localStorage.getItem("studentRecords") || "[]");
let editingId = null;

function saveStudents() {
  localStorage.setItem("studentRecords", JSON.stringify(students));
}

function showMessage(message, isError = false) {
  formMessage.textContent = message;
  formMessage.classList.toggle("error", isError);
}

function resetForm() {
  form.reset();
  editingId = null;
  formHeading.textContent = "Add a student";
  saveButton.textContent = "Add student";
  cancelButton.hidden = true;
}

function renderStudents() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = students.filter(student =>
    [student.id, student.name, student.email, student.course]
      .some(value => value.toLowerCase().includes(query))
  );

  tableBody.innerHTML = "";
  filtered.forEach(student => {
    const row = document.createElement("tr");

    [student.id, student.name, student.email, student.course].forEach(value => {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.appendChild(cell);
    });

    const actionsCell = document.createElement("td");
    const actions = document.createElement("div");
    actions.className = "action-group";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "edit-button";
    editButton.textContent = "Edit";
    editButton.addEventListener("click", () => editStudent(student.id));

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-button";
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", () => deleteStudent(student.id));

    actions.append(editButton, deleteButton);
    actionsCell.appendChild(actions);
    row.appendChild(actionsCell);
    tableBody.appendChild(row);
  });

  totalCount.textContent = students.length;
  emptyMessage.hidden = filtered.length > 0;
  emptyMessage.textContent = students.length === 0
    ? "No student records yet. Add your first student above."
    : "No matching students found.";
}

form.addEventListener("submit", event => {
  event.preventDefault();

  const student = {
    id: idInput.value.trim(),
    name: nameInput.value.trim(),
    email: emailInput.value.trim(),
    course: courseInput.value
  };

  const duplicate = students.some(existing =>
    existing.id.toLowerCase() === student.id.toLowerCase() &&
    existing.id !== editingId
  );

  if (duplicate) {
    showMessage("That student ID already exists. Please use a different ID.", true);
    idInput.focus();
    return;
  }

  if (editingId) {
    students = students.map(existing =>
      existing.id === editingId ? student : existing
    );
    showMessage("Student details updated successfully.");
  } else {
    students.push(student);
    showMessage("Student added successfully.");
  }

  saveStudents();
  resetForm();
  renderStudents();
});

function editStudent(id) {
  const student = students.find(item => item.id === id);
  if (!student) return;

  editingId = id;
  idInput.value = student.id;
  nameInput.value = student.name;
  emailInput.value = student.email;
  courseInput.value = student.course;
  formHeading.textContent = "Edit student";
  saveButton.textContent = "Update student";
  cancelButton.hidden = false;
  showMessage("Update the details and click Update student.");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function deleteStudent(id) {
  const student = students.find(item => item.id === id);
  if (!student || !window.confirm(`Delete the record for ${student.name}?`)) return;

  students = students.filter(item => item.id !== id);
  if (editingId === id) resetForm();
  saveStudents();
  renderStudents();
  showMessage("Student record deleted.");
}

cancelButton.addEventListener("click", () => {
  resetForm();
  showMessage("Edit cancelled.");
});

searchInput.addEventListener("input", renderStudents);

renderStudents();
