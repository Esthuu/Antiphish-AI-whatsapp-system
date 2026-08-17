// 🔴 Highlight UI
function highlight(msg, result, aiText = null) {
  msg.style.border = "2px solid red";
  msg.style.backgroundColor = "rgba(255,0,0,0.15)";

  let warn = document.createElement("div");
  warn.innerText = "⚠️ Phishing Attempt Detected";
  warn.style.background = "red";
  warn.style.color = "white";
  warn.style.fontSize = "11px";
  warn.style.padding = "2px";

  msg.appendChild(warn);

  // Show matched keywords
  let info = document.createElement("div");
  info.innerText = "Matched: " + result.matched.join(", ");
  info.style.fontSize = "10px";
  info.style.color = "black";
  msg.appendChild(info);

  // AI output
  if (aiText) {
    let ai = document.createElement("div");
    ai.innerText = "AI: " + aiText;
    ai.style.background = "black";
    ai.style.color = "yellow";
    ai.style.fontSize = "10px";
    msg.appendChild(ai);
  }
}

// 🤖 Gemini call
function callGemini(text, callback) {
  chrome.runtime.sendMessage(
    { type: "GEMINI", text: text },
    response => callback(response)
  );
}

// 🔍 Scan messages
function scan() {
  let msgs = document.querySelectorAll("div[role='row']");

  msgs.forEach(msg => {
    if (msg.dataset.done) return;

    let text = msg.innerText;
    if (!text) return;

    let result = heuristicDetect(text);

    if (result.isPhishing) {

      // Only call AI for uncertain scores
      if (result.score <= 7) {
        callGemini(text, res => {
          let aiText = res?.result || "AI unavailable";
          highlight(msg, result, aiText);
        });
      } else {
        highlight(msg, result);
      }
    }

    msg.dataset.done = "true";
  });
}

// 🔁 Dynamic WhatsApp DOM fix
const observer = new MutationObserver(scan);

observer.observe(document.body, {
  childList: true,
  subtree: true
});

// Initial run
setTimeout(scan, 3000);
