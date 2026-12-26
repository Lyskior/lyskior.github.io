"use strict";
import form from "./form.js";
import skillbar from "./skillbar.js";

document.addEventListener("DOMContentLoaded", () => {
  const seasonTheme = {
    spring: {
      secondary: "#5d9c68",
      tertiary: "#b7d79a",
      soft: "#dcefd8",
    },
    summer: {
      secondary: "#e6b34a",
      tertiary: "#f6d777",
      soft: "#f8e7aa",
    },
    fall: {
      secondary: "#d0663c",
      tertiary: "#dca36c",
      soft: "#f0d0ad",
    },
    winter: {
      secondary: "#4c79a8",
      tertiary: "#9ec0d9",
      soft: "#d9ebf7",
    },
  };

  const getSeason = () => {
    const month = new Date().getMonth() + 1;

    if (month >= 3 && month <= 5) return "spring";
    if (month >= 6 && month <= 8) return "summer";
    if (month >= 9 && month <= 11) return "fall";
    return "winter";
  };

  const applySeasonTheme = (selectedSeason = getSeason()) => {
    const palette = seasonTheme[selectedSeason];

    document.documentElement.style.setProperty("--secondary-accent", palette.secondary);
    document.documentElement.style.setProperty("--tertiary-accent", palette.tertiary);
    document.documentElement.style.setProperty("--soft-accent", palette.soft);
  };

  applySeasonTheme();

  const updateMouseShift = (event) => {
    const x = (event.clientX / window.innerWidth - 0.5) * 24;
    const y = (event.clientY / window.innerHeight - 0.5) * 24;

    document.documentElement.style.setProperty("--mouse-shift-x", `${x}px`);
    document.documentElement.style.setProperty("--mouse-shift-y", `${y}px`);
  };

  window.addEventListener("pointermove", updateMouseShift, { passive: true });
  document.body.classList.add("page-ready");

  const lifeCanvas = document.createElement("canvas");
  lifeCanvas.className = "life-canvas";
  lifeCanvas.setAttribute("aria-hidden", "true");
  document.body.prepend(lifeCanvas);

  const lifeContext = lifeCanvas.getContext("2d");
  if (!lifeContext) {
    console.error("Conway's Game of Life could not start: 2D canvas is unavailable.");
  } else {
    const cellSize = 18;
    const glider = [[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]];
    const blinker = [[0, 0], [0, 1], [0, 2]];
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let columns = 0;
    let rows = 0;
    let cells = new Uint8Array();
    let lifeTimer;

    const drawLife = () => {
      lifeContext.clearRect(0, 0, window.innerWidth, window.innerHeight);
      lifeContext.fillStyle = "rgba(38, 59, 50, 0.48)";

      for (let row = 0; row < rows; row += 1) {
        for (let column = 0; column < columns; column += 1) {
          if (cells[row * columns + column]) {
            lifeContext.beginPath();
            lifeContext.arc(
              column * cellSize + cellSize / 2,
              row * cellSize + cellSize / 2,
              2,
              0,
              Math.PI * 2
            );
            lifeContext.fill();
          }
        }
      }
    };

    const resizeLife = () => {
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      columns = Math.ceil(window.innerWidth / cellSize);
      rows = Math.ceil(window.innerHeight / cellSize);
      lifeCanvas.width = Math.ceil(window.innerWidth * pixelRatio);
      lifeCanvas.height = Math.ceil(window.innerHeight * pixelRatio);
      lifeContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      cells = new Uint8Array(columns * rows);

      for (let index = 0; index < cells.length; index += 1) {
        cells[index] = Math.random() < 0.05 ? 1 : 0;
      }

      const placePattern = (originRow, originColumn, pattern) => {
        pattern.forEach(([row, column]) => {
          cells[(originRow + row) * columns + originColumn + column] = 1;
        });
      };

      for (let row = 4; row < rows - 4; row += 11) {
        for (let column = 4; column < columns - 4; column += 11) {
          placePattern(row, column, glider);
          if ((row + column) % 2 === 0) {
            placePattern(row + 5, column + 5, blinker);
          }
        }
      }

      drawLife();
    };

    const advanceLife = () => {
      const nextCells = new Uint8Array(cells.length);

      for (let row = 0; row < rows; row += 1) {
        for (let column = 0; column < columns; column += 1) {
          let neighbors = 0;

          for (let rowOffset = -1; rowOffset <= 1; rowOffset += 1) {
            for (let columnOffset = -1; columnOffset <= 1; columnOffset += 1) {
              if (rowOffset === 0 && columnOffset === 0) continue;

              const neighborRow = row + rowOffset;
              const neighborColumn = column + columnOffset;

              if (
                neighborRow >= 0 &&
                neighborRow < rows &&
                neighborColumn >= 0 &&
                neighborColumn < columns
              ) {
                neighbors += cells[neighborRow * columns + neighborColumn];
              }
            }
          }

          const index = row * columns + column;
          nextCells[index] =
            neighbors === 3 || (cells[index] === 1 && neighbors === 2) ? 1 : 0;
        }
      }

      cells = nextCells;
      drawLife();
    };

    const startLife = () => {
      if (!lifeTimer && !reducedMotion.matches) {
        lifeTimer = window.setInterval(advanceLife, 180);
      }
    };

    const stopLife = () => {
      window.clearInterval(lifeTimer);
      lifeTimer = undefined;
    };

    resizeLife();
    startLife();
    window.addEventListener("resize", resizeLife, { passive: true });
    reducedMotion.addEventListener("change", () => {
      if (reducedMotion.matches) {
        stopLife();
        drawLife();
      } else {
        startLife();
      }
    });
  }

  const portfolioRoot = document.querySelector("#continuous-pages");
  const portfolioPages = [
    { id: "page-blender", label: "Blender", url: "blender.html" },
    { id: "page-vex", label: "VEX", url: "vex.html" },
    { id: "page-project", label: "Project", url: "virtual.html" },
    { id: "page-awards", label: "Awards", url: "awards.html" },
    { id: "page-hobbies", label: "Hobbies", url: "hobbies.html" },
  ];

  if (portfolioRoot) {
    const loadStatus = document.createElement("p");
    loadStatus.className = "continuous-load-status";
    loadStatus.setAttribute("role", "status");
    loadStatus.textContent = "Loading the rest of the portfolio…";
    portfolioRoot.append(loadStatus);

    const appendPortfolioPage = async ({ id, label, url }) => {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Could not load ${url}: ${response.status} ${response.statusText}`);
      }

      const pageDocument = new DOMParser().parseFromString(
        await response.text(),
        "text/html"
      );
      const pageContent = [...pageDocument.body.children].filter(
        (element) => element.matches("main, section")
      );

      if (pageContent.length === 0) {
        throw new Error(`No portfolio content was found in ${url}.`);
      }

      pageDocument.head.querySelectorAll("style").forEach((style) => {
        document.head.append(style.cloneNode(true));
      });

      const pageSection = document.createElement("section");
      pageSection.className = "continuous-page";
      pageSection.id = id;
      pageSection.setAttribute("aria-label", label);

      pageContent.forEach((element) => {
        const content = document.importNode(element, true);
        content.querySelectorAll("img").forEach((image) => {
          image.loading = "lazy";
        });
        content.querySelectorAll("iframe").forEach((frame) => {
          frame.loading = "lazy";
        });
        content.querySelectorAll("video").forEach((video) => {
          video.preload = "none";
        });
        pageSection.append(content);
      });

      portfolioRoot.insertBefore(pageSection, loadStatus);
      if (window.AOS) AOS.refreshHard();
    };

    const loadAllPortfolioPages = async () => {
      for (const page of portfolioPages) {
        await appendPortfolioPage(page);
      }

      await import("./hobbies.js");
      if (window.AOS) AOS.refreshHard();
      loadStatus.remove();
    };

    const portfolioLoad = loadAllPortfolioPages();
    portfolioLoad.catch((error) => {
      console.error("The continuous portfolio could not load completely.", error);
      loadStatus.replaceChildren();
      loadStatus.setAttribute("role", "alert");
      loadStatus.append("The portfolio could not finish loading. ");

      const retryButton = document.createElement("button");
      retryButton.className = "continuous-retry";
      retryButton.type = "button";
      retryButton.textContent = "Retry";
      loadStatus.append(retryButton);
      retryButton.addEventListener("click", () => window.location.reload());
    });

    if (location.hash.startsWith("#page-")) {
      portfolioLoad
        .then(() =>
          document.querySelector(location.hash)?.scrollIntoView({
            behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
              ? "auto"
              : "smooth",
          })
        )
        .catch(() => {});
    }

    document.querySelectorAll('a[href^="#page-"]').forEach((link) => {
      link.addEventListener("click", (event) => {
        const targetId = link.hash.slice(1);
        if (!targetId.startsWith("page-") || document.getElementById(targetId)) return;

        event.preventDefault();
        portfolioLoad
          .then(() => {
            const target = document.getElementById(targetId);
            if (!target) return;

            window.history.pushState(null, "", `#${targetId}`);
            target.scrollIntoView({
              behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
                ? "auto"
                : "smooth",
            });
          })
          .catch(() => {});
      });
    });
  }

  AOS.init({
    once: true,
  });
  if (document.querySelector(".contactForm")) form();
  skillbar();

  const nav = document.querySelector("#nav");
  const navBtn = document.querySelector("#nav-btn");
  const navBtnImg = document.querySelector("#nav-btn-img");

  //Hamburger menu
  if (nav && navBtn && navBtnImg) {
    navBtn.onclick = () => {
      if (nav.classList.toggle("open")) {
        navBtnImg.src = "img/icons/close.svg";
      } else {
        navBtnImg.src = "img/icons/open.svg";
      }
    };
  }

  window.addEventListener("scroll", function () {
    const header = document.querySelector(".header");
    const hero = document.querySelector("#home");
    if (!header || !hero) return;

    header.classList.toggle("header-sticky", window.scrollY > hero.offsetHeight - 170);
  });

  const updateActiveNavigation = () => {
    if (!portfolioRoot) return;

    const pageSections = [...document.querySelectorAll(".continuous-page")];
    const currentPage = pageSections
      .filter((section) => section.getBoundingClientRect().top <= window.innerHeight * 0.45)
      .pop();
    const activeTarget = currentPage ? `#${currentPage.id}` : "#home";

    document.querySelectorAll("header nav a.nav-link").forEach((link) => {
      link.classList.toggle("active", link.hash === activeTarget);
    });
  };

  window.addEventListener("scroll", updateActiveNavigation, { passive: true });
});
