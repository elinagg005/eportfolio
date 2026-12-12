(() => {
  document.documentElement.classList.add("js-motion");

  const page = document.body.dataset.page;
  document.querySelectorAll("[data-page-link]").forEach((link) => {
    if (link.dataset.pageLink === page) link.setAttribute("aria-current", "page");
  });

  document.querySelectorAll("[data-year]").forEach((node) => {
    node.textContent = String(new Date().getFullYear());
  });

  const menuButton = document.getElementById("navToggle");
  const navigation = document.getElementById("primaryNav");
  const menuSymbol = menuButton?.querySelector(".menu-symbol");

  function closeMenu() {
    if (!menuButton || !navigation) return;
    navigation.classList.remove("is-open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open navigation menu");
    if (menuSymbol) menuSymbol.textContent = "☰";
  }

  if (menuButton && navigation) {
    menuButton.addEventListener("click", () => {
      const isOpen = menuButton.getAttribute("aria-expanded") === "true";
      navigation.classList.toggle("is-open", !isOpen);
      menuButton.setAttribute("aria-expanded", String(!isOpen));
      menuButton.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
      if (menuSymbol) menuSymbol.textContent = isOpen ? "☰" : "×";
    });

    navigation.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });
    document.addEventListener("click", (event) => {
      if (!navigation.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
    });
  }

  const animatedItems = document.querySelectorAll(".scroll-animate");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
    animatedItems.forEach((item) => observer.observe(item));
  } else {
    animatedItems.forEach((item) => item.classList.add("in-view"));
  }

  const printButton = document.querySelector("[data-print]");
  printButton?.addEventListener("click", () => window.print());

  const spotify = document.querySelector("[data-spotify]");
  const spotifyInfo = document.getElementById("spotifyInfo");
  const spotifyArt = document.getElementById("spotifyArt");

  function safeHttpsUrl(value) {
    try {
      const url = new URL(value);
      return url.protocol === "https:" ? url.href : "";
    } catch {
      return "";
    }
  }

  function renderTrack(track) {
    if (!spotifyInfo || !spotifyArt || !track || (!track.isPlaying && !track.title)) return;

    spotifyInfo.replaceChildren();
    spotifyArt.replaceChildren();
    const imageUrl = safeHttpsUrl(track.albumArt);
    if (imageUrl) {
      const image = document.createElement("img");
      image.src = imageUrl;
      image.alt = track.title ? `Album artwork for ${track.title}` : "Album artwork";
      spotifyArt.append(image);
    } else {
      spotifyArt.textContent = "♫";
    }

    const title = document.createElement("p");
    title.className = "spotify-track";
    const trackUrl = safeHttpsUrl(track.trackUrl);
    if (trackUrl) {
      const link = document.createElement("a");
      link.href = trackUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = track.title || "Untitled track";
      title.append(link);
    } else {
      title.textContent = track.title || "Untitled track";
    }
    const artist = document.createElement("p");
    artist.className = "spotify-artist";
    artist.textContent = track.artist || "Unknown artist";
    spotifyInfo.append(title, artist);
  }

  async function updateSpotify() {
    if (!spotify || location.protocol === "file:") return;
    try {
      const response = await fetch("/api/now-playing", { signal: AbortSignal.timeout(5000) });
      if (response.ok) renderTrack(await response.json());
    } catch {
      // Keep the clear setup note visible when no personal Spotify endpoint is connected.
    }
  }

  if (spotify) {
    updateSpotify();
    window.setInterval(updateSpotify, 30_000);
  }
})();
