// Programmatic injection for SPA navigation (content script won't fire on client-side route changes)
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.url && /^https:\/\/cssbattle\.dev\/play\//.test(changeInfo.url)) {
    chrome.scripting.executeScript({
      target: { tabId },
      files: ['content.js'],
    });
  }
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'commit') {
    handleCommit(request.code, request.date, request.charCount).then(sendResponse).catch((err) =>
      sendResponse({ success: false, error: err.message })
    );
    return true; // async response
  }

  if (request.action === 'validateToken') {
    validateToken(request.token).then(sendResponse).catch((err) =>
      sendResponse({ success: false, error: err.message })
    );
    return true;
  }
});

async function getSettings() {
  const data = await chrome.storage.local.get(['githubToken', 'githubRepo', 'githubBranch']);
  if (!data.githubToken || !data.githubRepo) {
    throw new Error('Extension not configured. Click the extension icon to set up.');
  }
  return {
    token: data.githubToken,
    repo: data.githubRepo,
    branch: data.githubBranch || 'main',
  };
}

async function githubFetch(url, token, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      ...options.headers,
    },
  });
  return res;
}

async function handleCommit(code, date, charCount) {
  const { token, repo, branch } = await getSettings();
  const path = `cssbattle_${date}_${charCount}chars.html`;
  const url = `https://api.github.com/repos/${repo}/contents/${path}`;

  // Check if file already exists (to get SHA for update)
  let sha;
  const existing = await githubFetch(`${url}?ref=${branch}`, token);
  if (existing.ok) {
    const data = await existing.json();
    sha = data.sha;
  }

  const body = {
    message: `Add CSS Battle solution for ${date}`,
    content: btoa(unescape(encodeURIComponent(code))),
    branch,
  };
  if (sha) {
    body.message = `Update CSS Battle solution for ${date}`;
    body.sha = sha;
  }

  const res = await githubFetch(url, token, {
    method: 'PUT',
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `GitHub API error: ${res.status}`);
  }

  const result = await res.json();
  return { success: true, url: result.content?.html_url };
}

async function validateToken(token) {
  const res = await githubFetch('https://api.github.com/user', token);
  if (!res.ok) {
    throw new Error('Invalid token');
  }
  const user = await res.json();
  return { success: true, login: user.login };
}
