chrome.runtime.onInstalled.addListener(() => {
  console.log('Facebook Group Manager extension installed.');
});

// This script can listen for messages from the popup or content scripts
// and manage the extension's state.
chrome.runtime.onMessage.addListener(
  function(request, sender, sendResponse) {
    console.log(sender.tab ?
                "from a content script:" + sender.tab.url :
                "from the extension");
    if (request.greeting === "hello")
      sendResponse({farewell: "goodbye"});
  }
);
