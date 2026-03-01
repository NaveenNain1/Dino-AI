const WebSocket = require("ws");

let ws;
let isSpeaking = false;

const API_KEY = "AIzaSyDjS8YjJi37ePLg4CVv27mumCNIW-IqsSQ"
const model = "gemini-2.5-flash-native-audio-latest";
const url = `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContent?key=${API_KEY}`;

function connectGemini(mainWindow) {
  ws = new WebSocket(
url
  );

  ws.on("open", () => {
    console.log("🟢 Gemini full duplex connected");

    ws.send(
      JSON.stringify({
        setup: {
          model: `models/${model}`,
          generation_config: {
            response_modalities: ["AUDIO"]
          },
          system_instruction: {
            parts: [{ text: "You are a realtime AI voice assistant." }]
          }
        }
      })
    );
  });

 ws.on("message", (msg) => {
  const data = JSON.parse(msg.toString());
  console.log("Data received via wss", data);

  // 1. Get the parts from the correct path
  const parts = data.serverContent?.modelTurn?.parts;

  if (parts) {
    parts.forEach((part) => {
      // 🔊 AUDIO RESPONSE
      // In the Live API, audio data is in part.inlineData.data
      if (part.inlineData?.data) {
        isSpeaking = true;
        // The data is Base64 encoded PCM. 
        // Ensure your frontend is expecting 24kHz 16-bit Mono PCM.
        mainWindow.webContents.send("gemini-audio", part.inlineData.data);
      }

      // 🧠 TEXT RESPONSE
      if (part.text) {
        console.log("AI:", part.text);
        mainWindow.webContents.send("gemini-text", part.text);
      }
    });
  }

  // 🏁 TURN CONTROL
  // The flag for 'end of turn' is usually at the serverContent level
  if (data.serverContent?.turnComplete) {
    isSpeaking = false;
  }
});

ws.on("close", (code, reason) => {
  console.log(`❌ Gemini closed. Code: ${code}, Reason: ${reason.toString()}`);
});
ws.on("error", (err) => {
  console.error("WebSocket Error:", err);
});
}

function sendAudio(base64) {
 
  if (!ws || ws.readyState !== 1) return;

  // 🚨 if user speaks while AI speaking → interrupt
  // if (isSpeaking) {
  //   ws.send(JSON.stringify({ interrupt: true }));
  //   isSpeaking = false;
  //   console.log("🛑 AI interrupted by user");
  // }

  ws.send(
    JSON.stringify({
      realtime_input: {
        media_chunks: [
          {
            mime_type: "audio/pcm",
            data: base64
          }
        ]
      }
    })
  );
}

module.exports = { connectGemini, sendAudio };