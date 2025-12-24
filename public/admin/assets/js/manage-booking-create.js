document.addEventListener("DOMContentLoaded", function () {
  const form = document.querySelector("#admin-booking-form-create");
  if (!form) return;

  const customerPhoneInput = document.getElementById("customer-phone");
  const btnSearchCustomer = document.getElementById("btn-search-customer");
  const customerFullnameInput = document.getElementById("customer-fullname");
  const branchSelect = document.getElementById("branch-service-booking");
  const dateInput = document.getElementById("date-service-booking");
  const timeSelect = document.getElementById("time-service-booking");
  const doctorSelect = document.getElementById("doctor-service-booking");
  const petSelect = document.getElementById("petSelect");
  const examTypeSelect = document.getElementById("examTypeSelect");

  const allTimes = ["08:00:00", "10:00:00", "14:00:00", "15:00:00"];

  dateInput.disabled = true;
  doctorSelect.disabled = true;
  timeSelect.disabled = true;
  examTypeSelect.disabled = true;

  btnSearchCustomer.addEventListener("click", async function (e) {
    e.preventDefault();
    const phone = customerPhoneInput.value.trim();

    if (!phone) {
      alert("Vui lòng nhập số điện thoại!");
      return;
    }

    // Validate phone format
    if (!/^0\d{9}$/.test(phone)) {
      alert("Số điện thoại phải gồm 10 số và bắt đầu bằng 0");
      return;
    }

    try {
      const response = await fetch(`/admin/booking/api/search-customer?phone=${phone}`);
      const data = await response.json();

      const searchResultDiv = document.getElementById("search-result");
      const searchResultText = document.getElementById("search-result-text");

      if (data.found) {
        customerFullnameInput.value = data.customer.full_name;
        customerFullnameInput.disabled = true;
        
        searchResultText.innerHTML = `<i class="fa-solid fa-check-circle" style="margin-right: 8px;"></i>Đã tìm thấy khách hàng: <strong>${data.customer.full_name}</strong>`;
        searchResultDiv.style.display = "block";
        
        petSelect.innerHTML = '<option value="" disabled selected>-- Chọn thú cưng --</option>';
        if (data.pets && data.pets.length > 0) {
          data.pets.forEach((pet) => {
            const option = document.createElement("option");
            option.value = pet.pet_id;
            option.textContent = `${pet.pet_name} (${pet.species_name})`;
            petSelect.appendChild(option);
          });
          petSelect.disabled = false;
          document.getElementById("pet-list-hint").textContent = "Danh sách thú cưng của khách";
        } else {
          const opt = document.createElement("option");
          opt.textContent = "Khách chưa có thú cưng";
          opt.disabled = true;
          petSelect.appendChild(opt);
          document.getElementById("pet-list-hint").textContent = "Khách chưa đăng ký thú cưng nào";
        }
        
        examTypeSelect.disabled = false;
      } else {
        customerFullnameInput.value = "";
        customerFullnameInput.disabled = false;
        
        searchResultText.innerHTML = '<i class="fa-solid.fa-info-circle" style="margin-right: 8px;"></i>Khách hàng mới - Vui lòng nhập họ tên';
        searchResultDiv.style.backgroundColor = "#fffacd";
        searchResultDiv.style.borderLeftColor = "#ff9800";
        searchResultDiv.style.color = "#ff9800";
        searchResultDiv.style.display = "block";
        
        petSelect.innerHTML = '<option value="" disabled selected>-- Chọn thú cưng --</option>';
        petSelect.disabled = false;
        document.getElementById("pet-list-hint").textContent = "(Khách mới - cần thêm thú cưng)";
        
        // Enable loại khám
        examTypeSelect.disabled = false;
      }
    } catch (error) {
      console.error("Lỗi tra cứu khách hàng:", error);
      alert("Lỗi khi tra cứu khách hàng!");
    }
  });

  branchSelect.addEventListener("change", async function () {
    const branchId = this.value;

    if (!branchId) {
      dateInput.value = "";
      dateInput.disabled = true;
      doctorSelect.disabled = true;
      timeSelect.disabled = true;
      resetSelect(doctorSelect, "-- Vui lòng chọn bác sĩ --");
      resetSelect(timeSelect, "-- Chọn khung giờ --");
      return;
    }

    dateInput.disabled = false;
    dateInput.value = "";
    
    doctorSelect.disabled = true;
    timeSelect.disabled = true;
    resetSelect(timeSelect, "-- Chọn khung giờ --");

    try {
      const response = await fetch(`/admin/booking/api/doctors-by-branch?branchId=${branchId}`);
      const doctors = await response.json();

      resetSelect(doctorSelect, "-- Vui lòng chọn bác sĩ --");
      
      if (doctors && doctors.length > 0) {
        populateSelect(doctorSelect, doctors, "staff_id", "full_name");
      }
    } catch (error) {
      console.error("Lỗi khi tải danh sách bác sĩ:", error);
      resetSelect(doctorSelect, "-- Lỗi tải danh sách bác sĩ --");
    }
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
      resetSelect(doctorSelect, "-- Vui lòng chọn bác sĩ --");
      return;
    }

    doctorSelect.disabled = false;

    try {
      const response = await fetch(`/admin/booking/api/available-doctors?branchId=${branchId}&date=${date}`);
      const doctors = await response.json();

      resetSelect(doctorSelect, "-- Vui lòng chọn bác sĩ --");

      if (doctors && doctors.length > 0) {
        populateSelect(doctorSelect, doctors, "staff_id", "full_name");
      } else {
        const opt = document.createElement("option");
        opt.textContent = "Không có bác sĩ trống lịch";
        opt.disabled = true;
        doctorSelect.appendChild(opt);
      }
    } catch (error) {
      console.error("Lỗi lọc bác sĩ:", error);
    }

    timeSelect.disabled = false;
    resetSelect(timeSelect, "-- Chọn khung giờ --");
    allTimes.forEach((time) => {
      const option = document.createElement("option");
      option.value = time;
      option.textContent = time.substring(0, 5);
      timeSelect.appendChild(option);
    });
  });

  doctorSelect.addEventListener("change", async function () {
    const doctorId = this.value;
    const date = dateInput.value;

    if (!date) {
      timeSelect.disabled = true;
      resetSelect(timeSelect, "-- Chọn khung giờ --");
      return;
    }

    if (!doctorId) {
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

  const resetSelect = (element, defaultText) => {
    element.innerHTML = `<option value="" disabled selected>${defaultText}</option>`;
  };

  const populateSelect = (element, data, valueKey, textKey) => {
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

    if (!doctorId) {
      resetSelect(timeSelect, "-- Chọn khung giờ --");
      timeSelect.disabled = true;
      return;
    }

    timeSelect.disabled = false;
    resetSelect(timeSelect, "-- Chọn khung giờ --");

    try {
      const response = await fetch(`/admin/booking/api/available-times?doctorId=${doctorId}&date=${date}`);
      const times = await response.json();

      if (times && times.length > 0) {
        times.forEach((time) => {
          const option = document.createElement("option");
          option.value = time;
          option.textContent = time.substring(0, 5);
          timeSelect.appendChild(option);
        });
      } else {
        const opt = document.createElement("option");
        opt.textContent = "Bác sĩ đã kín lịch";
        opt.disabled = true;
        timeSelect.appendChild(opt);
      }
    } catch (error) {
      console.error("Lỗi tải giờ của bác sĩ:", error);
      allTimes.forEach((time) => {
        const option = document.createElement("option");
        option.value = time;
        option.textContent = time.substring(0, 5);
        timeSelect.appendChild(option);
      });
    }
  };

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const formData = {
      phone: customerPhoneInput.value,
      fullName: customerFullnameInput.value,
      "branch-service-booking": branchSelect.value,
      "date-service-booking": dateInput.value,
      "time-service-booking": timeSelect.value,
      doctorId: doctorSelect.value || null,
      petId: petSelect.value,
      serviceType: examTypeSelect.value,
      symptoms: document.getElementById("symptoms").value,
      bookingType: "exam"
    };

    console.log("Form data:", formData);
  });

  function validateForm() {
    const phone = customerPhoneInput.value.trim();
    const fullName = customerFullnameInput.value.trim();
    const branchId = branchSelect.value;
    const date = dateInput.value;
    const time = timeSelect.value;
    const petId = petSelect.value;
    const examType = examTypeSelect.value;

    if (!phone || !fullName || !branchId || !date || !time || !petId || !examType) {
      alert("Vui lòng điền đầy đủ thông tin bắt buộc!");
      return false;
    }

    if (!/^0\d{9}$/.test(phone)) {
      alert("Số điện thoại phải gồm 10 số và bắt đầu bằng 0");
      return false;
    }

    const selectedDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (selectedDate < today) {
      alert("Ngày hẹn phải trong tương lai!");
      return false;
    }

    return true;
  }
});
