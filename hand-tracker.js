/**
 * Hand tracking module using MediaPipe Tasks Vision
 * Captures webcam frames and returns hand landmarks with handedness
 */

class HandTracker {
  constructor(config = {}) {
    this.pinchThreshold = config.pinchThreshold || 0.05;
    this.releaseThreshold = config.releaseThreshold || 0.08;
    this.mirrorCamera = config.mirrorCamera !== false;
    this.landmarker = null;
    this.videoElement = null;
    this.lastResults = null;
    this.onResultsCallback = null;
    this.isRunning = false;
  }

  async initialize() {
    try {
      // Import MediaPipe Tasks Vision
      const { HandLandmarker, FilesetResolver } = await import(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0'
      );

      const vision = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm'
      );

      this.landmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/hand_landmarker.task',
          delegate: 'GPU'
        },
        runningMode: 'VIDEO',
        numHands: 2,
        minHandDetectionConfidence: 0.7,
        minTrackingConfidence: 0.5
      });

      console.log('Hand tracker initialized');
    } catch (error) {
      console.error('Failed to initialize hand tracker:', error);
      throw error;
    }
  }

  async startCamera() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user'
        }
      });

      this.videoElement = document.createElement('video');
      this.videoElement.srcObject = stream;
      this.videoElement.autoplay = true;
      this.videoElement.playsInline = true;

      await new Promise((resolve) => {
        this.videoElement.onloadedmetadata = () => {
          this.videoElement.play();
          resolve();
        };
      });

      console.log('Camera started');
      this.isRunning = true;
      this.processFrame();

      return this.videoElement;
    } catch (error) {
      console.error('Failed to start camera:', error);
      throw error;
    }
  }

  processFrame() {
    if (!this.isRunning || !this.landmarker || !this.videoElement) return;

    const results = this.landmarker.detectForVideo(this.videoElement, performance.now());
    this.lastResults = this.processResults(results);

    if (this.onResultsCallback) {
      this.onResultsCallback(this.lastResults);
    }

    requestAnimationFrame(() => this.processFrame());
  }

  processResults(results) {
    const handsData = [];

    if (results.landmarks && results.handedness) {
      for (let i = 0; i < results.landmarks.length; i++) {
        const landmarks = results.landmarks[i];
        const handedness = results.handedness[i][0];

        // Mirror correction
        let label = handedness.label;
        if (this.mirrorCamera) {
          label = label === 'Left' ? 'Right' : 'Left';
        }

        // Extract key landmarks
        const indexTip = landmarks[8];
        const thumbTip = landmarks[4];
        const middleTip = landmarks[12];
        const wrist = landmarks[0];
        const palmCenter = [
          (landmarks[0][0] + landmarks[9][0]) / 2,
          (landmarks[0][1] + landmarks[9][1]) / 2,
          (landmarks[0][2] + landmarks[9][2]) / 2
        ];

        // Calculate pinch distance
        const pinchDistance = Math.sqrt(
          Math.pow(thumbTip[0] - indexTip[0], 2) +
          Math.pow(thumbTip[1] - indexTip[1], 2)
        );

        handsData.push({
          landmarks,
          handedness: label,
          indexTip,
          thumbTip,
          middleTip,
          wrist,
          palmCenter,
          pinchDistance,
          isPinching: false,
          wasPinching: false
        });
      }
    }

    return handsData;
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
    if (!this.lastResults) return null;
    return this.lastResults.find(hand => hand.handedness === handedness) || null;
  }

  onResults(callback) {
    this.onResultsCallback = callback;
  }

  stop() {
    this.isRunning = false;
    if (this.videoElement && this.videoElement.srcObject) {
      const tracks = this.videoElement.srcObject.getTracks();
      tracks.forEach(track => track.stop());
      this.videoElement.srcObject = null;
    }
    if (this.landmarker) {
      this.landmarker.close();
    }
    console.log('Hand tracker stopped');
  }

  setConfig(config) {
    if (config.pinchThreshold) this.pinchThreshold = config.pinchThreshold;
    if (config.releaseThreshold) this.releaseThreshold = config.releaseThreshold;
    if (config.mirrorCamera !== undefined) this.mirrorCamera = config.mirrorCamera;
  }
}

// Export for use in content script
if (typeof module !== 'undefined' && module.exports) {
  module.exports = HandTracker;
}
