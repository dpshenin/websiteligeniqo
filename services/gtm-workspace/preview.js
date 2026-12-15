const preview = document.querySelector('.workflow-preview');

if (preview && navigator.clipboard?.writeText) {
  const status = preview.querySelector('[data-preview-status]');

  const button = preview.querySelector('.preview-copy');
  const requests = preview.querySelectorAll('[data-preview-request]');
  const resetCopy = () => {
    button.textContent = 'Copy request';
  };

  button.hidden = false;
  button.addEventListener('click', async () => {
    const request = [...requests].find((item) => getComputedStyle(item).visibility === 'visible');
    if (!request) return;

    status.textContent = '';
    try {
      await navigator.clipboard.writeText(request.textContent.trim());
      button.textContent = 'Copied';
      status.textContent = 'Sample request copied.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(request);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = 'Automatic copy failed. Copy the selected request.';
    }
  });
  button.addEventListener('blur', resetCopy);
  preview.querySelector('.preview-select').addEventListener('change', resetCopy);
}
