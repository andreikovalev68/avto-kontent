/* Гильдия Интернет Маркетинга — v2: интерактив */
(function () {
  "use strict";

  /* Окно «Бизнес машина» */
  var bizmodal = document.getElementById("bizmodal");
  function openBiz() {
    bizmodal.hidden = false;
    document.body.classList.add("biz-lock");
    bizmodal.querySelector(".bizmodal__dialog").scrollTop = 0;
  }
  function closeBiz() {
    bizmodal.hidden = true;
    document.body.classList.remove("biz-lock");
  }
  document.querySelectorAll("[data-open-biz]").forEach(function (b) {
    b.addEventListener("click", openBiz);
  });
  document.querySelectorAll("[data-close-biz]").forEach(function (b) {
    b.addEventListener("click", closeBiz);
  });
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape" && !bizmodal.hidden) { closeBiz(); }
  });

  /* Шапка при скролле */
  var header = document.querySelector(".header");
  function onScroll() {
    header.classList.toggle("header--scrolled", window.scrollY > 30);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Мобильное меню */
  var burger = document.getElementById("burger");
  var nav = document.getElementById("nav");
  burger.addEventListener("click", function () {
    var open = nav.classList.toggle("nav--open");
    burger.classList.toggle("burger--open", open);
    burger.setAttribute("aria-expanded", open ? "true" : "false");
  });
  nav.querySelectorAll("a").forEach(function (a) {
    a.addEventListener("click", function () {
      nav.classList.remove("nav--open");
      burger.classList.remove("burger--open");
      burger.setAttribute("aria-expanded", "false");
    });
  });

  /* Появление блоков при прокрутке */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add("reveal--in");
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });

  /* Параллакс первого экрана (мышь + скролл) */
  var heroEls = document.querySelectorAll("[data-parallax]");
  var hero = document.getElementById("hero");
  if (hero && window.matchMedia("(pointer: fine)").matches) {
    hero.addEventListener("mousemove", function (ev) {
      var r = hero.getBoundingClientRect();
      var dx = (ev.clientX - r.left) / r.width - 0.5;
      var dy = (ev.clientY - r.top) / r.height - 0.5;
      heroEls.forEach(function (el) {
        var k = parseFloat(el.getAttribute("data-parallax")) * 400;
        el.style.transform = "translate3d(" + (-dx * k) + "px," + (-dy * k * 0.6) + "px,0)";
      });
    });
    hero.addEventListener("mouseleave", function () {
      heroEls.forEach(function (el) { el.style.transform = ""; });
    });
  }
  window.addEventListener("scroll", function () {
    if (window.scrollY < window.innerHeight) {
      heroEls.forEach(function (el) {
        var k = parseFloat(el.getAttribute("data-parallax")) * 1200;
        el.style.marginTop = (window.scrollY * k / 1000) + "px";
      });
    }
  }, { passive: true });

  /* Форма заявки */
  var form = document.getElementById("leadForm");
  var ok = document.getElementById("formOk");
  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    /* Honeypot: заполненное скрытое поле — спам-бот, молча проглатываем */
    if (form.company.value) { return; }
    var name = form.name.value.trim();
    var phone = form.phone.value.trim();
    if (!name || !phone) {
      form.reportValidity && form.reportValidity();
      return;
    }
    /* Отправка заявки в Telegram Гильдии */
    var msg = "Заявка с сайта Гильдии (avto-kontent.ru)\nИмя: " + name +
              "\nТелефон/TG: " + phone +
              "\nНиша: " + (form.niche.value.trim() || "—");
    fetch("https://api.telegram.org/bot8522150270:AAEQBs0y1ViM-t-ue6VlLj8GPvgBmRL4eMo/sendMessage", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: "-1004357272733", text: msg })
    }).then(function (r) {
      if (!r.ok) { throw new Error("HTTP " + r.status); }
      ok.hidden = false;
      form.querySelector("button").disabled = true;
      form.querySelector("button").textContent = "Заявка отправлена";
    }).catch(function () {
      ok.hidden = false;
      ok.textContent = "Заявка принята! Мы свяжемся с вами в течение дня.";
      console.log("Новая заявка (TG не ответил):", { name: name, phone: phone, niche: form.niche.value.trim() });
    });
  });
})();
