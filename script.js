(() => {
  const toggleBtn = document.querySelector(".menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");

  if (!toggleBtn || !mobileMenu) return;

  const setOpen = (isOpen) => {
    toggleBtn.setAttribute("aria-expanded", String(isOpen));
    toggleBtn.setAttribute("aria-label", isOpen ? "Закрыть меню" : "Открыть меню");
    mobileMenu.hidden = !isOpen;
  };

  toggleBtn.addEventListener("click", () => {
    const isExpanded = toggleBtn.getAttribute("aria-expanded") === "true";
    setOpen(!isExpanded);
  });

  mobileMenu.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      setOpen(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && toggleBtn.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      toggleBtn.focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (
      toggleBtn.getAttribute("aria-expanded") === "true" &&
      !event.target.closest(".site-header")
    ) {
      setOpen(false);
    }
  });
})();

(() => {
  const TELEGRAM_BOT_TOKEN = "8953976205:AAE1BOxOASWADqIhG9aYa5pXhEHCk96ITac";
  const TELEGRAM_CHAT_ID = "-1005611215145";
  const TELEGRAM_API_URL = `https://
revilines-telegram-proxy.maxim-ivanov1711.workers.dev/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;

  const form = document.getElementById("consultation-form");
  if (!form) return;

  const phoneInput = document.getElementById("consultation-phone");
  const emailInput = document.getElementById("consultation-email");
  const taskInput = document.getElementById("consultation-task");
  const phoneError = document.getElementById("phone-error");
  const emailError = document.getElementById("email-error");
  const statusEl = document.getElementById("consultation-status");
  const submitBtn = form.querySelector('button[type="submit"]');
  const submitLabel = submitBtn ? submitBtn.querySelector("span") : null;
  const defaultSubmitText = submitLabel ? submitLabel.textContent : "";

  const setFieldError = (input, errorEl, message) => {
    if (message) {
      input.setAttribute("aria-invalid", "true");
      errorEl.textContent = message;
    } else {
      input.removeAttribute("aria-invalid");
      errorEl.textContent = "";
    }
  };

  const setSubmitting = (isSubmitting) => {
    if (submitBtn) {
      submitBtn.disabled = isSubmitting;
    }
    if (submitLabel) {
      submitLabel.textContent = isSubmitting ? "Отправка..." : defaultSubmitText;
    }
    if (isSubmitting) {
      form.setAttribute("aria-busy", "true");
    } else {
      form.removeAttribute("aria-busy");
    }
  };

  const showStatus = (message, isError = false) => {
    statusEl.textContent = message;
    statusEl.classList.toggle("form-status--error", isError);
    statusEl.hidden = false;
  };

  const buildMessageText = ({ phone, email, task }) => {
    const lines = [
      "Новая заявка с сайта",
      "",
      `Телефон: ${phone}`,
      `Почта: ${email}`,
    ];
    if (task) {
      lines.push(`Задача: ${task}`);
    }
    return lines.join("\n");
  };

  const sendTelegramMessage = async (payload) => {
    const response = await fetch(TELEGRAM_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text: buildMessageText(payload),
      }),
    });

    const data = await response.json().catch(() => null);
    if (!response.ok || !data?.ok) {
      const description = data?.description || `HTTP ${response.status}`;
      console.error("Telegram sendMessage failed:", description, data);
      throw new Error(description);
    }
  };

  const validatePhone = () => {
    const value = phoneInput.value.trim();
    if (!value) {
      return "Введите номер телефона";
    }
    const digits = value.replace(/\D/g, "");
    if (digits.length < 7) {
      return "Введите корректный номер телефона";
    }
    return "";
  };

  const validateEmail = () => {
    const value = emailInput.value.trim();
    if (!value) {
      return "Введите почту";
    }
    if (emailInput.validity.typeMismatch || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      return "Введите корректный адрес электронной почты";
    }
    return "";
  };

  phoneInput.addEventListener("input", () => {
    if (phoneInput.getAttribute("aria-invalid") === "true") {
      setFieldError(phoneInput, phoneError, validatePhone());
    }
  });

  emailInput.addEventListener("input", () => {
    if (emailInput.getAttribute("aria-invalid") === "true") {
      setFieldError(emailInput, emailError, validateEmail());
    }
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    statusEl.hidden = true;
    statusEl.textContent = "";
    statusEl.classList.remove("form-status--error");

    const phoneMsg = validatePhone();
    const emailMsg = validateEmail();

    setFieldError(phoneInput, phoneError, phoneMsg);
    setFieldError(emailInput, emailError, emailMsg);

    if (phoneMsg) {
      phoneInput.focus();
      return;
    }
    if (emailMsg) {
      emailInput.focus();
      return;
    }

    setSubmitting(true);
    try {
      await sendTelegramMessage({
        phone: phoneInput.value.trim(),
        email: emailInput.value.trim(),
        task: taskInput ? taskInput.value.trim() : "",
      });
      form.reset();
      showStatus("Заявка отправлена! Мы свяжемся с вами в ближайшее время.");
    } catch {
      showStatus("Не удалось отправить заявку. Попробуйте ещё раз позже.", true);
    } finally {
      setSubmitting(false);
    }
  });
})();
