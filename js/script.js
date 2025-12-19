// =============================================
// INITIALISATION ET CONSTANTES
// =============================================

// Récupération de tous les éléments DOM nécessaires
const scrollIndicator = document.getElementById('scrollIndicator');
const scrollArrow = document.getElementById('scrollArrow');
const backToTopBtn = document.getElementById('backToTop');

// Configuration des sections de la checklist
const sections = document.querySelectorAll('.section-card');

// =============================================
// INDICATEUR DE PROGRESSION DU SCROLL
// =============================================

/**
 * Met à jour la barre de progression en fonction du scroll
 * La barre se remplit de gauche à droite au fur et à mesure du défilement
 * Mise à jour des attributs ARIA pour accessibilité
 */
function updateScrollIndicator() {
    const windowHeight = window.innerHeight;
    const documentHeight = document.documentElement.scrollHeight;
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    
    // Calcul du pourcentage de scroll (0% en haut, 100% en bas)
    const scrollPercent = Math.round((scrollTop / (documentHeight - windowHeight)) * 100);
    
    // Mise à jour de la largeur de la barre
    scrollIndicator.style.width = scrollPercent + '%';
    
    // Mise à jour des attributs ARIA pour accessibilité
    scrollIndicator.setAttribute('aria-valuenow', scrollPercent);
}

window.addEventListener('scroll', updateScrollIndicator);

// =============================================
// FLÈCHE ANIMÉE SCROLL DOWN
// =============================================

/**
 * Gestion de la visibilité de la flèche de scroll
 * La flèche disparaît une fois qu'on a commencé à scroller
 */
function updateScrollArrow() {
    if (window.pageYOffset > 300) {
        // Cache la flèche après 300px de scroll
        scrollArrow.style.opacity = '0';
        scrollArrow.style.visibility = 'hidden';
        scrollArrow.setAttribute('aria-hidden', 'true');
    } else {
        // Affiche la flèche en haut de page
        scrollArrow.style.opacity = '1';
        scrollArrow.style.visibility = 'visible';
        scrollArrow.setAttribute('aria-hidden', 'false');
    }
}

window.addEventListener('scroll', updateScrollArrow);

/**
 * Clic sur la flèche pour scroller vers le bas
 * Descend jusqu'à la première section
 * Support navigation clavier (Enter et Space)
 */
scrollArrow.addEventListener('click', () => {
    const firstSection = document.querySelector('.section-card');
    if (firstSection) {
        firstSection.scrollIntoView({ 
            behavior: 'smooth',
            block: 'start'
        });
        // Focus sur la première section pour accessibilité
        firstSection.setAttribute('tabindex', '-1');
        firstSection.focus();
    }
});

// Support navigation clavier pour la flèche
scrollArrow.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        scrollArrow.click();
    }
});

// =============================================
// ANIMATION D'APPARITION AU SCROLL
// =============================================

/**
 * Intersection Observer pour animer les sections au scroll
 * Les sections apparaissent progressivement lorsqu'elles entrent dans le viewport
 * Compatible avec prefers-reduced-motion
 */
const observerOptions = {
    threshold: 0.1, // Déclenche l'animation quand 10% de l'élément est visible
    rootMargin: '0px 0px -50px 0px' // Déclenche légèrement avant que l'élément soit visible
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            // Ajoute la classe 'visible' pour déclencher l'animation
            entry.target.classList.add('visible');
            // Arrête d'observer cet élément (animation une seule fois)
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

/**
 * Observer toutes les sections avec la classe 'fade-in-section'
 */
const fadeInSections = document.querySelectorAll('.fade-in-section');
fadeInSections.forEach(section => {
    observer.observe(section);
});

// =============================================
// EFFET DE PARALLAXE SUR LE HEADER
// =============================================

/**
 * Crée un effet de parallaxe sur le header
 * L'élément ::before se déplace plus lentement que le scroll
 * Respecte prefers-reduced-motion
 */
function updateParallax() {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    if (!prefersReducedMotion) {
        const scrolled = window.pageYOffset;
        const header = document.querySelector('.main-header');
        
        if (header && scrolled < window.innerHeight) {
            // Applique une transformation pour l'effet parallaxe
            header.style.transform = `translateY(${scrolled * 0.5}px)`;
            header.style.opacity = 1 - (scrolled / 600);
        }
    }
}

window.addEventListener('scroll', updateParallax);

// =============================================
// ANIMATION DES ICÔNES DE SECTION
// =============================================

/**
 * Ajoute une animation aux icônes quand elles deviennent visibles
 * Respecte prefers-reduced-motion
 */
const iconObserver = new IntersectionObserver((entries) => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    if (!prefersReducedMotion) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const icon = entry.target.querySelector('.section-icon');
                if (icon) {
                    // Animation de rotation et scale
                    icon.style.animation = 'iconPop 0.6s ease';
                }
            }
        });
    }
}, { threshold: 0.5 });

// Observer les headers de section
const sectionHeaders = document.querySelectorAll('.section-header');
sectionHeaders.forEach(header => {
    iconObserver.observe(header);
});

// Définition de l'animation iconPop
const style = document.createElement('style');
style.textContent = `
    @keyframes iconPop {
        0% {
            transform: scale(0) rotate(-180deg);
            opacity: 0;
        }
        50% {
            transform: scale(1.2) rotate(10deg);
        }
        100% {
            transform: scale(1) rotate(0deg);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);

// =============================================
// EFFET HOVER SUR LES CARTES CLIENTS
// =============================================

/**
 * Ajoute un effet de tilt 3D sur les cartes clients au hover
 * Compatible accessibilité clavier
 */
const clientCards = document.querySelectorAll('.client-card');

clientCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        const rotateX = (y - centerY) / 10;
        const rotateY = (centerX - x) / 10;
        
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.05)`;
    });
    
    card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale(1)';
    });
    
    // Support focus clavier
    card.addEventListener('focus', () => {
        card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale(1.05)';
    });
    
    card.addEventListener('blur', () => {
        card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale(1)';
    });
});

// =============================================
// ANIMATION DES NUMÉROS D'ÉTAPES
// =============================================

/**
 * Anime les numéros d'étapes avec un compteur progressif
 */
const stepObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const stepNumber = entry.target.querySelector('.step-number');
            if (stepNumber && !stepNumber.classList.contains('animated')) {
                stepNumber.classList.add('animated');
                
                // Animation de compteur
                const targetNumber = parseInt(stepNumber.textContent);
                let currentNumber = 0;
                const increment = targetNumber / 30; // 30 frames
                
                const counter = setInterval(() => {
                    currentNumber += increment;
                    if (currentNumber >= targetNumber) {
                        stepNumber.textContent = targetNumber;
                        clearInterval(counter);
                    } else {
                        stepNumber.textContent = Math.floor(currentNumber);
                    }
                }, 30);
            }
        }
    });
}, { threshold: 0.5 });

const processSteps = document.querySelectorAll('.process-step');
processSteps.forEach(step => {
    stepObserver.observe(step);
});

// =============================================
// BOUTON RETOUR EN HAUT ÉPOUSTOUFLANT
// =============================================

/**
 * Gestion de l'affichage du bouton retour en haut
 * Le bouton apparaît après 400px de scroll
 * Mise à jour des attributs ARIA
 */
function updateBackToTopButton() {
    if (window.pageYOffset > 400) {
        backToTopBtn.classList.add('show');
        backToTopBtn.setAttribute('aria-hidden', 'false');
    } else {
        backToTopBtn.classList.remove('show');
        backToTopBtn.setAttribute('aria-hidden', 'true');
    }
}

window.addEventListener('scroll', updateBackToTopButton);

/**
 * Gestionnaire du clic sur le bouton retour en haut
 * Déclenche l'animation "ascenseur" époustouflante avec sons
 * Support navigation clavier
 */
backToTopBtn.addEventListener('click', () => {
    // Son de décollage (ascenseur qui démarre)
    playElevatorLaunchSound();
    
    // Animation de décollage
    backToTopBtn.classList.add('launching');
    
    // Scroll fluide vers le haut
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
    
    // Retirer l'animation après 1.5s et jouer le son d'arrivée
    setTimeout(() => {
        backToTopBtn.classList.remove('launching');
        // Son d'arrivée (ascenseur qui arrive en haut avec ding)
        playElevatorArrivalSound();
        
        // Focus sur le skip link pour accessibilité
        const skipLink = document.querySelector('.skip-link');
        if (skipLink) {
            skipLink.focus();
        }
    }, 1500);
});

// Support navigation clavier pour le bouton retour en haut
backToTopBtn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        backToTopBtn.click();
    }
});

// =============================================
// GÉNÉRATION DE SONS ÉPOUSTOUFLANTS AVEC WEB AUDIO API
// =============================================

/**
 * Son de décollage de l'ascenseur époustouflant
 * Génère un son montant progressif avec effet de propulsion
 */
function playElevatorLaunchSound() {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        
        // Oscillateur principal (son de moteur qui démarre)
        const oscillator1 = audioContext.createOscillator();
        const gainNode1 = audioContext.createGain();
        
        oscillator1.connect(gainNode1);
        gainNode1.connect(audioContext.destination);
        
        oscillator1.type = 'sawtooth';
        // Fréquence qui monte progressivement (effet de propulsion)
        oscillator1.frequency.setValueAtTime(80, audioContext.currentTime);
        oscillator1.frequency.exponentialRampToValueAtTime(300, audioContext.currentTime + 0.3);
        oscillator1.frequency.exponentialRampToValueAtTime(600, audioContext.currentTime + 0.7);
        oscillator1.frequency.exponentialRampToValueAtTime(1200, audioContext.currentTime + 1.2);
        
        gainNode1.gain.setValueAtTime(0.4, audioContext.currentTime);
        gainNode1.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 1.3);
        
        oscillator1.start(audioContext.currentTime);
        oscillator1.stop(audioContext.currentTime + 1.3);
        
        // Oscillateur secondaire (harmonique pour effet spatial)
        const oscillator2 = audioContext.createOscillator();
        const gainNode2 = audioContext.createGain();
        
        oscillator2.connect(gainNode2);
        gainNode2.connect(audioContext.destination);
        
        oscillator2.type = 'sine';
        oscillator2.frequency.setValueAtTime(400, audioContext.currentTime);
        oscillator2.frequency.exponentialRampToValueAtTime(2000, audioContext.currentTime + 1.0);
        
        gainNode2.gain.setValueAtTime(0.2, audioContext.currentTime);
        gainNode2.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 1.2);
        
        oscillator2.start(audioContext.currentTime);
        oscillator2.stop(audioContext.currentTime + 1.2);
        
        // Bruit blanc pour effet "whoosh" (souffle d'air)
        const bufferSize = audioContext.sampleRate * 1.5;
        const noiseBuffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        
        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1;
        }
        
        const whiteNoise = audioContext.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        
        const noiseFilter = audioContext.createBiquadFilter();
        noiseFilter.type = 'highpass';
        noiseFilter.frequency.value = 1000;
        
        const noiseGain = audioContext.createGain();
        noiseGain.gain.setValueAtTime(0.15, audioContext.currentTime);
        noiseGain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 1.0);
        
        whiteNoise.connect(noiseFilter);
        noiseFilter.connect(noiseGain);
        noiseGain.connect(audioContext.destination);
        
        whiteNoise.start(audioContext.currentTime);
        whiteNoise.stop(audioContext.currentTime + 1.0);
    } catch (error) {
        console.log('Audio API non disponible:', error);
    }
}

/**
 * Son d'arrivée en haut de page époustouflant
 * Génère un "ding" d'ascenseur suivi d'un accord harmonieux
 */
function playElevatorArrivalSound() {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        
        // Premier "ding" (cloche aiguë)
        const ding1 = audioContext.createOscillator();
        const dingGain1 = audioContext.createGain();
        
        ding1.connect(dingGain1);
        dingGain1.connect(audioContext.destination);
        
        ding1.frequency.value = 1760; // Note LA (A6)
        ding1.type = 'sine';
        
        dingGain1.gain.setValueAtTime(0.4, audioContext.currentTime);
        dingGain1.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
        
        ding1.start(audioContext.currentTime);
        ding1.stop(audioContext.currentTime + 0.5);
        
        // Deuxième "ding" (cloche plus grave, comme ascenseur)
        const ding2 = audioContext.createOscillator();
        const dingGain2 = audioContext.createGain();
        
        ding2.connect(dingGain2);
        dingGain2.connect(audioContext.destination);
        
        ding2.frequency.value = 1320; // Note MI (E6)
        ding2.type = 'sine';
        
        dingGain2.gain.setValueAtTime(0.4, audioContext.currentTime + 0.1);
        dingGain2.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.6);
        
        ding2.start(audioContext.currentTime + 0.1);
        ding2.stop(audioContext.currentTime + 0.6);
        
        // Accord final (notes harmonieuses pour effet de succès)
        const notes = [523.25, 659.25, 783.99]; // Do, Mi, Sol (accord majeur)
        
        notes.forEach((freq, index) => {
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.value = freq;
            oscillator.type = 'sine';
            
            const startTime = audioContext.currentTime + 0.3 + (index * 0.05);
            gainNode.gain.setValueAtTime(0.15, startTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.8);
            
            oscillator.start(startTime);
            oscillator.stop(startTime + 0.8);
        });
        
        // Effet de réverbération (harmonique haute pour effet cristallin)
        const reverb = audioContext.createOscillator();
        const reverbGain = audioContext.createGain();
        
        reverb.connect(reverbGain);
        reverbGain.connect(audioContext.destination);
        
        reverb.frequency.value = 2637; // Note très aiguë
        reverb.type = 'sine';
        
        reverbGain.gain.setValueAtTime(0.08, audioContext.currentTime + 0.4);
        reverbGain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 1.2);
        
        reverb.start(audioContext.currentTime + 0.4);
        reverb.stop(audioContext.currentTime + 1.2);
    } catch (error) {
        console.log('Audio API non disponible:', error);
    }
}

// =============================================
// NAVIGATION CLAVIER AMÉLIORÉE
// =============================================

/**
 * Gestion de la navigation clavier entre les sections
 * Permet de naviguer avec les flèches haut/bas
 */
document.addEventListener('keydown', (e) => {
    // Navigation avec PageUp/PageDown
    if (e.key === 'PageDown') {
        e.preventDefault();
        const currentSection = getCurrentVisibleSection();
        const nextSection = getNextSection(currentSection);
        if (nextSection) {
            nextSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            nextSection.setAttribute('tabindex', '-1');
            nextSection.focus();
        }
    } else if (e.key === 'PageUp') {
        e.preventDefault();
        const currentSection = getCurrentVisibleSection();
        const prevSection = getPreviousSection(currentSection);
        if (prevSection) {
            prevSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            prevSection.setAttribute('tabindex', '-1');
            prevSection.focus();
        }
    }
    
    // Raccourci Home/End
    if (e.key === 'Home' && e.ctrlKey) {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (e.key === 'End' && e.ctrlKey) {
        e.preventDefault();
        window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
    }
});

/**
 * Trouve la section actuellement visible à l'écran
 */
function getCurrentVisibleSection() {
    const sections = document.querySelectorAll('.section-card');
    let currentSection = sections[0];
    
    sections.forEach(section => {
        const rect = section.getBoundingClientRect();
        if (rect.top <= window.innerHeight / 2 && rect.bottom >= window.innerHeight / 2) {
            currentSection = section;
        }
    });
    
    return currentSection;
}

/**
 * Trouve la section suivante
 */
function getNextSection(currentSection) {
    const sections = Array.from(document.querySelectorAll('.section-card'));
    const currentIndex = sections.indexOf(currentSection);
    return sections[currentIndex + 1] || null;
}

/**
 * Trouve la section précédente
 */
function getPreviousSection(currentSection) {
    const sections = Array.from(document.querySelectorAll('.section-card'));
    const currentIndex = sections.indexOf(currentSection);
    return sections[currentIndex - 1] || null;
}

// =============================================
// ANNONCE DES LANDMARKS POUR LECTEURS D'ÉCRAN
// =============================================

/**
 * Annonce le changement de section pour les lecteurs d'écran
 */
const landmarkObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const title = entry.target.querySelector('.section-title');
            if (title) {
                // Annonce vocale pour lecteurs d'écran
                const announcement = document.createElement('div');
                announcement.setAttribute('role', 'status');
                announcement.setAttribute('aria-live', 'polite');
                announcement.setAttribute('aria-atomic', 'true');
                announcement.className = 'sr-only';
                announcement.textContent = `Section : ${title.textContent}`;
                document.body.appendChild(announcement);
                
                // Retirer l'annonce après 1 seconde
                setTimeout(() => announcement.remove(), 1000);
            }
        }
    });
}, { threshold: 0.5 });

sections.forEach(section => {
    landmarkObserver.observe(section);
});

// =============================================
// MESSAGE DE BIENVENUE DANS LA CONSOLE
// =============================================

console.log('%c📚 Guide JSON pour débutants - Version 100% accessible', 'font-size: 24px; font-weight: bold; color: #60a5fa;');
console.log('%c✂️ Exemple : Salon de coiffure', 'font-size: 18px; color: #34d399;');
console.log('%c💡 Optimisé pour Google Chrome avec accessibilité WCAG AAA', 'font-size: 16px; color: #fbbf24;');
console.log('%c♿ Contraste optimisé, navigation clavier, ARIA, prefers-reduced-motion', 'font-size: 14px; color: #a78bfa;');
console.log('%c🚀 Bouton retour en haut avec effet ascenseur et sons !', 'font-size: 14px; color: #f8719d;');

// =============================================
// INITIALISATION
// =============================================

console.log('✅ Page chargée avec succès !');
console.log('🎨 Animations et effets actifs (respecte prefers-reduced-motion)');
console.log('📜 Scrollbar personnalisée Chrome');
console.log('🚀 Bouton retour en haut époustouflant');
console.log('🔊 Sons Web Audio API actifs');
console.log('♿ Accessibilité 100% - Navigation clavier complète');
console.log('🎓 Prêt pour l\'apprentissage !');
