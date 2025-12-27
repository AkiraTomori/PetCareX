// const { notify } = require("../../../../routes/admin/branch.route");

// Menu Mobile
const buttonMenuMobile = document.querySelector(".header .inner-button-menu");
if (buttonMenuMobile) {
  const sider = document.querySelector(".sider");
  const siderOverlay = document.querySelector(".sider-overlay");

  buttonMenuMobile.addEventListener("click", () => {
    sider.classList.add("active");
    siderOverlay.classList.add("active");
  });

  siderOverlay.addEventListener("click", () => {
    sider.classList.remove("active");
    siderOverlay.classList.remove("active");
  });
}
// End Menu Mobile

// Schedule Section 8
const scheduleSection8 = document.querySelector(".section-8 .inner-schedule");
if (scheduleSection8) {
  const buttonCreate = scheduleSection8.querySelector(".inner-schedule-create");
  const listItem = scheduleSection8.querySelector(".inner-schedule-list");

  // Tạo mới
  if (buttonCreate) {
    buttonCreate.addEventListener("click", () => {
      const firstItem = listItem.querySelector(".inner-schedule-item");
      const cloneItem = firstItem.cloneNode(true);
      cloneItem.querySelector(".inner-schedule-head input").value = "";

      const body = cloneItem.querySelector(".inner-schedule-body");
      const id = `mce_${Date.now()}`;
      body.innerHTML = `<textarea textarea-mce id="${id}"></textarea>`;

      listItem.appendChild(cloneItem);

      initTinyMCE(`#${id}`);
    });
  }

  listItem.addEventListener("click", (event) => {
    // Đóng/mở item
    if (event.target.closest(".inner-more")) {
      const parentItem = event.target.closest(".inner-schedule-item");
      if (parentItem) {
        parentItem.classList.toggle("hidden");
      }
    }

    // Xóa item
    if (event.target.closest(".inner-remove")) {
      const parentItem = event.target.closest(".inner-schedule-item");
      const totalItem = listItem.querySelectorAll(
        ".inner-schedule-item"
      ).length;
      if (parentItem && totalItem > 1) {
        parentItem.remove();
      }
    }
  });

  // Sắp xếp
  new Sortable(listItem, {
    animation: 150, // Thêm hiệu ứng mượt mà
    handle: ".inner-move", // Chỉ cho phép kéo bằng class .inner-move
    onStart: (event) => {
      const textarea = event.item.querySelector("[textarea-mce]");
      const id = textarea.id;
      tinymce.get(id).remove();
    },
    onEnd: (event) => {
      const textarea = event.item.querySelector("[textarea-mce]");
      const id = textarea.id;
      initTinyMCE(`#${id}`);
    },
  });
}
// End Schedule Section 8

// Filepond Image
const listFilepondImage = document.querySelectorAll("[filepond-image]");
let filePond = {};
if (listFilepondImage.length > 0) {
  listFilepondImage.forEach((filepondImage) => {
    FilePond.registerPlugin(FilePondPluginImagePreview);
    FilePond.registerPlugin(FilePondPluginFileValidateType);
    filePond[filepondImage.name] = FilePond.create(filepondImage, {
      labelIdle: "+",
    });
  });
}
// End Filepond Image

// Biểu đồ doanh thu
const revenueChart = document.querySelector("#revenue-chart");
if (revenueChart) {
  new Chart(revenueChart, {
    type: "line",
    data: {
      labels: ["01", "02", "03", "04", "05"],
      datasets: [
        {
          label: "Tháng 04/2025", // Nhãn của dataset
          data: [1200000, 1800000, 3200000, 900000, 1600000], // Dữ liệu
          borderColor: "#4379EE", // Màu viền
          borderWidth: 1.5, // Độ dày của đường
        },
        {
          label: "Tháng 03/2025", // Nhãn của dataset
          data: [1000000, 900000, 1200000, 1200000, 1400000], // Dữ liệu
          borderColor: "#EF3826", // Màu viền
          borderWidth: 1.5, // Độ dày của đường
        },
      ],
    },
    options: {
      plugins: {
        legend: {
          position: "bottom",
        },
      },
      scales: {
        x: {
          title: {
            display: true,
            text: "Ngày",
          },
        },
        y: {
          title: {
            display: true,
            text: "Doanh thu (VND)",
          },
        },
      },
      maintainAspectRatio: false, // Không giữ tỷ lệ khung hình mặc định
    },
  });
}
// Hết Biểu đồ doanh thu

// Branch Create Form
const branchCreateFrom = document.querySelector("#branch-create-form");
if (branchCreateFrom) {
  const validation = new JustValidate("#branch-create-form");

  validation
    .addField("#name", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập tên danh mục!",
      },
    ])
    .addField("#address", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập đia chỉ!",
      },
    ])
    .addField("#phone", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập số điện thoại liên lạc!",
      },
      {
        validator: (value) => {
          const phone = value.trim();
          return /^\d{11}$/.test(phone);
        },
        errorMessage: "Số điện thoại phải 11 chữ số!",
      },
    ])
    .onSuccess((event) => {
      const name = event.target.name.value;
      const address = event.target.address.value;
      const phone = event.target.phone.value;
      const status = event.target.status.value;
      const openTime = event.target.openTime.value;
      const closeTime = event.target.closeTime.value;

      const finalData = {
        branch_name: name,
        address: address,
        phone_number: phone,
        branch_status: status,
        open_time: openTime,
        close_time: closeTime,
      };

      fetch(`/${pathAdmin}/branch/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(finalData),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.code == "success") {
            setNotificationInSession("success", data.message);
            window.location.reload();
          }

          if (data.code == "error") {
            notify.error(data.message);
          }
        });
    });
}
//End branch create form

//branch Edit Form
const branchEditForm = document.querySelector("#branch-edit-form");
if (branchEditForm) {
  const validation = new JustValidate("#branch-edit-form");

  validation
    .addField("#name", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập tên danh mục!",
      },
    ])
    .addField("#address", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập đia chỉ!",
      },
    ])
    .addField("#phone", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập số điện thoại liên lạc!",
      },
      {
        validator: (value) => {
          const phone = value.trim();

          return /^\d{11}$/.test(phone);
        },
        errorMessage: "Số điện thoại phải 11 chữ số!",
      },
    ])
    .onSuccess((event) => {
      const id = event.target.id.value;
      const name = event.target.name.value;
      const address = event.target.address.value;
      const phone = event.target.phone.value;
      const status = event.target.status.value;
      const openTime = event.target.openTime.value;
      const closeTime = event.target.closeTime.value;

      const finalData = {
        branch_name: name,
        address: address,
        phone_number: phone,
        branch_status: status,
        open_time: openTime,
        close_time: closeTime,
      };

      fetch(`/${pathAdmin}/branch/edit/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(finalData),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.code == "success") {
            setNotificationInSession("success", data.message);
            window.location.reload();
          }

          if (data.code == "error") {
            notify.error(data.message);
          }
        });
    });
}
//End Branch Edit form

// service Create Form
const serviceCreateForm = document.querySelector("#service-create-form");
if (serviceCreateForm) {
  const validation = new JustValidate("#service-create-form");

  validation
    .addField("#name", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập tên danh mục!",
      },
    ])
    .onSuccess((event) => {
      const name = event.target.name.value;
      const status = event.target.status.value;
      const branches = [];
      const listElementBranch = serviceCreateForm.querySelectorAll(
        'input[name="branches"]:checked'
      );
      listElementBranch.forEach((input) => {
        branches.push(input.value);
      });
      const description = tinymce.get("description").getContent();

      const finalData = {
        service_name: name,
        service_status: status,
        branches: branches,
        service_description: description,
      };

      fetch(`/${pathAdmin}/service/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(finalData),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.code == "success") {
            setNotificationInSession("success", data.message);
            window.location.reload();
          }

          if (data.code == "error") {
            notify.error(data.message);
          }
        });
    });
}
// End service Create Form

// service Edit Form
const serviceEditForm = document.querySelector("#service-edit-form");
if (serviceEditForm) {
  const validation = new JustValidate("#service-edit-form");

  // Lắng nghe sự thay đổi của select status
  const statusSelect = serviceEditForm.querySelector("#status");
  const branchCheckboxes = serviceEditForm.querySelectorAll(
    'input[name="branches"]'
  );

  // Function để update checkbox theo status
  const updateBranchCheckboxes = function () {
    const isActive = statusSelect.value === "active";

    branchCheckboxes.forEach((checkbox) => {
      if (isActive) {
        checkbox.disabled = false;
        checkbox.checked = checkbox.dataset.originalChecked === "true";
      } else {
        checkbox.disabled = true;
        checkbox.checked = false;
      }
    });
  };

  // Chạy lần đầu khi load trang
  updateBranchCheckboxes();

  if (statusSelect) {
    statusSelect.addEventListener("change", updateBranchCheckboxes);
  }

  validation
    .addField("#name", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập tên danh mục!",
      },
    ])
    .onSuccess((event) => {
      const id = event.target.id.value;
      const name = event.target.name.value;
      const status = event.target.status.value;
      const branches = [];
      const listElementBranch = serviceEditForm.querySelectorAll(
        'input[name="branches"]:checked'
      );
      listElementBranch.forEach((input) => {
        branches.push(input.value);
      });
      const description = tinymce
        .get("description")
        .getContent({ format: "text" });

      const finalData = {
        service_name: name,
        service_status: status,
        branches: branches,
        service_description: description,
      };

      fetch(`/${pathAdmin}/service/edit/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(finalData),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.code == "success") {
            setNotificationInSession("success", data.message);
            window.location.reload();
          }

          if (data.code == "error") {
            notify.error(data.message);
          }
        });
    });
}
// End service Edit Form

const salaryInput = document.querySelector("#salary");

function formatVND(value) {
  // bỏ hết ký tự không phải số
  const num = value.replace(/\D/g, "");
  if (!num) return "";
  // format kiểu vi-VN: 5.000.000
  return Number(num).toLocaleString("vi-VN");
}

function parseVND(value) {
  // chuyển "5.000.000" -> 5000000
  return Number(value.replace(/\./g, ""));
}

if (salaryInput) {
  salaryInput.addEventListener("input", (e) => {
    const cursorPos = e.target.selectionStart;
    const before = e.target.value;

    e.target.value = formatVND(before);

    // (optional) giữ vị trí con trỏ đỡ bị nhảy
    const after = e.target.value;
    const diff = after.length - before.length;
    e.target.setSelectionRange(cursorPos + diff, cursorPos + diff);
  });
}

function removeVietnameseTones(str) {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D");
}

function genEmailFromName(fullName, domain = "gmail.com") {
  if (!fullName) return "";

  const clean = removeVietnameseTones(fullName.trim().toLowerCase());
  const parts = clean.split(/\s+/).filter(Boolean);

  if (parts.length === 1) return `${parts[0]}@${domain}`;

  const lastName = parts[parts.length - 1];
  const initials = parts
    .slice(0, -1)
    .map((p) => p[0])
    .join("");

  return `${initials}${lastName}@${domain}`;
}

async function getUniqueEmailFromBE(baseEmail) {
  const res = await fetch(`/${pathAdmin}/staff/check-email`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ baseEmail }),
  });
  const data = await res.json();
  return data.uniqueEmail || baseEmail;
}

const nameInput = document.querySelector("#name");
const emailInput = document.querySelector("#email");

let debounceTimer = null;

if (nameInput && emailInput) {
  nameInput.addEventListener("input", () => {
    clearTimeout(debounceTimer);

    debounceTimer = setTimeout(async () => {
      const name = nameInput.value.trim();

      // chưa nhập tên thì xóa email
      if (!name) {
        emailInput.value = "";
        return;
      }

      const baseEmail = genEmailFromName(name, "gmail.com");

      const uniqueEmail = await getUniqueEmailFromBE(baseEmail);

      // điền vào ô email
      emailInput.value = uniqueEmail;
    }, 400);
  });
}

//staff create Form
const staffCreateForm = document.querySelector("#staff-create-form");
if (staffCreateForm) {
  const validation = new JustValidate("#staff-create-form");
  validation
    .addField("#name", [
      { rule: "required", errorMessage: "Vui lòng nhập tên nhân viên" },
    ])
    .addField("#id_card", [
      { rule: "required", errorMessage: "Vui lòng nhập căn cước công dân" },
      {
        validator: (value) => /^\d{12}$/.test(value.trim()),
        errorMessage: "Căn cước công dân phải đúng 12 chữ số",
      },
    ])
    .addField("#dob", [
      { rule: "required", errorMessage: "Vui lòng chọn ngày sinh!" },
      {
        validator: (value) => {
          if (!value) return false;
          return new Date(value) <= new Date();
        },
        errorMessage: "Ngày sinh không hợp lệ!",
      },
      {
        validator: (value) => {
          if (!value) return false;
          const dob = new Date(value);
          const today = new Date();

          let age = today.getFullYear() - dob.getFullYear();
          const m = today.getMonth() - dob.getMonth();
          if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
            age--;
          }
          return age >= 22;
        },
        errorMessage: "Người này phải đủ 22 tuổi trở lên!",
      },
    ])
    .addField("#phone", [
      { rule: "required", errorMessage: "Vui lòng nhập số điện thoại" },
      {
        validator: (value) => /^0\d{9}$/.test(value.trim()),
        errorMessage: "Số điện thoại phải gồm 10 số và bắt đầu bằng 0",
      },
    ])

    .addField("#email", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập email của bạn!",
      },
      {
        rule: "email",
        errorMessage: "Email không đúng định dạng!",
      },
    ])
    .addField("#salary", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập lương của nhân viên!",
      },
      {
        validator: (value) => parseVND(value) >= 5000000,
        errorMessage: "Lương cơ bản phải lớn hơn hoặc bằng 5.000.000!",
      },
    ])
    .addField("#role", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập vai trò của nhân viên!",
      },
    ])

    .addField("#start_date", [
      {
        rule: "required",
        errorMessage: "Vui lòng chọn ngày bắt đầu làm việc!",
      },
      {
        validator: (value) => {
          if (!value) return false;
          return new Date(value) >= new Date();
        },
        errorMessage: "Ngày bắt đầu làm việc không hợp lệ!",
      },
    ])
    .onSuccess((event) => {
      const name = event.target.name.value;
      const id_card = event.target.id_card.value;
      const dob = event.target.dob.value;
      const gender = event.target.gender.value;
      const salary = event.target.salary.value;
      const role = event.target.role.value;
      const branch = event.target.branch.value;
      const start_date = event.target.start_date.value;
      const phone = event.target.phone.value;
      const email = event.target.email.value;

      const finalData = {
        full_name: name,
        citizen_id_card: id_card,
        date_of_birth: dob,
        gender: gender,
        salary: parseVND(salary),
        role_id: role,
        branch_id: branch,
        start_date: start_date,
        phone_number: phone,
        email: email,
      };

      fetch(`/${pathAdmin}/staff/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(finalData),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.code == "success") {
            setNotificationInSession("success", data.message);
            window.location.reload();
          } else {
            notify.error(data.message);
          }
        });
    });
}

const staffEditForm = document.querySelector("#staff-edit-form");
if (staffEditForm) {
  const validation = new JustValidate("#staff-edit-form");
  validation
    .addField("#name", [
      { rule: "required", errorMessage: "Vui lòng nhập tên nhân viên" },
    ])
    .addField("#id_card", [
      { rule: "required", errorMessage: "Vui lòng nhập căn cước công dân" },
      {
        validator: (value) => /^\d{12}$/.test(value.trim()),
        errorMessage: "Căn cước công dân phải đúng 12 chữ số",
      },
    ])
    .addField("#dob", [
      { rule: "required", errorMessage: "Vui lòng chọn ngày sinh!" },
      {
        validator: (value) => {
          if (!value) return false;
          return new Date(value) <= new Date();
        },
        errorMessage: "Ngày sinh không hợp lệ!",
      },
      {
        validator: (value) => {
          if (!value) return false;
          const dob = new Date(value);
          const today = new Date();

          let age = today.getFullYear() - dob.getFullYear();
          const m = today.getMonth() - dob.getMonth();
          if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
            age--;
          }
          return age >= 22;
        },
        errorMessage: "Người này phải đủ 22 tuổi trở lên!",
      },
    ])
    .addField("#phone", [
      { rule: "required", errorMessage: "Vui lòng nhập số điện thoại" },
      {
        validator: (value) => /^0\d{9}$/.test(value.trim()),
        errorMessage: "Số điện thoại phải gồm 10 số và bắt đầu bằng 0",
      },
    ])
    .addField("#email", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập email của bạn!",
      },
      {
        rule: "email",
        errorMessage: "Email không đúng định dạng!",
      },
    ])
    .addField("#salary", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập lương của nhân viên!",
      },
      {
        validator: (value) => parseVND(value) >= 5000000,
        errorMessage: "Lương cơ bản phải lớn hơn hoặc bằng 5.000.000!",
      },
    ])
    .addField("#role", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập vai trò của nhân viên!",
      },
    ])

    .addField("#start_date", [
      {
        rule: "required",
        errorMessage: "Vui lòng chọn ngày bắt đầu làm việc!",
      },
      {
        validator: (value) => {
          if (!value) return false;
          return new Date(value) >= new Date();
        },
        errorMessage: "Ngày bắt đầu làm việc không hợp lệ!",
      },
    ])
    .onSuccess((event) => {
      const staff_id = event.target.staff_id.value;
      const name = event.target.name.value;
      const id_card = event.target.id_card.value;
      const dob = event.target.dob.value;
      const gender = event.target.gender.value;
      const salary = event.target.salary.value;
      const role = event.target.role.value;
      const branch = event.target.branch.value;
      const start_date = event.target.start_date.value;
      const phone = event.target.phone.value;
      const email = event.target.email.value;
      const finalData = {
        full_name: name,
        citizen_id_card: id_card,
        date_of_birth: dob,
        gender: gender,
        salary: parseVND(salary),
        role_id: role,
        branch_id: branch,
        start_date: start_date,
        phone_number: phone,
        email: email,
      };

      fetch(`/${pathAdmin}/staff/edit/${staff_id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(finalData),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.code == "success") {
            setNotificationInSession("success", data.message);
            window.location.reload();
          } else if (data.code == "same") {
            notify.success(data.message);
          } else {
            notify.error(data.message);
          }
        });
    });
}

const customerCreateForm = document.querySelector("#customer-create-form");
if (customerCreateForm) {
  const validation = new JustValidate("#customer-create-form");
  validation
    .addField("#name", [
      { rule: "required", errorMessage: "Vui lòng nhập tên khách hàng" },
    ])
    .addField("#phone", [
      { rule: "required", errorMessage: "Vui lòng nhập số điện thoại" },
      {
        validator: (value) => /^0\d{9}$/.test(value.trim()),
        errorMessage: "Số điện thoại phải gồm 10 số và bắt đầu bằng 0",
      },
    ])

    .onSuccess((event) => {
      const name = event.target.name.value;
      const phone = event.target.phone.value;
      const finalData = {
        full_name: name,
        phone_number: phone,
      };

      fetch(`/${pathAdmin}/manage-customer/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(finalData),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.code == "success") {
            setNotificationInSession("success", data.message);
            window.location.reload();
          } else {
            notify.error(data.message);
          }
        });
    });
}

const profileEditForm = document.querySelector("#profile-edit-form");
if (profileEditForm) {
  const validation = new JustValidate("#profile-edit-form");
  validation
    .addField("#name", [
      { rule: "required", errorMessage: "Vui lòng nhập tên nhân viên" },
    ])
    .addField("#id_card", [
      { rule: "required", errorMessage: "Vui lòng nhập căn cước công dân" },
      {
        validator: (value) => /^\d{12}$/.test(value.trim()),
        errorMessage: "Căn cước công dân phải đúng 12 chữ số",
      },
    ])
    .addField("#dob", [
      { rule: "required", errorMessage: "Vui lòng chọn ngày sinh!" },
      {
        validator: (value) => {
          if (!value) return false;
          return new Date(value) <= new Date();
        },
        errorMessage: "Ngày sinh không hợp lệ!",
      },
      {
        validator: (value) => {
          if (!value) return false;
          const dob = new Date(value);
          const today = new Date();

          let age = today.getFullYear() - dob.getFullYear();
          const m = today.getMonth() - dob.getMonth();
          if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
            age--;
          }
          return age >= 22;
        },
        errorMessage: "Người này phải đủ 22 tuổi trở lên!",
      },
    ])
    .addField("#phone", [
      { rule: "required", errorMessage: "Vui lòng nhập số điện thoại" },
      {
        validator: (value) => /^0\d{9}$/.test(value.trim()),
        errorMessage: "Số điện thoại phải gồm 10 số và bắt đầu bằng 0",
      },
    ])
    .addField("#email", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập email của bạn!",
      },
      {
        rule: "email",
        errorMessage: "Email không đúng định dạng!",
      },
    ])
    .onSuccess((event) => {
      const name = event.target.name.value;
      const id_card = event.target.id_card.value;
      const dob = event.target.dob.value;
      const gender = event.target.gender.value;
      const phone = event.target.phone.value;
      const email = event.target.email.value;
      const finalData = {
        full_name: name,
        citizen_id_card: id_card,
        date_of_birth: dob,
        gender: gender,
        phone_number: phone,
        email: email,
      };
      console.log(finalData);

      fetch(`/${pathAdmin}/profile/edit`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(finalData),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.code == "success") {
            setNotificationInSession("success", data.message);
            window.location.reload();
          } else if (data.code == "same") {
            notify.success(data.message);
          } else {
            notify.error(data.message);
          }
        });
    });
}

// Tour Create Form
const tourCreateForm = document.querySelector("#tour-create-form");
if (tourCreateForm) {
  const validation = new JustValidate("#tour-create-form");

  validation
    .addField("#name", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập tên tour!",
      },
    ])
    .onSuccess((event) => {
      const name = event.target.name.value;
      const category = event.target.category.value;
      const position = event.target.position.value;
      const status = event.target.status.value;
      const avatars = filePond.avatar.getFiles();
      let avatar = null;
      if (avatars.length > 0) {
        avatar = avatars[0].file;
      }
      const priceAdult = event.target.priceAdult.value;
      const priceChildren = event.target.priceChildren.value;
      const priceBaby = event.target.priceBaby.value;
      const priceNewAdult = event.target.priceNewAdult.value;
      const priceNewChildren = event.target.priceNewChildren.value;
      const priceNewBaby = event.target.priceNewBaby.value;
      const stockAdult = event.target.stockAdult.value;
      const stockChildren = event.target.stockChildren.value;
      const stockBaby = event.target.stockBaby.value;
      const locations = [];
      const time = event.target.time.value;
      const vehicle = event.target.vehicle.value;
      const departureDate = event.target.departureDate.value;
      const information = tinymce.get("information").getContent();
      const schedules = [];

      // locations
      const listElementLocation = tourCreateForm.querySelectorAll(
        'input[name="locations"]:checked'
      );
      listElementLocation.forEach((input) => {
        locations.push(input.value);
      });
      // End locations

      // schedules
      const listElementScheduleItem = tourCreateForm.querySelectorAll(
        ".inner-schedule-item"
      );
      listElementScheduleItem.forEach((scheduleItem) => {
        const input = scheduleItem.querySelector("input");
        const title = input.value;

        const textarea = scheduleItem.querySelector("textarea");
        const idTextarea = textarea.id;
        const description = tinymce.get(idTextarea).getContent();

        schedules.push({
          title: title,
          description: description,
        });
      });
      // End schedules

      console.log(name);
      console.log(category);
      console.log(position);
      console.log(status);
      console.log(avatar);
      console.log(priceAdult);
      console.log(priceChildren);
      console.log(priceBaby);
      console.log(priceNewAdult);
      console.log(priceNewChildren);
      console.log(priceNewBaby);
      console.log(stockAdult);
      console.log(stockChildren);
      console.log(stockBaby);
      console.log(locations);
      console.log(time);
      console.log(vehicle);
      console.log(departureDate);
      console.log(information);
      console.log(schedules);
    });
}
// End Tour Create Form

// Order Edit Form
const orderEditForm = document.querySelector("#order-edit-form");
if (orderEditForm) {
  const validation = new JustValidate("#order-edit-form");

  validation
    .addField("#fullName", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập họ tên!",
      },
      {
        rule: "minLength",
        value: 5,
        errorMessage: "Họ tên phải có ít nhất 5 ký tự!",
      },
      {
        rule: "maxLength",
        value: 50,
        errorMessage: "Họ tên không được vượt quá 50 ký tự!",
      },
    ])
    .addField("#phone", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập số điện thoại!",
      },
      {
        rule: "customRegexp",
        value: /(84|0[3|5|7|8|9])+([0-9]{8})\b/g,
        errorMessage: "Số điện thoại không đúng định dạng!",
      },
    ])
    .onSuccess((event) => {
      const fullName = event.target.fullName.value;
      const phone = event.target.phone.value;
      const note = event.target.note.value;
      const paymentMethod = event.target.paymentMethod.value;
      const paymentStatus = event.target.paymentStatus.value;
      const status = event.target.status.value;

      console.log(fullName);
      console.log(phone);
      console.log(note);
      console.log(paymentMethod);
      console.log(paymentStatus);
      console.log(status);
    });
}
// End Order Edit Form

// Setting Website Info Form
const settingWebsiteInfoForm = document.querySelector(
  "#setting-website-info-form"
);
if (settingWebsiteInfoForm) {
  const validation = new JustValidate("#setting-website-info-form");

  validation
    .addField("#websiteName", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập tên website!",
      },
    ])
    .addField("#email", [
      {
        rule: "email",
        errorMessage: "Email không đúng định dạng!",
      },
    ])
    .onSuccess((event) => {
      const websiteName = event.target.websiteName.value;
      const phone = event.target.phone.value;
      const email = event.target.email.value;
      const address = event.target.address.value;
      const logos = filePond.logo.getFiles();
      let logo = null;
      if (logos.length > 0) {
        logo = logos[0].file;
      }
      const favicons = filePond.favicon.getFiles();
      let favicon = null;
      if (favicons.length > 0) {
        favicon = favicons[0].file;
      }

      console.log(websiteName);
      console.log(phone);
      console.log(email);
      console.log(address);
      console.log(logo);
      console.log(favicon);
    });
}
// End Setting Website Info Form

// Setting Account Admin Create Form
const settingAccountAdminCreateForm = document.querySelector(
  "#setting-account-admin-create-form"
);
if (settingAccountAdminCreateForm) {
  const validation = new JustValidate("#setting-account-admin-create-form");

  validation
    .addField("#fullName", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập họ tên!",
      },
      {
        rule: "minLength",
        value: 5,
        errorMessage: "Họ tên phải có ít nhất 5 ký tự!",
      },
      {
        rule: "maxLength",
        value: 50,
        errorMessage: "Họ tên không được vượt quá 50 ký tự!",
      },
    ])
    .addField("#email", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập email!",
      },
      {
        rule: "email",
        errorMessage: "Email không đúng định dạng!",
      },
    ])
    .addField("#phone", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập số điện thoại!",
      },
      {
        rule: "customRegexp",
        value: /(84|0[3|5|7|8|9])+([0-9]{8})\b/g,
        errorMessage: "Số điện thoại không đúng định dạng!",
      },
    ])
    .addField("#positionCompany", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập chức vụ!",
      },
    ])
    .addField("#password", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập mật khẩu!",
      },
      {
        validator: (value) => value.length >= 8,
        errorMessage: "Mật khẩu phải chứa ít nhất 8 ký tự!",
      },
      {
        validator: (value) => /[A-Z]/.test(value),
        errorMessage: "Mật khẩu phải chứa ít nhất một chữ cái in hoa!",
      },
      {
        validator: (value) => /[a-z]/.test(value),
        errorMessage: "Mật khẩu phải chứa ít nhất một chữ cái thường!",
      },
      {
        validator: (value) => /\d/.test(value),
        errorMessage: "Mật khẩu phải chứa ít nhất một chữ số!",
      },
      {
        validator: (value) => /[@$!%*?&]/.test(value),
        errorMessage: "Mật khẩu phải chứa ít nhất một ký tự đặc biệt!",
      },
    ])
    .onSuccess((event) => {
      const fullName = event.target.fullName.value;
      const email = event.target.email.value;
      const phone = event.target.phone.value;
      const role = event.target.role.value;
      const positionCompany = event.target.positionCompany.value;
      const status = event.target.status.value;
      const password = event.target.password.value;
      const avatars = filePond.avatar.getFiles();
      let avatar = null;
      if (avatars.length > 0) {
        avatar = avatars[0].file;
      }

      console.log(fullName);
      console.log(email);
      console.log(phone);
      console.log(role);
      console.log(positionCompany);
      console.log(status);
      console.log(password);
      console.log(avatar);
    });
}
// End Setting Account Admin Create Form

// Setting Role Create Form
const settingRoleCreateForm = document.querySelector(
  "#setting-role-create-form"
);
if (settingRoleCreateForm) {
  const validation = new JustValidate("#setting-role-create-form");

  validation
    .addField("#name", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập tên nhóm quyền!",
      },
    ])
    .onSuccess((event) => {
      const name = event.target.name.value;
      const description = event.target.description.value;
      const permissions = [];

      // permissions
      const listElementPermission = settingRoleCreateForm.querySelectorAll(
        'input[name="permissions"]:checked'
      );
      listElementPermission.forEach((input) => {
        permissions.push(input.value);
      });
      // End permissions

      console.log(name);
      console.log(description);
      console.log(permissions);
    });
}
// End Setting Role Create Form

// Profile Change Password Form
const profileChangePasswordForm = document.querySelector(
  "#profile-change-password-form"
);
if (profileChangePasswordForm) {
  const validation = new JustValidate("#profile-change-password-form");

  validation
    .addField("#password", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập mật khẩu!",
      },
      {
        validator: (value) => value.length >= 8,
        errorMessage: "Mật khẩu phải chứa ít nhất 8 ký tự!",
      },
      {
        validator: (value) => /[A-Z]/.test(value),
        errorMessage: "Mật khẩu phải chứa ít nhất một chữ cái in hoa!",
      },
      {
        validator: (value) => /[a-z]/.test(value),
        errorMessage: "Mật khẩu phải chứa ít nhất một chữ cái thường!",
      },
      {
        validator: (value) => /\d/.test(value),
        errorMessage: "Mật khẩu phải chứa ít nhất một chữ số!",
      },
      {
        validator: (value) => /[@$!%*?&]/.test(value),
        errorMessage: "Mật khẩu phải chứa ít nhất một ký tự đặc biệt!",
      },
    ])
    .addField("#confirmPassword", [
      {
        rule: "required",
        errorMessage: "Vui lòng xác nhận mật khẩu!",
      },
      {
        validator: (value, fields) => {
          const password = fields["#password"].elem.value;
          return value == password;
        },
        errorMessage: "Mật khẩu xác nhận không khớp!",
      },
    ])
    .onSuccess((event) => {
      const password = event.target.password.value;
      console.log(password);
    });
}
// End Profile Change Password Form

// ...existing code...

const sider = document.querySelector(".sider");
if (sider) {
  const menuList = sider.querySelectorAll("a");
  const pathCurrent = location.pathname.split("/");

  menuList.forEach((item) => {
    item.classList.remove("active");
    const href = item.getAttribute("href").split("/");

    const isSubmenuLink = item.closest(".submenu");

    if (isSubmenuLink) {
      if (
        href[1] == pathCurrent[1] &&
        href[2] == pathCurrent[2] &&
        href[3] == pathCurrent[3]
      ) {
        item.classList.add("active");
        const parentMenu = item.closest(".has-submenu");
        if (parentMenu) {
          parentMenu.querySelector(".menu-parent").classList.add("active");
        }
      }
    } else {
      if (href[1] == pathCurrent[1] && href[2] == pathCurrent[2]) {
        item.classList.add("active");
      }
    }
  });
}

const listButtonDeleteCustomer = document.querySelectorAll(
  ".inner-delete-customer"
);

if (listButtonDeleteCustomer.length > 0) {
  listButtonDeleteCustomer.forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.getAttribute("data-id");

      // Hỏi xác nhận từ người dùng
      const isConfirmed = confirm(
        "Bạn có chắc chắn muốn xóa khách hàng này không?"
      );

      if (isConfirmed) {
        fetch(`/${pathAdmin}/customer/delete/${id}`, {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
        })
          .then((res) => res.json())
          .then((data) => {
            if (data.code == "success") {
              // Thông báo thành công và load lại trang
              setNotificationInSession(data.code, data.message);
              window.location.reload();
            } else if (data.code == "error") {
              // Thông báo lỗi
              notify.error(data.message);
            }
          })
          .catch((error) => {
            console.error("Lỗi khi xóa khách hàng:", error);
            notify.error("Đã xảy ra lỗi trong quá trình xóa.");
          });
      }
    });
  });
}

const listButtonDelete = document.querySelectorAll("[button-delete]");
if (listButtonDelete) {
  listButtonDelete.forEach((button) => {
    button.addEventListener("click", () => {
      const dataApi = button.getAttribute("data-api");
      Swal.fire({
        title: "Bạn có chắc muốn xóa bản ghi này?",
        text: "Hành động này sẽ không được khôi phục được",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Vẫn xóa",
        cancelButtonText: "Không xóa",
      }).then((result) => {
        if (result.isConfirmed) {
          fetch(dataApi, {
            method: "DELETE",
          })
            .then((res) => res.json())
            .then((data) => {
              if (data.code == "success") {
                setNotificationInSession(data.code, data.message);
                window.location.reload();
              } else {
                notify.error(data.message);
              }
            });
        }
      });
    });
  });
}

// --- Vaccine Edit Form ---
const vaccineEditForm = document.querySelector("#form-edit-vaccine");
if (vaccineEditForm) {
  const validation = new JustValidate("#form-edit-vaccine", {
    errorFieldCssClass: "is-invalid",
    errorLabelCssClass: "invalid-feedback",
  });

  validation
    .addField("#vaccine_name", [
      { rule: "required", errorMessage: "Vui lòng nhập tên vắc xin" },
    ])
    .addField("#origin", [
      { rule: "required", errorMessage: "Vui lòng chọn xuất xứ" },
    ])
    .addField("#unit_price", [
      { rule: "required", errorMessage: "Vui lòng nhập giá" },
      { rule: "minNumber", value: 0, errorMessage: "Giá không được âm" },
    ])
    .addField("#vaccine_dosage", [
      { rule: "required", errorMessage: "Vui lòng nhập liều lượng" },
    ])
    .addField("#entry_date", [
      { rule: "required", errorMessage: "Chọn ngày nhập kho" },
    ])
    .addField("#expiry_date", [
      { rule: "required", errorMessage: "Chọn hạn sử dụng" },
      {
        validator: (value, fields) => {
          const entryVal = fields["#entry_date"].elem.value;
          if (!entryVal) return true; // Chưa nhập ngày nhập thì chưa check
          const entry = new Date(entryVal);
          const expiry = new Date(value);
          return expiry > entry;
        },
        errorMessage: "Hạn sử dụng phải sau ngày nhập kho",
      },
    ])
    .onSuccess((event) => {
      event.preventDefault(); // Ngăn reload trang

      const formData = new FormData(event.target);
      const data = Object.fromEntries(formData.entries());

      // Gọi API cập nhật
      fetch(`/${pathAdmin}/manage-vaccine/single/edit/${id}`, {
        method: "POST", // Hoặc PATCH tùy route bạn định nghĩa
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.code == "success") {
            // Dùng hàm thông báo có sẵn của dự án bạn
            setNotificationInSession("success", data.message);

            // Chuyển hướng về trang danh sách
            window.location.href = `/${path}/manage-vaccine/single/list`;
          } else {
            // Thông báo lỗi
            if (typeof notify !== "undefined") {
              notify.error(data.message);
            } else {
              alert(data.message);
            }
          }
        })
        .catch((err) => {
          console.error("Error:", err);
          alert("Lỗi kết nối server!");
        });
    });
}
// --- End Vaccine Edit Form ---

// --- Vaccine Create Form ---
const vaccineCreateForm = document.querySelector("#form-create-vaccine");
if (vaccineCreateForm) {
  const path = vaccineCreateForm.getAttribute("data-path");

  const validation = new JustValidate("#form-create-vaccine", {
    errorFieldCssClass: "is-invalid",
    errorLabelCssClass: "invalid-feedback",
  });

  validation
    .addField("#vaccine_name", [
      { rule: "required", errorMessage: "Vui lòng nhập tên vắc xin" },
    ])
    .addField("#origin", [
      { rule: "required", errorMessage: "Vui lòng nhập hoặc chọn xuất xứ" },
    ])
    .addField("#unit_price", [
      { rule: "required", errorMessage: "Vui lòng nhập giá" },
      { rule: "minNumber", value: 0, errorMessage: "Giá không được âm" },
    ])
    .addField("#vaccine_dosage", [
      { rule: "required", errorMessage: "Vui lòng nhập liều lượng" },
    ])
    .addField("#entry_date", [
      { rule: "required", errorMessage: "Chọn ngày nhập kho" },
    ])
    .addField("#expiry_date", [
      { rule: "required", errorMessage: "Chọn hạn sử dụng" },
      {
        validator: (value, fields) => {
          const entryVal = fields["#entry_date"].elem.value;
          if (!entryVal) return true;
          const entry = new Date(entryVal);
          const expiry = new Date(value);
          return expiry > entry;
        },
        errorMessage: "Hạn sử dụng phải sau ngày nhập kho",
      },
    ])
    .onSuccess((event) => {
      event.preventDefault(); // Ngăn reload

      const formData = new FormData(event.target);
      const data = Object.fromEntries(formData.entries());

      // Gửi POST tạo mới
      fetch(`/${pathAdmin}/manage-vaccine/single/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.code == "success") {
            // Thông báo thành công
            if (typeof setNotificationInSession !== "undefined") {
              setNotificationInSession("success", data.message);
            } else {
              alert(data.message);
            }
            // Chuyển hướng về trang danh sách
            window.location.href = `/${pathAdmin}/manage-vaccine/single/list`;
          } else {
            // Thông báo lỗi
            if (typeof notify !== "undefined") {
              notify.error(data.message);
            } else {
              alert(data.message);
            }
          }
        })
        .catch((err) => {
          console.error("Error:", err);
          alert("Lỗi kết nối server!");
        });
    });
}
// --- End Vaccine Create Form ---

// --- Vaccine Package Create Form ---
const packageCreateForm = document.querySelector("#form-create-package");
if (packageCreateForm) {
  const path = packageCreateForm.getAttribute("data-path");

  const validation = new JustValidate("#form-create-package", {
    errorFieldCssClass: "is-invalid",
    errorLabelCssClass: "invalid-feedback",
  });

  validation
    .addField("#name", [
      { rule: "required", errorMessage: "Vui lòng nhập tên gói" },
    ])
    .addField("#discount", [
      { rule: "required", errorMessage: "Vui lòng nhập mức giảm giá" },
      { rule: "minNumber", value: 0, errorMessage: "Giảm giá tối thiểu 0%" },
      { rule: "maxNumber", value: 100, errorMessage: "Giảm giá tối đa 100%" },
    ])
    .addRequiredGroup(
      ".inner-checkbox-list",
      "Bạn phải chọn ít nhất 1 loại vắc xin"
    ) // Checkbox group validation
    .onSuccess((event) => {
      event.preventDefault();

      // Lấy dữ liệu thủ công để xử lý mảng checkbox
      const name = document.querySelector("#name").value;
      const discount = document.querySelector("#discount").value;

      // Lấy tất cả checkbox đã chọn
      const checkboxes = document.querySelectorAll(
        'input[name="vaccineIds"]:checked'
      );
      const vaccineIds = Array.from(checkboxes).map((cb) => cb.value);

      const finalData = {
        name: name,
        discount: discount,
        vaccineIds: vaccineIds,
      };

      // Gửi POST
      fetch(`/${path}/manage-vaccine/package/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(finalData),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.code == "success") {
            if (typeof setNotificationInSession !== "undefined") {
              setNotificationInSession("success", data.message);
            } else {
              alert(data.message);
            }
            window.location.href = `/${path}/manage-vaccine/package/list`;
          } else {
            if (typeof notify !== "undefined") {
              notify.error(data.message);
            } else {
              alert(data.message);
            }
          }
        })
        .catch((err) => {
          console.error("Error:", err);
          alert("Lỗi kết nối server!");
        });
    });
}
// --- End Vaccine Package Create Form ---

// --- Vaccine Package Edit Form ---
const packageEditForm = document.querySelector("#form-edit-package");
if (packageEditForm) {
  const id = packageEditForm.getAttribute("data-id");
  const path = packageEditForm.getAttribute("data-path");

  const validation = new JustValidate("#form-edit-package", {
    errorFieldCssClass: "is-invalid",
    errorLabelCssClass: "invalid-feedback",
  });

  validation
    .addField("#name", [
      { rule: "required", errorMessage: "Vui lòng nhập tên gói" },
    ])
    .addField("#discount", [
      { rule: "required", errorMessage: "Vui lòng nhập mức giảm giá" },
      { rule: "minNumber", value: 0, errorMessage: "Tối thiểu 0%" },
      { rule: "maxNumber", value: 100, errorMessage: "Tối đa 100%" },
    ])
    .addRequiredGroup(
      ".inner-checkbox-list",
      "Phải chọn ít nhất 1 loại vắc xin"
    )
    .onSuccess((event) => {
      event.preventDefault();

      const name = document.querySelector("#name").value;
      const discount = document.querySelector("#discount").value;

      // Lấy danh sách checkbox đã chọn thủ công
      const checkboxes = document.querySelectorAll(
        'input[name="vaccineIds"]:checked'
      );
      const vaccineIds = Array.from(checkboxes).map((cb) => cb.value);

      const finalData = {
        name: name,
        discount: discount,
        vaccineIds: vaccineIds,
      };

      fetch(`/${path}/manage-vaccine/package/edit/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(finalData),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.code == "success") {
            if (typeof setNotificationInSession !== "undefined") {
              setNotificationInSession("success", data.message);
            } else {
              alert(data.message);
            }
            window.location.reload();
          } else {
            if (typeof notify !== "undefined") {
              notify.error(data.message);
            } else {
              alert(data.message);
            }
          }
        })
        .catch((err) => {
          console.error("Error:", err);
          alert("Lỗi kết nối server!");
        });
    });
}
// --- End Vaccine Package Edit Form ---

// Xử lý Phân trang (Pagination)
const buttonsPagination = document.querySelectorAll("[button-pagination]");
if (buttonsPagination.length > 0) {
  let url = new URL(window.location.href);

  buttonsPagination.forEach((button) => {
    button.addEventListener("click", () => {
      const page = button.getAttribute("button-pagination");

      if (page) {
        url.searchParams.set("page", page);
      } else {
        url.searchParams.delete("page");
      }

      window.location.href = url.href;
    });
  });
}

const buttonResetFilter = document.querySelector("[button-reset]");
if (buttonResetFilter) {
  buttonResetFilter.addEventListener("click", () => {
    const url = new URL(window.location.href);
    url.search = "";
    window.location.href = url.href;
  });
}

const buttonResetSpecificFilter = document.querySelector(
  "[button-reset-specific]"
);
if (buttonResetSpecificFilter) {
  buttonResetSpecificFilter.addEventListener("click", () => {
    const url = new URL(window.location.href);
    const paramsToKeep = ["scope", "year"]; // Danh sách các tham số cần giữ lại
    url.searchParams.forEach((value, key) => {
      if (!paramsToKeep.includes(key)) {
        url.searchParams.delete(key);
      } else {
        if (key === "scope") url.searchParams.set("scope", "company");
        if (key === "year")
          url.searchParams.set("year", new Date().getFullYear());
      }
    });
    window.location.href = url.href;
  });
}

const filterRoleSelect = document.querySelector("[filter-role]");
if (filterRoleSelect) {
  const newURL = new URL(window.location.href);

  filterRoleSelect.addEventListener("change", () => {
    const value = filterRoleSelect.value;

    if (value) {
      newURL.searchParams.set("role", value);
    } else {
      newURL.searchParams.delete("role");
    }

    window.location.href = newURL;
  });

  const currentValue = newURL.searchParams.get("role");
  if (currentValue) filterRoleSelect.value = currentValue;
}

const filterStartDate = document.querySelector("[filter-start-date]");
if (filterStartDate) {
  const newURL = new URL(window.location.href);

  filterStartDate.addEventListener("change", () => {
    const value = filterStartDate.value;

    if (value) {
      newURL.searchParams.set("startDate", value);
    } else {
      newURL.searchParams.delete("startDate");
    }

    window.location.href = newURL;
  });

  const currentValue = newURL.searchParams.get("startDate");
  if (currentValue) filterStartDate.value = currentValue;
}
// End Filter start date

const filterStatusOrderSelect = document.querySelector("[filter-status-order]");
if (filterStatusOrderSelect) {
  const newURL = new URL(window.location.href);
  filterStatusOrderSelect.addEventListener("change", () => {
    const value = filterStatusOrderSelect.value;
    if (value) {
      newURL.searchParams.set("statusOrder", value);
    } else {
      newURL.searchParams.delete("statusOrder");
    }
    window.location.href = newURL;
  });

  const currentValue = newURL.searchParams.get("statusOrder");
  if (currentValue) filterStatusOrderSelect.value = currentValue;
}

// Filter end date
const filterEndDate = document.querySelector("[filter-end-date]");
if (filterEndDate) {
  const newURL = new URL(window.location.href);

  filterEndDate.addEventListener("change", () => {
    const value = filterEndDate.value;

    if (value) {
      newURL.searchParams.set("endDate", value);
    } else {
      newURL.searchParams.delete("endDate");
    }

    window.location.href = newURL;
  });

  const currentValue = newURL.searchParams.get("endDate");
  if (currentValue) filterEndDate.value = currentValue;
}

const filterBranchSelect = document.querySelector("[filter-branch]");
if (filterBranchSelect) {
  const newURL = new URL(window.location.href);
  filterBranchSelect.addEventListener("change", () => {
    const value = filterBranchSelect.value;
    if (value) {
      newURL.searchParams.set("branch", value);
    } else {
      newURL.searchParams.delete("branch");
    }

    window.location.href = newURL;
  });

  const currentValue = newURL.searchParams.get("branch");
  if (currentValue) filterBranchSelect.value = currentValue;
}

const filterKeywordInput = document.querySelector("[filter-keyword]");
if (filterKeywordInput) {
  const newURL = new URL(window.location.href);
  filterKeywordInput.addEventListener("change", () => {
    const value = filterKeywordInput.value;
    if (value) {
      newURL.searchParams.set("keyword", value);
    } else {
      newURL.searchParams.delete("keyword");
    }
    window.location.href = newURL;
  });

  const currentValue = newURL.searchParams.get("keyword");
  if (currentValue) filterKeywordInput.value = currentValue;
}

const filterOriginSelect = document.querySelector("[filter-origin]");
if (filterOriginSelect) {
  const newURL = new URL(window.location.href);
  filterOriginSelect.addEventListener("change", () => {
    const value = filterOriginSelect.value;
    if (value) {
      newURL.searchParams.set("origin", value);
    } else {
      newURL.searchParams.delete("origin");
    }
    window.location.href = newURL;
  });

  const currentValue = newURL.searchParams.get("origin");
  if (currentValue) filterOriginSelect.value = currentValue;
}

const filterExpirationDateSelect = document.querySelector(
  "[filter-expiration-date]"
);
if (filterExpirationDateSelect) {
  const newURL = new URL(window.location.href);
  filterExpirationDateSelect.addEventListener("change", () => {
    const value = filterExpirationDateSelect.value;
    if (value) {
      newURL.searchParams.set("expiration_date", value);
    } else {
      newURL.searchParams.delete("expiration_date");
    }
    window.location.href = newURL;
  });

  const currentValue = newURL.searchParams.get("expiration_date");
  if (currentValue) filterExpirationDateSelect.value = currentValue;
}

const filterDiscountSelect = document.querySelector("[filter-discount]");
if (filterDiscountSelect) {
  const newURL = new URL(window.location.href);
  filterDiscountSelect.addEventListener("change", () => {
    const value = filterDiscountSelect.value;
    if (value) {
      newURL.searchParams.set("discount", value);
    } else {
      newURL.searchParams.delete("discount");
    }
    window.location.href = newURL;
  });

  const currentValue = newURL.searchParams.get("discount");
  if (currentValue) filterDiscountSelect.value = currentValue;
}

const filterMembershipSelect = document.querySelector(
  "[filter-membership-level]"
);
if (filterMembershipSelect) {
  const newURL = new URL(window.location.href);
  filterMembershipSelect.addEventListener("change", () => {
    const value = filterMembershipSelect.value;
    if (value) {
      newURL.searchParams.set("membership", value);
    } else {
      newURL.searchParams.delete("membership");
    }
    window.location.href = newURL;
  });

  const currentValue = newURL.searchParams.get("membership");
  if (currentValue) filterMembershipSelect.value = currentValue;
}

// 1. Hàm ẩn/hiện dropdown Chi nhánh
function toggleScope() {
  const scopeBranch = document.getElementById("scopeBranch");
  const group = document.getElementById("branchSelectGroup");
  if (!scopeBranch || !group) return;

  const isBranch = scopeBranch.checked;
  group.style.display = isBranch ? "flex" : "none";
}

// 2. Hàm ẩn/hiện và tạo options cho Quý/Tháng
function togglePeriodOption() {
  const periodSelect = document.getElementById("periodSelect");
  const group = document.getElementById("periodOptionGroup");
  const select = document.getElementById("periodOptionSelect");

  if (!periodSelect || !group || !select) return;

  const period = periodSelect.value;

  if (period === "quarter") {
    group.style.display = "flex";
    select.innerHTML = "";
    for (let i = 1; i <= 4; i++) {
      select.innerHTML += `<option value="${i}">Quý ${i}</option>`;
    }
  } else if (period === "month") {
    group.style.display = "flex";
    select.innerHTML = "";
    for (let i = 1; i <= 12; i++) {
      select.innerHTML += `<option value="${i}">Tháng ${i}</option>`;
    }
  } else {
    group.style.display = "none";
    select.innerHTML = "";
  }
}

// 3. Gán event cho các control filter
function initFilterEvents() {
  const scopeRadios = document.querySelectorAll('input[name="scope"]');
  const branchSelect = document.getElementById("branchSelect");
  const yearInput = document.getElementById("yearInput");
  const periodSelect = document.getElementById("periodSelect");
  const periodOptionSelect = document.getElementById("periodOptionSelect");

  const url = new URL(window.location.href);

  // ===== 1. ĐỌC GIÁ TRỊ TỪ URL GÁN NGƯỢC LÊN FILTER =====
  const urlScope = url.searchParams.get("scope");
  if (urlScope === "company" || urlScope === "branch") {
    const radio = document.querySelector(
      `input[name="scope"][value="${urlScope}"]`
    );
    if (radio) radio.checked = true;
  }

  const urlYear = url.searchParams.get("year");
  if (urlYear && yearInput) {
    yearInput.value = urlYear;
  }

  const urlPeriod = url.searchParams.get("period");
  if (urlPeriod && periodSelect) {
    periodSelect.value = urlPeriod;
  }

  // gọi để tạo option cho quý / tháng trước rồi mới set value
  toggleScope();
  togglePeriodOption();

  const urlBranchId = url.searchParams.get("branch_id");
  if (urlBranchId && branchSelect) {
    branchSelect.value = urlBranchId;
  }

  const urlPeriodOption = url.searchParams.get("period_option");
  if (urlPeriodOption && periodOptionSelect) {
    periodOptionSelect.value = urlPeriodOption;
  }

  // ===== helper: CẬP NHẬT URL THEO GIÁ TRỊ FILTER HIỆN TẠI =====
  function updateURLFromFilters() {
    const newURL = new URL(window.location.href);
    const currentScope = document.querySelector(
      'input[name="scope"]:checked'
    )?.value;
    if (currentScope) {
      newURL.searchParams.set("scope", currentScope);
    } else {
      newURL.searchParams.delete("scope");
    }

    // branch_id: chỉ set khi đang chọn scope = branch
    if (currentScope === "branch" && branchSelect && branchSelect.value) {
      newURL.searchParams.set("branch_id", branchSelect.value);
    } else {
      newURL.searchParams.delete("branch_id");
    }

    // year
    if (yearInput && yearInput.value) {
      newURL.searchParams.set("year", yearInput.value);
    } else {
      newURL.searchParams.delete("year");
    }

    // period + period_option
    if (periodSelect && periodSelect.value && periodSelect.value !== "all") {
      newURL.searchParams.set("period", periodSelect.value);

      if (periodOptionSelect && periodOptionSelect.value) {
        newURL.searchParams.set("period_option", periodOptionSelect.value);
      } else {
        newURL.searchParams.delete("period_option");
      }
    } else {
      newURL.searchParams.delete("period");
      newURL.searchParams.delete("period_option");
    }

    // Cập nhật URL mà không reload trang
    // Cập nhật URL mà không reload trang
    window.history.replaceState(null, "", newURL.toString());

    // Lưu vị trí scroll hiện tại
    const currentScrollY = window.scrollY;

    // [QUAN TRỌNG] Kiểm tra hàm nào tồn tại thì gọi hàm đó
    if (typeof fetchDataAndRenderForMembership === "function") {
      fetchDataAndRenderForMembership().then(() => {
        window.scrollTo(0, currentScrollY);
      });
    } else if (typeof processData === "function") {
      // Dành cho trang Báo cáo Doanh thu
      processData();
      window.scrollTo(0, currentScrollY);
    }
  }

  scopeRadios.forEach((radio) => {
    radio.addEventListener("change", () => {
      toggleScope();
      updateURLFromFilters();
    });
  });

  // Chi nhánh
  if (branchSelect) {
    branchSelect.addEventListener("change", () => {
      updateURLFromFilters();
    });
  }

  // Năm
  if (yearInput) {
    yearInput.addEventListener("change", () => {
      updateURLFromFilters();
    });
  }

  if (periodSelect) {
    periodSelect.addEventListener("change", () => {
      togglePeriodOption();
      updateURLFromFilters();
    });
  }

  if (periodOptionSelect) {
    periodOptionSelect.addEventListener("change", () => {
      updateURLFromFilters();
    });
  }
}

// 4. Khởi tạo sau khi DOM sẵn sàng
document.addEventListener("DOMContentLoaded", () => {
  // Ngăn browser tự động scroll về top khi reload
  if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
  }

  toggleScope(); // cập nhật UI chi nhánh ban đầu
  togglePeriodOption(); // cập nhật UI kỳ ban đầu
  initFilterEvents(); // gán event cho filter

  // [QUAN TRỌNG] Chỉ gọi hàm nếu nó tồn tại
  if (typeof fetchDataAndRenderForMembership === "function") {
    fetchDataAndRenderForMembership(); // Dành cho trang Quản lý Thành viên
  } else if (typeof processData === "function") {
    processData(); // Dành cho trang Báo cáo Doanh thu
  }

  const form = document.querySelector("#admin-booking-form-create");
  if (form) {
    const allTimes = ["08:00:00", "10:00:00", "14:00:00", "15:00:00"];
    const resetSelect = (el, txt) => {
      el.innerHTML = `<option value="" selected>${txt}</option>`;
    };
    const populateSelect = (el, data, vKey, tKey) => {
      data.forEach((item) => {
        const opt = document.createElement("option");
        opt.value = item[vKey];
        opt.textContent = typeof tKey === "function" ? tKey(item) : item[tKey];
        el.appendChild(opt);
      });
    };

    const phones = document.getElementById("customer-phone");
    const btnSearch = document.getElementById("btn-search-customer");
    const fullNames = document.getElementById("customer-fullname");
    const branchSel = document.getElementById("branch-service-booking");
    const dateSel = document.getElementById("date-service-booking");
    const timeSel = document.getElementById("time-service-booking");
    const doctorSel = document.getElementById("doctor-service-booking");
    const petSel = document.getElementById("petSelect");
    const examTypeSel = document.getElementById("examTypeSelect");

    dateSel.disabled =
      doctorSel.disabled =
      timeSel.disabled =
      examTypeSel.disabled =
        true;

    // Tra cứu khách hàng
    btnSearch.addEventListener("click", async (e) => {
      e.preventDefault();
      const phone = phones.value.trim();
      if (!phone || !/^0\d{9}$/.test(phone)) return alert("SĐT không hợp lệ!");

      try {
        const res = await fetch(
          `/admin/booking/api/search-customer?phone=${phone}`
        );
        const data = await res.json();
        const srDiv = document.getElementById("search-result");
        const srTxt = document.getElementById("search-result-text");
        const petSelectSection = document.getElementById("pet-select-section");
        const petNewSection = document.getElementById("pet-new-section");

        if (data.found) {
          fullNames.value = data.customer.full_name;
          fullNames.disabled = true;
          srTxt.innerHTML = `<i class="fa-solid fa-check-circle" style="margin-right: 8px;"></i>Đã tìm thấy: <strong>${data.customer.full_name}</strong>`;
          srDiv.style.display = "block";

          petSelectSection.style.display = "flex";
          petNewSection.style.display = "none";

          resetSelect(petSel, "-- Chọn thú cưng --");
          if (data.pets?.length) {
            populateSelect(
              petSel,
              data.pets,
              "pet_id",
              (p) => `${p.pet_name} (${p.species_name})`
            );
            petSel.disabled = false;
            document.getElementById("pet-list-hint").textContent =
              "Danh sách thú cưng của khách";
          } else {
            petSel.innerHTML +=
              "<option disabled>Khách chưa có thú cưng</option>";
            petSel.disabled = true;
            document.getElementById("pet-list-hint").textContent =
              "Khách chưa đăng ký thú cưng nào";
          }
          examTypeSel.disabled = false;
        } else {
          fullNames.value = "";
          fullNames.disabled = false;
          srTxt.innerHTML =
            '<i class="fa-solid fa-info-circle" style="margin-right: 8px;"></i>Khách mới - Vui lòng nhập họ tên';
          srDiv.style.backgroundColor = "#fffacd";
          srDiv.style.borderLeftColor = "#ff9800";
          srDiv.style.color = "#ff9800";
          srDiv.style.display = "block";

          // ✅ Hiển thị form nhập pet mới, ẩn dropdown
          petSelectSection.style.display = "none";
          petNewSection.style.display = "block";

          document.getElementById("examTypeSelect-new").disabled = false;
        }
      } catch (err) {
        console.error(err);
        alert("Lỗi tra cứu!");
      }
    });

    // Chi nhánh thay đổi
    branchSel.addEventListener("change", async function () {
      const bid = this.value;
      if (!bid) {
        dateSel.value = "";
        dateSel.disabled = doctorSel.disabled = timeSel.disabled = true;
        resetSelect(doctorSel, "-- Chọn bác sĩ --");
        resetSelect(timeSel, "-- Chọn giờ --");
        return;
      }
      dateSel.disabled = false;
      dateSel.value = "";
      doctorSel.disabled = timeSel.disabled = true;
      resetSelect(timeSel, "-- Chọn giờ --");

      try {
        const res = await fetch(
          `/admin/booking/api/doctors-by-branch?branchId=${bid}`
        );
        const doctors = await res.json();
        resetSelect(doctorSel, "-- Chọn bác sĩ --");
        if (doctors?.length)
          populateSelect(doctorSel, doctors, "staff_id", "full_name");
      } catch (err) {
        resetSelect(doctorSel, "-- Lỗi tải --");
      }
    });

    // Ngày thay đổi
    dateSel.addEventListener("change", async function () {
      const date = this.value;
      const bid = branchSel.value;
      if (!bid) {
        alert("Chọn chi nhánh trước!");
        this.value = "";
        return;
      }
      if (!date) {
        doctorSel.disabled = timeSel.disabled = true;
        resetSelect(doctorSel, "-- Chọn bác sĩ --");
        return;
      }

      doctorSel.disabled = false;
      try {
        const res = await fetch(
          `/admin/booking/api/available-doctors?branchId=${bid}&date=${date}`
        );
        const doctors = await res.json();
        resetSelect(doctorSel, "-- Chọn bác sĩ --");
        if (doctors?.length)
          populateSelect(doctorSel, doctors, "staff_id", "full_name");
        else
          doctorSel.innerHTML +=
            "<option disabled>Không có bác sĩ trống lịch</option>";
      } catch (err) {
        console.error(err);
      }

      timeSel.disabled = false;
      resetSelect(timeSel, "-- Chọn giờ --");
      allTimes.forEach((t) => {
        const opt = document.createElement("option");
        opt.value = t;
        opt.textContent = t.substring(0, 5);
        timeSel.appendChild(opt);
      });
    });

    // Bác sĩ thay đổi
    doctorSel.addEventListener("change", async function () {
      const did = this.value;
      const date = dateSel.value;
      if (!date) {
        timeSel.disabled = true;
        resetSelect(timeSel, "-- Chọn giờ --");
        return;
      }
      if (!did) {
        timeSel.disabled = false;
        resetSelect(timeSel, "-- Chọn giờ --");
        allTimes.forEach((t) => {
          const opt = document.createElement("option");
          opt.value = t;
          opt.textContent = t.substring(0, 5);
          timeSel.appendChild(opt);
        });
        return;
      }

      timeSel.disabled = false;
      resetSelect(timeSel, "-- Chọn giờ --");
      try {
        const res = await fetch(
          `/admin/booking/api/available-times?doctorId=${did}&date=${date}`
        );
        const times = await res.json();
        if (times?.length)
          times.forEach((t) => {
            const opt = document.createElement("option");
            opt.value = t;
            opt.textContent = t.substring(0, 5);
            timeSel.appendChild(opt);
          });
        else timeSel.innerHTML += "<option>Bác sĩ đã kín lịch</option>";
      } catch (err) {
        allTimes.forEach((t) => {
          const opt = document.createElement("option");
          opt.value = t;
          opt.textContent = t.substring(0, 5);
          timeSel.appendChild(opt);
        });
      }
    });

    // Validation & Submit
    const validation = new JustValidate("#admin-booking-form-create", {
      errorFieldCssClass: "is-invalid",
      errorLabelCssClass: "invalid-feedback",
    });
    validation
      .addField("#customer-phone", [
        { rule: "required", errorMessage: "Nhập số điện thoại!" },
        {
          validator: (v) => /^0\d{9}$/.test(v.trim()),
          errorMessage: "SĐT phải 10 số, bắt đầu 0",
        },
      ])
      .addField("#customer-fullname", [
        { rule: "required", errorMessage: "Nhập họ tên khách!" },
      ])
      .addField("#branch-service-booking", [
        { rule: "required", errorMessage: "Chọn chi nhánh!" },
      ])
      .addField("#date-service-booking", [
        { rule: "required", errorMessage: "Chọn ngày hẹn!" },
        {
          validator: (v) => new Date(v) >= new Date(),
          errorMessage: "Ngày phải trong tương lai!",
        },
      ])
      .addField("#time-service-booking", [
        { rule: "required", errorMessage: "Chọn giờ khám!" },
      ])
      // Validation cho khách cũ
      .addField("#petSelect", [
        {
          validator: () => {
            const petNewSection = document.getElementById("pet-new-section");
            if (petNewSection.style.display === "none") {
              return petSel.value !== "" && petSel.value !== null;
            }
            return true;
          },
          errorMessage: "Chọn thú cưng!",
        },
      ])
      .addField("#examTypeSelect", [
        {
          validator: () => {
            const petNewSection = document.getElementById("pet-new-section");
            if (petNewSection.style.display === "none") {
              return examTypeSel.value !== "" && examTypeSel.value !== null;
            }
            return true;
          },
          errorMessage: "Chọn loại khám!",
        },
      ])
      // Validation cho khách mới
      .addField("#new-pet-name", [
        {
          validator: () => {
            const petNewSection = document.getElementById("pet-new-section");
            if (petNewSection.style.display !== "none") {
              return (
                document.getElementById("new-pet-name").value.trim() !== ""
              );
            }
            return true;
          },
          errorMessage: "Nhập tên thú cưng!",
        },
      ])
      .addField("#new-pet-species", [
        {
          validator: () => {
            const petNewSection = document.getElementById("pet-new-section");
            if (petNewSection.style.display !== "none") {
              const speciesSelect = document.getElementById("new-pet-species");
              return speciesSelect.value !== "" && speciesSelect.value !== null;
            }
            return true;
          },
          errorMessage: "Chọn loài thú cưng!",
        },
      ])
      .addField("#examTypeSelect-new", [
        {
          validator: () => {
            const petNewSection = document.getElementById("pet-new-section");
            if (petNewSection.style.display !== "none") {
              const examSelect = document.getElementById("examTypeSelect-new");
              return examSelect.value !== "" && examSelect.value !== null;
            }
            return true;
          },
          errorMessage: "Chọn loại khám!",
        },
      ])
      .onSuccess((e) => {
        e.preventDefault();

        const petNewSection = document.getElementById("pet-new-section");
        let petId = petSel.value;
        let serviceType = examTypeSel.value;
        let petName = "";
        let speciesId = "";
        let gender = "";
        let breed = "";
        let dob = "";
        let health = "";

        // Nếu form nhập pet mới được hiển thị → lấy dữ liệu từ đó
        if (petNewSection.style.display !== "none") {
          petId = ""; // Khách mới chưa có petId
          serviceType = document.getElementById("examTypeSelect-new").value;
          petName = document.getElementById("new-pet-name")?.value || "";
          speciesId = document.getElementById("new-pet-species")?.value || "";
          gender = document.getElementById("new-pet-gender")?.value || "";
          breed = document.getElementById("new-pet-breed")?.value || "";
          dob = document.getElementById("new-pet-dob")?.value || "";
          health = document.getElementById("new-pet-health")?.value || "";
        }

        const data = {
          phone: phones.value,
          fullName: fullNames.value,
          "branch-service-booking": branchSel.value,
          "date-service-booking": dateSel.value,
          "time-service-booking": timeSel.value,
          doctorId: doctorSel.value || null,
          petId: petId,
          serviceType: serviceType,
          symptoms: document.getElementById("symptoms").value,
          bookingType: "exam",
          // Dữ liệu pet mới (nếu khách mới)
          pet_name: petName,
          species_id: speciesId,
          gender: gender,
          breed: breed,
          date_of_birth: dob,
          health_condition: health,
        };

        // Hiển thị loading state
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.textContent = "Đang xử lý...";

        fetch(`/service/examine`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        })
          .then((res) => res.json())
          .then((result) => {
            if (result.code === "success") {
              // ✅ Thành công - Redirect
              notify.success(result.message || "Đặt lịch thành công!");
              window.location.reload();
            } else {
              notify.error(result.message || "Đặt lịch thất bại!");
            }
          })
          .catch((err) => {
            console.error("Lỗi:", err);
            showErrorNotification("Lỗi kết nối server! Vui lòng thử lại.");
          })
          .finally(() => {
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
          });
      });
  }
});
