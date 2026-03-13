// Load users from localStorage or set default
let users = JSON.parse(localStorage.getItem("users")) || [
  {username: "username", password: "password"}
];

const appointments = [];
const waitingList = [];
const patients = [
  {username: "username", first_name: "Demo", last_name: "User", contact_number: "09123456789", email: "demo@example.com"}
];
const schedules = [
  {staff: "Dr. Admin", day: "Monday", start: "09:00", end: "17:00"},
  {staff: "Dr. Admin", day: "Tuesday", start: "09:00", end: "17:00"}
];
const reports = [
  {title: "Daily Report", content: "8 patients served today."},
  {title: "Monthly Report", content: "120 patients served this month."}
];

// Utility: show popup message
function showMessage(msg, type="error") {
  const box = document.createElement("div");
  box.className = "popup " + type;
  box.innerText = msg;
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 3000); // auto-hide after 3s
}

// User login
function userLogin(e) {
  e.preventDefault();
  const u = document.getElementById("user-username").value;
  const p = document.getElementById("user-password").value;

  users = JSON.parse(localStorage.getItem("users")) || users;

  const found = users.find(user => user.username === u && user.password === p);
  if (found) {
    localStorage.setItem("loggedInUser", u);
    showMessage("Login successful!", "success");
    setTimeout(() => {
      window.location.href = "userdashboard.html";
    }, 1000);
  } else {
    showMessage("Invalid credentials. Try again.", "error");
  }
}

// User signup
function userSignup(e) {
  e.preventDefault();
  const u = document.getElementById("signup-username").value;
  const p = document.getElementById("signup-password").value;

  users = JSON.parse(localStorage.getItem("users")) || users;

  if (users.find(user => user.username === u)) {
    showMessage("Username already exists.", "error");
    return;
  }

  users.push({username: u, password: p});
  localStorage.setItem("users", JSON.stringify(users));
  showMessage("Account created successfully!", "success");

  setTimeout(() => {
    window.location.href = "userlogin.html";
  }, 1500);
}

// Admin login
function adminLogin(e) {
  e.preventDefault();
  const u = document.getElementById("admin-username").value;
  const p = document.getElementById("admin-password").value;
  if (u === "admin" && p === "password") {
    localStorage.setItem("loggedInAdmin", u);
    showMessage("Admin login successful!", "success");
    setTimeout(() => {
      window.location.href = "admindashboard.html";
    }, 1000);
  } else {
    showMessage("Invalid admin credentials.", "error");
  }
}

function logout() {
  localStorage.removeItem("loggedInUser");
  localStorage.removeItem("loggedInAdmin");
  window.location.href = "userlogin.html";
}

// User dashboard navigation
function showUserPage(page) {
  document.querySelectorAll(".user-section").forEach(sec => sec.style.display = "none");
  document.getElementById("user-" + page).style.display = "block";
}

// Appointment booking with rules
function requestAppointment() {
  const procedure = document.getElementById("procedure").value;
  const date = document.getElementById("appt-date").value;
  const time = document.getElementById("appt-time").value;

  if (!date || !time) {
    showMessage("Please select date and time", "error");
    return;
  }

  if (time >= "12:00" && time < "13:00") {
    showMessage("Cannot book during dentist break (12–1 PM)", "error");
    return;
  }

  const dailyCount = appointments.filter(a => a.date === date && a.status === "Scheduled").length;
  if (dailyCount >= 8) {
    waitingList.push({procedure, date, time, status: "Waiting"});
    showMessage("Daily limit reached. Added to waiting list.", "error");
    setTimeout(() => expireWaiting(date, time), 30 * 60 * 1000);
    return;
  }

  const appt = {procedure, date, time, status: "Reserved (Pencil Booking)"};
  appointments.push(appt);
  showMessage("Appointment reserved (pencil booking). Must be confirmed within 30 mins.", "success");
  setTimeout(() => expirePencil(appt), 30 * 60 * 1000);
  renderMyAppointments();
}

function expirePencil(appt) {
  if (appt.status === "Reserved (Pencil Booking)") {
    appt.status = "Expired";
    renderMyAppointments();
  }
}

function expireWaiting(date, time) {
  const entry = waitingList.find(w => w.date === date && w.time === time);
  if (entry && entry.status === "Waiting") {
    entry.status = "Expired";
  }
}

function renderMyAppointments() {
  const list = document.getElementById("myAppointmentsList");
  if (!list) return;
  list.innerHTML = "";
  appointments.forEach(a => {
    const div = document.createElement("div");
    div.className = "list-item";
    div.innerText = `${a.date} ${a.time} - ${a.procedure} (${a.status})`;
    list.appendChild(div);
  });
}

// Admin dashboard
function showAdminPage(page) {
  document.querySelectorAll(".admin-section").forEach(sec => sec.style.display = "none");
  document.getElementById("admin-" + page).style.display = "block";
}

function renderReports() {
  const list = document.getElementById("reportsList");
  if (!list) return;
  list.innerHTML = "";
  reports.forEach(r => {
    const div = document.createElement("div");
    div.className = "list-item";
    div.innerText = `${r.title}: ${r.content}`;
    list.appendChild(div);
  });
}

function renderSchedules() {
  const list = document.getElementById("schedulesList");
  if (!list) return;
  list.innerHTML = "";
  schedules.forEach(s => {
    const div = document.createElement("div");
    div.className = "list-item";
    div.innerText = `${s.staff} - ${s.day} (${s.start} to ${s.end})`;
    list.appendChild(div);
  });
}

function renderPatients() {
  const list = document.getElementById("patientsList");
  if (!list) return;
  list.innerHTML = "";
  patients.forEach(p => {
    const div = document.createElement("div");
    div.className = "list-item";
    div.innerText = `${p.first_name} ${p.last_name}, Contact: ${p.contact_number}, Email: ${p.email}`;
    list.appendChild(div);
  });
}

// --------------------
// User Account Functions
// --------------------
function changeUsername() {
  const newU = document.getElementById("new-username").value;
  let loggedUser = localStorage.getItem("loggedInUser");
  let users = JSON.parse(localStorage.getItem("users")) || [];
  let user = users.find(u => u.username === loggedUser);
  if (user) {
    user.username = newU;
    localStorage.setItem("users", JSON.stringify(users));
    localStorage.setItem("loggedInUser", newU);
    showMessage("Username updated!", "success");
  }
}

function changePassword() {
  const newP = document.getElementById("new-password").value;
  let loggedUser = localStorage.getItem("loggedInUser");
  let users = JSON.parse(localStorage.getItem("users")) || [];
  let user = users.find(u => u.username === loggedUser);
  if (user) {
    user.password = newP;
    localStorage.setItem("users", JSON.stringify(users));
    showMessage("Password updated!", "success");
  }
}

function toggleDarkMode() {
  document.body.classList.toggle("dark-mode");
}

function confirmDelete() {
  document.getElementById("delete-popup").style.display = "block";
}
function closeDeletePopup() {
  document.getElementById("delete-popup").style.display = "none";
}
function deleteAccount() {
  let loggedUser = localStorage.getItem("loggedInUser");
  let users = JSON.parse(localStorage.getItem("users")) || [];
  users = users.filter(u => u.username !== loggedUser);
  localStorage.setItem("users", JSON.stringify(users));
  localStorage.removeItem("loggedInUser");
  showMessage("Account deleted.", "success");
  setTimeout(() => window.location.href = "userlogin.html", 1500);
}

// --------------------
// Services Dropdown
// --------------------
function selectService(service) {
  const details = {
    "Extraction": "Tooth extraction is performed when a tooth is damaged beyond repair or causes crowding. Our dentists ensure the procedure is safe and comfortable.",
    "Cleaning": "Professional dental cleaning removes plaque and tartar to maintain oral health. Recommended every 6 months for preventive care.",
    "Whitening": "Teeth whitening brightens your smile using safe bleaching techniques. Results vary, but most patients see noticeable improvement.",
    "Filling": "Dental fillings restore teeth damaged by cavities. We use durable, tooth-colored materials for a natural look."
  };

  const serviceDetails = document.getElementById("serviceDetails");
  if (serviceDetails) {
    serviceDetails.innerHTML = `
      <div class="list-item">
        <h3>${service}</h3>
        <p>${details[service]}</p>
      </div>
    `;
    showUserPage("services");
  }
}
