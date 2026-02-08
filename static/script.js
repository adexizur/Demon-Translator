// JavaScript для ConLang Creator
let currentLanguageId = null;
let languages = {};

document.addEventListener('DOMContentLoaded', function() {
    loadLanguages();
    
    // Обработчики форм
    document.getElementById('language-form').addEventListener('submit', createLanguage);
    document.getElementById('word-form').addEventListener('submit', addWord);
    document.getElementById('grammar-form').addEventListener('submit', saveGrammar);
    document.getElementById('writing-system-form').addEventListener('submit', saveWritingSystem);
});

// Функция переключения видимости секций
function showSection(sectionId) {
    // Скрываем все секции
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.add('d-none');
    });
    
    // Показываем выбранную секцию
    document.getElementById(sectionId).classList.remove('d-none');
    
    // Для деталей языка загружаем данные текущего языка
    if(sectionId === 'language-details' && currentLanguageId) {
        loadLanguageDetails(currentLanguageId);
    }
}

// Загрузка списка языков
async function loadLanguages() {
    try {
        const response = await fetch('/api/languages');
        languages = await response.json();
        
        displayLanguagesList();
    } catch (error) {
        console.error('Ошибка при загрузке языков:', error);
    }
}

// Отображение списка языков
function displayLanguagesList() {
    const container = document.getElementById('languages-list');
    container.innerHTML = '';
    
    if(Object.keys(languages).length === 0) {
        container.innerHTML = '<p>У вас пока нет созданных языков. <a href="#" onclick="showSection(\'create-language\')">Создать первый язык</a></p>';
        return;
    }
    
    const row = document.createElement('div');
    row.className = 'row';
    
    Object.values(languages).forEach(language => {
        const col = document.createElement('div');
        col.className = 'col-md-4 mb-3';
        
        const card = document.createElement('div');
        card.className = 'card language-card';
        card.onclick = () => openLanguage(language.id);
        
        card.innerHTML = `
            <div class="card-body">
                <h5 class="card-title">${language.name}</h5>
                <h6 class="card-subtitle mb-2 text-muted">${language.type}</h6>
                <p class="card-text">${language.description || 'Без описания'}</p>
                <small class="text-muted">${language.words.length} слов</small>
            </div>
        `;
        
        col.appendChild(card);
        row.appendChild(col);
    });
    
    container.appendChild(row);
}

// Открытие языка для редактирования
function openLanguage(langId) {
    currentLanguageId = langId;
    const language = languages[langId];
    
    // Устанавливаем название текущего языка
    document.getElementById('current-language-name').textContent = language.name;
    
    // Показываем секцию деталей
    showSection('language-details');
}

// Создание нового языка
async function createLanguage(e) {
    e.preventDefault();
    
    const name = document.getElementById('language-name').value;
    const type = document.getElementById('language-type').value;
    const description = document.getElementById('language-description').value;
    
    try {
        const response = await fetch('/api/languages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, type, description })
        });
        
        const newLanguage = await response.json();
        
        // Обновляем список языков
        languages[newLanguage.id.toString()] = newLanguage;
        displayLanguagesList();
        
        // Переключаемся на главную страницу языков
        showSection('languages');
        
        // Сбрасываем форму
        document.getElementById('language-form').reset();
    } catch (error) {
        console.error('Ошибка при создании языка:', error);
    }
}

// Добавление слова
async function addWord(e) {
    e.preventDefault();
    
    if(!currentLanguageId) return;
    
    const word = document.getElementById('new-word').value;
    const translation = document.getElementById('word-translation').value;
    const pos = document.getElementById('word-pos').value;
    const definition = document.getElementById('word-definition').value;
    
    try {
        const response = await fetch(`/api/languages/${currentLanguageId}/words`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ word, translation, pos, definition })
        });
        
        const newWord = await response.json();
        
        // Обновляем локальный список слов
        languages[currentLanguageId].words.push(newWord);
        
        // Обновляем таблицу слов
        displayWords();
        
        // Сбрасываем форму
        document.getElementById('word-form').reset();
    } catch (error) {
        console.error('Ошибка при добавлении слова:', error);
    }
}

// Отображение слов в таблице
function displayWords() {
    const tbody = document.getElementById('words-table-body');
    tbody.innerHTML = '';
    
    if(!currentLanguageId || !languages[currentLanguageId]) return;
    
    languages[currentLanguageId].words.forEach(word => {
        const row = document.createElement('tr');
        
        // Преобразуем POS в читаемый формат
        const posLabels = {
            'noun': 'Сущ.',
            'verb': 'Гл.',
            'adjective': 'Прил.',
            'adverb': 'Нареч.',
            'pronoun': 'Мест.',
            'preposition': 'Предл.',
            'conjunction': 'Союз',
            'interjection': 'Межд.'
        };
        
        row.innerHTML = `
            <td>${word.word}</td>
            <td>${word.translation}</td>
            <td>${posLabels[word.pos] || word.pos}</td>
            <td>${word.definition}</td>
            <td>
                <button class="btn btn-sm btn-danger" onclick="deleteWord(${word.id})">Удалить</button>
            </td>
        `;
        
        tbody.appendChild(row);
    });
}

// Удаление слова (заглушка - в реальном приложении потребуется реализовать на бэкенде)
function deleteWord(wordId) {
    if(!currentLanguageId) return;
    
    // Удаляем слово из локального массива
    languages[currentLanguageId].words = languages[currentLanguageId].words.filter(w => w.id !== wordId);
    
    // Обновляем таблицу
    displayWords();
}

// Сохранение грамматики
async function saveGrammar(e) {
    e.preventDefault();
    
    if(!currentLanguageId) return;
    
    const phonology = document.getElementById('phonology').value;
    const morphology = document.getElementById('morphology').value;
    const syntax = document.getElementById('syntax').value;
    
    try {
        const response = await fetch(`/api/languages/${currentLanguageId}/grammar`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ phonology, morphology, syntax })
        });
        
        const grammar = await response.json();
        
        // Обновляем локальные данные
        languages[currentLanguageId].grammar = grammar;
        
        alert('Грамматика сохранена!');
    } catch (error) {
        console.error('Ошибка при сохранении грамматики:', error);
    }
}

// Сохранение письменной системы
async function saveWritingSystem(e) {
    e.preventDefault();
    
    if(!currentLanguageId) return;
    
    const writingType = document.getElementById('writing-type').value;
    const description = document.getElementById('writing-description').value;
    const sampleText = document.getElementById('sample-text').value;
    
    try {
        const response = await fetch(`/api/languages/${currentLanguageId}/writing_system`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ type: writingType, description, sampleText })
        });
        
        const writingSystem = await response.json();
        
        // Обновляем локальные данные
        languages[currentLanguageId].writing_system = writingSystem;
        
        alert('Письменная система сохранена!');
    } catch (error) {
        console.error('Ошибка при сохранении письменной системы:', error);
    }
}

// Загрузка деталей языка
async function loadLanguageDetails(langId) {
    if(!langId) return;
    
    // Отображаем слова
    displayWords();
    
    // Загружаем грамматику
    const grammar = languages[langId].grammar || {};
    document.getElementById('phonology').value = grammar.phonology || '';
    document.getElementById('morphology').value = grammar.morphology || '';
    document.getElementById('syntax').value = grammar.syntax || '';
    
    // Загружаем письменную систему
    const writingSystem = languages[langId].writing_system || {};
    document.getElementById('writing-type').value = writingSystem.type || 'alphabet';
    document.getElementById('writing-description').value = writingSystem.description || '';
    document.getElementById('sample-text').value = writingSystem.sampleText || '';
}