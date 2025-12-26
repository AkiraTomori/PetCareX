// Menu Mobile
const buttonMenuMobile = document.querySelector(".header .inner-menu-mobile");
if (buttonMenuMobile) {
  const menu = document.querySelector(".header .inner-menu");

  // Click vào button mở menu
  buttonMenuMobile.addEventListener("click", () => {
    menu.classList.add("active");
  });

  // Click vào overlay đóng menu
  const overlay = menu.querySelector(".inner-overlay");
  if (overlay) {
    overlay.addEventListener("click", () => {
      menu.classList.remove("active");
    });
  }

  // Click vào icon down mở sub menu
  const listButtonSubMenu = menu.querySelectorAll("ul > li > i");
  listButtonSubMenu.forEach((button) => {
    button.addEventListener("click", () => {
      button.parentNode.classList.toggle("active");
    });
  });
}
// End Menu Mobile

// Box Address Section 1
const boxAddressSection1 = document.querySelector(
  ".section-1 .inner-form .inner-box.inner-address"
);
if (boxAddressSection1) {
  // Ẩn/hiện box suggest
  const input = boxAddressSection1.querySelector(".inner-input");

  input.addEventListener("focus", () => {
    boxAddressSection1.classList.add("active");
  });

  input.addEventListener("blur", () => {
    boxAddressSection1.classList.remove("active");
  });

  // Sự kiện click vào từng item
  const listItem = boxAddressSection1.querySelectorAll(
    ".inner-suggest-list .inner-item"
  );
  listItem.forEach((item) => {
    item.addEventListener("mousedown", () => {
      const title = item.querySelector(".inner-item-title").innerHTML.trim();
      if (title) {
        input.value = title;
      }
    });
  });
}
// End Box Address Section 1

// Box User Section 1
const boxUserSection1 = document.querySelector(
  ".section-1 .inner-form .inner-box.inner-user"
);
if (boxUserSection1) {
  // Hiện box quantity
  const input = boxUserSection1.querySelector(".inner-input");

  input.addEventListener("focus", () => {
    boxUserSection1.classList.add("active");
  });

  // Ẩn box quantity
  document.addEventListener("click", (event) => {
    // Kiểm tra nếu click không nằm trong khối `.inner-box.inner-user`
    if (!boxUserSection1.contains(event.target)) {
      boxUserSection1.classList.remove("active");
    }
  });

  // Thêm số lượng vào ô input
  const updateQuantityInput = () => {
    const listBoxNumber = boxUserSection1.querySelectorAll(
      ".inner-count .inner-number"
    );
    const listNumber = [];
    listBoxNumber.forEach((boxNumber) => {
      const number = parseInt(boxNumber.innerHTML.trim());
      listNumber.push(number);
    });
    const value = `NL: ${listNumber[0]}, TE: ${listNumber[1]}, EB: ${listNumber[2]}`;
    input.value = value;
  };

  // Bắt sự kiện click nút up
  const listButtonUp = boxUserSection1.querySelectorAll(
    ".inner-count .inner-up"
  );
  listButtonUp.forEach((button) => {
    button.addEventListener("click", () => {
      const parent = button.parentNode;
      const boxNumber = parent.querySelector(".inner-number");
      const number = parseInt(boxNumber.innerHTML.trim());
      const numberUpdate = number + 1;
      boxNumber.innerHTML = numberUpdate;
      updateQuantityInput();
    });
  });

  // Bắt sự kiện click nút down
  const listButtonDown = boxUserSection1.querySelectorAll(
    ".inner-count .inner-down"
  );
  listButtonDown.forEach((button) => {
    button.addEventListener("click", () => {
      const parent = button.parentNode;
      const boxNumber = parent.querySelector(".inner-number");
      const number = parseInt(boxNumber.innerHTML.trim());
      if (number > 0) {
        const numberUpdate = number - 1;
        boxNumber.innerHTML = numberUpdate;
        updateQuantityInput();
      }
    });
  });
}
// End Box User Section 1

// Clock Expire
const clockExpire = document.querySelector("[clock-expire]");
if (clockExpire) {
  const expireDateTimeString = clockExpire.getAttribute("clock-expire");

  // Chuyển đổi chuỗi thời gian thành đối tượng Date
  const expireDateTime = new Date(expireDateTimeString);

  // Hàm cập nhật đồng hồ
  const updateClock = () => {
    const now = new Date();
    const remainingTime = expireDateTime - now; // quy về đơn vị mili giây

    if (remainingTime > 0) {
      const days = Math.floor(remainingTime / (24 * 60 * 60 * 1000));
      // Tính số ngày, 24 * 60 * 60 * 1000 Tích của các số này = số mili giây trong 1 ngày

      const hours = Math.floor((remainingTime / (60 * 60 * 1000)) % 24);
      // Tính số giờ, 60 * 60 * 1000 Chia remainingTime cho giá trị này để nhận được tổng số giờ.
      // % 24 Lấy phần dư khi chia tổng số giờ cho 24 để chỉ lấy số giờ còn lại trong ngày.

      const minutes = Math.floor((remainingTime / (60 * 1000)) % 60);
      // Tính số phút, 60 * 1000 Chia remainingTime cho giá trị này để nhận được tổng số phút.
      // % 60 Lấy phần dư khi chia tổng số phút cho 60 để chỉ lấy số phút còn lại trong giờ.

      const seconds = Math.floor((remainingTime / 1000) % 60);
      // Tính số giây, 1000 Chia remainingTime cho giá trị này để nhận được tổng số giây.
      // % 60 Lấy phần dư khi chia tổng số giây cho 60 để chỉ lấy số giây còn lại trong phút.

      // Cập nhật giá trị vào thẻ span
      const listBoxNumber = clockExpire.querySelectorAll(".inner-number");
      listBoxNumber[0].innerHTML = `${days}`.padStart(2, "0");
      listBoxNumber[1].innerHTML = `${hours}`.padStart(2, "0");
      listBoxNumber[2].innerHTML = `${minutes}`.padStart(2, "0");
      listBoxNumber[3].innerHTML = `${seconds}`.padStart(2, "0");
    } else {
      // Khi hết thời gian, dừng đồng hồ
      clearInterval(intervalClock);
    }
  };

  // Gọi hàm cập nhật đồng hồ mỗi giây
  const intervalClock = setInterval(updateClock, 1000);
}
// End Clock Expire

// Box Filter
const buttonFilterMobile = document.querySelector(
  ".section-9 .inner-filter-mobile"
);
if (buttonFilterMobile) {
  const boxLeft = document.querySelector(".section-9 .inner-left");
  buttonFilterMobile.addEventListener("click", () => {
    boxLeft.classList.add("active");
  });

  const overlay = document.querySelector(
    ".section-9 .inner-left .inner-overlay"
  );
  overlay.addEventListener("click", () => {
    boxLeft.classList.remove("active");
  });
}
// End Box Filter

// Box Tour Info
const boxTourInfo = document.querySelector(".box-tour-info");
if (boxTourInfo) {
  const buttonReadMore = boxTourInfo.querySelector(".inner-read-more button");
  buttonReadMore.addEventListener("click", () => {
    boxTourInfo.classList.add("active");
  });

  new Viewer(boxTourInfo);
}
// End Box Tour Info

// Khởi tạo AOS
AOS.init();
// Hết Khởi tạo AOS

// Swiper Section 2
const swiperSection2 = document.querySelector(".swiper-section-2");
if (swiperSection2) {
  new Swiper(".swiper-section-2", {
    slidesPerView: 1,
    spaceBetween: 20,
    autoplay: {
      delay: 4000,
    },
    loop: true,
    breakpoints: {
      992: {
        slidesPerView: 2,
      },
      1200: {
        slidesPerView: 3,
      },
    },
  });
}
// End Swiper Section 2

// Swiper Section 3
const swiperSection3 = document.querySelector(".swiper-section-3");
if (swiperSection3) {
  new Swiper(".swiper-section-3", {
    slidesPerView: 1,
    spaceBetween: 20,
    autoplay: {
      delay: 4000,
    },
    loop: true,
    pagination: {
      el: ".swiper-pagination",
      clickable: true,
    },
    breakpoints: {
      576: {
        slidesPerView: 2,
      },
      992: {
        slidesPerView: 3,
      },
    },
  });
}
// End Swiper Section 3

// Swiper Box Images
const boxImages = document.querySelector(".box-images");
if (boxImages) {
  const swiperBoxImagesThumb = new Swiper(".swiper-box-images-thumb", {
    spaceBetween: 5,
    slidesPerView: 4,
    breakpoints: {
      576: {
        spaceBetween: 10,
      },
    },
  });

  const swiperBoxImagesMain = new Swiper(".swiper-box-images-main", {
    spaceBetween: 0,
    thumbs: {
      swiper: swiperBoxImagesThumb,
    },
  });
}
// End Swiper Box Images

document.addEventListener("DOMContentLoaded", function () {
  const elementIds = {
    branch: "branch-service-booking",
    date: "date-service-booking",
    doctor: "doctor-service-booking",
    time: "time-service-booking",
  };
  const branchSelect = document.getElementById(elementIds.branch);
  const dateInput = document.getElementById(elementIds.date);
  const doctorSelect = document.getElementById(elementIds.doctor);
  const timeSelect = document.getElementById(elementIds.time);

  const allTimes = [
    "08:00:00",
    "10:00:00",
    "14:00:00",
    "15:00:00",
  ];

  if (!branchSelect || !dateInput || !doctorSelect || !timeSelect) return;

  doctorSelect.disabled = true;
  timeSelect.disabled = true;

  const resetSelect = (element, defaultText) => {
    element.innerHTML = `<option value="" disabled selected>${defaultText}</option>`;
  };

  const populateSelect = (element, data, valueKey, textKey, defaultText) => {
    // Xóa toàn bộ options cũ
    element.innerHTML = "";
    // Thêm option mặc định (có thể chọn, không disabled)
    const defaultOption = document.createElement("option");
    defaultOption.value = "";
    defaultOption.textContent = defaultText;
    element.appendChild(defaultOption);
    // Thêm các options từ data
    data.forEach((item) => {
      const option = document.createElement("option");
      option.value = item[valueKey];
      option.textContent = item[textKey];
      element.appendChild(option);
    });
  };

  const updateTimeOptions = async () => {
    const date = dateInput.value;
    const doctorId = doctorSelect.value;

    if (!date) {
      resetSelect(timeSelect, "-- Vui lòng chọn ngày trước --");
      timeSelect.disabled = true;
      return;
    }

    timeSelect.disabled = false;
    resetSelect(timeSelect, "-- Chọn khung giờ --");

    if (!doctorId) {
      allTimes.forEach((time) => {
        const option = document.createElement("option");
        option.value = time;
        option.textContent = time.substring(0, 5);
        timeSelect.appendChild(option);
      });
      return;
    }

    try {
      const response = await fetch(
        `/service/api/available-times?doctorId=${doctorId}&date=${date}`
      );
      const times = await response.json();

      if (times.length === 0) {
        const opt = document.createElement("option");
        opt.textContent = "Bác sĩ đã kín lịch";
        opt.disabled = true;
        timeSelect.appendChild(opt);
      } else {
        times.forEach((time) => {
          const option = document.createElement("option");
          option.value = time;
          option.textContent = time.substring(0, 5);
          timeSelect.appendChild(option);
        });
      }
    } catch (error) {
      console.error("Lỗi tải giờ của bác sĩ:", error);
    }
  };

  branchSelect.addEventListener("change", async function () {
    const branchId = this.value;
    if (!branchId) return;

    dateInput.value = "";

    resetSelect(doctorSelect, "-- Vui lòng chọn ngày trước --");
    doctorSelect.disabled = true;

    resetSelect(timeSelect, "-- Vui lòng chọn ngày trước --");
    timeSelect.disabled = true;
  });

  dateInput.addEventListener("change", async function () {
    const date = this.value;
    const branchId = branchSelect.value;

    if (!branchId) {
      alert("Vui lòng chọn chi nhánh trước!");
      this.value = "";
      return;
    }

    if (!date) {
      doctorSelect.disabled = true;
      timeSelect.disabled = true;
      resetSelect(doctorSelect, "-- Vui lòng chọn ngày trước --");
      return;
    }

    doctorSelect.disabled = false;

    try {
      const response = await fetch(
        `/service/api/available-doctors?branchId=${branchId}&date=${date}`
      );
      const doctors = await response.json();
      const currentDoctorId = doctorSelect.value;

      // Sử dụng populateSelect để thêm option mặc định và bác sĩ
      populateSelect(
        doctorSelect,
        doctors,
        "staff_id",
        "full_name",
        "-- Chọn bác sĩ (Tùy chọn) --"
      );

      // Nếu có bác sĩ được chọn trước đó và có trong danh sách mới, giữ lại
      if (
        currentDoctorId &&
        doctors.some((d) => d.staff_id == currentDoctorId)
      ) {
        doctorSelect.value = currentDoctorId;
      } else {
        // Nếu không, set về mặc định (value="")
        doctorSelect.value = "";
      }

      // Nếu không có bác sĩ, thêm option "Không có bác sĩ trống lịch"
      if (doctors.length === 0) {
        const opt = document.createElement("option");
        opt.textContent = "Không có bác sĩ trống lịch";
        opt.disabled = true;
        doctorSelect.appendChild(opt);
      }
    } catch (error) {
      console.error("Lỗi lọc bác sĩ:", error);
    }

    await updateTimeOptions();
  });

  doctorSelect.addEventListener("change", async function () {
    // Nếu chọn option mặc định (value=""), reset thời gian về allTimes
    if (!this.value) {
      timeSelect.disabled = false;
      resetSelect(timeSelect, "-- Chọn khung giờ --");
      allTimes.forEach((time) => {
        const option = document.createElement("option");
        option.value = time;
        option.textContent = time.substring(0, 5);
        timeSelect.appendChild(option);
      });
      return;
    }
    await updateTimeOptions();
  });
});

// Form Examine (Đặt lịch khám)
const formExamine = document.querySelector("#examine-form-create");
if (formExamine) {
  const validation = new JustValidate("#examine-form-create", {
    errorFieldCssClass: "just-validate-error-field",
    errorLabelCssClass: "just-validate-error-label",
  });

  validation
    .addField("#branch-service-booking", [
      {
        rule: "required",
        errorMessage: "Vui lòng chọn chi nhánh!",
      },
    ])
    .addField("#date-service-booking", [
      {
        rule: "required",
        errorMessage: "Vui lòng chọn ngày hẹn!",
      },
      {
        validator: (value) => {
          if (!value) return false;
          return new Date(value) >= new Date();
        },
        errorMessage: "Ngày không hợp lệ!",
      },
    ])
    .addField("#time-service-booking", [
      {
        rule: "required",
        errorMessage: "Vui lòng chọn khung giờ khám!",
      },
    ])
    .addField('input[name="fullName"]', [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập họ tên chủ nuôi!",
      },
      {
        rule: "minLength",
        value: 2,
        errorMessage: "Họ tên phải có ít nhất 2 ký tự!",
      },
    ])
    .addField('input[name="phone"]', [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập số điện thoại!",
      },
      {
        validator: (value) => /^0\d{9}$/.test(value.trim()),
        errorMessage: "Số điện thoại phải gồm 10 số và bắt đầu bằng 0",
      },
    ])
    .addField("#examTypeSelect", [
      {
        rule: "required",
        errorMessage: "Vui lòng chọn loại khám!",
      },
    ])

    .onSuccess((event) => {
      const branch = event.target["branch-service-booking"].value;
      const appointmentDate = event.target["date-service-booking"].value;
      const appointmentTime = event.target["time-service-booking"].value;
      const doctorId = event.target["doctorId"].value;
      const fullName = event.target["fullName"].value;
      const phone = event.target["phone"].value;
      const symptoms = event.target["symptoms"].value;
      const serviceType = event.target["examType"].value;
      const petId = event.target["petId"].value;

      const finalData = {
        "branch-service-booking": branch,
        "date-service-booking": appointmentDate,
        "time-service-booking": appointmentTime,
        doctorId: doctorId,
        fullName: fullName,
        phone: phone,
        symptoms: symptoms,
        serviceType: serviceType,
        bookingType: "exam",
        petId: petId,
      };

      console.log(finalData);

      fetch("/service/examine", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(finalData),
      })
        .then((response) => response.json())
        .then((data) => {
          if (data.code == "success") {
            setNotificationInSession("success", data.message);
            window.location.reload();
          } else {
            console.log("Đặt lịch khám thất bại:");
            setNotificationInSession("error", data.message);
            window.location.reload();
          }
        });
    });
}
function showBooking(name, price) {
  document.getElementById("vaccineBookingName").textContent = name;
  document.getElementById("vaccineBookingPrice").textContent = price;
}

document.addEventListener("DOMContentLoaded", function () {
  const bookingModal = document.getElementById("bookingModal");
  if (bookingModal) {
    bookingModal.addEventListener("hidden.bs.modal", function () {
      const form = document.getElementById("form-vaccine-booking");
      if (form) {
        form.reset();
        const errorInputs = form.querySelectorAll(".just-validate-error-field");
        errorInputs.forEach((input) =>
          input.classList.remove("just-validate-error-field")
        );

        // Xóa dòng text đỏ
        const errorLabels = form.querySelectorAll(".just-validate-error-label");
        errorLabels.forEach((label) => label.remove());
      }
    });
  }

  const editProfileModal = document.getElementById("editProfileModal");
  if (editProfileModal) {
    editProfileModal.addEventListener("hidden.bs.modal", function () {
      const form = document.getElementById("edit-customer-profile-form");
      if (form) {
        form.reset();
        const errorInputs = form.querySelectorAll(".just-validate-error-field");
        errorInputs.forEach((input) =>
          input.classList.remove("just-validate-error-field")
        );

        const errorLabels = form.querySelectorAll(".just-validate-error-label");
        errorLabels.forEach((label) => label.remove());
      }
    });
  }

  const addPetModalEl = document.getElementById("addPetModal");
  if (addPetModalEl) {
    addPetModalEl.addEventListener("hidden.bs.modal", function () {
      const form = document.getElementById("addPetForm"); // <-- đúng
      if (form) {
        form.reset();
        form
          .querySelectorAll(".just-validate-error-field")
          .forEach((input) =>
            input.classList.remove("just-validate-error-field")
          );
        form
          .querySelectorAll(".just-validate-error-label")
          .forEach((label) => label.remove());
      }
    });
  }
  const editPetModalEl = document.getElementById("editPetModal");
  if (editPetModalEl) {
    editPetModalEl.addEventListener("hidden.bs.modal", function () {
      const form = document.getElementById("editPetForm"); // <-- đúng
      if (form) {
        form.reset();
        form
          .querySelectorAll(".just-validate-error-field")
          .forEach((input) =>
            input.classList.remove("just-validate-error-field")
          );
        form
          .querySelectorAll(".just-validate-error-label")
          .forEach((label) => label.remove());
      }
    });
  }
});

const formVaccineBooking = document.querySelector("#form-vaccine-booking");
if (formVaccineBooking) {
  const validation = new JustValidate("#form-vaccine-booking");

  validation
    .addField("#branch-service-vaccine-booking", [
      {
        rule: "required",
        errorMessage: "Vui lòng chọn chi nhánh!",
      },
    ])
    .addField("#date-service-vaccine-booking", [
      {
        rule: "required",
        errorMessage: "Vui lòng chọn ngày tiêm!",
      },
      {
        validator: (value) => {
          if (!value) return false;
          return new Date(value) >= new Date();
        },
        errorMessage: "Ngày không hợp lệ!",
      },
    ])
    .addField("#time-service-vaccine-booking", [
      {
        rule: "required",
        errorMessage: "Vui lòng chọn khung giờ tiêm!",
      },
    ])
    // .addField("#ownerName", [
    //   {
    //     rule: "required",
    //     errorMessage: "Vui lòng nhập họ tên chủ nuôi!",
    //   },
    //   {
    //     rule: "minLength",
    //     value: 2,
    //     errorMessage: "Họ tên phải có ít nhất 2 ký tự!",
    //   },
    // ])
    // .addField("#phone", [
    //   {
    //     rule: "required",
    //     errorMessage: "Vui lòng nhập số điện thoại!",
    //   },
    //   {
    //     validator: (value) => /^0\d{9}$/.test(value.trim()),
    //     errorMessage: "Số điện thoại phải gồm 10 số và bắt đầu bằng 0",
    //   },
    // ])

    // .addField("#species", [
    //   {
    //     rule: "required",
    //     errorMessage: "Vui lòng chọn loài!",
    //   },
    // ])
    .onSuccess(async (event) => {
      event.preventDefault();

      const form = event.target;

      // ✅ lấy theo name (đúng chuẩn HTML form)
      const branch = form.elements["branch"].value;
      const appointmentDate = form.elements["appointmentDate"].value;
      const appointmentTime = form.elements["appointmentTime"].value;
      const petId = form.elements["petId"].value;

      // ✅ hidden fields bạn đã có trong modal
      const bookingMode = document.getElementById("bookingMode").value; // 'single' | 'package'
      const bookingItemId = document.getElementById("bookingItemId").value; // vaccine_id | package_id
      const vaccineId = document.getElementById("selectedVaccineId").value; // LUÔN gửi cho SP

      // ✅ nếu là gói thì bắt buộc chọn 1 mũi trước
      if (
        bookingMode === "package" &&
        (!vaccineId || vaccineId.trim() === "")
      ) {
        alert("Bạn cần chọn 1 mũi vaccine trong gói để đặt lịch lần đầu.");
        return;
      }

      const finalData = {
        branch,
        appointmentDate,
        appointmentTime,
        petId,
        bookingType: "inoculation",

        // ✅ thêm 3 field quan trọng
        bookingMode,
        bookingItemId, // để server biết đây là vaccine lẻ hay package id
        vaccineId, // để SP check Vaccine tồn tại
      };

      console.log("FINAL DATA:", finalData);

      try {
        const res = await fetch("/service/inoculate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(finalData),
        });

        const data = await res.json();
        if (data.code === "success") {
          console.log("Đặt lịch tiêm thành công", data);
          notify.success(data?.message || "Đặt lịch tiêm thành công");
          // TODO: đóng modal / toast / reload
        } else {
          console.log("Đặt lịch tiêm thất bại:", data);
          notify.error(data?.message || "Đặt lịch tiêm thất bại");
        }
      } catch (err) {
        console.error(err);
        alert("Lỗi mạng hoặc lỗi server");
      }
    });
}

const editProfileForm = document.querySelector("#edit-customer-profile-form");
if (editProfileForm) {
  console.log("Edit profile form found");
  const validation = new JustValidate("#edit-customer-profile-form");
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
    .addField("#cccd", [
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
    ])

    .onSuccess((event) => {
      const fullName = event.target.fullName.value;
      const cccd = event.target.cccd.value;
      const dob = event.target.dob.value;
      const gender = event.target.gender.value;

      const finalData = {
        full_name: fullName,
        citizen_id_card: cccd,
        date_of_birth: dob,
        gender: gender,
      };

      fetch("/profile/edit", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(finalData),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.code === "success") {
            setNotificationInSession("success", data.message);
            window.location.href = "/profile";
          } else {
            notify.error(data.message);
          }
        });
    });
}

const addPetForm = document.querySelector("#addPetForm");
if (addPetForm) {
  const validation = new JustValidate("#addPetForm");

  validation
    .addField("#petName", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập tên thú cưng!",
      },
      {
        rule: "minLength",
        value: 2,
        errorMessage: "Tên thú cưng phải có ít nhất 2 ký tự!",
      },
    ])
    .addField("#speciesId", [
      {
        rule: "required",
        errorMessage: "Vui lòng chọn loài thú cưng!",
      },
    ])
    .addField("#gender", [
      {
        rule: "required",
        errorMessage: "Vui lòng chọn giới tính thú cưng!",
      },
    ])
    .onSuccess((event) => {
      const petName = event.target.petName.value;
      const species = event.target.speciesId.value;
      const breed = event.target.breed.value;
      const dob = event.target.dob.value;
      const gender = event.target.gender.value;
      const healthCondition = event.target.healthCondition.value;
      const petData = {
        pet_name: petName,
        species_id: species,
        breed: breed,
        date_of_birth: dob,
        gender: gender,
        health_condition: healthCondition,
      };

      fetch("/profile/pet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(petData),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.code === "success") {
            setNotificationInSession("success", data.message);
            window.location.href = "/profile/pet";
          } else {
            notify.error(data.message);
          }
        });
    });
}

const editPetForm = document.querySelector("#editPetForm");

if (editPetForm) {
  console.log("Edit pet form found");
  const validation = new JustValidate("#editPetForm");

  validation
    .addField("#editPetName", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập tên thú cưng!",
      },
      {
        rule: "minLength",
        value: 2,
        errorMessage: "Tên thú cưng phải có ít nhất 2 ký tự!",
      },
    ])
    .addField("#editSpeciesId", [
      {
        rule: "required",
        errorMessage: "Vui lòng chọn loài thú cưng!",
      },
    ])
    .addField("#editGender", [
      {
        rule: "required",
        errorMessage: "Vui lòng chọn giới tính thú cưng!",
      },
    ])
    .onSuccess((event) => {
      const petId = event.target.petId.value;
      const petName = event.target.petName.value;
      const species = event.target.speciesId.value;
      const breed = event.target.breed.value;
      const dob = event.target.dob.value;
      const gender = event.target.gender.value;
      const healthCondition = event.target.healthCondition.value;
      const petData = {
        pet_id: petId,
        pet_name: petName,
        species_id: species,
        breed: breed,
        date_of_birth: dob,
        gender: gender,
        health_condition: healthCondition,
      };
      console.log(petData);
      fetch(`/profile/pet/edit/${petId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(petData),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.code === "success") {
            setNotificationInSession("success", data.message);
            window.location.href = "/profile/pet";
          } else {
            notify.error(data.message);
          }
        });
    });
}

const listButtonDelete = document.querySelectorAll("[button-delete]");
if (listButtonDelete) {
  listButtonDelete.forEach((button) => {
    button.addEventListener("click", () => {
      const dataApi = button.getAttribute("data-api");
      console.log(dataApi);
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

document.addEventListener("DOMContentLoaded", () => {
  const modalEl = document.getElementById("bookShotModal");
  const form = document.getElementById("bookShotForm");
  if (!modalEl || !form) return;

  modalEl.addEventListener("show.bs.modal", (e) => {
    const btn = e.relatedTarget; // nút đã bấm
    const invoiceId = btn.getAttribute("data-invoice");
    const no = btn.getAttribute("data-no");
    const petId = btn.getAttribute("data-pet");
    const vaccineId = btn.getAttribute("data-vaccine");
    const vaccineName = btn.getAttribute("data-vaccinename");

    document.getElementById("mInvoiceId").value = invoiceId;
    document.getElementById("mNo").value = no;
    document.getElementById("mPetId").value = petId;
    document.getElementById("mVaccineId").value = vaccineId;

    const nameBox = document.getElementById("modalVaccineName");
    if (nameBox) nameBox.textContent = vaccineName || "";
  });
});

function showBookingSingle(vaccineId, name, priceText) {
  document.getElementById("vaccineBookingName").innerText = name;
  document.getElementById("vaccineBookingPrice").innerText = priceText;

  // mode
  document.getElementById("bookingMode").value = "single";
  document.getElementById("bookingItemId").value = vaccineId; // vaccine_id
  document.getElementById("selectedVaccineId").value = vaccineId; // vaccine_id

  // Ẩn picker gói
  document.getElementById("package-shot-picker").style.display = "none";
  const sel = document.getElementById("packageVaccineSelect");
  sel.innerHTML = `<option value='' selected>-- Chọn vaccine trong gói --</option>`;
}

function showBookingPackage(packageId, name, priceText, vaccines = []) {
  document.getElementById("vaccineBookingName").innerText = name;
  document.getElementById("vaccineBookingPrice").innerText = priceText;

  // mode
  document.getElementById("bookingMode").value = "package";
  document.getElementById("bookingItemId").value = packageId; // vaccine_package_id
  document.getElementById("selectedVaccineId").value = ""; // sẽ lấy từ select

  // Hiện picker gói + populate options
  document.getElementById("package-shot-picker").style.display = "block";

  const sel = document.getElementById("packageVaccineSelect");
  sel.innerHTML = `<option value='' disabled selected>-- Chọn vaccine trong gói --</option>`;

  (vaccines || []).forEach((v) => {
    // bạn đang có vaccine_name, origin, vaccine_dosage... => ok
    // cần chắc chắn có v.vaccine_id (controller phải trả)
    const opt = document.createElement("option");
    opt.value = v.vaccine_id;
    opt.textContent = `${v.vaccine_name}${
      v.vaccine_dosage ? ` (${v.vaccine_dosage})` : ""
    }`;
    sel.appendChild(opt);
  });

  // Khi user chọn vaccine -> set hidden selectedVaccineId
  sel.onchange = () => {
    document.getElementById("selectedVaccineId").value = sel.value;
  };
}
