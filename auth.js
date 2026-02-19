(() => {
  const LOGIN_PAGE = "login.html";
  const HOME_PAGE = "index.html";
  const STORAGE_KEY = "authSession";
  const restrictedForUser = new Set(["materi.html", "Quiz.html", "hasil-penskoran.html"]);

  const getCurrentPage = () => {
    const page = window.location.pathname.split("/").pop();
    return page && page.length ? page : HOME_PAGE;
  };

  const currentPage = getCurrentPage();

  const parseSession = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (!data || (data.role !== "ADMIN" && data.role !== "USER")) return null;
      return data;
    } catch (_) {
      return null;
    }
  };

  const session = parseSession();

  if (currentPage === LOGIN_PAGE) {
    if (session) {
      window.location.replace(HOME_PAGE);
    }
    return;
  }

  if (!session) {
    const next = `${currentPage}${window.location.search}${window.location.hash}`;
    window.location.replace(`${LOGIN_PAGE}?next=${encodeURIComponent(next)}`);
    return;
  }

  if (session.role === "USER" && restrictedForUser.has(currentPage)) {
    alert("Akun USER tidak memiliki akses ke halaman ini.");
    window.location.replace(HOME_PAGE);
    return;
  }

  document.addEventListener("DOMContentLoaded", () => {
    const navList = document.querySelector("nav ul");
    if (navList) {
      const ensureNavLink = (href, label) => {
        const exists = navList.querySelector(`a[href="${href}"]`);
        if (exists) return;
        const item = document.createElement("li");
        const a = document.createElement("a");
        a.href = href;
        a.textContent = label;
        a.style.background = "#218838";
        a.style.color = "#fff";
        a.style.borderRadius = "6px";
        a.style.padding = "0.7rem 1rem";
        item.appendChild(a);
        navList.appendChild(item);
      };

      if (session.role === "ADMIN") {
        ensureNavLink("hasil-penskoran.html", "Hasil Penskoran");
        ensureNavLink("hasil-belajar.html", "Hasil Belajar");
      } else {
        ensureNavLink("hasil-belajar.html", "Hasil Belajar");
      }

      const logoutItem = document.createElement("li");
      const logoutBtn = document.createElement("button");
      logoutBtn.type = "button";
      logoutBtn.textContent = "Logout";
      logoutBtn.style.background = "#dc3545";
      logoutBtn.style.color = "#fff";
      logoutBtn.style.border = "none";
      logoutBtn.style.borderRadius = "6px";
      logoutBtn.style.padding = "0.7rem 1rem";
      logoutBtn.style.cursor = "pointer";
      logoutBtn.style.fontWeight = "500";
      logoutBtn.onclick = () => {
        localStorage.removeItem(STORAGE_KEY);
        window.location.replace(LOGIN_PAGE);
      };
      logoutItem.appendChild(logoutBtn);
      navList.appendChild(logoutItem);
    }

    if (session.role === "USER") {
      const blockedLinks = document.querySelectorAll('a[href="materi.html"], a[href="Quiz.html"], a[href="hasil-penskoran.html"]');
      blockedLinks.forEach((link) => {
        link.style.opacity = "0.5";
        link.style.pointerEvents = "none";
        link.style.cursor = "not-allowed";
        link.title = "Hanya ADMIN";
      });
    }
  });
})();
