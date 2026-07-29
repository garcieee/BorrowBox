var API_BASE_URL = "http://127.0.0.1:8000/api";
var MEDIA_BASE_URL = "http://127.0.0.1:8000";
const PSGC_API_BASE_URL = "https://psgc.gitlab.io/api";

let allEmployees = [];
let allDepartments = [];
let allRegions = [];

document.addEventListener("DOMContentLoaded", () => {
  const employeesTableBody = document.getElementById("employeesTableBody");
  const employeesSummary = document.getElementById("employeesSummary");
  const employeeSearch = document.getElementById("employeeSearch");
  const departmentFilter = document.getElementById("departmentFilter");
  const genderFilter = document.getElementById("genderFilter");
  const resetFilters = document.getElementById("resetFilters");

  const openAddEmployeeModal = document.getElementById("openAddEmployeeModal");
  const addEmployeeModal = document.getElementById("addEmployeeModal");
  const closeAddEmployeeModal = document.getElementById("closeAddEmployeeModal");
  const cancelAddEmployee = document.getElementById("cancelAddEmployee");
  const addEmployeeForm = document.getElementById("addEmployeeForm");
  const addEmployeeMessage = document.getElementById("addEmployeeMessage");
  const saveEmployeeButton = document.getElementById("saveEmployeeButton");

  const departmentSelect = document.getElementById("department");
  const regionSelect = document.getElementById("region_code");
  const provinceSelect = document.getElementById("province_code");
  const citySelect = document.getElementById("city_municipality_code");
  const barangaySelect = document.getElementById("barangay_code");
  const provinceHint = document.getElementById("provinceHint");

  const viewEmployeeModal = document.getElementById("viewEmployeeModal");
  const closeViewEmployeeModal = document.getElementById("closeViewEmployeeModal");
  const viewEmployeeDoneButton = document.getElementById("viewEmployeeDoneButton");

  const editEmployeeModal = document.getElementById("editEmployeeModal");
  const closeEditEmployeeModal = document.getElementById("closeEditEmployeeModal");
  const cancelEditEmployee = document.getElementById("cancelEditEmployee");
  const editEmployeeForm = document.getElementById("editEmployeeForm");
  const editEmployeeMessage = document.getElementById("editEmployeeMessage");
  const updateEmployeeButton = document.getElementById("updateEmployeeButton");

  const editEmployeeId = document.getElementById("edit_employee_id");
  const editEmployeeNumber = document.getElementById("edit_employee_number");
  const editLastName = document.getElementById("edit_last_name");
  const editFirstName = document.getElementById("edit_first_name");
  const editMiddleInitial = document.getElementById("edit_middle_initial");
  const editBirthdate = document.getElementById("edit_birthdate");
  const editGender = document.getElementById("edit_gender");
  const editDepartment = document.getElementById("edit_department");
  const editPosition = document.getElementById("edit_position");
  const editEmail = document.getElementById("edit_email");
  const editPhone = document.getElementById("edit_phone");
  const editPhoto = document.getElementById("edit_photo");
  const editStreetAddress = document.getElementById("edit_street_address");

  const editRegionCode = document.getElementById("edit_region_code");
  const editProvinceCode = document.getElementById("edit_province_code");
  const editCityCode = document.getElementById("edit_city_municipality_code");
  const editBarangayCode = document.getElementById("edit_barangay_code");
  const editProvinceHint = document.getElementById("editProvinceHint");

  const deleteEmployeeModal = document.getElementById("deleteEmployeeModal");
  const closeDeleteEmployeeModal = document.getElementById("closeDeleteEmployeeModal");
  const cancelDeleteEmployee = document.getElementById("cancelDeleteEmployee");
  const confirmDeleteEmployeeButton = document.getElementById("confirmDeleteEmployeeButton");
  const deleteEmployeeId = document.getElementById("delete_employee_id");
  const deleteEmployeeName = document.getElementById("deleteEmployeeName");
  const deleteEmployeeNumber = document.getElementById("deleteEmployeeNumber");
  const deleteEmployeeMessage = document.getElementById("deleteEmployeeMessage");

  function getInitials(firstName = "", lastName = "") {
    return `${lastName.charAt(0).toUpperCase()}${firstName.charAt(0).toUpperCase()}`;
  }

  function getPhotoUrl(photoPath) {
    if (!photoPath) return null;
    if (photoPath.startsWith("http")) return photoPath;
    return `${MEDIA_BASE_URL}${photoPath}`;
  }

  function getGenderBadge(gender) {
    if (gender === "Male") return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300";
    if (gender === "Female") return "bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-300";
    return "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300";
  }

  function showFormMessage(container, message, type = "success") {
    container.className = "rounded-lg px-4 py-3 text-sm";
    container.classList.remove("hidden");
    if (type === "error") {
      container.classList.add("bg-red-100", "text-red-700", "border", "border-red-200");
    } else {
      container.classList.add("bg-emerald-100", "text-emerald-700", "border", "border-emerald-200");
    }
    container.textContent = message;
  }

  function clearFormMessage(container) {
    container.classList.add("hidden");
    container.textContent = "";
  }

  // Modal helpers
  function openModal(modal) {
    modal.classList.remove("hidden");
    modal.classList.add("flex");
    document.body.classList.add("overflow-hidden");
  }

  function closeModalEl(modal) {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
    document.body.classList.remove("overflow-hidden");
  }

  // PSGC helpers
  function sortRegionsWithNcrFirst(regions) {
    const sorted = [...regions].sort((a, b) => a.name.localeCompare(b.name));
    const ncrIndex = sorted.findIndex(r => r.code === "130000000");
    if (ncrIndex > -1) {
      const [ncr] = sorted.splice(ncrIndex, 1);
      sorted.unshift(ncr);
    }
    return sorted;
  }

  function resetPsgcDropdowns() {
    provinceSelect.innerHTML = `<option value="">Select region first</option>`;
    provinceSelect.disabled = true;
    citySelect.innerHTML = `<option value="">Select region or province first</option>`;
    citySelect.disabled = true;
    barangaySelect.innerHTML = `<option value="">Select city/municipality first</option>`;
    barangaySelect.disabled = true;
    provinceHint.classList.add("hidden");
  }

  function resetEditPsgcDropdowns() {
    editProvinceCode.innerHTML = `<option value="">Select region first</option>`;
    editProvinceCode.disabled = true;
    editCityCode.innerHTML = `<option value="">Select region or province first</option>`;
    editCityCode.disabled = true;
    editBarangayCode.innerHTML = `<option value="">Select city/municipality first</option>`;
    editBarangayCode.disabled = true;
    editProvinceHint.classList.add("hidden");
  }

  // Populate departments dropdown
  function populateDepartmentDropdowns() {
    departmentSelect.innerHTML = `<option value="">Select department</option>`;
    editDepartment.innerHTML = `<option value="">Select department</option>`;
    allDepartments.forEach(dept => {
      const label = dept.college_name ? `${dept.department_name} (${dept.college_name})` : dept.department_name;
      departmentSelect.innerHTML += `<option value="${dept.id}">${label}</option>`;
      editDepartment.innerHTML += `<option value="${dept.id}">${label}</option>`;
    });
  }

  function populateFilters(employees) {
    const departments = [...new Set(employees.map(e => e.department_name).filter(Boolean))].sort();
    departmentFilter.innerHTML = `<option value="">All Departments</option>`;
    departments.forEach(dept => {
      departmentFilter.innerHTML += `<option value="${dept}">${dept}</option>`;
    });
  }

  // Render
  function renderEmployees(employees) {
    if (!employees.length) {
      employeesTableBody.innerHTML = `
        <tr>
          <td colspan="5" class="px-6 py-10 text-center text-sm text-slate-500">No employee records found.</td>
        </tr>`;
      employeesSummary.innerHTML = `Showing <span class="font-semibold">0</span> employees`;
      return;
    }

    employeesTableBody.innerHTML = employees.map(emp => {
      const photoUrl = getPhotoUrl(emp.photo);
      const photoHtml = photoUrl
        ? `<img src="${photoUrl}" alt="${emp.first_name} ${emp.last_name}" class="size-10 rounded-full bg-slate-100 object-cover" />`
        : `<div class="size-10 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">${getInitials(emp.first_name, emp.last_name)}</div>`;

      return `
        <tr class="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
          <td class="px-6 py-4">
            <div class="flex items-center gap-3">
              ${photoHtml}
              <div>
                <p class="font-bold text-slate-900 dark:text-slate-100">
                  ${emp.last_name}, ${emp.first_name}${emp.middle_initial ? ` ${emp.middle_initial}.` : ""}
                </p>
                <p class="text-xs text-slate-500">ID: ${emp.employee_number}</p>
              </div>
            </div>
          </td>
          <td class="px-6 py-4">
            <div class="text-sm">
              <p class="font-semibold text-slate-700 dark:text-slate-200">${emp.department_name ?? "-"}</p>
              <p class="text-xs text-slate-500">${emp.position ?? "-"}</p>
            </div>
          </td>
          <td class="px-6 py-4">
            <div class="text-sm">
              <p class="text-slate-700 dark:text-slate-200 flex items-center gap-1">
                <span class="material-symbols-outlined text-sm">phone</span>
                ${emp.phone ?? "-"}
              </p>
              <p class="text-xs text-slate-500">${emp.email ?? "-"}</p>
            </div>
          </td>
          <td class="px-6 py-4">
            <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getGenderBadge(emp.gender)}">
              ${emp.gender}
            </span>
          </td>
          <td class="px-6 py-4 text-right">
            <div class="flex justify-end gap-2">
              <button class="view-employee-btn p-2 text-slate-400 hover:text-primary transition-colors" title="View" data-employee-id="${emp.id}">
                <span class="material-symbols-outlined">visibility</span>
              </button>
              <button class="edit-employee-btn p-2 text-slate-400 hover:text-blue-500 transition-colors" title="Edit" data-employee-id="${emp.id}">
                <span class="material-symbols-outlined">edit</span>
              </button>
              <button class="delete-employee-btn p-2 text-slate-400 hover:text-red-500 transition-colors" title="Delete" data-employee-id="${emp.id}">
                <span class="material-symbols-outlined">delete</span>
              </button>
            </div>
          </td>
        </tr>`;
    }).join("");

    employeesSummary.innerHTML = `Showing <span class="font-semibold">${employees.length}</span> employee${employees.length > 1 ? "s" : ""}`;

    bindViewButtons();
    bindEditButtons();
    bindDeleteButtons();
  }

  // View
  function fillViewModal(emp) {
    const fullName = `${emp.last_name}, ${emp.first_name}${emp.middle_initial ? ` ${emp.middle_initial}.` : ""}`;
    document.getElementById("viewFullName").textContent = fullName;
    document.getElementById("viewEmployeeNumber").textContent = `Employee Number: ${emp.employee_number ?? "-"}`;
    document.getElementById("viewFirstName").textContent = emp.first_name ?? "-";
    document.getElementById("viewLastName").textContent = emp.last_name ?? "-";
    document.getElementById("viewMiddleInitial").textContent = emp.middle_initial ?? "-";
    document.getElementById("viewBirthdate").textContent = emp.birthdate ?? "-";
    document.getElementById("viewGenderText").textContent = emp.gender ?? "-";
    document.getElementById("viewDepartment").textContent = emp.department_name ?? "-";
    document.getElementById("viewPosition").textContent = emp.position ?? "-";
    document.getElementById("viewRoleText").textContent = emp.role_name ?? "-";
    document.getElementById("viewStatusText").textContent = emp.status_name ?? "-";
    document.getElementById("viewEmail").textContent = emp.email ?? "-";
    document.getElementById("viewPhone").textContent = emp.phone ?? "-";
    document.getElementById("viewRegionCode").textContent = emp.region_code ?? "-";
    document.getElementById("viewProvinceCode").textContent = emp.province_code || "No province / N/A";
    document.getElementById("viewCityCode").textContent = emp.city_municipality_code ?? "-";
    document.getElementById("viewBarangayCode").textContent = emp.barangay_code ?? "-";
    document.getElementById("viewStreetAddress").textContent = emp.street_address ?? "-";

    const genderBadge = document.getElementById("viewGenderBadge");
    genderBadge.className = `inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getGenderBadge(emp.gender)}`;
    genderBadge.textContent = emp.gender ?? "-";

    const statusBadge = document.getElementById("viewStatusBadge");
    statusBadge.className = "inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700";
    statusBadge.textContent = emp.status_name ?? "-";

    const roleBadge = document.getElementById("viewRoleBadge");
    roleBadge.className = "inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary";
    roleBadge.textContent = emp.role_name ?? "-";

    const photoWrapper = document.getElementById("viewEmployeePhotoWrapper");
    const viewPhotoUrl = getPhotoUrl(emp.photo);
    if (viewPhotoUrl) {
      photoWrapper.innerHTML = `<img src="${viewPhotoUrl}" alt="${emp.first_name} ${emp.last_name}" class="h-full w-full object-cover" />`;
    } else {
      photoWrapper.innerHTML = getInitials(emp.first_name, emp.last_name);
    }
  }

  function bindViewButtons() {
    document.querySelectorAll(".view-employee-btn").forEach(button => {
      button.addEventListener("click", () => {
        const empId = Number(button.getAttribute("data-employee-id"));
        const emp = allEmployees.find(e => e.id === empId);
        if (!emp) return;
        fillViewModal(emp);
        openModal(viewEmployeeModal);
      });
    });
  }

  // Edit PSGC helpers
  async function loadEditCitiesForRegion(regionCode, selectedCityCode = "") {
    resetEditPsgcDropdowns();
    if (!regionCode) return false;

    if (regionCode === "130000000") {
      editProvinceCode.innerHTML = `<option value="">No province for NCR</option>`;
      editProvinceCode.disabled = true;
      editProvinceHint.classList.remove("hidden");
      editCityCode.innerHTML = `<option value="">Loading cities/municipalities...</option>`;
      editCityCode.disabled = false;

      const response = await fetch(`${PSGC_API_BASE_URL}/regions/${regionCode}/cities-municipalities/`);
      const cities = await response.json();
      editCityCode.innerHTML = `<option value="">Select city/municipality</option>`;
      cities.sort((a, b) => a.name.localeCompare(b.name)).forEach(city => {
        editCityCode.innerHTML += `<option value="${city.code}">${city.name}</option>`;
      });
      if (selectedCityCode) editCityCode.value = selectedCityCode;
      return true;
    }
    return false;
  }

  async function loadEditProvinces(regionCode, selectedProvinceCode = "") {
    resetEditPsgcDropdowns();
    if (!regionCode || regionCode === "130000000") return;

    editProvinceHint.classList.add("hidden");
    editProvinceCode.disabled = false;
    editProvinceCode.innerHTML = `<option value="">Loading provinces...</option>`;

    const response = await fetch(`${PSGC_API_BASE_URL}/regions/${regionCode}/provinces/`);
    const provinces = await response.json();
    editProvinceCode.innerHTML = `<option value="">Select province</option>`;
    provinces.sort((a, b) => a.name.localeCompare(b.name)).forEach(province => {
      editProvinceCode.innerHTML += `<option value="${province.code}">${province.name}</option>`;
    });
    if (selectedProvinceCode) editProvinceCode.value = selectedProvinceCode;
  }

  async function loadEditCitiesFromProvince(provinceCode, selectedCityCode = "") {
    editCityCode.innerHTML = `<option value="">Select province first</option>`;
    editCityCode.disabled = true;
    editBarangayCode.innerHTML = `<option value="">Select city/municipality first</option>`;
    editBarangayCode.disabled = true;
    if (!provinceCode) return;

    editCityCode.disabled = false;
    editCityCode.innerHTML = `<option value="">Loading cities/municipalities...</option>`;
    const response = await fetch(`${PSGC_API_BASE_URL}/provinces/${provinceCode}/cities-municipalities/`);
    const cities = await response.json();
    editCityCode.innerHTML = `<option value="">Select city/municipality</option>`;
    cities.sort((a, b) => a.name.localeCompare(b.name)).forEach(city => {
      editCityCode.innerHTML += `<option value="${city.code}">${city.name}</option>`;
    });
    if (selectedCityCode) editCityCode.value = selectedCityCode;
  }

  async function loadEditBarangays(cityCode, selectedBarangayCode = "") {
    editBarangayCode.innerHTML = `<option value="">Select city/municipality first</option>`;
    editBarangayCode.disabled = true;
    if (!cityCode) return;

    editBarangayCode.disabled = false;
    editBarangayCode.innerHTML = `<option value="">Loading barangays...</option>`;
    const response = await fetch(`${PSGC_API_BASE_URL}/cities-municipalities/${cityCode}/barangays/`);
    const barangays = await response.json();
    editBarangayCode.innerHTML = `<option value="">Select barangay</option>`;
    barangays.sort((a, b) => a.name.localeCompare(b.name)).forEach(barangay => {
      editBarangayCode.innerHTML += `<option value="${barangay.code}">${barangay.name}</option>`;
    });
    if (selectedBarangayCode) editBarangayCode.value = selectedBarangayCode;
  }

  async function fillEditModal(emp) {
    editEmployeeId.value = emp.id;
    editEmployeeNumber.value = emp.employee_number ?? "";
    editLastName.value = emp.last_name ?? "";
    editFirstName.value = emp.first_name ?? "";
    editMiddleInitial.value = emp.middle_initial ?? "";
    editBirthdate.value = emp.birthdate ?? "";
    editGender.value = emp.gender ?? "";
    editDepartment.value = emp.department ? String(emp.department) : "";
    editPosition.value = emp.position ?? "";
    editEmail.value = emp.email ?? "";
    editPhone.value = emp.phone ?? "";
    editStreetAddress.value = emp.street_address ?? "";

    editRegionCode.value = emp.region_code ?? "";

    if (emp.region_code === "130000000") {
      await loadEditCitiesForRegion(emp.region_code, emp.city_municipality_code ?? "");
      if (emp.city_municipality_code) {
        await loadEditBarangays(emp.city_municipality_code, emp.barangay_code ?? "");
      }
    } else if (emp.region_code) {
      await loadEditProvinces(emp.region_code, emp.province_code ?? "");
      if (emp.province_code) {
        await loadEditCitiesFromProvince(emp.province_code, emp.city_municipality_code ?? "");
      }
      if (emp.city_municipality_code) {
        await loadEditBarangays(emp.city_municipality_code, emp.barangay_code ?? "");
      }
    }
  }

  function bindEditButtons() {
    document.querySelectorAll(".edit-employee-btn").forEach(button => {
      button.addEventListener("click", async () => {
        const empId = Number(button.getAttribute("data-employee-id"));
        const emp = allEmployees.find(e => e.id === empId);
        if (!emp) return;
        await fillEditModal(emp);
        clearFormMessage(editEmployeeMessage);
        openModal(editEmployeeModal);
      });
    });
  }

  // Delete
  function fillDeleteModal(emp) {
    deleteEmployeeId.value = emp.id;
    deleteEmployeeName.textContent = `${emp.last_name}, ${emp.first_name}${emp.middle_initial ? ` ${emp.middle_initial}.` : ""}`;
    deleteEmployeeNumber.textContent = `Employee Number: ${emp.employee_number ?? "-"}`;
  }

  function bindDeleteButtons() {
    document.querySelectorAll(".delete-employee-btn").forEach(button => {
      button.addEventListener("click", () => {
        const empId = Number(button.getAttribute("data-employee-id"));
        const emp = allEmployees.find(e => e.id === empId);
        if (!emp) return;
        fillDeleteModal(emp);
        clearFormMessage(deleteEmployeeMessage);
        openModal(deleteEmployeeModal);
      });
    });
  }

  // Filters
  function applyFilters() {
    const searchValue = employeeSearch.value.trim().toLowerCase();
    const selectedDepartment = departmentFilter.value;
    const selectedGender = genderFilter.value;

    const filtered = allEmployees.filter(emp => {
      const fullName = `${emp.last_name} ${emp.first_name} ${emp.middle_initial ?? ""}`.toLowerCase();
      const empNumber = (emp.employee_number ?? "").toLowerCase();
      const matchesSearch = fullName.includes(searchValue) || empNumber.includes(searchValue);
      const matchesDepartment = !selectedDepartment || emp.department_name === selectedDepartment;
      const matchesGender = !selectedGender || emp.gender === selectedGender;
      return matchesSearch && matchesDepartment && matchesGender;
    });

    renderEmployees(filtered);
  }

  // Data loading
  async function loadEmployees() {
    try {
      const response = await fetch(`${API_BASE_URL}/employees/`);
      if (!response.ok) throw new Error(`Failed to fetch employees: ${response.status}`);
      allEmployees = await response.json();
      populateFilters(allEmployees);
      renderEmployees(allEmployees);
    } catch (error) {
      console.error("Employees error:", error);
      employeesTableBody.innerHTML = `
        <tr>
          <td colspan="5" class="px-6 py-10 text-center text-sm text-red-500">Failed to load employees.</td>
        </tr>`;
      employeesSummary.innerHTML = `Showing <span class="font-semibold">0</span> employees`;
    }
  }

  async function loadDepartments() {
    try {
      const response = await fetch(`${API_BASE_URL}/departments/`);
      if (!response.ok) throw new Error("Failed to load departments.");
      allDepartments = await response.json();
      populateDepartmentDropdowns();
    } catch (error) {
      console.error("Department dropdown error:", error);
      departmentSelect.innerHTML = `<option value="">Failed to load departments</option>`;
    }
  }

  async function loadRegions() {
    try {
      const response = await fetch(`${PSGC_API_BASE_URL}/regions/`);
      if (!response.ok) throw new Error("Failed to load regions.");
      allRegions = await response.json();
      const sortedRegions = sortRegionsWithNcrFirst(allRegions);

      regionSelect.innerHTML = `<option value="">Select region</option>`;
      editRegionCode.innerHTML = `<option value="">Select region</option>`;
      sortedRegions.forEach(region => {
        regionSelect.innerHTML += `<option value="${region.code}">${region.name}</option>`;
        editRegionCode.innerHTML += `<option value="${region.code}">${region.name}</option>`;
      });
    } catch (error) {
      console.error("Regions error:", error);
      regionSelect.innerHTML = `<option value="">Failed to load regions</option>`;
      editRegionCode.innerHTML = `<option value="">Failed to load regions</option>`;
    }
  }

  // Add PSGC cascading for Add modal
  async function loadProvincesOrCitiesFromRegion(regionCode) {
    resetPsgcDropdowns();
    if (!regionCode) return;

    if (regionCode === "130000000") {
      provinceSelect.innerHTML = `<option value="">No province for NCR</option>`;
      provinceSelect.disabled = true;
      provinceHint.classList.remove("hidden");
      citySelect.innerHTML = `<option value="">Loading cities/municipalities...</option>`;
      citySelect.disabled = false;

      try {
        const response = await fetch(`${PSGC_API_BASE_URL}/regions/${regionCode}/cities-municipalities/`);
        const cities = await response.json();
        citySelect.innerHTML = `<option value="">Select city/municipality</option>`;
        cities.sort((a, b) => a.name.localeCompare(b.name)).forEach(city => {
          citySelect.innerHTML += `<option value="${city.code}">${city.name}</option>`;
        });
      } catch (error) {
        console.error("NCR cities error:", error);
        citySelect.innerHTML = `<option value="">Failed to load cities/municipalities</option>`;
      }
      return;
    }

    provinceHint.classList.add("hidden");
    provinceSelect.disabled = false;
    provinceSelect.innerHTML = `<option value="">Loading provinces...</option>`;

    try {
      const response = await fetch(`${PSGC_API_BASE_URL}/regions/${regionCode}/provinces/`);
      const provinces = await response.json();
      provinceSelect.innerHTML = `<option value="">Select province</option>`;
      provinces.sort((a, b) => a.name.localeCompare(b.name)).forEach(province => {
        provinceSelect.innerHTML += `<option value="${province.code}">${province.name}</option>`;
      });
    } catch (error) {
      console.error("Provinces error:", error);
      provinceSelect.innerHTML = `<option value="">Failed to load provinces</option>`;
    }
  }

  async function loadCitiesFromProvince(provinceCode) {
    citySelect.innerHTML = `<option value="">Select province first</option>`;
    citySelect.disabled = true;
    barangaySelect.innerHTML = `<option value="">Select city/municipality first</option>`;
    barangaySelect.disabled = true;
    if (!provinceCode) return;

    citySelect.disabled = false;
    citySelect.innerHTML = `<option value="">Loading cities/municipalities...</option>`;
    try {
      const response = await fetch(`${PSGC_API_BASE_URL}/provinces/${provinceCode}/cities-municipalities/`);
      const cities = await response.json();
      citySelect.innerHTML = `<option value="">Select city/municipality</option>`;
      cities.sort((a, b) => a.name.localeCompare(b.name)).forEach(city => {
        citySelect.innerHTML += `<option value="${city.code}">${city.name}</option>`;
      });
    } catch (error) {
      console.error("Cities error:", error);
      citySelect.innerHTML = `<option value="">Failed to load cities/municipalities</option>`;
    }
  }

  async function loadBarangays(cityCode) {
    barangaySelect.innerHTML = `<option value="">Select city/municipality first</option>`;
    barangaySelect.disabled = true;
    if (!cityCode) return;

    barangaySelect.disabled = false;
    barangaySelect.innerHTML = `<option value="">Loading barangays...</option>`;
    try {
      const response = await fetch(`${PSGC_API_BASE_URL}/cities-municipalities/${cityCode}/barangays/`);
      const barangays = await response.json();
      barangaySelect.innerHTML = `<option value="">Select barangay</option>`;
      barangays.sort((a, b) => a.name.localeCompare(b.name)).forEach(barangay => {
        barangaySelect.innerHTML += `<option value="${barangay.code}">${barangay.name}</option>`;
      });
    } catch (error) {
      console.error("Barangays error:", error);
      barangaySelect.innerHTML = `<option value="">Failed to load barangays</option>`;
    }
  }

  // CRUD operations
  async function submitEmployeeForm(event) {
    event.preventDefault();
    clearFormMessage(addEmployeeMessage);
    saveEmployeeButton.disabled = true;
    saveEmployeeButton.textContent = "Saving...";

    try {
      const formData = new FormData(addEmployeeForm);
      if (regionSelect.value === "130000000") {
        formData.set("province_code", "");
      }

      const response = await fetch(`${API_BASE_URL}/employees/`, {
        method: "POST",
        body: formData
      });

      if (!response.ok) {
        let errorMessage = "Failed to save employee.";
        try {
          const errorData = await response.json();
          errorMessage = JSON.stringify(errorData);
        } catch { errorMessage = `Failed to save employee. Status: ${response.status}`; }
        throw new Error(errorMessage);
      }

      showFormMessage(addEmployeeMessage, "Employee added successfully.", "success");
      await loadEmployees();
      setTimeout(() => {
        closeModalEl(addEmployeeModal);
        addEmployeeForm.reset();
        clearFormMessage(addEmployeeMessage);
        resetPsgcDropdowns();
      }, 800);
    } catch (error) {
      console.error("Add employee error:", error);
      showFormMessage(addEmployeeMessage, error.message, "error");
    } finally {
      saveEmployeeButton.disabled = false;
      saveEmployeeButton.textContent = "Save Employee";
    }
  }

  async function submitEditEmployeeForm(event) {
    event.preventDefault();
    clearFormMessage(editEmployeeMessage);
    updateEmployeeButton.disabled = true;
    updateEmployeeButton.textContent = "Updating...";

    try {
      const employeeId = editEmployeeId.value;
      const formData = new FormData(editEmployeeForm);
      if (!editPhoto.files.length) formData.delete("photo");
      if (editRegionCode.value === "130000000") formData.set("province_code", "");

      const response = await fetch(`${API_BASE_URL}/employees/${employeeId}/`, {
        method: "PATCH",
        body: formData
      });

      if (!response.ok) {
        let errorMessage = "Failed to update employee.";
        try {
          const errorData = await response.json();
          errorMessage = JSON.stringify(errorData);
        } catch { errorMessage = `Failed to update employee. Status: ${response.status}`; }
        throw new Error(errorMessage);
      }

      showFormMessage(editEmployeeMessage, "Employee updated successfully.", "success");
      await loadEmployees();
      setTimeout(() => {
        closeModalEl(editEmployeeModal);
        editEmployeeForm.reset();
        clearFormMessage(editEmployeeMessage);
        resetEditPsgcDropdowns();
      }, 800);
    } catch (error) {
      console.error("Edit employee error:", error);
      showFormMessage(editEmployeeMessage, error.message, "error");
    } finally {
      updateEmployeeButton.disabled = false;
      updateEmployeeButton.textContent = "Update Employee";
    }
  }

  async function confirmDeleteEmployee() {
    clearFormMessage(deleteEmployeeMessage);
    confirmDeleteEmployeeButton.disabled = true;
    confirmDeleteEmployeeButton.textContent = "Deleting...";

    try {
      const employeeId = deleteEmployeeId.value;
      const response = await fetch(`${API_BASE_URL}/employees/${employeeId}/delete/`, {
        method: "DELETE"
      });

      if (!response.ok) {
        let errorMessage = "Failed to delete employee.";
        try {
          const errorData = await response.json();
          errorMessage = JSON.stringify(errorData);
        } catch { errorMessage = `Failed to delete employee. Status: ${response.status}`; }
        throw new Error(errorMessage);
      }

      showFormMessage(deleteEmployeeMessage, "Employee deleted successfully.", "success");
      await loadEmployees();
      setTimeout(() => {
        closeModalEl(deleteEmployeeModal);
        deleteEmployeeId.value = "";
        deleteEmployeeName.textContent = "-";
        deleteEmployeeNumber.textContent = "-";
        clearFormMessage(deleteEmployeeMessage);
      }, 800);
    } catch (error) {
      console.error("Delete employee error:", error);
      showFormMessage(deleteEmployeeMessage, error.message, "error");
    } finally {
      confirmDeleteEmployeeButton.disabled = false;
      confirmDeleteEmployeeButton.textContent = "Delete Employee";
    }
  }

  // Event listeners
  employeeSearch.addEventListener("input", applyFilters);
  departmentFilter.addEventListener("change", applyFilters);
  genderFilter.addEventListener("change", applyFilters);

  resetFilters.addEventListener("click", () => {
    employeeSearch.value = "";
    departmentFilter.value = "";
    genderFilter.value = "";
    renderEmployees(allEmployees);
  });

  openAddEmployeeModal.addEventListener("click", () => {
    clearFormMessage(addEmployeeMessage);
    openModal(addEmployeeModal);
  });
  closeAddEmployeeModal.addEventListener("click", () => { closeModalEl(addEmployeeModal); addEmployeeForm.reset(); resetPsgcDropdowns(); });
  cancelAddEmployee.addEventListener("click", () => { closeModalEl(addEmployeeModal); addEmployeeForm.reset(); resetPsgcDropdowns(); });
  addEmployeeModal.addEventListener("click", (e) => { if (e.target === addEmployeeModal) { closeModalEl(addEmployeeModal); addEmployeeForm.reset(); resetPsgcDropdowns(); } });

  closeViewEmployeeModal.addEventListener("click", () => closeModalEl(viewEmployeeModal));
  viewEmployeeDoneButton.addEventListener("click", () => closeModalEl(viewEmployeeModal));
  viewEmployeeModal.addEventListener("click", (e) => { if (e.target === viewEmployeeModal) closeModalEl(viewEmployeeModal); });

  closeEditEmployeeModal.addEventListener("click", () => { closeModalEl(editEmployeeModal); editEmployeeForm.reset(); resetEditPsgcDropdowns(); });
  cancelEditEmployee.addEventListener("click", () => { closeModalEl(editEmployeeModal); editEmployeeForm.reset(); resetEditPsgcDropdowns(); });
  editEmployeeModal.addEventListener("click", (e) => { if (e.target === editEmployeeModal) { closeModalEl(editEmployeeModal); editEmployeeForm.reset(); resetEditPsgcDropdowns(); } });

  closeDeleteEmployeeModal.addEventListener("click", () => closeModalEl(deleteEmployeeModal));
  cancelDeleteEmployee.addEventListener("click", () => closeModalEl(deleteEmployeeModal));
  confirmDeleteEmployeeButton.addEventListener("click", confirmDeleteEmployee);
  deleteEmployeeModal.addEventListener("click", (e) => { if (e.target === deleteEmployeeModal) closeModalEl(deleteEmployeeModal); });

  // PSGC cascading - Add modal
  regionSelect.addEventListener("change", async () => { await loadProvincesOrCitiesFromRegion(regionSelect.value); });
  provinceSelect.addEventListener("change", async () => { await loadCitiesFromProvince(provinceSelect.value); });
  citySelect.addEventListener("change", async () => { await loadBarangays(citySelect.value); });

  // PSGC cascading - Edit modal
  editRegionCode.addEventListener("change", async () => {
    const isNcr = await loadEditCitiesForRegion(editRegionCode.value);
    if (!isNcr && editRegionCode.value) {
      await loadEditProvinces(editRegionCode.value);
    }
  });
  editProvinceCode.addEventListener("change", async () => { await loadEditCitiesFromProvince(editProvinceCode.value); });
  editCityCode.addEventListener("change", async () => { await loadEditBarangays(editCityCode.value); });

  addEmployeeForm.addEventListener("submit", submitEmployeeForm);
  editEmployeeForm.addEventListener("submit", submitEditEmployeeForm);

  // Init
  loadEmployees();
  loadDepartments();
  loadRegions();
});
