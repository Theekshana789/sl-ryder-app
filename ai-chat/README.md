# AI Chat Interface

A modern, dark-themed AI chat interface with real-time streaming responses, built using HTML, CSS, JavaScript, and Python (Flask). Integrates with Ollama for local AI model inference.

**Created by Rev.Nandarathana**

## Features

- 🎨 **Modern Dark Theme** - Professional UI with smooth animations
- ⚡ **Real-time Streaming** - Watch responses appear as they're generated (ChatGPT-style)
- 🔍 **Web Search** - Integrated web search for up-to-date information
- 💬 **Multiple Models** - Support for qwen2.5-coder:1.5b and gemma2:2b
- 📝 **Long Responses** - Unlimited token generation for comprehensive answers
- ↩️ **Continue Response** - Automatically detects and offers to continue incomplete responses
- 📱 **Responsive Design** - Works on desktop and mobile devices
- 💾 **Chat History** - Local storage for conversation history
- 📋 **Copy Messages** - Easy copy functionality for AI responses

## Prerequisites

1. **Python 3.8+** installed on your system
2. **Ollama** installed and running with your models:
   ```bash
   # Install the required models
   ollama run qwen2.5-coder:1.5b
   ollama run gemma2:2b
   ```

## Installation

1. Navigate to the project directory:
   ```bash
   cd ai-chat
   ```

2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```

## Running the Application

1. Make sure Ollama is running:
   ```bash
   # Start Ollama (if not already running)
   ollama serve
   ```

2. Start the Flask server:
   ```bash
   python app.py
   ```

3. Open your browser and navigate to:
   ```
   http://localhost:5000
   ```

## Usage

### Basic Chat
1. Type your message in the input box at the bottom
2. Press Enter or click the send button
3. Watch as the AI response streams in real-time

### Web Search
1. Toggle the "Web Search" switch in the sidebar or click the search icon
2. Send your message
3. The AI will use current web information to answer your query

### Model Selection
- Use the dropdown in the sidebar to switch between:
  - Qwen2.5 Coder 1.5B (optimized for coding tasks)
  - Gemma2 2B (general purpose)

### Continue Response
If the AI stops mid-response:
1. A modal will appear asking if you want to continue
2. Click "Continue Response" to resume from where it stopped
3. The AI will pick up naturally without repeating content

### New Chat
- Click the "New Chat" button in the sidebar to start a fresh conversation
- Previous chats are saved in the sidebar history

## Project Structure

```
ai-chat/
├── app.py              # Flask backend server
├── requirements.txt    # Python dependencies
├── templates/
│   └── index.html     # Main HTML template
└── static/
    ├── style.css      # Styling and animations
    └── script.js      # Frontend JavaScript logic
```

## Configuration

You can modify these settings in `app.py`:

- `OLLAMA_BASE_URL`: URL of your Ollama instance (default: http://localhost:11434)
- `DEFAULT_MODEL`: Default AI model to use
- `SYSTEM_PROMPT`: System instructions for the AI (includes creator attribution)

## API Endpoints

- `GET /` - Serve the main chat interface
- `GET /api/models` - Get available Ollama models
- `POST /api/chat` - Send a message and receive streaming response
- `POST /api/search` - Direct web search endpoint

## Troubleshooting

### Cannot connect to Ollama
- Ensure Ollama is running: `ollama serve`
- Check that the models are downloaded: `ollama list`

### Web search not working
- The web search feature uses DuckDuckGo's HTML interface
- Ensure you have an active internet connection

### Responses are slow
- Try using a smaller model
- Ensure your system has sufficient resources

## Credits

**Created by Rev.Nandarathana**

This application integrates:
- [Ollama](https://ollama.ai/) - Local AI model inference
- [Flask](https://flask.palletsprojects.com/) - Python web framework
- [DuckDuckGo](https://duckduckgo.com/) - Web search functionality

## License

Free to use and modify.
