# Wordly

An English dictionary that runs in your browser. Type a word to see what it
means, hear how it is said, and find similar words.

![Looking up the word "run" in Wordly](docs/run.webp)

## What you can do

- See every meaning of a word, grouped into nouns, verbs and so on, with examples
- Hear the word. If the dictionary has no recording, your browser reads it aloud
- Get suggestions while you type
- Click a similar word to look it up
- Save words, which stay in your browser
- Share a link to a word, by adding `#word=river` to the page address

## Run it on your computer

There is nothing to install. Download the code and open `index.html` in a browser.
You need to be online, because the definitions come from the internet.

If you prefer to use a local server:

```bash
git clone https://github.com/clydeopenda-svg/wordly.git
cd wordly
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## Built with

Plain HTML, CSS and JavaScript, with no frameworks. `index.html` is the page,
`style.css` is the look, and `index.js` does the work.

The words come from two free services:

- Definitions: [Free Dictionary API](https://dictionaryapi.dev/)
- Suggestions: [Datamuse API](https://www.datamuse.com/api/)
