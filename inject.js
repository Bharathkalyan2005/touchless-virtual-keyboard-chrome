/**
 * Injection script - loads the main touchless input system
 * This script is injected when the extension is activated
 */

(function() {
  // Prevent multiple injections
  if (window.__touchlessInputInjected) {
    console.log('Touchless input already injected');
    return;
  }
  window.__touchlessInputInjected = true;

  console.log('Injecting touchless input system...');

  // Load modules dynamically
  async function loadModules() {
    try {
      // Load configuration from storage
      const config = await new Promise((resolve) => {
        chrome.runtime.sendMessage({ action: 'getConfig' }, (response) => {
          resolve(response || {});
        });
      });

      // Load hand tracker
      const handTrackerScript = document.createElement('script');
      handTrackerScript.src = chrome.runtime.getURL('hand-tracker.js');
      document.head.appendChild(handTrackerScript);

      // Load cursor controller
      const cursorScript = document.createElement('script');
      cursorScript.src = chrome.runtime.getURL('cursor-control.js');
      document.head.appendChild(cursorScript);

      // Load virtual keyboard
      const keyboardScript = document.createElement('script');
      keyboardScript.src = chrome.runtime.getURL('virtual-keyboard.js');
      document.head.appendChild(keyboardScript);

      // Wait for scripts to load
      await new Promise((resolve) => {
        if (document.readyState === 'complete') {
          resolve();
        } else {
          window.addEventListener('load', resolve);
        }
      });

      // Small delay to ensure modules are parsed
      await new Promise(resolve => setTimeout(resolve, 100));

      // Initialize system
      if (typeof HandTracker !== 'undefined' && 
          typeof CursorController !== 'undefined' && 
          typeof VirtualKeyboard !== 'undefined') {
        initializeSystem(config);
      } else {
        console.error('Failed to load modules');
        showError('Failed to load touchless input modules');
      }

    } catch (error) {
      console.error('Error loading modules:', error);
      showError('Error initializing touchless input: ' + error.message);
    }
  }

  async function initializeSystem(config) {
    try {
      // Initialize hand tracker
      const handTracker = new HandTracker(config);
      await handTracker.initialize();
      await handTracker.startCamera();

      // Initialize cursor controller
      const cursorController = new CursorController(config);

      // Initialize virtual keyboard
      const virtualKeyboard = new VirtualKeyboard(config);

      // Create status indicator
      const statusIndicator = createStatusIndicator();
      document.body.appendChild(statusIndicator);

      // Track pinch states
      let lastLeftPinch = false;
      let lastRightPinch = false;

      // Main loop
      handTracker.onResults((handsData) => {
        // Update status
        updateStatus(statusIndicator, handsData);

        // Get left and right hands
        const leftHand = handTracker.getHandByHandedness('Left');
        const rightHand = handTracker.getHandByHandedness('Right');

        // Update pinch states
        let leftPinching = false;
        let rightPinching = false;

        if (leftHand) {
          leftPinching = handTracker.updatePinchState(leftHand);
        }

        if (rightHand) {
          rightPinching = handTracker.updatePinchState(rightHand);
        }

        // Update cursor (left hand)
        cursorController.update(leftHand, leftPinching);

        // Update keyboard (right hand)
        if (rightHand) {
          const indexTip = rightHand.indexTip;
          const fingerX = indexTip[0] * window.innerWidth;
          const fingerY = indexTip[1] * window.innerHeight;

          virtualKeyboard.updateHover(fingerX, fingerY);

          // Handle key press on pinch
          if (rightPinching && !lastRightPinch) {
            const hoveredKey = virtualKeyboard.hoveredKey;
            if (hoveredKey) {
              virtualKeyboard.pressKey(hoveredKey);
            }
          }
        } else {
          // Clear hover when no right hand
          virtualKeyboard.keys.forEach(key => {
            key.isHovered = false;
            key.element.style.backgroundColor = 'rgba(100, 100, 100, 0.8)';
          });
        }

        // Update last pinch states
        lastLeftPinch = leftPinching;
        lastRightPinch = rightPinching;
      });

      // Listen for stop message
      chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
        if (request.action === 'stop') {
          cleanup(handTracker, cursorController, virtualKeyboard, statusIndicator);
          sendResponse({ success: true });
        }
        return true;
      });

      console.log('Touchless input system initialized');

    } catch (error) {
      console.error('Error initializing system:', error);
      showError('Error: ' + error.message);
    }
  }

  function createStatusIndicator() {
    const indicator = document.createElement('div');
    indicator.id = 'touchless-status';
    Object.assign(indicator.style, {
      position: 'fixed',
      top: '10px',
      left: '10px',
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      color: '#fff',
      padding: '10px 15px',
      borderRadius: '8px',
      fontSize: '12px',
      fontFamily: 'monospace',
      zIndex: '999999',
      backdropFilter: 'blur(10px)',
      border: '1px solid rgba(255, 255, 255, 0.2)'
    });
    indicator.innerHTML = 'Touchless Input: Initializing...';
    return indicator;
  }

  function updateStatus(indicator, handsData) {
    const leftHand = handsData.find(h => h.handedness === 'Left');
    const rightHand = handsData.find(h => h.handedness === 'Right');

    let status = 'Touchless Input: ';
    const parts = [];

    if (leftHand) {
      parts.push('Left: ' + (leftHand.isPinching ? 'PINCH' : 'Active'));
    } else {
      parts.push('Left: None');
    }

    if (rightHand) {
      parts.push('Right: ' + (rightHand.isPinching ? 'PINCH' : 'Active'));
    } else {
      parts.push('Right: None');
    }

    status += parts.join(' | ');
    indicator.innerHTML = status;
  }

  function showError(message) {
    const errorDiv = document.createElement('div');
    Object.assign(errorDiv.style, {
      position: 'fixed',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      backgroundColor: 'rgba(220, 53, 69, 0.95)',
      color: '#fff',
      padding: '20px 30px',
      borderRadius: '10px',
      fontSize: '14px',
      zIndex: '9999999',
      textAlign: 'center',
      boxShadow: '0 4px 20px rgba(0,0,0,0.5)'
    });
    errorDiv.innerHTML = `
      <div style="font-weight: bold; margin-bottom: 10px;">Touchless Input Error</div>
      <div>${message}</div>
      <button id="touchless-error-close" style="margin-top: 15px; padding: 8px 16px; background: #fff; border: none; border-radius: 4px; cursor: pointer;">Close</button>
    `;
    document.body.appendChild(errorDiv);
    
    document.getElementById('touchless-error-close').addEventListener('click', () => {
      errorDiv.remove();
    });
  }

  function cleanup(handTracker, cursorController, virtualKeyboard, statusIndicator) {
    console.log('Cleaning up touchless input system...');
    
    try {
      if (handTracker) handTracker.stop();
      if (cursorController) cursorController.destroy();
      if (virtualKeyboard) virtualKeyboard.destroy();
      if (statusIndicator && statusIndicator.parentNode) {
        statusIndicator.parentNode.removeChild(statusIndicator);
      }
      window.__touchlessInputInjected = false;
      console.log('Cleanup complete');
    } catch (error) {
      console.error('Error during cleanup:', error);
    }
  }

  // Start loading modules
  loadModules();
})();
