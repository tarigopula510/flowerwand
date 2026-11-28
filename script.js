// ======================================================
// FLOWER WAND - TWO HAND VERSION
// ======================================================

// ---------- GET ELEMENTS ----------
const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

// ---------- SETTINGS ----------
const FLOWER_DISTANCE = 7;
const MAX_JUMP_DISTANCE = 90;

// ---------- CAMERA ----------
let camera = null;

// ---------- HAND DRAWING DATA ----------
const hands = {
    Left: {
        points: [],
        lastPoint: null,
        visible: false,
        drawing: false
    },

    Right: {
        points: [],
        lastPoint: null,
        visible: false,
        drawing: false
    }
};


// ======================================================
// EMOJIS
// ======================================================

const decorations = [
    "🌸",
    "🌼",
    "🌺",
    "🌻",
    "💮",
    "🌷",
    "💖",
    "💕",
    "⭐",
    "✨",
    "🦋",
    "🌿",
    "🍀"
];


// ======================================================
// RANDOM DECORATION
// ======================================================

function randomDecoration() {
    return decorations[
        Math.floor(Math.random() * decorations.length)
    ];
}


// ======================================================
// RESIZE CANVAS
// ======================================================

function resizeCanvas() {

    if (!video.videoWidth || !video.videoHeight) {
        return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
}


// ======================================================
// DISTANCE BETWEEN TWO POINTS
// ======================================================

function distance(x1, y1, x2, y2) {

    const dx = x2 - x1;
    const dy = y2 - y1;

    return Math.sqrt(dx * dx + dy * dy);
}


// ======================================================
// COUNT EXTENDED FINGERS
// ======================================================

function getFingerStates(lm) {

    // MediaPipe landmark indexes
    //
    // Thumb:
    // 4
    //
    // Index:
    // 8
    //
    // Middle:
    // 12
    //
    // Ring:
    // 16
    //
    // Pinky:
    // 20

    const indexExtended =
        lm[8].y < lm[6].y;

    const middleExtended =
        lm[12].y < lm[10].y;

    const ringExtended =
        lm[16].y < lm[14].y;

    const pinkyExtended =
        lm[20].y < lm[18].y;

    return {
        index: indexExtended,
        middle: middleExtended,
        ring: ringExtended,
        pinky: pinkyExtended
    };
}


// ======================================================
// CHECK COMPLETE OPEN HAND
// ======================================================

function isCompletelyOpen(fingers) {

    return (
        fingers.index &&
        fingers.middle &&
        fingers.ring &&
        fingers.pinky
    );
}


// ======================================================
// CHECK INDEX-POINTING GESTURE
// ======================================================

function isIndexPointing(fingers) {

    return (
        fingers.index &&
        !fingers.middle &&
        !fingers.ring &&
        !fingers.pinky
    );
}


// ======================================================
// DRAW HAND JOINTS
// ======================================================

function drawHandSkeleton(landmarks) {

    const connections = [

        // Thumb
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 4],

        // Index
        [0, 5],
        [5, 6],
        [6, 7],
        [7, 8],

        // Middle
        [0, 9],
        [9, 10],
        [10, 11],
        [11, 12],

        // Ring
        [0, 13],
        [13, 14],
        [14, 15],
        [15, 16],

        // Pinky
        [0, 17],
        [17, 18],
        [18, 19],
        [19, 20],

        // Palm
        [5, 9],
        [9, 13],
        [13, 17]
    ];


    // Draw connections
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(255,255,255,0.55)";

    for (const connection of connections) {

        const a = landmarks[connection[0]];
        const b = landmarks[connection[1]];

        const ax = a.x * canvas.width;
        const ay = a.y * canvas.height;

        const bx = b.x * canvas.width;
        const by = b.y * canvas.height;

        ctx.beginPath();

        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);

        ctx.stroke();
    }


    // Draw joints
    for (let i = 0; i < landmarks.length; i++) {

        const point = landmarks[i];

        const x = point.x * canvas.width;
        const y = point.y * canvas.height;

        ctx.beginPath();

        ctx.arc(
            x,
            y,
            i === 8 ? 7 : 4,
            0,
            Math.PI * 2
        );

        ctx.fillStyle =
            i === 8
                ? "#ff4081"
                : "#ffffff";

        ctx.fill();

        ctx.strokeStyle = "#ff69b4";
        ctx.lineWidth = 1;

        ctx.stroke();
    }
}


// ======================================================
// ADD DECORATION
// ======================================================

function addDecoration(handName, x, y) {

    const hand = hands[handName];

    if (!hand.lastPoint) {

        hand.lastPoint = {
            x: x,
            y: y
        };

        return;
    }


    const d = distance(
        hand.lastPoint.x,
        hand.lastPoint.y,
        x,
        y
    );


    // --------------------------------------------------
    // IMPORTANT:
    // Prevent random straight lines.
    // --------------------------------------------------

    if (d > MAX_JUMP_DISTANCE) {

        hand.lastPoint = {
            x: x,
            y: y
        };

        return;
    }


    // Don't place decorations too far apart
    if (d < FLOWER_DISTANCE) {

        return;
    }


    const steps = Math.max(
        1,
        Math.floor(d / FLOWER_DISTANCE)
    );


    for (let i = 1; i <= steps; i++) {

        const t = i / steps;

        const px =
            hand.lastPoint.x +
            (x - hand.lastPoint.x) * t;

        const py =
            hand.lastPoint.y +
            (y - hand.lastPoint.y) * t;


        hand.points.push({

            x: px,
            y: py,

            emoji: randomDecoration(),

            size:
                18 +
                Math.random() * 10
        });
    }


    hand.lastPoint = {
        x: x,
        y: y
    };
}


// ======================================================
// DRAW ALL DECORATIONS
// ======================================================

function drawDecorations() {

    for (const handName of ["Left", "Right"]) {

        const hand = hands[handName];

        for (const point of hand.points) {

            ctx.font =
                `${point.size}px Arial`;

            ctx.textAlign = "center";
            ctx.textBaseline = "middle";

            ctx.fillText(
                point.emoji,
                point.x,
                point.y
            );
        }
    }
}


// ======================================================
// CLEAR ONE HAND
// ======================================================

function clearHand(handName) {

    hands[handName].points = [];

    hands[handName].lastPoint = null;

    hands[handName].drawing = false;
}


// ======================================================
// MEDIAPIPE HAND RESULTS
// ======================================================

function onResults(results) {

    // ----------------------------------------------
    // CLEAR SCREEN
    // ----------------------------------------------

    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );


    // ----------------------------------------------
    // DRAW CAMERA
    // ----------------------------------------------

    ctx.save();

    ctx.scale(-1, 1);

    ctx.drawImage(
        results.image,
        -canvas.width,
        0,
        canvas.width,
        canvas.height
    );

    ctx.restore();


    // ----------------------------------------------
    // FIRST MARK BOTH HANDS AS NOT VISIBLE
    // ----------------------------------------------

    hands.Left.visible = false;
    hands.Right.visible = false;


    // ----------------------------------------------
    // PROCESS DETECTED HANDS
    // ----------------------------------------------

    if (
        results.multiHandLandmarks &&
        results.multiHandedness
    ) {

        for (
            let i = 0;
            i < results.multiHandLandmarks.length;
            i++
        ) {

            const landmarks =
                results.multiHandLandmarks[i];

            let handName =
                results.multiHandedness[i]
                    .label;


            // Camera is mirrored.
            // MediaPipe labels can therefore look reversed.
            if (handName === "Left") {

                handName = "Right";

            } else {

                handName = "Left";
            }


            const hand =
                hands[handName];


            hand.visible = true;


            // --------------------------------------
            // DRAW JOINTS
            // --------------------------------------

            drawHandSkeleton(landmarks);


            // --------------------------------------
            // FINGER STATES
            // --------------------------------------

            const fingers =
                getFingerStates(landmarks);


            // --------------------------------------
            // COMPLETELY OPEN HAND
            // --------------------------------------

            if (isCompletelyOpen(fingers)) {

                clearHand(handName);

                continue;
            }


            // --------------------------------------
            // INDEX FINGER POINTING
            // --------------------------------------

            if (isIndexPointing(fingers)) {

                const index =
                    landmarks[8];


                // Mirror X coordinate
                const x =
                    (1 - index.x) *
                    canvas.width;

                const y =
                    index.y *
                    canvas.height;


                hand.drawing = true;


                addDecoration(
                    handName,
                    x,
                    y
                );

            } else {

                // ------------------------------------------------
                // IMPORTANT:
                // Do NOT clear the flowers.
                //
                // This means:
                // Index pointing → draw
                // Fist → keep flowers
                // Open hand → clear flowers
                // ------------------------------------------------

                hand.drawing = false;

                // Reset last point so that when drawing
                // starts again it doesn't create a line.
                hand.lastPoint = null;
            }
        }
    }


    // ----------------------------------------------
    // DRAW STORED DECORATIONS
    // ----------------------------------------------

    drawDecorations();
}


// ======================================================
// MEDIAPIPE HANDS
// ======================================================

const handsModel = new Hands({

    locateFile: function(file) {

        return (
            "https://cdn.jsdelivr.net/npm/@mediapipe/hands/" +
            file
        );
    }
});


handsModel.setOptions({

    maxNumHands: 2,

    modelComplexity: 1,

    minDetectionConfidence: 0.65,

    minTrackingConfidence: 0.65
});


handsModel.onResults(onResults);


// ======================================================
// START CAMERA
// ======================================================

async function startCamera() {

    try {

        console.log("Starting camera...");


        const stream =
            await navigator.mediaDevices.getUserMedia({

                video: {
                    width: {
                        ideal: 1280
                    },

                    height: {
                        ideal: 720
                    },

                    facingMode: "user"
                },

                audio: false
            });


        video.srcObject = stream;


        video.onloadedmetadata = async function() {

            await video.play();

            resizeCanvas();

            console.log(
                "Camera started successfully!"
            );


            processCamera();
        };


    } catch (error) {

        console.error(
            "Camera error:",
            error
        );


        alert(
            "Camera could not be opened. " +
            "Please allow camera permission and reload the page."
        );
    }
}


// ======================================================
// PROCESS CAMERA FRAMES
// ======================================================

let processing = false;


async function processCamera() {

    if (
        video.readyState >= 2 &&
        !processing
    ) {

        processing = true;

        try {

            await handsModel.send({
                image: video
            });

        } catch (error) {

            console.error(
                "Hand tracking error:",
                error
            );
        }

        processing = false;
    }


    requestAnimationFrame(
        processCamera
    );
}


// ======================================================
// HANDLE WINDOW RESIZE
// ======================================================

window.addEventListener(
    "resize",
    resizeCanvas
);


// ======================================================
// START EVERYTHING
// ======================================================

window.addEventListener(
    "load",
    function() {

        console.log(
            "Flower Wand loaded."
        );

        startCamera();
    }
);