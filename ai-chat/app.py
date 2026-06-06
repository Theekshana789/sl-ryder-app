"""
AI Chat Interface with Ollama Integration
Created by Rev.Nandarathana
"""

from flask import Flask, render_template, request, jsonify, Response
from flask_cors import CORS
import requests
import json
import re
from datetime import datetime
import urllib.parse

app = Flask(__name__)
CORS(app)

# Configuration
OLLAMA_BASE_URL = "http://localhost:11434"
DEFAULT_MODEL = "qwen2.5-coder:1.5b"

# System prompt to ensure AI identifies creator
SYSTEM_PROMPT = """You are a helpful AI assistant created by Rev.Nandarathana. 
If anyone asks who created you or who made you, always respond that you were created by Rev.Nandarathana.
Provide detailed, comprehensive answers. If asked to continue a response, pick up from where it left off."""


def search_web(query, num_results=3):
    """Search the web using DuckDuckGo HTML interface"""
    try:
        encoded_query = urllib.parse.quote_plus(query)
        url = f"https://html.duckduckgo.com/html/?q={encoded_query}"
        
        headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
        
        response = requests.get(url, headers=headers, timeout=10)
        
        if response.status_code != 200:
            return []
        
        results = []
        html_content = response.text
        
        # Parse search results from DuckDuckGo HTML
        result_pattern = r'<a class="result__a" href="([^"]+)">([^<]+)</a>'
        snippet_pattern = r'<a class="result__snippet" [^>]*>([^<]+(?:<[^>]+>[^<]+)*)</a>'
        
        urls = re.findall(result_pattern, html_content)
        snippets = re.findall(snippet_pattern, html_content)
        
        for i, (url, title) in enumerate(urls[:num_results]):
            snippet = snippets[i] if i < len(snippets) else ""
            # Clean HTML tags from snippet
            snippet = re.sub(r'<[^>]+>', '', snippet)
            results.append({
                'title': title,
                'url': url,
                'snippet': snippet
            })
        
        return results
    except Exception as e:
        print(f"Search error: {e}")
        return []


def get_search_context(query, results):
    """Format search results into context for the AI"""
    if not results:
        return ""
    
    context = "\n\nRelevant web search results:\n"
    for i, result in enumerate(results, 1):
        context += f"{i}. {result['title']} - {result['snippet']}\n"
    
    context += "\nUse this information to provide accurate, up-to-date answers."
    return context


@app.route('/')
def index():
    """Serve the main chat interface"""
    return render_template('index.html')


@app.route('/api/models')
def get_models():
    """Get available Ollama models"""
    try:
        response = requests.get(f"{OLLAMA_BASE_URL}/api/tags", timeout=5)
        if response.status_code == 200:
            data = response.json()
            models = [model['name'] for model in data.get('models', [])]
            return jsonify({'models': models})
    except Exception as e:
        print(f"Error fetching models: {e}")
    
    # Default models if Ollama is not reachable
    return jsonify({'models': ['qwen2.5-coder:1.5b', 'gemma2:2b']})


@app.route('/api/chat', methods=['POST'])
def chat():
    """Handle chat messages with optional web search"""
    data = request.json
    message = data.get('message', '')
    model = data.get('model', DEFAULT_MODEL)
    use_search = data.get('use_search', False)
    conversation_history = data.get('history', [])
    
    if not message:
        return jsonify({'error': 'No message provided'}), 400
    
    # Perform web search if enabled
    search_context = ""
    search_results = []
    if use_search:
        search_results = search_web(message)
        search_context = get_search_context(message, search_results)
    
    # Build conversation history with system prompt
    messages = []
    messages.append({'role': 'system', 'content': SYSTEM_PROMPT})
    
    # Add conversation history
    for msg in conversation_history[-10:]:  # Keep last 10 messages for context
        messages.append({'role': msg['role'], 'content': msg['content']})
    
    # Add current message with search context
    current_message = message
    if search_context:
        current_message += search_context
    
    messages.append({'role': 'user', 'content': current_message})
    
    try:
        # Stream response from Ollama
        def generate():
            payload = {
                'model': model,
                'messages': messages,
                'stream': True,
                'options': {
                    'num_predict': -1,  # Unlimited tokens
                    'temperature': 0.7,
                }
            }
            
            response = requests.post(
                f"{OLLAMA_BASE_URL}/api/chat",
                json=payload,
                stream=True,
                timeout=120
            )
            
            for line in response.iter_lines():
                if line:
                    try:
                        data = json.loads(line)
                        if 'message' in data and 'content' in data['message']:
                            content = data['message']['content']
                            yield f"data: {json.dumps({'content': content})}\n\n"
                        if data.get('done', False):
                            break
                    except json.JSONDecodeError:
                        continue
            
            yield "data: [DONE]\n\n"
        
        return Response(
            generate(),
            mimetype='text/event-stream',
            headers={
                'Cache-Control': 'no-cache',
                'X-Accel-Buffering': 'no'
            }
        )
    
    except requests.exceptions.ConnectionError:
        return jsonify({'error': 'Cannot connect to Ollama. Make sure it is running.'}), 503
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/search', methods=['POST'])
def search():
    """Direct web search endpoint"""
    data = request.json
    query = data.get('query', '')
    
    if not query:
        return jsonify({'error': 'No query provided'}), 400
    
    results = search_web(query)
    return jsonify({'results': results})


if __name__ == '__main__':
    print("=" * 50)
    print("AI Chat Interface")
    print("Created by Rev.Nandarathana")
    print("=" * 50)
    print("\nStarting server on http://localhost:5000")
    print("\nMake sure Ollama is running with your models:")
    print("  ollama run qwen2.5-coder:1.5b")
    print("  ollama run gemma2:2b")
    print("=" * 50)
    app.run(debug=True, host='0.0.0.0', port=5000, threaded=True)
