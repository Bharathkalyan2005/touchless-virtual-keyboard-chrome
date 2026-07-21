/**
 * Service worker for Touchless Virtual Keyboard extension
 * Manages on/off state and coordinates which tab is active for cursor/keyboard control
 */

let isActive = false;
let activeTabId = null;

// Default configuration
const defaultConfig = {
  pinchThreshold: 0.05,
  smoothingFactor: 0.3,
  controlZoneMargin: 0.1,
  keyDebounceTime: 200,
  mouseDebounceTime: 150
};

// Initialize config from storage
chrome.storage.local.get(['config'], (result) => {
  if (!result.config) {
    chrome.storage.local.set({ config: defaultConfig });
  }
});

// Note: onClicked is not used because we have a popup
// Activation is handled by popup.js instead

// Listen for messages from popup and content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getState') {
    sendResponse({ isActive, activeTabId });
  } else if (request.action === 'activate') {
    isActive = true;
    activeTabId = sender.tab.id;
    updateIcon();
    sendResponse({ success: true });
  } else if (request.action === 'deactivate') {
    isActive = false;
    activeTabId = null;
    updateIcon();
    sendResponse({ success: true });
  } else if (request.action === 'getConfig') {
    chrome.storage.local.get(['config'], (result) => {
      sendResponse(result.config || defaultConfig);
    });
    return true; // Keep message channel open for async response
  } else if (request.action === 'setConfig') {
    chrome.storage.local.set({ config: request.config }, () => {
      sendResponse({ success: true });
    });
    return true;
  }
  
  return true;
});

// Clean up when tab is closed
chrome.tabs.onRemoved.addListener((tabId) => {
  if (tabId === activeTabId) {
    isActive = false;
    activeTabId = null;
    updateIcon();
  }
});

function updateIcon() {
  const iconPath = isActive ? 'icons/icon-active.png' : 'icons/icon16.png';
  chrome.action.setIcon({ path: iconPath });
}

console.log('Touchless Virtual Keyboard service worker loaded');
