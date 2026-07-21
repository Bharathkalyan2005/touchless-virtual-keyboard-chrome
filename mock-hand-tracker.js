/**
 * Mock hand tracker for testing without a real webcam
 * Simulates hand tracking output for development and unit testing
 */

class MockHandTracker {
  constructor(config = {}) {
    this.pinchThreshold = config.pinchThreshold || 0.05;
    this.releaseThreshold = config.releaseThreshold || 0.08;
    this.isRunning = false;
    this.onResultsCallback = null;
    this.mockInterval = null;
    this.time = 0;
  }

  async initialize() {
    console.log('Mock hand tracker initialized');
    return Promise.resolve();
  }

  async startCamera() {
    console.log('Mock camera started');
    this.isRunning = true;
    this.startMockTracking();
    return Promise.resolve();
  }

  startMockTracking() {
    // Simulate hand movement with sine waves
    this.mockInterval = setInterval(() => {
      if (!this.isRunning) return;

      this.time += 0.05;

      // Simulate left hand moving in a figure-8 pattern
      const leftHand = {
        landmarks: this.generateMockLandmarks(),
        handedness: 'Left',
        indexTip: [
          0.5 + Math.sin(this.time) * 0.2,
          0.5 + Math.sin(this.time * 2) * 0.2,
          0
        ],
        thumbTip: [
          0.5 + Math.sin(this.time) * 0.2 - 0.05,
          0.5 + Math.sin(this.time * 2) * 0.2 - 0.05,
          0
        ],
        middleTip: [0.5, 0.5, 0],
        wrist: [0.5, 0.5, 0],
        palmCenter: [
          0.5 + Math.sin(this.time) * 0.2,
          0.5 + Math.sin(this.time * 2) * 0.2,
          0
        ],
        pinchDistance: 0.07, // Not pinching by default
        isPinching: false,
        wasPinching: false
      };

      // Simulate right hand stationary over keyboard area
      const rightHand = {
        landmarks: this.generateMockLandmarks(),
        handedness: 'Right',
        indexTip: [0.8, 0.3, 0], // Over keyboard area
        thumbTip: [0.78, 0.28, 0],
        middleTip: [0.8, 0.3, 0],
        wrist: [0.8, 0.3, 0],
        palmCenter: [0.8, 0.3, 0],
        pinchDistance: 0.07,
        isPinching: false,
        wasPinching: false
      };

      // Simulate periodic pinching
      if (Math.sin(this.time * 0.5) > 0.8) {
        leftHand.pinchDistance = 0.03;
        rightHand.pinchDistance = 0.03;
      }

      const results = [leftHand, rightHand];
      
      if (this.onResultsCallback) {
        this.onResultsCallback(results);
      }
    }, 50); // 20 FPS
  }

  generateMockLandmarks() {
    // Generate 21 mock landmarks (MediaPipe hand structure)
    const landmarks = [];
    for (let i = 0; i < 21; i++) {
      landmarks.push([0.5, 0.5, 0]);
    }
    return landmarks;
  }

  updatePinchState(hand) {
    if (!hand.wasPinching) {
      hand.isPinching = hand.pinchDistance < this.pinchThreshold;
    } else {
      hand.isPinching = hand.pinchDistance < this.releaseThreshold;
    }
    hand.wasPinching = hand.isPinching;
    return hand.isPinching;
  }

  getHandByHandedness(handedness) {
    // This would be called with the latest results
    // For mock, we'll return null and let the main loop handle it
    return null;
  }

  onResults(callback) {
    this.onResultsCallback = callback;
  }

  stop() {
    this.isRunning = false;
    if (this.mockInterval) {
      clearInterval(this.mockInterval);
      this.mockInterval = null;
    }
    console.log('Mock hand tracker stopped');
  }

  setConfig(config) {
    if (config.pinchThreshold) this.pinchThreshold = config.pinchThreshold;
    if (config.releaseThreshold) this.releaseThreshold = config.releaseThreshold;
  }

  // Helper method to simulate specific test scenarios
  simulateScenario(scenario) {
    switch (scenario) {
      case 'left_pinch':
        // Simulate left hand pinching
        return [{
          handedness: 'Left',
          palmCenter: [0.5, 0.5, 0],
          indexTip: [0.5, 0.5, 0],
          thumbTip: [0.5, 0.5, 0],
          pinchDistance: 0.03,
          isPinching: false,
          wasPinching: false
        }];
      case 'right_pinch':
        // Simulate right hand pinching over keyboard
        return [{
          handedness: 'Right',
          palmCenter: [0.8, 0.3, 0],
          indexTip: [0.8, 0.3, 0],
          thumbTip: [0.8, 0.3, 0],
          pinchDistance: 0.03,
          isPinching: false,
          wasPinching: false
        }];
      case 'both_hands':
        // Simulate both hands
        return [
          {
            handedness: 'Left',
            palmCenter: [0.3, 0.5, 0],
            indexTip: [0.3, 0.5, 0],
            thumbTip: [0.3, 0.5, 0],
            pinchDistance: 0.07,
            isPinching: false,
            wasPinching: false
          },
          {
            handedness: 'Right',
            palmCenter: [0.8, 0.3, 0],
            indexTip: [0.8, 0.3, 0],
            thumbTip: [0.8, 0.3, 0],
            pinchDistance: 0.07,
            isPinching: false,
            wasPinching: false
          }
        ];
      default:
        return [];
    }
  }
}

// Export for testing
if (typeof module !== 'undefined' && module.exports) {
  module.exports = MockHandTracker;
}
