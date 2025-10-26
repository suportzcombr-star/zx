// ============================
// Funções de Persistência
// ============================

function getSavedTasks(containerId, defaultTasks) {
    const lsKey = containerId + 'Data';
    const cookieKey = containerId + 'Data';
    
    // 1. Tenta carregar do localStorage
    let saved = localStorage.getItem(lsKey);
    if (saved) {
        try {
            return JSON.parse(saved);
        } catch (e) {
            console.error("Erro ao parsear localStorage", e);
        }
    }
    
    // 2. Tenta carregar do cookie
    const match = document.cookie.match(new RegExp(cookieKey + "=([^;]+)"));
    if (match) {
        try {
            return JSON.parse(match[1]);
        } catch (e) {
            console.error("Erro ao parsear cookie", e);
        }
    }
    
    // 3. Retorna padrão se nada for encontrado
    return defaultTasks;
}

function saveTasks(containerId, tasks) {
    const lsKey = containerId + 'Data';
    const cookieKey = containerId + 'Data';
    const tasksJson = JSON.stringify(tasks);

    localStorage.setItem(lsKey, tasksJson);
    document.cookie = `${cookieKey}=${tasksJson}; path=/; max-age=31536000`; // 1 ano
}

// --- Rotinas Padrão ---
const defaultWeekdayTasks = [
    ["06:30 - 07:00","Acordar e higiene pessoal"],
    ["07:00 - 07:30","Café da manhã"],
    ["07:30 - 08:30","Estudo de uma matéria da escola"],
    ["08:30 - 09:30","Aprender HTML/CSS"],
    ["09:30 - 10:30","Atividades escolares / dever de casa"],
    ["10:30 - 11:00","Pausa / lanche / redes sociais"],
    ["11:00 - 12:00","Aprender JavaScript"],
    ["12:00 - 12:30","Preparar-se para a escola / almoço rápido"],
    ["12:30 - 13:00","Deslocamento para a escola"],
    ["13:00 - 17:00","Escola"],
    ["17:00 - 17:30","Lanche / descanso"],
    ["17:30 - 18:30","Treino físico leve"],
    ["18:30 - 19:30","Estudo de matérias da escola / revisão"],
    ["19:30 - 20:30","Lazer: animes ou redes sociais"],
    ["20:30 - 21:00","Aprender programação"],
    ["21:00 - 21:30","Jantar"],
    ["21:30 - 22:30","Tempo livre / relaxamento"],
    ["22:30 - 23:00","Preparar-se para dormir"],
    ["23:00 - 06:30","Dormir"]
];

const defaultWeekendTasks = [
    ["07:30 - 08:00","Acordar e higiene pessoal"],
    ["08:00 - 08:30","Café da manhã"],
    ["08:30 - 09:30","Treino físico intenso"],
    ["09:30 - 10:30","Aprender HTML/CSS/JS (projeto prático)"],
    ["10:30 - 11:30","Estudo de matérias da escola / revisão"],
    ["11:30 - 12:00","Pausa / lanche"],
    ["12:00 - 13:00","Lazer / redes sociais / animes"],
    ["13:00 - 14:00","Almoço"],
    ["14:00 - 15:30","Projeto de programação"],
    ["15:30 - 16:00","Pausa / lanche"],
    ["16:00 - 17:00","Revisão escolar ou estudo extra"],
    ["17:00 - 18:00","Treino físico leve / alongamento"],
    ["18:00 - 19:00","Lazer (animes, jogos, redes sociais)"],
    ["19:00 - 19:30","Jantar"],
    ["19:30 - 21:00","Projeto web / programação"],
    ["21:00 - 22:00","Lazer / relaxamento"],
    ["22:00 - 22:30","Preparar-se para dormir"],
    ["22:30 - 07:30","Dormir"]
];

// Carrega as tarefas salvas ou usa as padrão
let weekdayTasks = getSavedTasks('weekdayCards', defaultWeekdayTasks);
let weekendTasks = getSavedTasks('weekendCards', defaultWeekendTasks);


// ============================
// Variáveis Modo Edição
// ============================
let editingCard = null;
let editingContainer = null;

// ============================
// Botão salvar (Edição)
// ============================
const saveBtn = document.createElement('button');
saveBtn.innerText = "Salvar Edição";
saveBtn.id = "saveEditBtn";
saveBtn.style.position = "fixed";
saveBtn.style.bottom = "20px";
saveBtn.style.left = "50%";
saveBtn.style.transform = "translateX(-50%)";
saveBtn.style.padding = "10px 20px";
saveBtn.style.background = "var(--accent)";
saveBtn.style.color = "#000";
saveBtn.style.border = "none";
saveBtn.style.borderRadius = "8px";
saveBtn.style.cursor = "pointer";
saveBtn.style.display = "none";
saveBtn.style.zIndex = "9999";
document.body.appendChild(saveBtn);

// ============================
// Função abrir edição
// ============================
function openEditPopup(card, containerId, index){
    if(editingCard) return;

    editingCard = card;
    editingContainer = containerId;

    const timeSpan = card.querySelector('.time');
    const taskSpan = card.querySelector('.task');

    const originalTime = timeSpan.innerText;
    const originalTask = taskSpan.innerText;

    timeSpan.innerHTML = `<input type="text" id="editTime" value="${originalTime}" style="width:120px;">`;
    taskSpan.innerHTML = `<input type="text" id="editTask" value="${originalTask}" style="width:300px;">`;

    saveBtn.style.display = "block";
    card.scrollIntoView({behavior:"smooth", block:"center"});
}

// ============================
// Salvar edição
// ============================
saveBtn.addEventListener('click', ()=>{
    if(!editingCard) return;

    const newTime = document.getElementById('editTime').value;
    const newTask = document.getElementById('editTask').value;

    editingCard.querySelector('.time').innerText = newTime;
    editingCard.querySelector('.task').innerText = newTask;

    const tasksArray = (editingContainer === 'weekdayCards') ? weekdayTasks : weekendTasks;
    const cardIndex = Array.from(document.getElementById(editingContainer).children).indexOf(editingCard);
    
    // Atualiza o array de tarefas
    tasksArray[cardIndex] = [newTime, newTask];

    // Salva a alteração
    saveTasks(editingContainer, tasksArray);

    editingCard = null;
    editingContainer = null;
    saveBtn.style.display = "none";
});

// ============================
// Long press para modo edição
// ============================
function addLongPressListener(card, containerId, index) {
    let pressTimer = null;

    card.addEventListener('mousedown', (e) => {
        pressTimer = setTimeout(() => {
            openEditPopup(card, containerId, index);
        }, 2000);
    });
    card.addEventListener('mouseup', () => clearTimeout(pressTimer));
    card.addEventListener('mouseleave', () => clearTimeout(pressTimer));

    card.addEventListener('touchstart', () => {
        pressTimer = setTimeout(() => {
            openEditPopup(card, containerId, index);
        }, 500);
    });
    card.addEventListener('touchend', () => clearTimeout(pressTimer));
    card.addEventListener('touchmove', () => clearTimeout(pressTimer));
}

// --- Gerar cards ---
function generateCards(tasks, containerId){
    const container = document.getElementById(containerId);
    container.innerHTML = '';
    tasks.forEach((task, index)=>{
        const card = document.createElement('div');
        card.classList.add('card');
        const checked = getSavedCheckbox(containerId, index) ? "checked" : "";
        card.innerHTML = `<span class="time">${task[0]}</span>
                          <span class="task">${task[1]}</span>
                          <input type="checkbox" data-index="${index}" ${checked}>`;
        container.appendChild(card);

        // Adiciona o long press
        addLongPressListener(card, containerId, index);
    });
}

// --- Rotina dinâmica ---
function showRoutine(){
    const today = new Date();
    const day = today.getDay();
    const dateStr = today.toLocaleDateString('pt-BR');
    const dayNames = ["Domingo","Segunda-feira","Terça-feira","Quarta-feira","Quinta-feira","Sexta-feira","Sábado"];
    document.getElementById('currentDay').innerText = `${dayNames[day]} - ${dateStr}`;

    if(day >=1 && day <=5){
        document.getElementById('weekdayRoutine').style.display = 'block';
        document.getElementById('weekendRoutine').style.display = 'none';
        generateCards(weekdayTasks, 'weekdayCards');
    }else{
        document.getElementById('weekdayRoutine').style.display = 'none';
        document.getElementById('weekendRoutine').style.display = 'block';
        generateCards(weekendTasks, 'weekendCards');
    }
}

// --- Resetar checkboxes à meia-noite ---
function resetCheckboxes(){
    const now = new Date();
    const msToMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()+1,0,0,0) - now;
    setTimeout(()=>{
        document.querySelectorAll('input[type="checkbox"]').forEach(cb=>{
            cb.checked = false;
        });
        saveAllCheckboxes();
        resetCheckboxes();
    }, msToMidnight);
}

// --- Salvar estado das checkboxes ---
function saveAllCheckboxes(){
    const containers = ['weekdayCards','weekendCards'];
    containers.forEach(containerId=>{
        const checkboxes = document.querySelectorAll(`#${containerId} input[type="checkbox"]`);
        const arr = Array.from(checkboxes).map(cb=>cb.checked);
        localStorage.setItem(containerId, JSON.stringify(arr));
        document.cookie = `${containerId}=${JSON.stringify(arr)}; path=/; max-age=31536000`;
    });
}

function getSavedCheckbox(containerId, index){
    const savedLS = JSON.parse(localStorage.getItem(containerId)||"[]");
    if(savedLS.length>0) return savedLS[index];
    const match = document.cookie.match(new RegExp(containerId+"=([^;]+)"));
    if(match) return JSON.parse(match[1])[index];
    return false;
}

// --- Upload de fundo ---
const bgUpload = document.getElementById('bgUpload');
bgUpload.addEventListener('change', e=>{
    const file = e.target.files[0];
    if(file){
        const reader = new FileReader();
        reader.onload = function(ev){
            document.body.style.background = `url('${ev.target.result}') no-repeat center center fixed`;
            document.body.style.backgroundSize = 'cover';
            localStorage.setItem('customBg', ev.target.result);
            document.cookie = `customBg=${encodeURIComponent(ev.target.result)}; path=/; max-age=31536000`;
        }
        reader.readAsDataURL(file);
    }
});

// Restaurar fundo salvo
const savedBg = localStorage.getItem('customBg') || decodeURIComponent((document.cookie.match(/customBg=([^;]+)/)||[])[1]||"");
if(savedBg){
    document.body.style.background = `url('${savedBg}') no-repeat center center fixed`;
    document.body.style.backgroundSize = 'cover';
}

// --- Temas ---
const themes = [
    {accent:'#ff0040', text:'#e0e0e0', card:'#111111'},
    {accent:'#AA00FF', text:'#E5FF00', card:'#1A1A1A'},
    {accent:'#00FF00', text:'#00FF88', card:'#111111'},
    {accent:'#0088FF', text:'#00FFFF', card:'#111111'},
    {accent:'#FF00FF', text:'#FF99FF', card:'#111111'},
    {accent:'#FF8800', text:'#FFD700', card:'#111111'},
    {accent:'#FFFF00', text:'#FFFFFF', card:'#111111'},
    {accent:'#00FFFF', text:'#00DDFF', card:'#111111'},
    {accent:'#FF00AA', text:'#FF99AA', card:'#111111'},
    {accent:'#99FF00', text:'#CCFF00', card:'#111111'},
    {accent:'#AA66FF', text:'#CCAAFF', card:'#111111'},
    {accent:'#66CCFF', text:'#CCEEFF', card:'#111111'},
    {accent:'#FF99CC', text:'#FFCCDD', card:'#111111'},
    {accent:'#FFBB66', text:'#FFDDAA', card:'#111111'},
    {accent:'#FFFF66', text:'#FFFFAA', card:'#111111'},
    {accent:'#66FFFF', text:'#CCFFFF', card:'#111111'},
    {accent:'#FF66FF', text:'#FFCCFF', card:'#111111'},
    {accent:'#66FFCC', text:'#CCFFEE', card:'#111111'},
    {accent:'#6600AA', text:'#CC99FF', card:'#111111'},
    {accent:'#999999', text:'#EEEEEE', card:'#111111'}
];

function applyTheme(index){
    const theme = themes[index];
    document.documentElement.style.setProperty('--accent', theme.accent);
    document.documentElement.style.setProperty('--text', theme.text);
    document.documentElement.style.setProperty('--card', theme.card);
    localStorage.setItem('selectedTheme', index);
    document.cookie = `selectedTheme=${index}; path=/; max-age=31536000`;
}

// Restaurar tema salvo
const savedTheme = localStorage.getItem('selectedTheme') || (document.cookie.match(/selectedTheme=([^;]+)/)||[])[1]||0;
document.getElementById('themeSelector').value = savedTheme;
applyTheme(savedTheme);

// ============================
// Funcionalidade Adicionar Card
// ============================
const addCardBtn = document.getElementById('addCardBtn');
const addCardPopup = document.getElementById('addCardPopup');
const saveNewCardBtn = document.getElementById('saveNewCardBtn');
const cancelNewCardBtn = document.getElementById('cancelNewCardBtn');
const newCardTimeInput = document.getElementById('newCardTime');
const newCardTaskInput = document.getElementById('newCardTask');

addCardBtn.addEventListener('click', () => {
    addCardPopup.style.display = 'flex';
    newCardTimeInput.value = '';
    newCardTaskInput.value = '';
});

cancelNewCardBtn.addEventListener('click', () => {
    addCardPopup.style.display = 'none';
});

saveNewCardBtn.addEventListener('click', () => {
    const time = newCardTimeInput.value.trim();
    const task = newCardTaskInput.value.trim();
    const applyTo = document.querySelector('input[name="applyTo"]:checked').value;

    if (!time || !task) {
        alert("Por favor, preencha o Horário e a Tarefa.");
        return;
    }

    let tasksArray;
    let containerId;

    if (applyTo === 'weekday') {
        tasksArray = weekdayTasks;
        containerId = 'weekdayCards';
    } else {
        tasksArray = weekendTasks;
        containerId = 'weekendCards';
    }

    // Adiciona a nova tarefa
    tasksArray.push([time, task]);

    // Salva e atualiza a visualização
    saveTasks(containerId, tasksArray);
    
    // Se a rotina atual for a modificada, atualiza a visualização
    const today = new Date();
    const day = today.getDay();
    const isWeekday = day >= 1 && day <= 5;

    if ((isWeekday && applyTo === 'weekday') || (!isWeekday && applyTo === 'weekend')) {
        generateCards(tasksArray, containerId);
    }

    addCardPopup.style.display = 'none';
});


// --- Inicialização ---
showRoutine();
resetCheckboxes();

// --- Event listeners ---
document.getElementById('themeSelector').addEventListener('change', e=>{
    applyTheme(e.target.value);
});

document.addEventListener('change', e=>{
    if(e.target.type === "checkbox"){
        saveAllCheckboxes();
    }
});
