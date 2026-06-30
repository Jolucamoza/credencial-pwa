const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const btnStart = document.getElementById('btnStart');
const btnStop = document.getElementById('btnStop');
const scanResult = document.getElementById('scanResult');

let stream = null;
let scanInterval = null;
let personas = [];

async function cargarPersonas() {
  const resp = await fetch('data/personas.json');
  personas = await resp.json();
}

function mostrarPersona(id) {
  const persona = personas.find(p => p.id === id);
  if (!persona) {
    scanResult.textContent = ID ${id} no encontrado;
    return;
  }

  document.getElementById('fotoPersona').src = persona.foto;
  document.getElementById('nombrePersona').textContent = persona.nombre;
  document.getElementById('rutPersona').textContent = persona.rut;
  document.getElementById('saludPersona').textContent = persona.salud;
  document.getElementById('contacto1').textContent = persona.contacto1;
  document.getElementById('contacto2').textContent = persona.contacto2;

  scanResult.textContent = QR leído: ID ${id};
}

async function iniciarCamara() {
  await cargarPersonas();

  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment' }
    });
    video.srcObject = stream;
    await video.play();

    btnStart.disabled = true;
    btnStop.disabled = false;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    scanInterval = setInterval(() => {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, canvas.width, canvas.height);

      if (code && code.data) {
        mostrarPersona(code.data.trim());
      }
    }, 500);
  } catch (err) {
    scanResult.textContent = 'Error al acceder a la cámara';
  }
}

function detenerCamara() {
  if (scanInterval) clearInterval(scanInterval);
  if (stream) stream.getTracks().forEach(t => t.stop());

  btnStart.disabled = false;
  btnStop.disabled = true;
}

btnStart.addEventListener('click', iniciarCamara);
btnStop.addEventListener('click', detenerCamara);