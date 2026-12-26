# Wordly

A single-page English dictionary built with plain HTML, CSS and JavaScript.

## Features

- Every meaning of a word, grouped by part of speech, with examples
- Pronunciation: a recording when the dictionary has one, otherwise the browser's own voice
- Suggestions while you type
- Similar words you can click to look up
- Saved words, kept in your browser
- A link for each word, such as `index.html#word=river`

## Run it

There is nothing to install. Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Then go to <http://localhost:8000>.

## Data

- Definitions: [Free Dictionary API](https://dictionaryapi.dev/)
- Suggestions: [Datamuse API](https://www.datamuse.com/api/)
