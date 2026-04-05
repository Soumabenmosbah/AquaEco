// ========== COMPTEUR D'EAU ==========
let totalWater = localStorage.getItem('totalWater') ? parseInt(localStorage.getItem('totalWater')) : 0;
document.getElementById('waterCounter').innerText = totalWater.toLocaleString();

function addWater(liters) {
    totalWater += liters;
    localStorage.setItem('totalWater', totalWater);
    document.getElementById('waterCounter').innerText = totalWater.toLocaleString();
}

function resetCounter() {
    totalWater = 0;
    localStorage.setItem('totalWater', 0);
    document.getElementById('waterCounter').innerText = '0';
}

// ========== CALCULATEUR ==========
function calculerEau() {
    let douches = parseFloat(document.getElementById('douches').value) || 0;
    let minutes = parseFloat(document.getElementById('tempsDouche').value) || 0;
    let robinet = parseFloat(document.getElementById('robinet').value) || 0;
    let machines = parseFloat(document.getElementById('machine').value) || 0;

    let consoDouche = douches * minutes * 12;
    let consoRobinet = robinet * 6;
    let consoMachine = (machines / 7) * 50;
    let total = consoDouche + consoRobinet + consoMachine;

    let economiePossible = (douches * minutes * 6) + (robinet * 4) + ((machines / 7) * 20);
    let economieAn = economiePossible * 365;

    document.getElementById('conso').innerText = Math.round(total);
    document.getElementById('economie').innerText = Math.round(economiePossible);
    document.getElementById('an').innerText = Math.round(economieAn).toLocaleString();

    let percent = Math.min(100, (total / 300) * 100);
    document.getElementById('progressFill').style.width = percent + '%';

    let equivalence = document.getElementById('equivalence');
    if (economiePossible > 0) {
        equivalence.innerHTML = `Équivalent : ${Math.round(economiePossible / 50)} baignoires économisées par jour`;
    } else {
        equivalence.innerHTML = 'Tu peux faire mieux ! Essaie de réduire ta consommation.';
    }
}

// ========== MINUTEUR ==========
let timerInterval = null;
let timerSeconds = 0;
let isRunning = false;

function updateTimerDisplay() {
    let minutes = Math.floor(timerSeconds / 60);
    let seconds = timerSeconds % 60;
    document.getElementById('timerDisplay').innerText = 
        `${minutes.toString().padStart(2,'0')}:${seconds.toString().padStart(2,'0')}`;
}

function startTimer() {
    if (isRunning) return;
    isRunning = true;
    timerInterval = setInterval(() => {
        timerSeconds++;
        updateTimerDisplay();
        
        let msgDiv = document.getElementById('timerMessage');
        
        if (timerSeconds === 300) {
            msgDiv.innerHTML = '5 minutes ! Objectif atteint, bravo !';
            msgDiv.style.color = '#22c55e';
            stopTimer();
        } else if (timerSeconds > 300) {
            msgDiv.innerHTML = 'Attention ! Tu dépasses les 5 minutes.';
            msgDiv.style.color = '#ef4444';
        }
    }, 1000);
}

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
        isRunning = false;
        let waterUsed = (timerSeconds / 60 * 12).toFixed(0);
        if (timerSeconds > 0) {
            document.getElementById('timerMessage').innerHTML = 
                `Arrêté à ${timerSeconds} secondes. Consommation : ${waterUsed}L d'eau.`;
        }
    }
}

function resetTimer() {
    stopTimer();
    timerSeconds = 0;
    updateTimerDisplay();
    document.getElementById('timerMessage').innerHTML = '';
}

// ========== QUIZ ==========
const quizQuestions = [
    { text: "Combien de litres pour une douche de 10 minutes ?", options: ["20-30L", "50-70L", "100-150L", "200L"], correct: 2 },
    { text: "Quelle activité consomme le plus d'eau ?", options: ["Brossage dents", "Chasse d'eau", "Douche", "Lave-vaisselle"], correct: 2 },
    { text: "Un robinet qui goutte perd combien par an ?", options: ["500L", "2000L", "5000L", "10000L"], correct: 2 },
    { text: "Meilleure heure pour arroser le jardin ?", options: ["Midi", "Après-midi", "Matin ou soir", "N'importe quand"], correct: 2 },
    { text: "Pourcentage des barrages en Tunisie ?", options: ["70%", "50%", "28%", "80%"], correct: 2 }
];

let currentQuestion = 0;
let userScore = 0;

function loadQuestion() {
    let q = quizQuestions[currentQuestion];
    document.getElementById('question').innerText = q.text;
    document.getElementById('quizProgress').innerText = `Question ${currentQuestion+1} / ${quizQuestions.length}`;
    let optionsDiv = document.getElementById('options');
    optionsDiv.innerHTML = '';
    q.options.forEach((opt, idx) => {
        let btn = document.createElement('button');
        btn.innerText = opt;
        btn.onclick = () => repondre(idx);
        optionsDiv.appendChild(btn);
    });
    document.getElementById('quizFeedback').innerHTML = '';
}

function repondre(choiceIndex) {
    let isCorrect = (choiceIndex === quizQuestions[currentQuestion].correct);
    if (isCorrect) {
        userScore++;
        document.getElementById('quizFeedback').innerHTML = '<span style="color:#059669;">Bonne réponse !</span>';
    } else {
        document.getElementById('quizFeedback').innerHTML = '<span style="color:#dc2626;">Mauvaise réponse. La bonne était : ' + quizQuestions[currentQuestion].options[quizQuestions[currentQuestion].correct] + '</span>';
    }
    document.getElementById('score').innerHTML = `Score : ${userScore} / ${quizQuestions.length}`;
}

function nextQuestion() {
    if (currentQuestion < quizQuestions.length - 1) {
        currentQuestion++;
        loadQuestion();
    } else {
        document.getElementById('quizFeedback').innerHTML = `<h3>Quiz terminé ! Score : ${userScore}/${quizQuestions.length}</h3>`;
    }
}

loadQuestion();

// ========== DÉFI 7 JOURS ==========
function initChallenge() {
    let daysDiv = document.getElementById('days');
    daysDiv.innerHTML = '';
    let completed = 0;
    for (let i = 1; i <= 7; i++) {
        let checked = localStorage.getItem(`day${i}`) === 'true';
        if (checked) completed++;
        daysDiv.innerHTML += `
            <div class="day-check">
                <span>Jour ${i}</span>
                <input type="checkbox" id="day${i}" ${checked ? 'checked' : ''} onchange="saveDay(${i})">
            </div>
        `;
    }
    let percent = Math.round((completed / 7) * 100);
    document.getElementById('progressPercent').innerText = percent;
    document.getElementById('challengeProgress').style.width = percent + '%';
}

function saveDay(day) {
    let isChecked = document.getElementById(`day${day}`).checked;
    localStorage.setItem(`day${day}`, isChecked);
    initChallenge();
}

function shareTip() {
    let tip = document.getElementById('shareTip').value;
    if (tip.trim() !== "") {
        let tipList = document.getElementById('tipList');
        let li = document.createElement('li');
        let date = new Date().toLocaleDateString();
        li.innerHTML = `"${tip}" - posté le ${date}`;
        tipList.prepend(li);
        document.getElementById('shareTip').value = '';
        
        let tips = [];
        for(let i = 0; i < tipList.children.length; i++) {
            tips.push(tipList.children[i].innerHTML);
        }
        localStorage.setItem('userTips', JSON.stringify(tips));
    }
}

function loadTips() {
    let savedTips = localStorage.getItem('userTips');
    if (savedTips) {
        let tips = JSON.parse(savedTips);
        let tipList = document.getElementById('tipList');
        tipList.innerHTML = '';
        tips.forEach(tip => {
            let li = document.createElement('li');
            li.innerHTML = tip;
            tipList.appendChild(li);
        });
    }
}

// ========== CLASSEMENT ==========
function addToRanking() {
    let name = document.getElementById('userName').value;
    let liters = parseInt(document.getElementById('userSaved').value);
    if (name && liters > 0) {
        let rankings = JSON.parse(localStorage.getItem('rankings') || '[]');
        rankings.push({name, liters});
        rankings.sort((a,b) => b.liters - a.liters);
        rankings = rankings.slice(0, 10);
        localStorage.setItem('rankings', JSON.stringify(rankings));
        updateRankingDisplay();
        document.getElementById('userName').value = '';
        document.getElementById('userSaved').value = '';
        alert('Score ajouté au classement !');
    } else {
        alert('Entre ton pseudo et les litres économisés !');
    }
}

function updateRankingDisplay() {
    let rankings = JSON.parse(localStorage.getItem('rankings') || '[]');
    let cards = document.querySelectorAll('.ranking-card');
    for(let i = 0; i < Math.min(3, rankings.length); i++) {
        if(cards[i]) {
            cards[i].querySelector('.ranking-name').innerText = rankings[i].name;
            cards[i].querySelector('.ranking-liters').innerText = rankings[i].liters.toLocaleString() + ' L';
        }
    }
}

// ========== GÉNÉRATION PDF INTÉGRÉE ==========
function generatePDF(type) {
    let docContent = '';
    let filename = '';
    
    if (type === 'guide') {
        filename = 'guide-50-gestes-eau.pdf';
        docContent = `
            <html>
            <head><title>Guide des 50 gestes - Économiser l'eau</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 40px; line-height: 1.6; }
                h1 { color: #2c88b5; text-align: center; }
                h2 { color: #3a9fd1; margin-top: 30px; border-bottom: 2px solid #3a9fd1; }
                .geste { margin: 8px 0; padding: 5px; border-left: 3px solid #3a9fd1; padding-left: 15px; }
                .intro { background: #e6f7ff; padding: 20px; border-radius: 10px; margin-bottom: 30px; }
                .footer { text-align: center; margin-top: 50px; color: #888; }
            </style>
            </head>
            <body>
            <h1>💧 GUIDE DES 50 GESTES POUR ÉCONOMISER L'EAU</h1>
            <div class="intro"><strong>Chaque geste compte !</strong> En appliquant ces astuces, tu peux économiser jusqu'à 80 000 litres par an.</div>
            
            <h2>🚿 SALLE DE BAIN</h2>
            <div class="geste">1. Douche de 5 minutes max (économise 60L)</div>
            <div class="geste">2. Coupe l'eau pendant le savonnage</div>
            <div class="geste">3. Récupère l'eau froide en attendant la douche chaude</div>
            <div class="geste">4. Installe un mousseur sur le robinet</div>
            <div class="geste">5. Ferme le robinet en te brossant les dents</div>
            <div class="geste">6. Répare les fuites immédiatement</div>
            <div class="geste">7. Chasse d'eau à double débit</div>
            <div class="geste">8. Mets une bouteille d'eau dans le réservoir</div>
            <div class="geste">9. Privilégie les bains rapides</div>
            <div class="geste">10. Utilise un sablier dans la douche</div>
            
            <h2>🍽️ CUISINE</h2>
            <div class="geste">11. Lave la vaisselle dans un bac</div>
            <div class="geste">12. Fais tremper avant de frotter</div>
            <div class="geste">13. Utilise un lave-vaisselle plein</div>
            <div class="geste">14. Récupère l'eau de cuisson pour les plantes</div>
            <div class="geste">15. Décongèle au frigo pas sous l'eau</div>
            <div class="geste">16. Nettoie les légumes dans un saladier</div>
            <div class="geste">17. Installe un petit récupérateur sur l'évier</div>
            <div class="geste">18. Vérifie les fuites sous l'évier</div>
            <div class="geste">19. Bois l'eau du robinet</div>
            <div class="geste">20. Filtre l'eau plutôt qu'acheter des bouteilles</div>
            
            <h2>🌱 JARDIN</h2>
            <div class="geste">21. Arrose tôt matin ou tard soir</div>
            <div class="geste">22. Installe un récupérateur d'eau de pluie</div>
            <div class="geste">23. Paille le sol pour garder l'humidité</div>
            <div class="geste">24. Choisis des plantes locales résistantes</div>
            <div class="geste">25. Utilise un arrosage goutte-à-goutte</div>
            <div class="geste">26. Récupère l'eau de pluie de la gouttière</div>
            <div class="geste">27. Nettoie les terrasses au balai pas au jet</div>
            <div class="geste">28. Lave la voiture au seau</div>
            <div class="geste">29. Remplis la piscine partiellement</div>
            <div class="geste">30. Installe un programmateur d'arrosage</div>
            
            <h2>🧺 LESSIVE & VAISSELLE</h2>
            <div class="geste">31. Machine pleine toujours</div>
            <div class="geste">32. Programme éco systématique</div>
            <div class="geste">33. Température basse (30°C)</div>
            <div class="geste">34. Prétraite les taches sans eau</div>
            <div class="geste">35. Rincer rapidement la vaisselle</div>
            <div class="geste">36. Utilise un lave-vaisselle moderne</div>
            <div class="geste">37. Nettoie les filtres régulièrement</div>
            <div class="geste">38. Recycle l'eau du lave-linge pour le jardin</div>
            <div class="geste">39. Choisis un appareil classe A+++</div>
            <div class="geste">40. Lave à la main uniquement le nécessaire</div>
            
            <h2>🔧 MAISON & EXTRAS</h2>
            <div class="geste">41. Vérifie les fuites tous les mois</div>
            <div class="geste">42. Installe des compteurs individuels</div>
            <div class="geste">43. Utilise des réducteurs de pression</div>
            <div class="geste">44. Isole les canalisations</div>
            <div class="geste">45. Prends conscience de chaque litre</div>
            <div class="geste">46. Éduque toute la famille</div>
            <div class="geste">47. Fais un audit eau chez toi</div>
            <div class="geste">48. Utilise des toilettes sèches</div>
            <div class="geste">49. Composte les déchets</div>
            <div class="geste">50. Deviens ambassadeur de l'eau</div>
            
            <div class="footer">💙 Chaque goutte compte - Merci d'agir pour notre planète !</div>
            </body>
            </html>
        `;
    } 
    else if (type === 'affiche') {
        filename = 'affiche-chaque-goutte-compte.pdf';
        docContent = `
            <html>
            <head><title>Affiche - Chaque goutte compte</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 0; padding: 0; background: #e6f7ff; display: flex; justify-content: center; align-items: center; min-height: 100vh; }
                .affiche { max-width: 800px; margin: 20px; background: white; border-radius: 20px; padding: 40px; text-align: center; border: 3px solid #3a9fd1; }
                h1 { color: #1a6b8a; font-size: 2.5rem; }
                .goutte { font-size: 4rem; }
                .citation { background: #e6f7ff; padding: 20px; border-radius: 15px; margin: 20px 0; font-style: italic; }
                .geste { display: inline-block; width: 45%; margin: 10px; padding: 15px; background: #f0f9ff; border-radius: 15px; }
                .objectif { background: #3a9fd1; color: white; padding: 20px; border-radius: 15px; margin: 20px 0; }
                .objectif-number { font-size: 2rem; font-weight: bold; }
                .footer { margin-top: 30px; color: #888; }
            </style>
            </head>
            <body>
            <div class="affiche">
                <div class="goutte">💧</div>
                <h1>CHAQUE GOUTTE COMPTE</h1>
                <div class="citation">"L'eau que tu économises aujourd'hui est celle qui manquera demain"</div>
                
                <div class="geste">🚿 Douche 5 min = 60L économisés</div>
                <div class="geste">🚰 Robinet fermé = 12L/jour</div>
                <div class="geste">🌱 Arroser le soir = 100L/semaine</div>
                <div class="geste">🧺 Machine pleine = 30L/lavage</div>
                
                <div class="objectif">
                    <div>🎯 OBJECTIF QUOTIDIEN</div>
                    <div class="objectif-number">90 Litres / personne</div>
                </div>
                
                <div class="footer">💙 AGISSONS ENSEMBLE - www.aquaeco.tn</div>
            </div>
            </body>
            </html>
        `;
    }
    else if (type === 'checklist') {
        filename = 'checklist-economie-eau.pdf';
        docContent = `
            <html>
            <head><title>Checklist - Économie d'eau</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 40px; }
                h1 { color: #2c88b5; text-align: center; }
                table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                th, td { border: 1px solid #ddd; padding: 10px; text-align: center; }
                th { background: #3a9fd1; color: white; }
                .task { text-align: left; background: #f0f9ff; }
                .checkbox { font-size: 20px; }
                .total { background: #d1fae5; padding: 15px; border-radius: 10px; text-align: center; margin-top: 20px; }
                .footer { margin-top: 30px; text-align: center; color: #888; }
            </style>
            </head>
            <body>
            <h1>✅ CHECKLIST ÉCONOMIE D'EAU - 7 JOURS</h1>
            <p style="text-align:center">Nom : _________________  Semaine du : ________ au ________</p>
            
            <table>
                <tr><th>Action</th><th>Lun</th><th>Mar</th><th>Mer</th><th>Jeu</th><th>Ven</th><th>Sam</th><th>Dim</th></tr>
                <tr><td class="task">🚿 Douche < 5 min (60L)</td><td>☐</td><td>☐</td><td>☐</td><td>☐</td><td>☐</td><td>☐</td><td>☐</td></tr>
                <tr><td class="task">🚰 Robinet fermé brossage (12L)</td><td>☐</td><td>☐</td><td>☐</td><td>☐</td><td>☐</td><td>☐</td><td>☐</td></tr>
                <tr><td class="task">🍽️ Vaisselle en bac (40L)</td><td>☐</td><td>☐</td><td>☐</td><td>☐</td><td>☐</td><td>☐</td><td>☐</td></tr>
                <tr><td class="task">🌱 Arrosage soir/matin (15L)</td><td>☐</td><td>☐</td><td>☐</td><td>☐</td><td>☐</td><td>☐</td><td>☐</td></tr>
                <tr><td class="task">🧺 Machine pleine (30L)</td><td>☐</td><td>☐</td><td>☐</td><td>☐</td><td>☐</td><td>☐</td><td>☐</td></tr>
                <tr><td class="task">🔧 Vérification fuites (30L)</td><td>☐</td><td>☐</td><td>☐</td><td>☐</td><td>☐</td><td>☐</td><td>☐</td></tr>
                <tr><td class="task">💧 Utilisation eau pluie (50L)</td><td>☐</td><td>☐</td><td>☐</td><td>☐</td><td>☐</td><td>☐</td><td>☐</td></tr>
            </table>
            
            <div class="total">
                <strong>📊 TOTAL SEMAINE : _____ Litres économisés</strong>
            </div>
            
            <div class="footer">💙 Chaque goutte compte - www.aquaeco.tn</div>
            </body>
            </html>
        `;
    }
    
    // Créer et télécharger le PDF
    const blob = new Blob([docContent], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// ========== CHATBOT ==========
function toggleChat() {
    let body = document.querySelector('.chat-body');
    body.classList.toggle('open');
}

function chatReply() {
    let input = document.getElementById('chatInput').value.toLowerCase();
    let chatBody = document.getElementById('chatBody');
    
    let userMsg = document.createElement('div');
    userMsg.className = 'chat-message';
    userMsg.style.background = '#5bb8e8';
    userMsg.style.color = 'white';
    userMsg.innerHTML = `👤 ${input}`;
    chatBody.insertBefore(userMsg, chatBody.lastElementChild.previousElementSibling);
    
    let reply = "";
    if (input.includes("douche")) {
        reply = "Douche de 5 minutes max, coupe l'eau pendant le savonnage → économie de 60L par jour !";
    } else if (input.includes("robinet")) {
        reply = "Ne laisse pas couler l'eau en te brossant les dents → économie de 12L par jour !";
    } else if (input.includes("jardin")) {
        reply = "Arrose le soir ou tôt matin, récupère l'eau de pluie → économie de 100L par semaine !";
    } else {
        reply = "Vérifie les fuites de tes robinets. Une goutte par seconde = 10 000L par an !";
    }
    
    let botMsg = document.createElement('div');
    botMsg.className = 'chat-message';
    botMsg.innerHTML = `💧 ${reply}`;
    chatBody.insertBefore(botMsg, chatBody.lastElementChild.previousElementSibling);
    document.getElementById('chatInput').value = '';
    chatBody.scrollTop = chatBody.scrollHeight;
}

// ========== MODE SOMBRE ==========
document.getElementById('themeToggle').addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    localStorage.setItem('darkMode', document.body.classList.contains('dark-mode'));
});

if(localStorage.getItem('darkMode') === 'true') {
    document.body.classList.add('dark-mode');
}

// ========== INITIALISATION ==========
initChallenge();
loadTips();
updateRankingDisplay();
calculerEau();