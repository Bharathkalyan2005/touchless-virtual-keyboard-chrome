/**
 * Content script for Touchless Virtual Keyboard extension
 * Runs on page load and handles communication with background script
 */

console.log('Touchless Virtual Keyboard content script loaded');

// Listen for messages from background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'stop') {
    // Forward to injected script if it exists
    if (window.__touchlessInputInjected) {
      // The injected script handles its own cleanup
      console.log('Stop command received');
    }
    sendResponse({ success: true });
  }
  return true;
});

// Check if page supports camera access
function checkCameraSupport() {
  return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
}

// Log page info for debugging
console.log('Page URL:', window.location.href);
console.log('Camera support:', checkCameraSupport());
