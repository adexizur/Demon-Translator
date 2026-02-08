from flask import Flask, render_template, request, jsonify
import json
import os

app = Flask(__name__)

# Путь к файлу для хранения данных о языках
LANGUAGES_FILE = 'languages.json'

def load_languages():
    """Загрузка сохраненных языков из файла"""
    if os.path.exists(LANGUAGES_FILE):
        with open(LANGUAGES_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    return {}

def save_languages(languages):
    """Сохранение языков в файл"""
    with open(LANGUAGES_FILE, 'w', encoding='utf-8') as f:
        json.dump(languages, f, ensure_ascii=False, indent=2)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/languages', methods=['GET'])
def get_languages():
    languages = load_languages()
    return jsonify(languages)

@app.route('/api/languages', methods=['POST'])
def create_language():
    data = request.json
    languages = load_languages()
    
    # Создаем новый язык
    lang_id = len(languages) + 1
    languages[str(lang_id)] = {
        'id': lang_id,
        'name': data.get('name', 'Новый язык'),
        'type': data.get('type', ''),
        'description': data.get('description', ''),
        'words': [],
        'grammar': {},
        'writing_system': {}
    }
    
    save_languages(languages)
    return jsonify(languages[str(lang_id)])

@app.route('/api/languages/<int:lang_id>', methods=['PUT'])
def update_language(lang_id):
    data = request.json
    languages = load_languages()
    
    if str(lang_id) in languages:
        languages[str(lang_id)].update(data)
        save_languages(languages)
        return jsonify(languages[str(lang_id)])
    
    return jsonify({'error': 'Language not found'}), 404

@app.route('/api/languages/<int:lang_id>/words', methods=['POST'])
def add_word(lang_id):
    data = request.json
    languages = load_languages()
    
    if str(lang_id) in languages:
        word = {
            'id': len(languages[str(lang_id)]['words']) + 1,
            'word': data.get('word', ''),
            'translation': data.get('translation', ''),
            'pos': data.get('pos', ''),  # часть речи
            'definition': data.get('definition', '')
        }
        languages[str(lang_id)]['words'].append(word)
        save_languages(languages)
        return jsonify(word)
    
    return jsonify({'error': 'Language not found'}), 404

@app.route('/api/languages/<int:lang_id>/grammar', methods=['PUT'])
def update_grammar(lang_id):
    data = request.json
    languages = load_languages()
    
    if str(lang_id) in languages:
        languages[str(lang_id)]['grammar'] = data
        save_languages(languages)
        return jsonify(data)
    
    return jsonify({'error': 'Language not found'}), 404

@app.route('/api/languages/<int:lang_id>/writing_system', methods=['PUT'])
def update_writing_system(lang_id):
    data = request.json
    languages = load_languages()
    
    if str(lang_id) in languages:
        languages[str(lang_id)]['writing_system'] = data
        save_languages(languages)
        return jsonify(data)
    
    return jsonify({'error': 'Language not found'}), 404

if __name__ == '__main__':
    app.run(debug=True)