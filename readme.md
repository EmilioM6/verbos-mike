# Verbos de Mike

A static Spanish verb conjugation and vocabulary site.

## Project layout

- The HTML pages live in the project root.
- `css/` contains the shared stylesheet.
- `js/` contains the page router and page-specific rendering modules.
- `config/` contains the verb-list and conjugation configuration JSON files.
- `data/` contains the conjugation, translation, and vocabulary content JSON files.

## Adding vocabulary for a verb

Add the verb to `config/vocab_config.json`, then add a matching entry to
`data/vocabulario.json`. Each vocabulary entry can include `related_words` and
an ordered `time_groups` array. A time group contains its heading, topic, and
tense cards. Example text is an array of plain strings and optional `em` or
`strong` parts, for example:

```json
{
  "text": ["Yo ", {"em": "bailo"}, " ", {"strong": "ballet"}, "."],
  "audio": "audio/bailar/presente/presente/example-01.mp3"
}
```

Each sentence example and related-word example is an object with `text` and
`audio` fields. `text` uses the formatted-parts array shown above. `audio` is
the project-relative path to that example's MP3, or `null` until the recording
is added. Store recordings under `audio/<verb>/` and set the matching path in
the JSON; the vocabulary page shows a play button beside each recorded
sentence.

Verb translations live in `data/traducciones.json`.

Optional verb-page images and English conjugation glosses live in
`data/verbos_contenido.json`. Add a verb entry with an `imagen` path, an
`imagen_alt` description, and `traducciones` grouped by conjugation type and
tense. Each tense maps the same person keys used by `data/verbos.json` to its
English translation. Optional `titulo`, `encabezados`, `contextos`, and
`pronombres` fields can preserve a source document's exact page wording and
examples. Use `mostrar_formas` to list only forms present in a source, and
`formas` for display-specific punctuation such as imperative exclamation marks.

Run the site through a local web server so the browser can load its modules and
JSON files. The GitHub Pages workflow deploys the repository root, including
these asset folders.
