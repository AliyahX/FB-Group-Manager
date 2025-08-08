document.addEventListener('DOMContentLoaded', () => {
  const toggles = {
    sendInvites: document.getElementById('sendInvitesToggle'),
    approvePosts: document.getElementById('approvePostsToggle'),
    deletePosts: document.getElementById('deletePostsToggle'),
  };
  const statusLog = document.getElementById('status-log');

  function logStatus(message) {
    const time = new Date().toLocaleTimeString();
    statusLog.innerHTML = `[${time}] ${message}<br>` + statusLog.innerHTML;
  }

  // Load saved state from storage and initialize toggles
  chrome.storage.sync.get(['features'], (result) => {
    const features = result.features || {};
    for (const featureName in toggles) {
      if (toggles.hasOwnProperty(featureName)) {
        toggles[featureName].checked = features[featureName] || false;
      }
    }
    logStatus("Settings loaded.");
  });

  // Add event listeners to toggles
  for (const featureName in toggles) {
    if (toggles.hasOwnProperty(featureName)) {
      toggles[featureName].addEventListener('change', (event) => {
        const enabled = event.target.checked;

        // Save the new state to storage
        chrome.storage.sync.get(['features'], (result) => {
          const features = result.features || {};
          features[featureName] = enabled;
          chrome.storage.sync.set({ features });
        });

        logStatus(`${featureName} ${enabled ? 'enabled' : 'disabled'}.`);

        // Send a message to the content script to start/stop the feature
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
          if (tabs[0] && tabs[0].url.includes("facebook.com/groups")) {
            chrome.tabs.sendMessage(tabs[0].id, {
              action: 'toggleFeature',
              feature: featureName,
              enabled: enabled
            });
          } else {
            logStatus("Error: Not on a Facebook group page.");
          }
        });
      });
    }
  }
});
