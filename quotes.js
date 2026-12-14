/* MY LITTLE NOOK — ROTATING QUOTES */

const defaultQuotes = [
  "Small steps every day.",
  "Progress beats perfection.",
  "Focus on what matters.",
  "You can do this.",
  "Start before you are ready.",
  "You're a cutie:)",
  "The only impossible journey is the one you never begin.",
  "Do what you can, with what you have, where you are.",
  "The best way to predict the future is to create it.",
  "What you believe, remember, you can achieve.",
  "Sometimes you gotta just chill. You gotta chill your thinking process.",
  "Fear is a choice.",
  "You could rattle the stars.",
  "You are allowed to grow at your own pace.",
  "A little progress is still progress.",
  "You don't have to have it all figured out today.",
  "Make room for the things that make you feel alive.",
  "You are capable of more than you think.",
  "Keep going. Your future self is cheering you on.",
  "Done is better than perfect.",
  "Give yourself the same kindness you give others.",
  "Big things often begin with tiny steps."
];

/* Keep the original quotes and any quotes the user has added. */
let quotes = [...defaultQuotes];
try {
  const savedQuotes = JSON.parse(localStorage.getItem("quotes") || "null");
  if (Array.isArray(savedQuotes)) {
    quotes = [...new Set([...defaultQuotes, ...savedQuotes.filter(q => typeof q === "string" && q.trim())])];
  }
} catch (error) {
  console.warn("Could not load saved quotes; using the default collection.", error);
}

let lastQuote = -1;
let quoteTimer = null;

function showQuote() {
  const quoteText = document.getElementById("quoteText");
  const bubble = document.getElementById("quoteBubble");
  if (!quoteText || quotes.length === 0) return;

  let index = Math.floor(Math.random() * quotes.length);
  if (quotes.length > 1) {
    while (index === lastQuote) index = Math.floor(Math.random() * quotes.length);
  }
  lastQuote = index;

  bubble?.classList.add("quote-changing");
  window.setTimeout(() => {
    quoteText.textContent = quotes[index];
    bubble?.classList.remove("quote-changing");
  }, 220);
}

function startQuoteRotation() {
  showQuote();
  if (quoteTimer) window.clearInterval(quoteTimer);
  quoteTimer = window.setInterval(showQuote, 120000);
}

function editQuotes() {
  const text = window.prompt("Enter quotes (one per line):", quotes.join("\n"));
  if (text === null) return;
  const edited = text.split("\n").map(q => q.trim()).filter(Boolean);
  if (edited.length === 0) {
    window.alert("Keep at least one quote in your collection.");
    return;
  }
  quotes = edited;
  localStorage.setItem("quotes", JSON.stringify(quotes));
  lastQuote = -1;
  showQuote();
}

startQuoteRotation();
