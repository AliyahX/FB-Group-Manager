console.log("Facebook Group Manager content script loaded and ready.");

const features = {
  sendInvites: { enabled: false, intervalId: null },
  approvePosts: { enabled: false, intervalId: null },
  deletePosts: { enabled: false, intervalId: null },
};

function handleSendInvites() {
  // TODO: Implement the logic to find and click "invite" buttons.
  console.log("Checking for members to invite...");
}

function simulateMouseEvent(element, eventName) {
  const event = new MouseEvent(eventName, {
    view: window,
    bubbles: true,
    cancelable: true
  });
  element.dispatchEvent(event);
}

function handleApprovePosts() {
  console.log("Checking for posts to approve...");
  const buttons = document.querySelectorAll('div[aria-label="Action buttons"] button');
  let approvedCount = 0;
  const maxApprovalsPerRun = 5; // Limit to 5 approvals per check to be safe

  buttons.forEach((button, index) => {
    if (approvedCount >= maxApprovalsPerRun) {
      return; // Stop if we've hit the limit for this run
    }

    if (button.textContent.toLowerCase() === 'approve') {
      // Staggered delay to seem more human
      setTimeout(() => {
        // Simulate a user moving their mouse over the button, then clicking
        simulateMouseEvent(button, 'mouseover');
        simulateMouseEvent(button, 'mousedown');
        button.click();
        approvedCount++;
        console.log("Approved a post.");
      }, index * (3000 + Math.random() * 2000)); // 3-5 second delay between approvals
    }
  });

  if (approvedCount > 0) {
    console.log(`Successfully approved ${approvedCount} posts in this run.`);
  }
}

function handleDeletePosts() {
  // TODO: Implement the logic to find and delete posts based on criteria.
  console.log("Checking for posts to delete...");
}

const featureHandlers = {
  sendInvites: handleSendInvites,
  approvePosts: handleApprovePosts,
  deletePosts: handleDeletePosts,
};

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'toggleFeature') {
    const { feature, enabled } = request;
    if (features.hasOwnProperty(feature)) {
      features[feature].enabled = enabled;
      console.log(`Feature ${feature} is now ${enabled ? 'ON' : 'OFF'}`);

      if (enabled) {
        // Start the interval if it's not already running
        if (!features[feature].intervalId) {
          // Run every 10-15 seconds to be "account friendly"
          const randomInterval = (10 + Math.random() * 5) * 1000;
          features[feature].intervalId = setInterval(featureHandlers[feature], randomInterval);
          console.log(`Started ${feature} automation loop.`);
        }
      } else {
        // Stop the interval
        if (features[feature].intervalId) {
          clearInterval(features[feature].intervalId);
          features[feature].intervalId = null;
          console.log(`Stopped ${feature} automation loop.`);
        }
      }
      sendResponse({ status: 'success', feature, enabled });
    } else {
      sendResponse({ status: 'error', message: 'Unknown feature' });
    }
  }
  return true; // Indicates that the response is sent asynchronously
});

// Load initial state from storage, in case the content script was reloaded
chrome.storage.sync.get(['features'], (result) => {
  const savedFeatures = result.features || {};
  for (const featureName in savedFeatures) {
    if (savedFeatures[featureName]) {
      // Programmatically toggle the feature on
      // This will trigger the message listener logic to start the interval
      chrome.runtime.sendMessage({
        action: 'toggleFeature',
        feature: featureName,
        enabled: true
      });
    }
  }
});
