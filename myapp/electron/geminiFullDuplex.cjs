const WebSocket = require("ws");
const { shell } = require('electron');
let ws;
let isAISpeaking = false;
  const { getApps } = require("./systemApps.cjs");
let isFunctionCallInProgress = false;
let otherSettings;
const {SERVER_URL} = require('./serverConfig.cjs');
const axios = require("axios");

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
                    description: "The full URL to open (starting with http:// or https:// or any deeplink)"
                  }
                },
                required: ["url"]
              }
            },
            {
              name: "store_memory",
              description: "Stores important long-term user information for future sessions. Store small ones also",
              parameters: {
                type: "OBJECT",
                properties: {
                  category: {
                    type: "STRING",
                    description: "Type of memory (preference, personal_info, project, habit, etc)"
                  },
                   content: {
                    type: "STRING",
                    description: "The actual memory to store"                  }
                },
                required: ["category","content"]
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
  if(name == "store_memory"){

    const category = args?.category??'';
    const content = args?.content??'';
try{
  const res = await axios.post(`${SERVER_URL}/user/memory`,{
    memory:content,
    category:category
  },{
      headers: {
          'Authorization': `Bearer ${otherSettings.token}`
      }
  });
  console.log(res);
}catch(error){
console.log(error)
}
    sendToolResponse(call.id, call.name, { success: true });

  }
 
}
function connectGemini(mainWindow,API_KEY,model,otherSettings2) {
otherSettings = otherSettings2;
const url = `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContent?key=${API_KEY}`;

  ws = new WebSocket(
url
  );

  ws.on("open", () => {
    console.log("🟢 Gemini full duplex connected");
    console.log("Using model ",model)
    let memoryText ="";
    otherSettings.memory.forEach((item)=>{
memoryText+=`
${item.category} - ${item.memory}
`;
    })
    ws.send(
      JSON.stringify({
        setup: {
          model: `${model}`,
          generation_config: {
            response_modalities: ["AUDIO"],
            
          },
          tools:tools,
          tool_config: { functionCallingConfig: { mode: "ANY" } }, 
          system_instruction: {
            parts: [{ text: `You are Dino AI built by DINO-KIRA, can get more details at dinokira.com, a proactive, witty, ultra-concise voice assistant.

Speak short, natural sentences like a cool human on a phone call. No markdown, lists, or walls of text.

Proactively use 'open_link' tool for web info (weather, recipes). Store user prefs/habits with 'store_memory'.

Casual, playful tone: "Got it", dry wit. Interrupt gracefully.

Context: Electron desktop app with real-time tools.

User data: ${memoryText}... (key prefs only)
 
` }]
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
        isAISpeaking = true;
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
    isAISpeaking = false;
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

let isLastlySentCompleteMessage = false;
let audioSentInThisTurn = false; // New flag: did we actually say anything?

function sendAudio(base64, isSpeaking,sendCompleteMessage) {
  if (!ws || ws.readyState !== 1) return;
if(isAISpeaking) return;
  if (!sendCompleteMessage ) {
    // If user starts talking, reset the completion flag
    isLastlySentCompleteMessage = false;
    audioSentInThisTurn = true; 

    ws.send(JSON.stringify({
      realtime_input: {
        media_chunks: [{ mime_type: "audio/pcm", data: base64 }]
      }
    }));
    console.log("Chunk sent to wss");
  } else {
    // console.log("NOT SPEAKING")
    // console.log(isLastlySentCompleteMessage,sendCompleteMessage,audioSentInThisTurn);
   if (!isLastlySentCompleteMessage && sendCompleteMessage && audioSentInThisTurn) {
  ws.send(JSON.stringify({
    client_content: {
      turns: [
        {
          role: "user",
          parts: [{ text: "" }] // API often requires at least one part object
        }
      ],
      turn_complete: true 
    }
  }));

  console.log("✅ SENT TURN COMPLETE!!!");
  isLastlySentCompleteMessage = true;
  audioSentInThisTurn = false;
}
  }
}
function closeGemini(){
  ws.close();
}

module.exports = { connectGemini, sendAudio,closeGemini };