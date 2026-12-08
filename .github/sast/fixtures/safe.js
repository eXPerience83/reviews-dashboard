// Synthetic SAST fixture; never executed.
function safe(raw, element) {
  const imported = JSON.parse(raw);
  element.textContent = imported.text;
}
