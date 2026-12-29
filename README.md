# my_first_ai

Reads a customer message (English, Swahili or Sheng), picks out what they want and drafts a reply for you to check.

## Run it
    python -m http.server

Open http://localhost:8000 and paste a [Gemini API key](https://aistudio.google.com/apikey).

The key is not saved. Never write it into the code.

## Limitations
- The draft can be wrong. Check it before sending.
- Messages are sent to Google, so test with made-up data.
- For local use only: do not publish it with a shared key.

## Built with
HTML, JavaScript and Bootstrap 5.
