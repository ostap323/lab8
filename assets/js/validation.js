document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('feedbackForm');
  const usernameInput = document.getElementById('username');
  const emailInput = document.getElementById('email');
  const phoneInput = document.getElementById('phone');
  const messageInput = document.getElementById('message');
  const agreementCheckbox = document.getElementById('agreement');

  const successModal = document.getElementById('successModal');
  const closeModalBtn = document.getElementById('closeModalBtn');

  // Регулярні вирази (RegEx)
  const REGEX_NAME = /^[a-zA-Zа-яА-ЯіІїЇєЄґҐ'’\-\s]{2,50}$/;
  const REGEX_EMAIL = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  const REGEX_PHONE = /^\+380\d{9}$/;

  // Візуальне відображення помилки (стан Error)
  function showError(input, errorId, message) {
    const errorElement = document.getElementById(errorId);
    input.setAttribute('aria-invalid', 'true');

    if (input.type !== 'checkbox') {
      input.classList.remove('border-gray-700', 'border-green-500');
      input.classList.add('border-red-500');
    }

    errorElement.textContent = message;
    errorElement.classList.remove('hidden');
  }

  // Візуальне відображення успіху (стан Success)
  function showSuccess(input, errorId) {
    const errorElement = document.getElementById(errorId);
    input.setAttribute('aria-invalid', 'false');

    if (input.type !== 'checkbox') {
      input.classList.remove('border-gray-700', 'border-red-500');
      input.classList.add('border-green-500');
    }

    errorElement.textContent = '';
    errorElement.classList.add('hidden');
  }

  // Скидання стилів полів у стан Normal після очищення форми
  function resetFieldStyles() {
    [usernameInput, emailInput, phoneInput, messageInput].forEach((field) => {
      field.setAttribute('aria-invalid', 'false');
      field.classList.remove('border-red-500', 'border-green-500');
      field.classList.add('border-gray-700');
    });
    agreementCheckbox.setAttribute('aria-invalid', 'false');
  }

  // Окремі функції валідації для кожного поля
  function validateName() {
    const value = usernameInput.value.trim();
    if (!value) {
      showError(usernameInput, 'usernameError', "Будь ласка, введіть ваше ім'я.");
      return false;
    }
    if (!REGEX_NAME.test(value)) {
      showError(usernameInput, 'usernameError', "Ім'я має містити щонайменше 2 літери без цифр та спецсимволів.");
      return false;
    }
    showSuccess(usernameInput, 'usernameError');
    return true;
  }

  function validateEmail() {
    const value = emailInput.value.trim();
    if (!value) {
      showError(emailInput, 'emailError', 'Введіть вашу електронну пошту.');
      return false;
    }
    if (!REGEX_EMAIL.test(value)) {
      showError(emailInput, 'emailError', 'Введіть коректний email (наприклад, client@example.com).');
      return false;
    }
    showSuccess(emailInput, 'emailError');
    return true;
  }

  function validatePhone() {
    let value = phoneInput.value.trim();

    // Безпечна UX-допомога: якщо введено 0XXXXXXXXX (10 цифр), перетворюємо на +380XXXXXXXXX
    if (/^0\d{9}$/.test(value)) {
      value = '+38' + value;
      phoneInput.value = value;
    }

    if (!value) {
      showError(phoneInput, 'phoneError', 'Введіть номер телефону.');
      return false;
    }
    if (!REGEX_PHONE.test(value)) {
      showError(phoneInput, 'phoneError', 'Формат номера має бути строго +380XXXXXXXXX (9 цифр після +380).');
      return false;
    }
    showSuccess(phoneInput, 'phoneError');
    return true;
  }

  function validateMessage() {
    const value = messageInput.value.trim();
    if (!value) {
      showError(messageInput, 'messageError', 'Введіть текст повідомлення.');
      return false;
    }
    if (value.length < 10) {
      showError(messageInput, 'messageError', `Повідомлення занадто коротке (мінімум 10 символів, зараз: ${value.length}).`);
      return false;
    }
    showSuccess(messageInput, 'messageError');
    return true;
  }

  function validateAgreement() {
    if (!agreementCheckbox.checked) {
      showError(agreementCheckbox, 'agreementError', 'Необхідно погодитися з політикою конфіденційності.');
      return false;
    }
    showSuccess(agreementCheckbox, 'agreementError');
    return true;
  }

  // Динамічна валідація під час взаємодії (blur — фінальна перевірка, input — оновлення стану)
  const fieldsConfig = [
    { element: usernameInput, validator: validateName },
    { element: emailInput, validator: validateEmail },
    { element: phoneInput, validator: validatePhone },
    { element: messageInput, validator: validateMessage },
  ];

  fieldsConfig.forEach(({ element, validator }) => {
    let touched = false;

    element.addEventListener('blur', () => {
      touched = true;
      validator();
    });

    element.addEventListener('input', () => {
      if (touched || element.getAttribute('aria-invalid') === 'true') {
        validator();
      }
    });
  });

  agreementCheckbox.addEventListener('change', validateAgreement);

  // Керування доступним модальним вікном
  let lastFocusedElement = null;

  function openModal() {
    lastFocusedElement = document.activeElement;
    successModal.classList.remove('hidden');
    closeModalBtn.focus();
  }

  function closeModal() {
    successModal.classList.add('hidden');
    if (lastFocusedElement) {
      lastFocusedElement.focus();
    }
  }

  closeModalBtn.addEventListener('click', closeModal);

  successModal.addEventListener('click', (event) => {
    if (event.target === successModal) {
      closeModal();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !successModal.classList.contains('hidden')) {
      closeModal();
    }
  });

  // Обробка відправки форми (Submit)
  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const isNameValid = validateName();
    const isEmailValid = validateEmail();
    const isPhoneValid = validatePhone();
    const isMessageValid = validateMessage();
    const isAgreementValid = validateAgreement();

    if (isNameValid && isEmailValid && isPhoneValid && isMessageValid && isAgreementValid) {
      openModal();
      form.reset();
      resetFieldStyles();
    } else {
      // Переводимо фокус на перше невалідне поле для зручності користувача
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) {
        firstInvalid.focus();
      }
    }
  });
});