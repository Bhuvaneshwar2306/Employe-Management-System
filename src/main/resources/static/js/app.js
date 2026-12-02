const API_URL = "/api/v1/employees";
let allEmployeesCache = [];

const VIEW_META = {
  "dashboard": { title: "Dashboard", breadcrumb: "Home / Dashboard" },
  "directory": { title: "Employee Directory", breadcrumb: "Home / Employee Directory" },
  "add-employee": { title: "Employee Form", breadcrumb: "Home / Employee Form" },
  "prefix-report": { title: "Name Prefix Report", breadcrumb: "Home / Name Prefix Report" },
  "experience-report": { title: "Experience Report", breadcrumb: "Home / Experience Report" },
  "salary-report": { title: "Salary Report", breadcrumb: "Home / Salary Report" }
};

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".nav-item-btn").forEach((btn) => {
    btn.addEventListener("click", () => navigateTo(btn.dataset.view));
  });

  document.getElementById("cancelFormBtn")?.addEventListener("click", resetEmployeeForm);
  document.getElementById("employeeForm")?.addEventListener("submit", handleEmployeeSubmit);
  document.getElementById("directorySearch")?.addEventListener("input", filterDirectoryTable);
  document.getElementById("refreshDirectoryBtn")?.addEventListener("click", () => fetchAndRenderEmployees(true));

  document.getElementById("prefixForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const letter = document.getElementById("prefixInput").value.trim();
    const rows = await apiGet(`${API_URL}/reports/prefix?letter=${encodeURIComponent(letter)}`);
    renderReportTable("prefixResultsContainer", "prefixCountBadge", rows);
  });

  document.getElementById("experienceForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const years = parseInt(document.getElementById("experienceInput").value, 10) || 0;
    const rows = await apiGet(`${API_URL}/reports/experience?years=${years}`);
    renderReportTable("experienceResultsContainer", "experienceCountBadge", rows);
  });

  document.getElementById("salaryForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const minSalary = document.getElementById("salaryInput").value;
    const rows = await apiGet(`${API_URL}/reports/salary?minSalary=${encodeURIComponent(minSalary)}`);
    renderReportTable("salaryResultsContainer", "salaryCountBadge", rows);
  });

  fetchAndRenderEmployees(false);
});

function navigateTo(viewName) {
  document.querySelectorAll(".app-view").forEach((el) => el.classList.add("d-none"));
  document.getElementById(`view-${viewName}`)?.classList.remove("d-none");

  document.querySelectorAll(".nav-item-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === viewName);
  });

  const meta = VIEW_META[viewName] || { title: "Employee Form", breadcrumb: "Home / Employee Form" };
  document.getElementById("headerTitle").textContent = meta.title;
  document.getElementById("headerBreadcrumb").textContent = meta.breadcrumb;

  if (viewName !== "add-employee") {
    resetEmployeeForm();
  }
  if (viewName === "dashboard" || viewName === "directory") {
    fetchAndRenderEmployees(false);
  }
}

async function fetchAndRenderEmployees(showToast) {
  try {
    const data = await apiGet(API_URL);
    allEmployeesCache = Array.isArray(data) ? data : [];
    renderDashboardStats(allEmployeesCache);
    renderRecentEmployees(allEmployeesCache);
    filterDirectoryTable();
    if (showToast) {
      showAlert("info", "Employee records refreshed.");
    }
  } catch (err) {
    console.error(err);
  }
}

function renderDashboardStats(employees) {
  const total = employees.length;
  const totalSalary = employees.reduce((acc, e) => acc + (Number(e.salary) || 0), 0);
  const avgSalary = total > 0 ? totalSalary / total : 0;
  const maleCount = employees.filter((e) => (e.gender || "").toLowerCase() === "male").length;
  const femaleCount = employees.filter((e) => (e.gender || "").toLowerCase() === "female").length;

  document.getElementById("statTotalEmployees").textContent = total;
  document.getElementById("statAvgSalary").textContent = formatINR(avgSalary);
  document.getElementById("statMaleCount").textContent = maleCount;
  document.getElementById("statFemaleCount").textContent = femaleCount;
}

function renderRecentEmployees(employees) {
  const tbody = document.getElementById("recentEmployeesBody");
  if (!tbody) return;

  const recent = [...employees].reverse().slice(0, 5);
  if (recent.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" class="text-center text-muted py-4">No employees added yet.</td></tr>`;
    return;
  }

  tbody.innerHTML = recent
    .map((emp) => `
      <tr>
        <td>
          <div class="d-flex align-items-center gap-2">
            <span class="emp-avatar">${getInitial(emp.name)}</span>
            <div>
              <div class="fw-semibold small">${escapeHtml(emp.name)}</div>
              <div class="text-muted" style="font-size: 0.75rem;">${escapeHtml(emp.empNo || "")}</div>
            </div>
          </div>
        </td>
        <td class="small text-secondary">${formatDateDMY(emp.joiningDate)}</td>
        <td><span class="gender-pill">${escapeHtml(emp.gender || "")}</span></td>
        <td class="text-end fw-semibold small">${formatINR(emp.salary)}</td>
      </tr>
    `)
    .join("");
}

function filterDirectoryTable() {
  const query = (document.getElementById("directorySearch")?.value || "").trim().toLowerCase();
  const filtered = allEmployeesCache.filter((emp) => {
    const nameMatch = (emp.name || "").toLowerCase().includes(query);
    const empNoMatch = (emp.empNo || "").toLowerCase().includes(query);
    return nameMatch || empNoMatch;
  });

  const tbody = document.getElementById("directoryTableBody");
  const countText = document.getElementById("directoryCountText");
  if (countText) {
    countText.textContent = `${filtered.length} ${filtered.length === 1 ? "employee" : "employees"}`;
  }
  if (!tbody) return;

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-4">No matching employees found.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered
    .map((emp) => `
      <tr>
        <td class="fw-medium small">${escapeHtml(emp.empNo || "")}</td>
        <td>
          <div class="d-flex align-items-center gap-2">
            <span class="emp-avatar">${getInitial(emp.name)}</span>
            <span class="fw-semibold small">${escapeHtml(emp.name)}</span>
          </div>
        </td>
        <td class="small text-secondary">${formatDateDMY(emp.joiningDate)}</td>
        <td><span class="gender-pill">${escapeHtml(emp.gender || "")}</span></td>
        <td class="fw-semibold small">${formatINR(emp.salary)}</td>
        <td class="text-end">
          <button type="button" class="btn btn-sm btn-outline-secondary me-1" title="Edit" onclick="startEditEmployee('${escapeHtml(emp.empNo)}')">
            <i class="bi bi-pencil"></i>
          </button>
          <button type="button" class="btn btn-sm btn-outline-danger" title="Delete" onclick="deleteEmployee('${escapeHtml(emp.empNo)}')">
            <i class="bi bi-trash"></i>
          </button>
        </td>
      </tr>
    `)
    .join("");
}

async function handleEmployeeSubmit(event) {
  event.preventDefault();
  clearAlert();

  const form = event.target;
  const editingEmpNo = document.getElementById("editingEmpNo").value.trim();
  const name = document.getElementById("empName").value.trim();
  const gender = document.getElementById("empGender").value;
  const joiningDate = document.getElementById("empJoiningDate").value;
  const salary = parseFloat(document.getElementById("empSalary").value);

  if (!name || !gender || !joiningDate || Number.isNaN(salary) || salary <= 0) {
    form.classList.add("was-validated");
    showAlert("danger", "Please fill out all required fields.");
    return;
  }

  const payload = {
    empNo: editingEmpNo || null,
    name,
    gender,
    joiningDate,
    salary
  };

  const isUpdate = Boolean(editingEmpNo);
  const url = isUpdate ? `${API_URL}/${encodeURIComponent(editingEmpNo)}` : API_URL;
  const method = isUpdate ? "PUT" : "POST";

  try {
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const body = await res.json().catch(() => null);
    if (!res.ok) {
      showAlert("danger", (body && body.message) || "Unable to save employee.");
      return;
    }

    showAlert("success", `Employee "${body.name}" (${body.empNo}) ${isUpdate ? "updated" : "saved"} successfully.`);
    resetEmployeeForm();
    await fetchAndRenderEmployees(false);
    navigateTo("directory");
  } catch (err) {
    showAlert("danger", `Request failed: ${err.message}`);
  }
}

function startEditEmployee(empNo) {
  const emp = allEmployeesCache.find((e) => e.empNo === empNo);
  if (!emp) return;

  navigateTo("add-employee");
  document.getElementById("editingEmpNo").value = emp.empNo;
  document.getElementById("empName").value = emp.name || "";
  document.getElementById("empGender").value = emp.gender || "";
  document.getElementById("empJoiningDate").value = emp.joiningDate || "";
  document.getElementById("empSalary").value = emp.salary ?? "";
  document.getElementById("submitFormBtn").innerHTML = `<i class="bi bi-check2 me-1"></i>Update Employee`;
}

async function deleteEmployee(empNo) {
  if (!empNo) return;
  try {
    const res = await fetch(`${API_URL}/${encodeURIComponent(empNo)}`, { method: "DELETE" });
    if (!res.ok) {
      showAlert("danger", `Could not delete ${empNo}.`);
      return;
    }
    showAlert("success", `Deleted employee ${empNo}.`);
    await fetchAndRenderEmployees(false);
  } catch (err) {
    showAlert("danger", `Delete error: ${err.message}`);
  }
}

function resetEmployeeForm() {
  const form = document.getElementById("employeeForm");
  if (!form) return;
  form.reset();
  form.classList.remove("was-validated");
  document.getElementById("editingEmpNo").value = "";
  document.getElementById("submitFormBtn").innerHTML = `<i class="bi bi-check2 me-1"></i>Save Employee`;
}

function renderReportTable(containerId, badgeId, rows) {
  const container = document.getElementById(containerId);
  const badge = document.getElementById(badgeId);
  const list = Array.isArray(rows) ? rows : [];

  if (badge) {
    badge.textContent = `${list.length} ${list.length === 1 ? "result" : "results"}`;
  }
  if (!container) return;

  if (list.length === 0) {
    container.innerHTML = `<div class="text-muted small">No matching employees found.</div>`;
    return;
  }

  container.innerHTML = `
    <div class="table-responsive">
      <table class="table align-middle mb-0">
        <thead class="table-light">
          <tr class="text-muted small">
            <th>EMPLOYEE ID</th>
            <th>EMPLOYEE NAME</th>
            <th>JOINING DATE</th>
            <th>GENDER</th>
            <th class="text-end">BASIC SALARY</th>
          </tr>
        </thead>
        <tbody>
          ${list.map((emp) => `
            <tr>
              <td class="fw-medium small">${escapeHtml(emp.empNo || "")}</td>
              <td class="fw-semibold small">${escapeHtml(emp.name)}</td>
              <td class="small text-secondary">${formatDateDMY(emp.joiningDate)}</td>
              <td><span class="gender-pill">${escapeHtml(emp.gender || "")}</span></td>
              <td class="text-end fw-semibold small">${formatINR(emp.salary)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

async function apiGet(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

function formatINR(amount) {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(num);
}

function formatDateDMY(isoDate) {
  if (!isoDate) return "";
  const parts = String(isoDate).split("-");
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}-${parts[1]}-${parts[0]}`;
}

function getInitial(name) {
  return (name || "?").trim().charAt(0).toUpperCase() || "?";
}

function showAlert(type, message) {
  const box = document.getElementById("alertBox");
  if (!box) return;
  box.innerHTML = `
    <div class="alert alert-${type} alert-dismissible fade show py-2 small" role="alert">
      ${escapeHtml(message)}
      <button type="button" class="btn-close btn-sm" data-bs-dismiss="alert"></button>
    </div>
  `;
}

function clearAlert() {
  const box = document.getElementById("alertBox");
  if (box) box.innerHTML = "";
}

function escapeHtml(val) {
  return String(val)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
