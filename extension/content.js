(() => {
  let attachedBtn = null;

  function getCode() {
    const lines = document.querySelectorAll('.cm-content .cm-line');
    if (!lines.length) return null;
    // Each .cm-line is one line of code. br elements represent empty lines.
    return Array.from(lines)
      .map((line) => line.textContent)
      .join('\n');
  }

  function findSubmitButton() {
    // The submit button is the only button--primary on the play page
    const buttons = document.querySelectorAll('button.button--primary');
    for (const btn of buttons) {
      if (btn.textContent.includes('Submit')) return btn;
    }
    return null;
  }

  function showToast(message, isError = false) {
    const existing = document.getElementById('cssbattle-committer-toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.id = 'cssbattle-committer-toast';
    Object.assign(toast.style, {
      position: 'fixed',
      bottom: '20px',
      right: '20px',
      padding: '12px 20px',
      borderRadius: '8px',
      color: '#fff',
      fontSize: '14px',
      fontFamily: 'system-ui, sans-serif',
      zIndex: '999999',
      background: isError ? '#e74c3c' : '#27ae60',
      boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
      transition: 'opacity 0.3s',
    });
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  function onSubmitClick() {
    const code = getCode();
    if (!code) {
      showToast('Could not extract code from editor', true);
      return;
    }

    const date = new Date().toISOString().slice(0, 10);

    chrome.runtime.sendMessage({ action: 'commit', code, date }, (response) => {
      if (chrome.runtime.lastError) {
        showToast(chrome.runtime.lastError.message, true);
        return;
      }
      if (response?.success) {
        showToast('Solution committed to GitHub!');
      } else {
        showToast(response?.error || 'Failed to commit', true);
      }
    });
  }

  function attachListener() {
    const submitBtn = findSubmitButton();

    // Already attached to this exact button
    if (submitBtn && submitBtn === attachedBtn) return;

    // Button changed (SPA navigation) — detach old
    if (attachedBtn) {
      attachedBtn.removeEventListener('click', onSubmitClick, true);
      attachedBtn = null;
    }

    if (!submitBtn) return;

    attachedBtn = submitBtn;
    submitBtn.addEventListener('click', onSubmitClick, true);
    console.log('[CSS Battle Committer] Attached to Submit button');
  }

  // Initial attempt
  attachListener();

  // SPA navigation: watch for the submit button to appear/change
  const observer = new MutationObserver(attachListener);
  observer.observe(document.body, { childList: true, subtree: true });
})();
