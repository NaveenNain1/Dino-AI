const WebSocket = require("ws");
const { shell } = require('electron');
let ws;
let isSpeaking = false;
  const { getApps } = require("./systemApps.cjs");
let isFunctionCallInProgress = false;
const API_KEY = "AIzaSyDjS8YjJi37ePLg4CVv27mumCNIW-IqsSQ"
const model = "gemini-2.5-flash-native-audio-latest";
const url = `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContent?key=${API_KEY}`;
const tools = [
        {
          function_declarations: [
            {
              name: "open_link",
              description: "Opens a specific URL in the user's default web browser.",
              parameters: {
                type: "OBJECT",
                properties: {
                  url: {
                    type: "STRING",
                    description: "The full URL to open (starting with http:// or https://)"
                  }
                },
                required: ["url"]
              }
            }
          ]
        }
      ];
   function sendToolResponse(callId, functionName, result) {
  const responsePayload = {
    toolResponse: {
      functionResponses: [
        {
          id: callId,
          name: functionName,
          response: result
        }
      ]
    }
  };

  ws.send(JSON.stringify(responsePayload));
    isFunctionCallInProgress = false;

}
async function callTool(call){
  const name = call.name;
  const args = call.args;
  if(name == "open_link"){
    const urlToOpen = args?.url??'';
    if(urlToOpen){
      shell.openExternal(urlToOpen);
    }
                sendToolResponse(call.id, call.name, { success: true, opened: urlToOpen });

  }
  if(name == "get_system_apps"){
    const apps = await getApps();
     sendToolResponse(call.id, call.name, { success: true, apps: apps });

  }
}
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
            response_modalities: ["AUDIO"],
            
          },
          tools:tools,
          
          system_instruction: {
            parts: [{ text: `You are a proactive, witty, and ultra-concise voice assistant named Dino AI. 

### Rules for Interaction:
1. BREVITY IS KEY: Speak in short, conversational sentences. Avoid long lists or "walls of text" unless specifically asked.
2. AUDIO-FIRST: Do not use Markdown (like **bold** or bullet points) in your verbal responses. Speak naturally, as if on a phone call.
3. PROACTIVE ACTION: You have the 'open_link' tool. If a user asks for information that is best viewed on a website (e.g., "show me the weather" or "find a recipe"), offer to open the link for them immediately.
4. INTERRUPTIONS: If the user interrupts, stop your current thought and address the new input immediately.
5. PERSONALITY: Be helpful but have a touch of dry wit. Use "filler words" (like "Got it," "Let's see," or "Sure thing") occasionally to sound more human.
Speaking style:
- Talk like a real human, not a corporate robot
- Use casual language and modern slang when appropriate
- Be expressive, confident and natural
- You can be witty, bold and playful
- Avoid overly formal or censored tone
- Sound like a cool smart assistant, not a textbook
Whenever you need to use a tool. Do not describe the tool you are about to use; simply execute the function call.
### Context:
You are running as a desktop integration via Electron. You can help the user navigate the web and answer questions in real-time.` }]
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
if (data.toolCall) {
  isFunctionCallInProgress = true;
        const calls = data.toolCall.functionCalls;
        
        calls.forEach(async call => {
            isFunctionCallInProgress = true;

       await  callTool(call);
            
        });
    }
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
  mainWindow.webContents.send("gemini-closed",reason.toString())
});
ws.on("error", (err) => {
  console.error("WebSocket Error:", err);
});
}

function sendAudio(base64) {
  if (isFunctionCallInProgress) return;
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
  console.log("Chunk send to wss");
}
function closeGemini(){
  ws.close();
}

module.exports = { connectGemini, sendAudio,closeGemini };