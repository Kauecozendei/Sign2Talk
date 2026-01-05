// Import TensorFlow.js and HandPose model
const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const play = document.getElementById('play');
const statusText = document.getElementById('statusText');
const imageout = document.querySelector('.imageout');

let stream = null;
let isPlaying = false;
let model = null;

// Load HandPose model
async function loadHandPoseModel() {
    statusText.textContent = 'Carregando modelo de detecção de mãos...';
    try {
        // Load the handpose model
        model = await handpose.load();
        statusText.textContent = 'Modelo carregado! Clique para iniciar a câmera';
        console.log('HandPose model loaded successfully');
    } catch (error) {
        console.error('Error loading handpose model:', error);
        statusText.textContent = 'Erro ao carregar modelo de mãos';
    }
}

// Style canvas to perfectly overlay video
function setupCanvasOverlay() {
    // Make canvas same size and position as video
    canvas.style.position = 'absolute';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.objectFit = 'cover';
    canvas.style.pointerEvents = 'none'; // Allow clicks to pass through
}

// Detect hands in the video frame
async function detectHands() {
    if (!model || !isPlaying) return;

    try {
        // Perform hand detection
        const predictions = await model.estimateHands(video);
        
        if (predictions.length > 0) {
            statusText.textContent = 'Mãos detectadas! (' + predictions.length + ' mão(s))';
            
            // Show canvas and clear previous drawings
            canvas.style.display = 'block';
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            // Draw hand detection visualization
            predictions.forEach(prediction => {
                const landmarks = prediction.landmarks;
                const boundingBox = prediction.boundingBox;
                
                // Draw hand bounding box - BRIGHT GREEN
                ctx.strokeStyle = '#00FF00';
                ctx.lineWidth = 4;
                ctx.strokeRect(
                    boundingBox.topLeft[0],
                    boundingBox.topLeft[1],
                    boundingBox.bottomRight[0] - boundingBox.topLeft[0],
                    boundingBox.bottomRight[1] - boundingBox.topLeft[1]
                );
                
                // Add label
                ctx.fillStyle = '#00FF00';
                ctx.font = 'bold 16px Arial';
                ctx.fillText(
                    'MÃO DETECTADA',
                    boundingBox.topLeft[0],
                    boundingBox.topLeft[1] - 10
                );
                
                // Draw hand landmarks - BRIGHT RED
                ctx.fillStyle = '#FF0000';
                landmarks.forEach(landmark => {
                    ctx.beginPath();
                    ctx.arc(landmark[0], landmark[1], 6, 0, 2 * Math.PI);
                    ctx.fill();
                });
            });
            
        } else {
            statusText.textContent = 'Procurando mãos...';
            // Hide canvas when no hands detected
            canvas.style.display = 'none';
        }
    } catch (error) {
        console.error('Error detecting hands:', error);
        statusText.textContent = 'Erro na detecção de mãos';
    }
}

// Initialize hand detection
play.addEventListener('click', async function() {
    if (isPlaying) {
        // Stop the webcam
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            stream = null;
        }
        video.style.display = 'none';
        canvas.style.display = 'none';
        play.textContent = 'Iniciar';
        statusText.textContent = 'Câmera parada';
        isPlaying = false;
    } else {
        // Start the webcam
        try {
            stream = await navigator.mediaDevices.getUserMedia({ 
                video: { 
                    width: { ideal: 640 },
                    height: { ideal: 480 },
                    facingMode: 'user'
                } 
            });
            
            video.srcObject = stream;
            video.style.display = 'block';
            
            // Style video to fill container
            video.style.width = '100%';
            video.style.height = '100%';
            video.style.objectFit = 'cover';
            
            play.textContent = 'Parar';
            statusText.textContent = 'Câmera ativa - Detectando mãos...';
            isPlaying = true;
            
            // Set canvas dimensions to match video and setup overlay
            video.onloadedmetadata = () => {
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                setupCanvasOverlay();
                
                // Start hand detection loop
                async function detectionLoop() {
                    if (isPlaying && model) {
                        await detectHands();
                        setTimeout(detectionLoop, 200); // Detect every 200ms
                    }
                }
                detectionLoop();
            };
        } catch (err) {
            console.error('Error accessing camera:', err);
            statusText.textContent = 'Erro: Não foi possível acessar a câmera';
        }
    }
});

// Load the model when page loads
document.addEventListener('DOMContentLoaded', loadHandPoseModel);