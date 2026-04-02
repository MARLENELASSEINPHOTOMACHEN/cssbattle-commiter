const tokenInput = document.getElementById('token');
const repoInput = document.getElementById('repo');
const branchInput = document.getElementById('branch');
const minimizerToggle = document.getElementById('minimizer-toggle');
const saveBtn = document.getElementById('save');

// Persist minimizer toggle independently (no need to re-validate token)
minimizerToggle.addEventListener('change', () => {
  chrome.storage.local.set({ minimizerEnabled: minimizerToggle.checked });
});
const status = document.getElementById('status');

// Load saved settings
chrome.storage.local.get(
  ['githubToken', 'githubRepo', 'githubBranch', 'minimizerEnabled'],
  (data) => {
    if (data.githubToken) tokenInput.value = data.githubToken;
    if (data.githubRepo) repoInput.value = data.githubRepo;
    if (data.githubBranch) branchInput.value = data.githubBranch;
    minimizerToggle.checked = data.minimizerEnabled !== false; // default true

    if (data.githubToken) {
      chrome.runtime.sendMessage(
        { action: 'validateToken', token: data.githubToken },
        (res) => {
          if (res?.success) {
            status.textContent = `Connected as ${res.login}`;
            status.className = 'ok';
          }
        }
      );
    }
  }
);

document.getElementById('copy-minimizer').addEventListener('click', async () => {
  const res = await fetch(chrome.runtime.getURL('plugin.js'));
  const text = await res.text();
  await navigator.clipboard.writeText(text);
  status.textContent = 'Minimizer copied to clipboard!';
  status.className = 'ok';
});

saveBtn.addEventListener('click', () => {
  const token = tokenInput.value.trim();
  const repo = repoInput.value.trim();
  const branch = branchInput.value.trim() || 'main';

  if (!token || !repo) {
    status.textContent = 'Token and repo are required';
    status.className = 'err';
    return;
  }

  if (!/^[^/]+\/[^/]+$/.test(repo)) {
    status.textContent = 'Repo must be in owner/repo format';
    status.className = 'err';
    return;
  }

  saveBtn.disabled = true;
  saveBtn.textContent = 'Validating...';

  chrome.runtime.sendMessage({ action: 'validateToken', token }, (res) => {
    saveBtn.disabled = false;
    saveBtn.textContent = 'Save';

    if (res?.success) {
      chrome.storage.local.set({
        githubToken: token,
        githubRepo: repo,
        githubBranch: branch,
        minimizerEnabled: minimizerToggle.checked,
      });
      status.textContent = `Saved! Connected as ${res.login}`;
      status.className = 'ok';
    } else {
      status.textContent = res?.error || 'Invalid token';
      status.className = 'err';
    }
  });
});
