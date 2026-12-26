const triggers = [
  ...document.querySelectorAll("[data-hobby-trigger]")
];
const panels = [
  ...document.querySelectorAll(".hobby-detail-panel")
];
const closeButtons = [
  ...document.querySelectorAll("[data-close-hobby]")
];
const dialog = document.querySelector("#hobbyDetails");

let activeTrigger = null;

function resetPanels(returnFocus = false) {
  panels.forEach((panel) => {
    panel.hidden = true;
    panel.classList.remove("is-visible");
  });

  triggers.forEach((trigger) => {
    trigger.setAttribute("aria-expanded", "false");
  });

  const triggerToFocus = activeTrigger;
  activeTrigger = null;

  if (returnFocus && triggerToFocus) {
    triggerToFocus.focus();
  }
}

function closeDialog(returnFocus = true) {
  if (dialog.open) {
    dialog.close();
  }

  resetPanels(returnFocus);
}

function openPanel(trigger) {
  const panel = panels.find(
    (item) => item.dataset.panelId === trigger.dataset.hobbyTarget
  );

  if (!panel) {
    throw new Error(
      `No hobby detail panel found for "${trigger.dataset.hobbyTarget}".`
    );
  }

  if (activeTrigger === trigger) {
    closeDialog();
    return;
  }

  panels.forEach((item) => {
    const isSelected = item === panel;
    item.hidden = !isSelected;
    item.classList.toggle("is-visible", isSelected);
  });

  triggers.forEach((item) => {
    item.setAttribute(
      "aria-expanded",
      String(item === trigger)
    );
  });

  activeTrigger = trigger;
  dialog.setAttribute(
    "aria-labelledby",
    panel.querySelector("h2").id
  );
  dialog.showModal();
}

triggers.forEach((trigger) => {
  trigger.addEventListener("click", () => {
    openPanel(trigger);
  });
});

closeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    closeDialog();
  });
});

dialog.addEventListener("close", () => {
  resetPanels(true);
});

dialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  closeDialog();
});

dialog.addEventListener("click", (event) => {
  const bounds = dialog.getBoundingClientRect();
  const isBackdropClick =
    event.clientX < bounds.left ||
    event.clientX > bounds.right ||
    event.clientY < bounds.top ||
    event.clientY > bounds.bottom;

  if (isBackdropClick) {
    closeDialog();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && dialog.open) {
    event.preventDefault();
    closeDialog();
  }
});
