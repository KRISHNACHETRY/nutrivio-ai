import { useEffect, useRef, useState } from "react";

function calculateAngle(a, b, c) {
  const radians =
    Math.atan2(c.y - b.y, c.x - b.x) -
    Math.atan2(a.y - b.y, a.x - b.x);

  let angle = Math.abs((radians * 180.0) / Math.PI);
  if (angle > 180) angle = 360 - angle;
  return angle;
}

function isVisible(point, min = 0.55) {
  return point && (point.visibility === undefined || point.visibility > min);
}

export default function PushUpCounter({ onSave }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const cleanupRef = useRef(null);

  const stageRef = useRef("UP");
  const repsRef = useRef(0);
  const formReadyRef = useRef(false);

  const [reps, setReps] = useState(0);
  const [stage, setStage] = useState("UP");
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState("Press Start to begin");
  const [activeSide, setActiveSide] = useState("LEFT");
  const [elbowAngle, setElbowAngle] = useState(0);
  const [hipAngle, setHipAngle] = useState(0);

  const stopCounter = () => {
    if (cleanupRef.current) {
      cleanupRef.current();
      cleanupRef.current = null;
    }
    setIsRunning(false);
    setFeedback("Counter stopped");
  };

  const startCounter = () => {
    setReps(0);
    setStage("UP");
    setError(null);
    setFeedback("Starting camera and AI model...");
    setActiveSide("LEFT");
    setElbowAngle(0);
    setHipAngle(0);

    repsRef.current = 0;
    stageRef.current = "UP";
    formReadyRef.current = false;

    setIsRunning(true);
  };

  const resetCounter = () => {
    setReps(0);
    setStage("UP");
    setFeedback("Counter reset");
    setElbowAngle(0);
    setHipAngle(0);

    repsRef.current = 0;
    stageRef.current = "UP";
    formReadyRef.current = false;
  };

  useEffect(() => {
    if (!isRunning) return;

    let cancelled = false;
    let poseInstance = null;
    let cameraInstance = null;

    const load = async () => {
      try {
        const poseModule = await import(
          /* webpackIgnore: true */
          "https://cdn.jsdelivr.net/npm/@mediapipe/pose@0.5.1675469404/pose.js"
        );
        const cameraModule = await import(
          /* webpackIgnore: true */
          "https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js"
        );
        const drawingModule = await import(
          /* webpackIgnore: true */
          "https://cdn.jsdelivr.net/npm/@mediapipe/drawing_utils/drawing_utils.js"
        );

        if (cancelled) return;

        const PoseClass = poseModule.Pose || window.Pose;
        const POSE_CONNECTIONS =
          poseModule.POSE_CONNECTIONS || window.POSE_CONNECTIONS;
        const CameraClass = cameraModule.Camera || window.Camera;
        const drawConnectors =
          drawingModule.drawConnectors || window.drawConnectors;
        const drawLandmarks =
          drawingModule.drawLandmarks || window.drawLandmarks;

        if (
          !PoseClass ||
          !POSE_CONNECTIONS ||
          !CameraClass ||
          !drawConnectors ||
          !drawLandmarks
        ) {
          throw new Error("MediaPipe modules unavailable");
        }

        poseInstance = new PoseClass({
          locateFile: (file) =>
            `https://cdn.jsdelivr.net/npm/@mediapipe/pose@0.5.1675469404/${file}`,
        });

        poseInstance.setOptions({
          modelComplexity: 1,
          smoothLandmarks: true,
          enableSegmentation: false,
          minDetectionConfidence: 0.6,
          minTrackingConfidence: 0.6,
        });

        setFeedback("Model loaded. Get into side view push-up position");

        poseInstance.onResults((results) => {
          const canvas = canvasRef.current;
          const video = videoRef.current;
          if (!canvas || !video) return;

          const ctx = canvas.getContext("2d");
          const width = video.videoWidth || 640;
          const height = video.videoHeight || 480;

          if (canvas.width !== width) canvas.width = width;
          if (canvas.height !== height) canvas.height = height;

          ctx.save();
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(results.image, 0, 0, canvas.width, canvas.height);

          if (!results.poseLandmarks) {
            setFeedback("Body not detected");
            ctx.restore();
            return;
          }

          const lm = results.poseLandmarks;

          drawConnectors(ctx, lm, POSE_CONNECTIONS, {
            color: "#01696f",
            lineWidth: 3,
          });

          drawLandmarks(ctx, lm, {
            color: "#cedcd8",
            lineWidth: 2,
            radius: 4,
          });

          const leftShoulder = lm[11];
          const leftElbow = lm[13];
          const leftWrist = lm[15];
          const leftHip = lm[23];
          const leftKnee = lm[25];

          const rightShoulder = lm[12];
          const rightElbow = lm[14];
          const rightWrist = lm[16];
          const rightHip = lm[24];
          const rightKnee = lm[26];

          const leftArmVisible =
            isVisible(leftShoulder) &&
            isVisible(leftElbow) &&
            isVisible(leftWrist) &&
            isVisible(leftHip) &&
            isVisible(leftKnee);

          const rightArmVisible =
            isVisible(rightShoulder) &&
            isVisible(rightElbow) &&
            isVisible(rightWrist) &&
            isVisible(rightHip) &&
            isVisible(rightKnee);

          if (!leftArmVisible && !rightArmVisible) {
            setFeedback("Turn sideways so one full arm is visible");
            ctx.restore();
            return;
          }

          let shoulder, elbow, wrist, hip, knee, side;

          if (leftArmVisible && !rightArmVisible) {
            shoulder = leftShoulder;
            elbow = leftElbow;
            wrist = leftWrist;
            hip = leftHip;
            knee = leftKnee;
            side = "LEFT";
          } else if (!leftArmVisible && rightArmVisible) {
            shoulder = rightShoulder;
            elbow = rightElbow;
            wrist = rightWrist;
            hip = rightHip;
            knee = rightKnee;
            side = "RIGHT";
          } else {
            const leftScore =
              (leftShoulder.visibility || 0) +
              (leftElbow.visibility || 0) +
              (leftWrist.visibility || 0);

            const rightScore =
              (rightShoulder.visibility || 0) +
              (rightElbow.visibility || 0) +
              (rightWrist.visibility || 0);

            if (leftScore >= rightScore) {
              shoulder = leftShoulder;
              elbow = leftElbow;
              wrist = leftWrist;
              hip = leftHip;
              knee = leftKnee;
              side = "LEFT";
            } else {
              shoulder = rightShoulder;
              elbow = rightElbow;
              wrist = rightWrist;
              hip = rightHip;
              knee = rightKnee;
              side = "RIGHT";
            }
          }

          setActiveSide(side);

          const elbowDeg = calculateAngle(shoulder, elbow, wrist);
          const hipDeg = calculateAngle(shoulder, hip, knee);

          setElbowAngle(Math.round(elbowDeg));
          setHipAngle(Math.round(hipDeg));

          const readyTopPosition = elbowDeg > 155 && hipDeg > 150;
          const deepEnough = elbowDeg < 95;
          const backUp = elbowDeg > 155;

          if (!formReadyRef.current) {
            if (readyTopPosition) {
              formReadyRef.current = true;
              stageRef.current = "UP";
              setStage("UP");
              setFeedback("Ready. Go down for your first rep");
            } else {
              setFeedback("Hold a straight plank at the top to start");
            }
          } else {
            if (hipDeg < 145) {
              setFeedback("Keep your body straighter");
            } else if (deepEnough && stageRef.current === "UP") {
              stageRef.current = "DOWN";
              setStage("DOWN");
              setFeedback("Good depth. Push up");
            } else if (backUp && stageRef.current === "DOWN") {
              stageRef.current = "UP";
              setStage("UP");
              repsRef.current += 1;
              setReps(repsRef.current);
              setFeedback("Rep counted");
            } else {
              setFeedback(stageRef.current === "DOWN" ? "Push up" : "Lower down");
            }
          }

          ctx.fillStyle = "rgba(0,0,0,0.62)";
          ctx.fillRect(16, 16, 180, 110);
          ctx.fillRect(canvas.width - 170, 16, 154, 110);

          ctx.fillStyle = "#ffffff";
          ctx.font = "12px Arial";
          ctx.fillText("REPS", 28, 35);
          ctx.font = "bold 30px Arial";
          ctx.fillStyle = "#4f98a3";
          ctx.fillText(String(repsRef.current), 28, 70);

          ctx.fillStyle = "#ffffff";
          ctx.font = "12px Arial";
          ctx.fillText("STAGE", canvas.width - 156, 35);
          ctx.font = "bold 20px Arial";
          ctx.fillStyle =
            stageRef.current === "DOWN" ? "#fb923c" : "#4ade80";
          ctx.fillText(stageRef.current, canvas.width - 156, 68);

          ctx.font = "12px Arial";
          ctx.fillStyle = "#ffffff";
          ctx.fillText(`ARM ${Math.round(elbowDeg)}°`, canvas.width - 156, 90);
          ctx.fillText(`HIP ${Math.round(hipDeg)}°`, canvas.width - 156, 108);

          ctx.restore();
        });

        cameraInstance = new CameraClass(videoRef.current, {
          onFrame: async () => {
            if (!cancelled && poseInstance && videoRef.current) {
              await poseInstance.send({ image: videoRef.current });
            }
          },
          width: 640,
          height: 480,
        });

        await cameraInstance.start();

        cleanupRef.current = () => {
          try {
            cameraInstance?.stop?.();
          } catch (_) {}

          try {
            const stream = videoRef.current?.srcObject;
            if (stream && typeof stream.getTracks === "function") {
              stream.getTracks().forEach((track) => track.stop());
            }
          } catch (_) {}

          try {
            poseInstance?.close?.();
          } catch (_) {}
        };
      } catch (err) {
        console.error(err);
        if (!cancelled) {
          setError("Failed to load AI model. Check your internet connection and try again.");
          setIsRunning(false);
          setFeedback("Model failed to load");
        }
      }
    };

    load();

    return () => {
      cancelled = true;
      if (cleanupRef.current) {
        cleanupRef.current();
        cleanupRef.current = null;
      }
    };
  }, [isRunning]);

  return (
    <div className="flex flex-col items-center gap-4">
      {error && (
        <div className="w-full rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
          ⚠️ {error}
        </div>
      )}

      <div className="w-full max-w-xl rounded-xl bg-blue-50 px-4 py-3 text-sm text-blue-700 dark:bg-blue-900/20 dark:text-blue-300">
        {feedback}
      </div>

      <div className="grid w-full max-w-xl grid-cols-2 gap-3 sm:grid-cols-5">
        <div className="rounded-xl bg-[#f3f0ec] px-4 py-3 dark:bg-[#22211f]">
          <p className="text-[10px] uppercase tracking-widest text-[#7a7974]">Reps</p>
          <p className="text-2xl font-bold text-[#28251d] dark:text-[#cdccca]">{reps}</p>
        </div>

        <div className="rounded-xl bg-[#f3f0ec] px-4 py-3 dark:bg-[#22211f]">
          <p className="text-[10px] uppercase tracking-widest text-[#7a7974]">Stage</p>
          <p className={`text-base font-bold ${stage === "DOWN" ? "text-orange-500" : "text-green-600"}`}>
            {stage}
          </p>
        </div>

        <div className="rounded-xl bg-[#f3f0ec] px-4 py-3 dark:bg-[#22211f]">
          <p className="text-[10px] uppercase tracking-widest text-[#7a7974]">Side</p>
          <p className="text-base font-bold text-[#28251d] dark:text-[#cdccca]">{activeSide}</p>
        </div>

        <div className="rounded-xl bg-[#f3f0ec] px-4 py-3 dark:bg-[#22211f]">
          <p className="text-[10px] uppercase tracking-widest text-[#7a7974]">Arm</p>
          <p className="text-base font-bold text-[#28251d] dark:text-[#cdccca]">{elbowAngle}°</p>
        </div>

        <div className="rounded-xl bg-[#f3f0ec] px-4 py-3 dark:bg-[#22211f]">
          <p className="text-[10px] uppercase tracking-widest text-[#7a7974]">Hip</p>
          <p className="text-base font-bold text-[#28251d] dark:text-[#cdccca]">{hipAngle}°</p>
        </div>
      </div>

      <div className="relative w-full max-w-xl overflow-hidden rounded-xl bg-black aspect-video">
        <video ref={videoRef} className="hidden" playsInline muted />
        <canvas
          ref={canvasRef}
          width={640}
          height={480}
          className="h-full w-full object-cover rounded-xl"
        />

        {!isRunning && (
          <div className="absolute inset-0 flex flex-col items-center justify-center rounded-xl bg-[#1c1b19]/80 text-white">
            <div className="mb-3 text-5xl">📷</div>
            <p className="text-sm font-medium">Camera is off</p>
            <p className="mt-1 text-xs text-gray-400">Press Start to begin counting</p>
          </div>
        )}
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        {!isRunning ? (
          <button
            onClick={startCounter}
            className="rounded-xl bg-[#01696f] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0c4e54]"
          >
            ▶ Start Counter
          </button>
        ) : (
          <button
            onClick={stopCounter}
            className="rounded-xl bg-red-500 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-600"
          >
            ⏹ Stop
          </button>
        )}

        {reps > 0 && !isRunning && (
          <button
            onClick={() => onSave && onSave(reps)}
            className="rounded-xl bg-[#cedcd8] px-6 py-2.5 text-sm font-semibold text-[#01696f] transition-colors hover:bg-[#01696f] hover:text-white"
          >
            💾 Save {reps} reps
          </button>
        )}

        <button
          onClick={resetCounter}
          className="rounded-xl bg-[#f3f0ec] px-6 py-2.5 text-sm font-semibold text-[#7a7974] transition-colors hover:bg-[#dcd9d5] dark:bg-[#22211f]"
        >
          🔄 Reset
        </button>
      </div>

      {reps > 0 && (
        <p className="text-sm text-[#7a7974]">
          Total push-ups this session:{" "}
          <strong className="text-[#28251d] dark:text-[#cdccca]">{reps}</strong>
        </p>
      )}
    </div>
  );
}