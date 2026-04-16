const form = document.getElementById("search-form");
const input = document.getElementById("word-input");
const result = document.getElementById("result");
const suggestionsBox = document.getElementById("suggestions");

const API_URL = "https://api.dictionaryapi.dev/api/v2/entries/en/";

let timeout;

// HANDLE INPUT (AUTOCOMPLETE)
input.addEventListener("input", () => {
  const query = input.value.trim();

  clearTimeout(timeout);

  if (!query) {
    suggestionsBox.innerHTML = "";
    return;
  }

  timeout = setTimeout(async () => {
    try {
      const res = await fetch(`https://api.datamuse.com/sug?s=${query}`);
      const data = await res.json();

      showSuggestions(data);

    } catch (err) {
      console.error(err);
    }
  }, 300);
});

// SHOW SUGGESTIONS
function showSuggestions(words) {
  suggestionsBox.innerHTML = "";

  words.slice(0, 5).forEach(item => {
    const div = document.createElement("div");
    div.classList.add("suggestion-item");
    div.textContent = item.word;

    div.addEventListener("click", () => {
      input.value = item.word;
      suggestionsBox.innerHTML = "";

      // AUTO SEARCH when clicked
      fetchWord(item.word);
    });

    suggestionsBox.appendChild(div);
  });
}

//FORM SUBMIT
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const word = input.value.trim();
  fetchWord(word);
});

//FETCH WORD DATA
async function fetchWord(word) {
  if (!word) {
    showMessage("Please enter a word 😊");
    return;
  }

  result.innerHTML = `
    <div class="card">
      <p>Searching... 🔍</p>
    </div>
  `;

  try {
    const res = await fetch(API_URL + word);

    if (!res.ok) {
      showMessage("Word not found 😅");
      return;
    }

    const data = await res.json();
    displayWord(data[0]);

  } catch (error) {
    showMessage("Network error 😢");
  }
}

//DISPLAY RESULT
function displayWord(data) {
  const word = data.word;
  const phonetic = data.phonetic || "No pronunciation";

  const meaning = data.meanings[0];
  const definition = meaning.definitions[0].definition;
  const example = meaning.definitions[0].example || "No example";

  const audio = data.phonetics.find(p => p.audio)?.audio;

  result.innerHTML = `
    <div class="card">
      <h2>${word} ✨</h2>
      <p><strong>Pronunciation:</strong> ${phonetic}</p>
      <p><strong>Definition:</strong> ${definition}</p>
      <p><em>${example}</em></p>

      ${audio ? `<button onclick="playAudio('${audio}')">🔊 Play</button>` : ""}
    </div>
  `;
}

//AUDIO
function playAudio(url) {
  const audio = new Audio(url);
  audio.play();
}

//MESSAGE UI
function showMessage(msg) {
  result.innerHTML = `
    <div class="card">
      <p>${msg}</p>
    </div>
  `;
}

//CLEAR SUGGESTIONS WHEN CLICKING OUTSIDE
document.addEventListener("click", (e) => {
  if (!e.target.closest(".input-box")) {
    suggestionsBox.innerHTML = "";
  }
});