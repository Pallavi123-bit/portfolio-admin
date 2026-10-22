
const ADMIN_EMAIL = "admin@example.com";
const ADMIN_PASSWORD = "Pallavi123!";

const DEFAULT_PROJECTS = [
  {
    id: 1,
    name: "Learnify LMS",
    description: "A learning management website with courses, quizzes and an admin dashboard.",
    tech: "HTML, CSS, JavaScript, Python",
    published: true
  },
  {
    id: 2,
    name: "Agriculture Management",
    description: "A website concept connecting farmers, customers and agricultural workers.",
    tech: "HTML, CSS, JavaScript, MySQL",
    published: true
  },
  {
    id: 3,
    name: "Smart AI Assistant",
    description: "A chatbot project concept for answering common user questions.",
    tech: "Python, AI, HTML, CSS",
    published: false
  }
];

const DEFAULT_USERS = [
  { id: 1, name: "Demo Student", email: "student@example.com" }
];

function loadData(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : structuredClone(fallback);
  } catch (error) {
    return structuredClone(fallback);
  }
}

let projects = loadData("portfolioProjects", DEFAULT_PROJECTS);
let users = loadData("portfolioUsers", DEFAULT_USERS);

function saveData() {
  localStorage.setItem("portfolioProjects", JSON.stringify(projects));
  localStorage.setItem("portfolioUsers", JSON.stringify(users));
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function showPage(page) {
  document.getElementById("homePage").classList.toggle("hidden", page !== "home");
  document.getElementById("loginPage").classList.toggle("hidden", page !== "login");
  document.getElementById("adminPage").classList.toggle("hidden", page !== "admin");

  if (page === "home") {
    renderPublicProjects();
    window.scrollTo(0, 0);
  }

  if (page === "login") {
    document.getElementById("loginError").textContent = "";
  }

  if (page === "admin") {
    renderDashboard();
    openTab("dashboard");
  }
}

function renderPublicProjects() {
  const container = document.getElementById("publicProjects");
  const published = projects.filter(project => project.published);

  if (!published.length) {
    container.innerHTML = '<p class="empty">No published projects yet.</p>';
    return;
  }

  container.innerHTML = published.map(project => `
    <article class="card">
      <h3>${escapeHTML(project.name)}</h3>
      <p>${escapeHTML(project.description)}</p>
      <p class="project-tech">${escapeHTML(project.tech)}</p>
    </article>
  `).join("");
}

// Demo login: frontend-only, not secure authentication.
document.getElementById("loginForm").addEventListener("submit", event => {
  event.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const error = document.getElementById("loginError");

  if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
    sessionStorage.setItem("portfolioAdminLoggedIn", "true");
    document.getElementById("loginForm").reset();
    showPage("admin");
  } else {
    error.textContent = "Incorrect email or password. Please try again.";
  }
});

document.getElementById("logoutBtn").addEventListener("click", () => {
  sessionStorage.removeItem("portfolioAdminLoggedIn");
  showPage("home");
});

function openTab(tabName) {
  if (tabName !== "dashboard" &&
      !sessionStorage.getItem("portfolioAdminLoggedIn")) {
    showPage("login");
    return;
  }

  document.querySelectorAll(".admin-tab").forEach(tab => {
    tab.classList.add("hidden");
  });

  document.getElementById(tabName + "Tab").classList.remove("hidden");

  document.querySelectorAll(".side-link[data-tab]").forEach(button => {
    button.classList.toggle("active", button.dataset.tab === tabName);
  });

  const titles = {
    dashboard: "Dashboard",
    projectsAdmin: "Manage Projects",
    users: "Manage Users",
    settings: "Settings"
  };

  document.getElementById("adminTitle").textContent = titles[tabName];

  if (tabName === "projectsAdmin") renderProjectList();
  if (tabName === "users") renderUserList();
  if (tabName === "dashboard") renderDashboard();
}

document.querySelectorAll(".side-link[data-tab]").forEach(button => {
  button.addEventListener("click", () => {
    openTab(button.dataset.tab);
  });
});

function renderDashboard() {
  document.getElementById("totalProjects").textContent = projects.length;
  document.getElementById("publishedProjects").textContent =
    projects.filter(project => project.published).length;
  document.getElementById("totalUsers").textContent = users.length;

  const recent = document.getElementById("recentProjects");

  if (!projects.length) {
    recent.innerHTML = '<p class="empty">No projects added yet.</p>';
    return;
  }

  recent.innerHTML = projects.slice(-3).reverse().map(project => `
    <div class="data-row">
      <div>
        <h3>${escapeHTML(project.name)}</h3>
        <p>${escapeHTML(project.tech)}</p>
      </div>
      <span class="status ${project.published ? "published" : "draft"}">
        ${project.published ? "Published" : "Draft"}
      </span>
    </div>
  `).join("");
}

function renderProjectList() {
  const container = document.getElementById("projectList");
  const query = document.getElementById("projectSearch").value.toLowerCase();

  const filtered = projects.filter(project =>
    project.name.toLowerCase().includes(query) ||
    project.tech.toLowerCase().includes(query)
  );

  if (!filtered.length) {
    container.innerHTML = '<p class="empty">No matching projects found.</p>';
    return;
  }

  container.innerHTML = filtered.map(project => `
    <div class="data-row">
      <div>
        <h3>${escapeHTML(project.name)}</h3>
        <p>${escapeHTML(project.description)}</p>
        <p>${escapeHTML(project.tech)}</p>
        <span class="status ${project.published ? "published" : "draft"}">
          ${project.published ? "Published" : "Draft"}
        </span>
      </div>
      <div class="row-actions">
        <button class="small-btn" data-action="edit" data-id="${project.id}">Edit</button>
        <button class="small-btn" data-action="toggle" data-id="${project.id}">
          ${project.published ? "Unpublish" : "Publish"}
        </button>
        <button class="small-btn danger" data-action="delete" data-id="${project.id}">Delete</button>
      </div>
    </div>
  `).join("");
}

document.getElementById("projectSearch").addEventListener("input", renderProjectList);

const projectDialog = document.getElementById("projectDialog");

function openProjectDialog(project = null) {
  document.getElementById("projectForm").reset();
  document.getElementById("projectId").value = project ? project.id : "";
  document.getElementById("dialogTitle").textContent =
    project ? "Edit Project" : "Add Project";

  document.getElementById("projectName").value = project ? project.name : "";
  document.getElementById("projectDescription").value =
    project ? project.description : "";
  document.getElementById("projectTech").value = project ? project.tech : "";
  document.getElementById("projectPublished").checked =
    project ? project.published : true;

  projectDialog.showModal();
}

document.getElementById("addProjectBtn").addEventListener("click", () => {
  openProjectDialog();
});

document.getElementById("cancelProjectBtn").addEventListener("click", () => {
  projectDialog.close();
});

document.getElementById("projectForm").addEventListener("submit", event => {
  event.preventDefault();

  const idValue = document.getElementById("projectId").value;
  const project = {
    id: idValue ? Number(idValue) : Date.now(),
    name: document.getElementById("projectName").value.trim(),
    description: document.getElementById("projectDescription").value.trim(),
    tech: document.getElementById("projectTech").value.trim(),
    published: document.getElementById("projectPublished").checked
  };

  if (idValue) {
    projects = projects.map(item => item.id === project.id ? project : item);
  } else {
    projects.push(project);
  }

  saveData();
  projectDialog.close();
  renderProjectList();
  renderDashboard();
  renderPublicProjects();
});

document.getElementById("projectList").addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const id = Number(button.dataset.id);
  const project = projects.find(item => item.id === id);
  if (!project) return;

  if (button.dataset.action === "edit") {
    openProjectDialog(project);
  }

  if (button.dataset.action === "toggle") {
    project.published = !project.published;
    saveData();
    renderProjectList();
    renderDashboard();
    renderPublicProjects();
  }

  if (button.dataset.action === "delete") {
    if (confirm(`Delete "${project.name}"?`)) {
      projects = projects.filter(item => item.id !== id);
      saveData();
      renderProjectList();
      renderDashboard();
      renderPublicProjects();
    }
  }
});

function renderUserList() {
  const container = document.getElementById("userList");

  if (!users.length) {
    container.innerHTML = '<p class="empty">No users added yet.</p>';
    return;
  }

  container.innerHTML = users.map(user => `
    <div class="data-row">
      <div>
        <h3>${escapeHTML(user.name)}</h3>
        <p>${escapeHTML(user.email)}</p>
      </div>
      <button class="small-btn danger" data-delete-user="${user.id}">Delete</button>
    </div>
  `).join("");
}

document.getElementById("userForm").addEventListener("submit", event => {
  event.preventDefault();

  const name = document.getElementById("userName").value.trim();
  const email = document.getElementById("userEmail").value.trim();

  if (users.some(user => user.email.toLowerCase() === email.toLowerCase())) {
    alert("This email is already registered.");
    return;
  }

  users.push({ id: Date.now(), name, email });
  saveData();
  event.target.reset();
  renderUserList();
  renderDashboard();
});

document.getElementById("userList").addEventListener("click", event => {
  const button = event.target.closest("button[data-delete-user]");
  if (!button) return;

  const id = Number(button.dataset.deleteUser);
  const user = users.find(item => item.id === id);
  if (!user) return;

  if (confirm(`Delete user "${user.name}"?`)) {
    users = users.filter(item => item.id !== id);
    saveData();
    renderUserList();
    renderDashboard();
  }
});

document.getElementById("resetDataBtn").addEventListener("click", () => {
  if (!confirm("Reset all demo projects and users?")) return;

  projects = structuredClone(DEFAULT_PROJECTS);
  users = structuredClone(DEFAULT_USERS);
  saveData();

  renderDashboard();
  renderProjectList();
  renderUserList();
  renderPublicProjects();

  alert("Demo data has been reset.");
});

// Start the portfolio.
renderPublicProjects();
showPage("home");
