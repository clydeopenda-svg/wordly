const DICTIONARY_URL = "https://api.dictionaryapi.dev/api/v2/entries/en/";
const SUGGESTIONS_URL = "https://api.datamuse.com/sug?max=6&s=";
const SAVED_KEY = "wordly:saved";
const PAGE_TITLE = document.title;

const form = document.getElementById("search-form");
const input = document.getElementById("word-input");
const result = document.getElementById("result");
const suggestions = document.getElementById("suggestions");
const savedSection = document.getElementById("saved");
const savedList = document.getElementById("saved-list");

let suggestionTimer;
let latestSearch = 0;

// Build an element. Text from the APIs always goes in as text, never as HTML,
// so a strange reply can't run code on the page.
function element(tag, { text, className, onClick, ...attributes } = {}, children = []) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  if (onClick) node.addEventListener("click", onClick);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  node.append(...children);
  return node;
}

// SAVED WORDS
function readSaved() {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVED_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function writeSaved(words) {
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(words));
  } catch {
    // Private browsing can block storage. Searching still works.
  }
  showSaved();
}

function showSaved() {
  const words = readSaved();
  savedSection.hidden = words.length === 0;
  savedList.replaceChildren(...words.map((word) => element("li", {}, [wordButton(word)])));
}

// A word that looks itself up when clicked
function wordButton(word) {
  return element("button", { text: word, type: "button", className: "word-chip", onClick: () => search(word) });
}

// SUGGESTIONS WHILE TYPING
input.addEventListener("input", () => {
  clearTimeout(suggestionTimer);
  const typed = input.value.trim();

  if (typed.length < 2) {
    suggestions.replaceChildren();
    return;
  }

  suggestionTimer = setTimeout(async () => {
    try {
      const response = await fetch(SUGGESTIONS_URL + encodeURIComponent(typed));
      const words = await response.json();
      if (input.value.trim() !== typed) return;
      suggestions.replaceChildren(...words.map(({ word }) => element("option", { value: word })));
    } catch {
      // Suggestions are a bonus, so carry on without them.
    }
  }, 300);
});

// SEARCH
form.addEventListener("submit", (event) => {
  event.preventDefault();
  search(input.value);
});

window.addEventListener("hashchange", searchFromLink);

// Each word has its own link, such as #word=river, so it can be shared and
// the Back button works.
function searchFromLink() {
  const word = new URLSearchParams(location.hash.slice(1)).get("word");
  if (word) {
    lookUp(word);
    return;
  }

  // Back to the start page: clear the last word, and ignore a late reply.
  latestSearch++;
  input.value = "";
  result.replaceChildren();
  document.title = PAGE_TITLE;
}

function search(text) {
  const word = text.trim().toLowerCase();
  if (!word) {
    showMessage("Type a word first.");
    input.focus();
    return;
  }

  const link = `#${new URLSearchParams({ word })}`;
  if (location.hash === link) lookUp(word);
  else location.hash = link;
}

async function lookUp(word) {
  const thisSearch = ++latestSearch;
  input.value = word;
  document.title = `${word} - ${PAGE_TITLE}`;
  showMessage("Searching...");

  try {
    const response = await fetch(DICTIONARY_URL + encodeURIComponent(word));
    if (thisSearch !== latestSearch) return;

    if (response.status === 404) {
      showMessage(`We couldn't find "${word}". Check the spelling and try again.`);
      return;
    }
    if (!response.ok) throw new Error(`Dictionary replied ${response.status}`);

    const entries = await response.json();
    if (thisSearch === latestSearch) showWord(entries);
  } catch {
    if (thisSearch !== latestSearch) return;
    showMessage("The dictionary didn't answer. Check your connection and try again.");
  }
}

// RESULT
function showMessage(text) {
  result.replaceChildren(element("div", { className: "card" }, [element("p", { text })]));
}

function showWord(entries) {
  const { word } = entries[0];
  const phonetics = entries.flatMap((entry) => entry.phonetics || []);
  const phonetic = entries[0].phonetic || phonetics.find((item) => item.text)?.text;
  const audio = phonetics.find((item) => item.audio)?.audio;
  const meanings = entries.flatMap((entry) => entry.meanings || []);

  result.replaceChildren(
    element("article", { className: "card" }, [
      element("header", { className: "word-header" }, [
        element("div", {}, [
          element("h2", { text: word }),
          ...(phonetic ? [element("p", { text: phonetic, className: "phonetic" })] : []),
        ]),
        element("button", { text: "🔊 Listen", type: "button", onClick: () => pronounce(word, audio) }),
        saveButton(word),
      ]),
      ...meanings.map(showMeaning),
    ])
  );
}

function saveButton(word) {
  const button = element("button", { type: "button", className: "quiet-button" });

  const update = () => {
    const isSaved = readSaved().includes(word);
    button.textContent = isSaved ? "★ Saved" : "☆ Save";
    button.setAttribute("aria-pressed", isSaved);
  };

  button.addEventListener("click", () => {
    const saved = readSaved();
    writeSaved(saved.includes(word) ? saved.filter((item) => item !== word) : [word, ...saved]);
    update();
  });

  update();
  return button;
}

function showMeaning({ partOfSpeech, definitions, synonyms = [] }) {
  const items = definitions.slice(0, 4).map(({ definition, example }) =>
    element("li", {}, [
      element("p", { text: definition }),
      ...(example ? [element("p", { text: `"${example}"`, className: "example" })] : []),
    ])
  );

  const section = element("section", {}, [element("h3", { text: partOfSpeech }), element("ol", {}, items)]);

  if (synonyms.length > 0) {
    section.append(
      element("div", { className: "synonyms" }, [
        element("span", { text: "Similar words:" }),
        ...[...new Set(synonyms)].slice(0, 6).map(wordButton),
      ])
    );
  }
  return section;
}

// PRONUNCIATION: a recording when there is one, otherwise the browser's voice
function pronounce(word, audioUrl) {
  if (audioUrl) {
    new Audio(audioUrl).play().catch(() => speak(word));
  } else {
    speak(word);
  }
}

function speak(word) {
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const speech = new SpeechSynthesisUtterance(word);
  speech.lang = "en";
  speechSynthesis.speak(speech);
}

showSaved();
searchFromLink();
