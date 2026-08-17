const SITE = {
  analytics: {
    clarityId: "YOUR_CLARITY_PROJECT_ID",
    gaId: "G-XXXXXXXXXX"
  },
  forms: {
    endpoint: "https://script.google.com/macros/s/AKfycby0KdyO0ks3aTrHxxJVELDVKzeH4LgR03kvK4kU1SI6lSNReJXJlFlRI1MELcUtOnsS/exec"
  }
};

(function injectAnalytics() {
  var cid = SITE.analytics.clarityId;
  if (cid && cid.indexOf("YOUR_") !== 0) {
    var c = document.createElement("script");
    c.async = true;
    c.src = "https://www.clarity.ms/tag/" + cid;
    var x = document.getElementsByTagName("script")[0];
    x.parentNode.insertBefore(c, x);
  }
  var ga = SITE.analytics.gaId;
  if (ga && ga.indexOf("G-") === 0 && ga !== "G-XXXXXXXXXX") {
    var g = document.createElement("script");
    g.async = true;
    g.src = "https://www.googletagmanager.com/gtag/js?id=" + ga;
    document.head.appendChild(g);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      dataLayer.push(arguments);
    };
    gtag("js", new Date());
    gtag("config", ga);
  }
})();

(function initNav() {
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".nav");
  if (!toggle || !nav) return;
  toggle.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  });
  nav.addEventListener("click", function (e) {
    if (e.target.tagName === "A" && nav.classList.contains("open")) {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }
  });
})();

(function initYear() {
  var el = document.getElementById("year");
  if (el) el.textContent = new Date().getFullYear();
})();

(function initForms() {
  var toastEl = document.getElementById("toast");
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    setTimeout(function () {
      toastEl.classList.remove("show");
    }, 4000);
  }

  var endpoint = SITE.forms.endpoint || "";
  var enabled = endpoint && endpoint.indexOf("PASTE_YOUR") !== 0;

  var forms = document.querySelectorAll("form[data-js-form]");
  forms.forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var payload = Object.fromEntries(new FormData(form).entries());
      payload["_form"] = form.getAttribute("data-form-name") || "form";
      payload["_page"] = location.pathname;

      function done() {
        form.reset();
        var adv = document.getElementById("form-advanced");
        if (adv) adv.hidden = true;
        var modeShort = form.querySelector('input[name="fillmode"][value="short"]');
        if (modeShort) {
          modeShort.checked = true;
          modeShort.dispatchEvent(new Event("change"));
        }
      }

      if (!enabled) {
        showToast("Η φόρμα καταγράφηκε τοπικά (backend εκκρεμεί).");
        done();
        return;
      }

      fetch(endpoint, {
        method: "POST",
        body: JSON.stringify(payload)
      })
        .then(function (res) {
          if (!res.ok) throw new Error("HTTP " + res.status);
          showToast("Η υποβολή καταγράφηκε. Ευχαριστούμε!");
          done();
        })
        .catch(function () {
          showToast("Σφάλμα αποστολής — δοκιμάστε ξανά ή στείλτε email.");
        });
    });
  });
})();

(function initFormModes() {
  document.querySelectorAll("form[data-mode-form]").forEach(function (form) {
    var radios = form.querySelectorAll('input[name="fillmode"]');
    var fullGroups = form.querySelectorAll("[data-full]");
    function apply() {
      var full = false;
      radios.forEach(function (r) {
        if (r.checked && r.value === "full") full = true;
      });
      fullGroups.forEach(function (g) {
        g.hidden = !full;
      });
    }
    radios.forEach(function (r) {
      r.addEventListener("change", apply);
    });
    apply();
  });
})();

(function initSubjectGroups() {
  document.querySelectorAll("form[data-mode-form]").forEach(function (form) {
    var subject = form.querySelector("[data-subject-select]");
    if (!subject) return;
    var groups = form.querySelectorAll("[data-subject]");
    var radios = form.querySelectorAll('input[name="fillmode"]');
    function apply() {
      var full = false;
      radios.forEach(function (r) {
        if (r.checked && r.value === "full") full = true;
      });
      var val = subject.value;
      groups.forEach(function (g) {
        g.hidden = !(full && g.getAttribute("data-subject") === val);
      });
    }
    subject.addEventListener("change", apply);
    radios.forEach(function (r) {
      r.addEventListener("change", apply);
    });
    apply();
  });
})();

(function initReveal() {
  var els = document.querySelectorAll("[data-reveal]");
  if (!els.length) return;
  if (!("IntersectionObserver" in window)) return;
  var io = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.style.opacity = "1";
          entry.target.style.transform = "none";
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  els.forEach(function (el) {
    el.style.opacity = "0";
    el.style.transform = "translateY(18px)";
    el.style.transition = "opacity 0.7s ease, transform 0.7s ease";
    io.observe(el);
  });
})();
