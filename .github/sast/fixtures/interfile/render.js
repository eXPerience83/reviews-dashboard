// Synthetic SAST fixture; never executed.
export function renderUnsafe(element, value) {
  element.innerHTML = value;
}

export function renderSafe(element, value) {
  element.textContent = value;
}
