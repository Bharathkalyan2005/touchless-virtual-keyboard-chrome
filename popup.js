/**
 * Popup UI logic for Touchless Virtual Keyboard extension
 */

let isActive = false;
let config = {};

// DOM elements
const statusEl = document.getElementById('status');
const toggleBtn = document.getElementById('toggleBtn');
const pinchThreshold = document.getElementById('pinchThreshold');
const smoothingFactor = document.getElementById('smoothingFactor');
const pinchValue = document.getElementById('pinchValue');
const smoothValue = document.getElementById('smoothValue');

// Load initial state
async function loadState() {
  const response = await chrome.runtime.sendMessage({ action: 'getState' });
  isActive = response.isActive;
  
  const configResponse = await chrome.runtime.sendMessage({ action: 'getConfig' });
  config = configResponse;
  
  updateUI();
}

// Update UI based on state
function updateUI() {
  if (isActive) {
    statusEl.textContent = 'Active';
    statusEl.className = 'status active';
    toggleBtn.textContent = 'Deactivate';
    toggleBtn.className = 'danger';
  } else {
    statusEl.textContent = 'Inactive';
    statusEl.className = 'status inactive';
    toggleBtn.textContent = 'Activate';
    toggleBtn.className = 'primary';
  }
  
  // Update config sliders
  pinchThreshold.value = config.pinchThreshold || 0.05;
  pinchValue.textContent = pinchThreshold.value;
  smoothingFactor.value = config.smoothingFactor || 0.3;
  smoothValue.textContent = smoothingFactor.value;
}

// Toggle activation
toggleBtn.addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  if (isActive) {
    await chrome.runtime.sendMessage({ action: 'deactivate' });
    await chrome.tabs.sendMessage(tab.id, { action: 'stop' });
  } else {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['inject.js']
    });
    await chrome.runtime.sendMessage({ action: 'activate' });
  }
  
  isActive = !isActive;
  updateUI();
});

// Update config
pinchThreshold.addEventListener('input', async () => {
  config.pinchThreshold = parseFloat(pinchThreshold.value);
  pinchValue.textContent = pinchThreshold.value;
  await chrome.runtime.sendMessage({ action: 'setConfig', config });
});

smoothingFactor.addEventListener('input', async () => {
  config.smoothingFactor = parseFloat(smoothingFactor.value);
  smoothValue.textContent = smoothingFactor.value;
  await chrome.runtime.sendMessage({ action: 'setConfig', config });
});

// Load state on popup open
loadState();
