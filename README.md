# my_first_ai

A simple chat assistant for a small business, in English. It shows whether the API is connected, and shows a short thinking summary that folds away when the reply arrives.

## Screenshots
Example conversation with sample replies.

| Desktop | Phone |
|---|---|
| <img src="screenshots/chat-desktop.png" alt="Chat on a desktop screen" width="520"> | <img src="screenshots/chat-phone.png" alt="Chat on a phone screen" width="220"> |

## Run it
    python -m http.server

Open http://localhost:8000 and enter a [Gemini API key](https://aistudio.google.com/apikey).

The key is not saved. Never write it into the code.

## Limitations
- The assistant can be wrong.
- Messages are sent to Google, so test with made-up data.
- For local use only: do not publish it with a shared key.

## Built with
HTML, CSS and JavaScript.
