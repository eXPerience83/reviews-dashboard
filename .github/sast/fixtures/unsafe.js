// Synthetic SAST fixture; never executed.
function unsafe(raw, element) {
  const imported = JSON.parse(raw);
  element.innerHTML = imported.text;
  eval(raw);
  new Function(raw)();
}
