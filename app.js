// app.js
// Données de l'application (simulation d'une base de données)
let patients = JSON.parse(localStorage.getItem('patients')) || [];
let medecins = JSON.parse(localStorage.getItem('medecins')) || [];
let rendezvous = JSON.parse(localStorage.getItem('rendezvous')) || [];

// Éléments DOM
const modal = document.getElementById('modal');
const modalTitle = document.getElementById('modal-title');
const modalMessage = document.getElementById('modal-message');
const modalConfirm = document.getElementById('modal-confirm');
const modalCancel = document.getElementById('modal-cancel');

// Initialisation de l'application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    loadInitialData();
    updateStats();
});

function initializeApp() {
    // Navigation
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const target = this.getAttribute('href').substring(1);
            showSection(target);

            // Mettre à jour la navigation active
            navLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
        });
    });

    // Fermer la modal
    document.querySelector('.close').addEventListener('click', closeModal);
    modalCancel.addEventListener('click', closeModal);

    // Fermer la modal en cliquant à l'extérieur
    window.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeModal();
        }
    });
}

function setupEventListeners() {
    // Formulaires
    document.getElementById('patientForm').addEventListener('submit', handlePatientSubmit);
    document.getElementById('medecinForm').addEventListener('submit', handleMedecinSubmit);
    document.getElementById('rendezvousForm').addEventListener('submit', handleRendezVousSubmit);
}

function loadInitialData() {
    // Charger les données initiales si nécessaire
    if (patients.length === 0) {
        // Données d'exemple
        patients = [
            {
                id: 1,
                nom: 'Dupont',
                prenom: 'Marie',
                email: 'marie.dupont@email.com',
                telephone: '0123456789',
                date_naissance: '1985-05-15',
                adresse: '123 Rue de Paris, 75001 Paris',
                numero_securite_sociale: '123456789012345'
            },
            {
                id: 2,
                nom: 'Martin',
                prenom: 'Pierre',
                email: 'pierre.martin@email.com',
                telephone: '0123456790',
                date_naissance: '1978-12-20',
                adresse: '456 Avenue des Champs, 75008 Paris',
                numero_securite_sociale: '234567890123456'
            }
        ];
        saveData('patients', patients);
    }

    if (medecins.length === 0) {
        medecins = [
            {
                id: 1,
                nom: 'Garcia',
                prenom: 'Jean',
                email: 'j.garcia@clinique.com',
                telephone: '0123456792',
                specialite: 'Cardiologie'
            },
            {
                id: 2,
                nom: 'Leclerc',
                prenom: 'Marie',
                email: 'm.leclerc@clinique.com',
                telephone: '0123456793',
                specialite: 'Pédiatrie'
            }
        ];
        saveData('medecins', medecins);
    }

    if (rendezvous.length === 0) {
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        rendezvous = [
            {
                id: 1,
                patient_id: 1,
                medecin_id: 1,
                date: today.toISOString().split('T')[0],
                heure: '09:00',
                motif: 'Consultation de routine - hypertension',
                statut: 'confirmé'
            },
            {
                id: 2,
                patient_id: 2,
                medecin_id: 2,
                date: tomorrow.toISOString().split('T')[0],
                heure: '14:30',
                motif: 'Vaccination annuelle',
                statut: 'planifié'
            }
        ];
        saveData('rendezvous', rendezvous);
    }

    // Mettre à jour les affichages
    displayPatients();
    displayMedecins();
    displayRendezVous();
    updateSelectOptions();
    updateCharts();
}

// Gestion des sections
function showSection(sectionId) {
    // Masquer toutes les sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });

    // Afficher la section demandée
    document.getElementById(sectionId).classList.add('active');

    // Mettre à jour les données si nécessaire
    if (sectionId === 'patients') {
        displayPatients();
    } else if (sectionId === 'medecins') {
        displayMedecins();
    } else if (sectionId === 'rendezvous') {
        displayRendezVous();
        updateSelectOptions();
    } else if (sectionId === 'statistiques') {
        updateCharts();
    }
}

// Gestion des formulaires Patients
function showPatientForm(patientId = null) {
    const form = document.getElementById('patient-form');
    const title = document.getElementById('patient-form-title');
    const formElement = document.getElementById('patientForm');

    if (patientId) {
        // Mode édition
        title.textContent = 'Modifier le Patient';
        const patient = patients.find(p => p.id === patientId);
        if (patient) {
            document.getElementById('patient-nom').value = patient.nom;
            document.getElementById('patient-prenom').value = patient.prenom;
            document.getElementById('patient-email').value = patient.email;
            document.getElementById('patient-telephone').value = patient.telephone || '';
            document.getElementById('patient-date-naissance').value = patient.date_naissance || '';
            document.getElementById('patient-nss').value = patient.numero_securite_sociale || '';
            document.getElementById('patient-adresse').value = patient.adresse || '';

            // Stocker l'ID du patient en cours d'édition
            formElement.dataset.editingId = patientId;
        }
    } else {
        // Mode création
        title.textContent = 'Nouveau Patient';
        formElement.reset();
        delete formElement.dataset.editingId;
    }

    form.style.display = 'block';
}

function hidePatientForm() {
    document.getElementById('patient-form').style.display = 'none';
}

function handlePatientSubmit(e) {
    e.preventDefault();

    const form = e.target;
    const isEditing = form.dataset.editingId;

    const patientData = {
        nom: document.getElementById('patient-nom').value,
        prenom: document.getElementById('patient-prenom').value,
        email: document.getElementById('patient-email').value,
        telephone: document.getElementById('patient-telephone').value,
        date_naissance: document.getElementById('patient-date-naissance').value,
        adresse: document.getElementById('patient-adresse').value,
        numero_securite_sociale: document.getElementById('patient-nss').value
    };

    if (isEditing) {
        // Mettre à jour le patient existant
        const patientIndex = patients.findIndex(p => p.id === parseInt(isEditing));
        if (patientIndex !== -1) {
            patients[patientIndex] = { ...patients[patientIndex], ...patientData };
        }
    } else {
        // Créer un nouveau patient
        const newId = patients.length > 0 ? Math.max(...patients.map(p => p.id)) + 1 : 1;
        patientData.id = newId;
        patients.push(patientData);
    }

    saveData('patients', patients);
    displayPatients();
    hidePatientForm();
    updateStats();
    updateSelectOptions();

    showNotification(isEditing ? 'Patient modifié avec succès' : 'Patient créé avec succès', 'success');
}

// Gestion des formulaires Médecins
function showMedecinForm(medecinId = null) {
    const form = document.getElementById('medecin-form');
    const title = document.getElementById('medecin-form-title');
    const formElement = document.getElementById('medecinForm');

    if (medecinId) {
        title.textContent = 'Modifier le Médecin';
        const medecin = medecins.find(m => m.id === medecinId);
        if (medecin) {
            document.getElementById('medecin-nom').value = medecin.nom;
            document.getElementById('medecin-prenom').value = medecin.prenom;
            document.getElementById('medecin-email').value = medecin.email;
            document.getElementById('medecin-telephone').value = medecin.telephone || '';
            document.getElementById('medecin-specialite').value = medecin.specialite;

            formElement.dataset.editingId = medecinId;
        }
    } else {
        title.textContent = 'Nouveau Médecin';
        formElement.reset();
        delete formElement.dataset.editingId;
    }

    form.style.display = 'block';
}

function hideMedecinForm() {
    document.getElementById('medecin-form').style.display = 'none';
}

function handleMedecinSubmit(e) {
    e.preventDefault();

    const form = e.target;
    const isEditing = form.dataset.editingId;

    const medecinData = {
        nom: document.getElementById('medecin-nom').value,
        prenom: document.getElementById('medecin-prenom').value,
        email: document.getElementById('medecin-email').value,
        telephone: document.getElementById('medecin-telephone').value,
        specialite: document.getElementById('medecin-specialite').value
    };

    if (isEditing) {
        const medecinIndex = medecins.findIndex(m => m.id === parseInt(isEditing));
        if (medecinIndex !== -1) {
            medecins[medecinIndex] = { ...medecins[medecinIndex], ...medecinData };
        }
    } else {
        const newId = medecins.length > 0 ? Math.max(...medecins.map(m => m.id)) + 1 : 1;
        medecinData.id = newId;
        medecins.push(medecinData);
    }

    saveData('medecins', medecins);
    displayMedecins();
    hideMedecinForm();
    updateStats();
    updateSelectOptions();

    showNotification(isEditing ? 'Médecin modifié avec succès' : 'Médecin créé avec succès', 'success');
}

// Gestion des formulaires Rendez-vous
function showRendezVousForm(rendezvousId = null) {
    const form = document.getElementById('rendezvous-form');
    const title = document.getElementById('rendezvous-form-title');
    const formElement = document.getElementById('rendezvousForm');

    updateSelectOptions();

    if (rendezvousId) {
        title.textContent = 'Modifier le Rendez-vous';
        const rdv = rendezvous.find(r => r.id === rendezvousId);
        if (rdv) {
            document.getElementById('rendezvous-patient').value = rdv.patient_id;
            document.getElementById('rendezvous-medecin').value = rdv.medecin_id;
            document.getElementById('rendezvous-date').value = rdv.date;
            document.getElementById('rendezvous-heure').value = rdv.heure;
            document.getElementById('rendezvous-motif').value = rdv.motif || '';

            formElement.dataset.editingId = rendezvousId;
        }
    } else {
        title.textContent = 'Nouveau Rendez-vous';
        formElement.reset();
        delete formElement.dataset.editingId;
    }

    form.style.display = 'block';
}

function hideRendezVousForm() {
    document.getElementById('rendezvous-form').style.display = 'none';
}

function handleRendezVousSubmit(e) {
    e.preventDefault();

    const form = e.target;
    const isEditing = form.dataset.editingId;

    const rendezvousData = {
        patient_id: parseInt(document.getElementById('rendezvous-patient').value),
        medecin_id: parseInt(document.getElementById('rendezvous-medecin').value),
        date: document.getElementById('rendezvous-date').value,
        heure: document.getElementById('rendezvous-heure').value,
        motif: document.getElementById('rendezvous-motif').value,
        statut: 'planifié'
    };

    if (isEditing) {
        const rdvIndex = rendezvous.findIndex(r => r.id === parseInt(isEditing));
        if (rdvIndex !== -1) {
            rendezvous[rdvIndex] = { ...rendezvous[rdvIndex], ...rendezvousData };
        }
    } else {
        const newId = rendezvous.length > 0 ? Math.max(...rendezvous.map(r => r.id)) + 1 : 1;
        rendezvousData.id = newId;
        rendezvous.push(rendezvousData);
    }

    saveData('rendezvous', rendezvous);
    displayRendezVous();
    hideRendezVousForm();
    updateStats();

    showNotification(isEditing ? 'Rendez-vous modifié avec succès' : 'Rendez-vous créé avec succès', 'success');
}

// Affichage des données
function displayPatients() {
    const tbody = document.getElementById('patients-table-body');
    const emptyState = document.getElementById('no-patients');

    if (patients.length === 0) {
        tbody.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }

    emptyState.style.display = 'none';

    tbody.innerHTML = patients.map(patient => `
        <tr>
            <td>${patient.nom}</td>
            <td>${patient.prenom}</td>
            <td>${patient.email}</td>
            <td>${patient.telephone || 'Non renseigné'}</td>
            <td>${patient.date_naissance ? formatDate(patient.date_naissance) : 'Non renseignée'}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-primary btn-sm" onclick="showPatientForm(${patient.id})">
                        <i class="fas fa-edit"></i> Modifier
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="confirmDelete('patient', ${patient.id})">
                        <i class="fas fa-trash"></i> Supprimer
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function displayMedecins() {
    const tbody = document.getElementById('medecins-table-body');
    const emptyState = document.getElementById('no-medecins');

    if (medecins.length === 0) {
        tbody.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }

    emptyState.style.display = 'none';

    tbody.innerHTML = medecins.map(medecin => `
        <tr>
            <td>${medecin.nom}</td>
            <td>${medecin.prenom}</td>
            <td>${medecin.email}</td>
            <td>${medecin.telephone || 'Non renseigné'}</td>
            <td>${medecin.specialite}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-primary btn-sm" onclick="showMedecinForm(${medecin.id})">
                        <i class="fas fa-edit"></i> Modifier
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="confirmDelete('medecin', ${medecin.id})">
                        <i class="fas fa-trash"></i> Supprimer
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function displayRendezVous() {
    const tbody = document.getElementById('rendezvous-table-body');
    const emptyState = document.getElementById('no-rendezvous');

    if (rendezvous.length === 0) {
        tbody.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }

    emptyState.style.display = 'none';

    tbody.innerHTML = rendezvous.map(rdv => {
        const patient = patients.find(p => p.id === rdv.patient_id);
        const medecin = medecins.find(m => m.id === rdv.medecin_id);
        const statutClass = getStatutClass(rdv.statut);

        return `
            <tr>
                <td>${formatDate(rdv.date)}</td>
                <td>${rdv.heure}</td>
                <td>${patient ? `${patient.prenom} ${patient.nom}` : 'Patient inconnu'}</td>
                <td>${medecin ? `Dr. ${medecin.prenom} ${medecin.nom}` : 'Médecin inconnu'}</td>
                <td>${rdv.motif || 'Non spécifié'}</td>
                <td><span class="status-badge ${statutClass}">${capitalizeFirst(rdv.statut)}</span></td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-primary btn-sm" onclick="showRendezVousForm(${rdv.id})">
                            <i class="fas fa-edit"></i> Modifier
                        </button>
                        <button class="btn btn-danger btn-sm" onclick="confirmDelete('rendezvous', ${rdv.id})">
                            <i class="fas fa-trash"></i> Supprimer
                        </button>
                        ${rdv.statut === 'planifié' ? `
                            <button class="btn btn-success btn-sm" onclick="updateRendezVousStatut(${rdv.id}, 'confirmé')">
                                <i class="fas fa-check"></i> Confirmer
                            </button>
                        ` : ''}
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

// Recherche et filtres
function searchPatients() {
    const searchTerm = document.getElementById('patient-search').value.toLowerCase();
    const filteredPatients = patients.filter(patient =>
        patient.nom.toLowerCase().includes(searchTerm) ||
        patient.prenom.toLowerCase().includes(searchTerm) ||
        patient.email.toLowerCase().includes(searchTerm)
    );

    const tbody = document.getElementById('patients-table-body');
    const emptyState = document.getElementById('no-patients');

    if (filteredPatients.length === 0) {
        tbody.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }

    emptyState.style.display = 'none';

    tbody.innerHTML = filteredPatients.map(patient => `
        <tr>
            <td>${patient.nom}</td>
            <td>${patient.prenom}</td>
            <td>${patient.email}</td>
            <td>${patient.telephone || 'Non renseigné'}</td>
            <td>${patient.date_naissance ? formatDate(patient.date_naissance) : 'Non renseignée'}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-primary btn-sm" onclick="showPatientForm(${patient.id})">
                        <i class="fas fa-edit"></i> Modifier
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="confirmDelete('patient', ${patient.id})">
                        <i class="fas fa-trash"></i> Supprimer
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function searchMedecins() {
    const searchTerm = document.getElementById('medecin-search').value.toLowerCase();
    const filteredMedecins = medecins.filter(medecin =>
        medecin.nom.toLowerCase().includes(searchTerm) ||
        medecin.prenom.toLowerCase().includes(searchTerm) ||
        medecin.email.toLowerCase().includes(searchTerm) ||
        medecin.specialite.toLowerCase().includes(searchTerm)
    );

    const tbody = document.getElementById('medecins-table-body');
    const emptyState = document.getElementById('no-medecins');

    if (filteredMedecins.length === 0) {
        tbody.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }

    emptyState.style.display = 'none';

    tbody.innerHTML = filteredMedecins.map(medecin => `
        <tr>
            <td>${medecin.nom}</td>
            <td>${medecin.prenom}</td>
            <td>${medecin.email}</td>
            <td>${medecin.telephone || 'Non renseigné'}</td>
            <td>${medecin.specialite}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-primary btn-sm" onclick="showMedecinForm(${medecin.id})">
                        <i class="fas fa-edit"></i> Modifier
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="confirmDelete('medecin', ${medecin.id})">
                        <i class="fas fa-trash"></i> Supprimer
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function filterRendezVous() {
    const filter = document.getElementById('rendezvous-filter').value;
    const today = new Date();
    let filteredRendezVous = [...rendezvous];

    if (filter === 'today') {
        const todayStr = today.toISOString().split('T')[0];
        filteredRendezVous = rendezvous.filter(rdv => rdv.date === todayStr);
    } else if (filter === 'week') {
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay());
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);

        filteredRendezVous = rendezvous.filter(rdv => {
            const rdvDate = new Date(rdv.date);
            return rdvDate >= startOfWeek && rdvDate <= endOfWeek;
        });
    } else if (filter === 'month') {
        const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);

        filteredRendezVous = rendezvous.filter(rdv => {
            const rdvDate = new Date(rdv.date);
            return rdvDate >= startOfMonth && rdvDate <= endOfMonth;
        });
    }

    const tbody = document.getElementById('rendezvous-table-body');
    const emptyState = document.getElementById('no-rendezvous');

    if (filteredRendezVous.length === 0) {
        tbody.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }

    emptyState.style.display = 'none';

    tbody.innerHTML = filteredRendezVous.map(rdv => {
        const patient = patients.find(p => p.id === rdv.patient_id);
        const medecin = medecins.find(m => m.id === rdv.medecin_id);
        const statutClass = getStatutClass(rdv.statut);

        return `
            <tr>
                <td>${formatDate(rdv.date)}</td>
                <td>${rdv.heure}</td>
                <td>${patient ? `${patient.prenom} ${patient.nom}` : 'Patient inconnu'}</td>
                <td>${medecin ? `Dr. ${medecin.prenom} ${medecin.nom}` : 'Médecin inconnu'}</td>
                <td>${rdv.motif || 'Non spécifié'}</td>
                <td><span class="status-badge ${statutClass}">${capitalizeFirst(rdv.statut)}</span></td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-primary btn-sm" onclick="showRendezVousForm(${rdv.id})">
                            <i class="fas fa-edit"></i> Modifier
                        </button>
                        <button class="btn btn-danger btn-sm" onclick="confirmDelete('rendezvous', ${rdv.id})">
                            <i class="fas fa-trash"></i> Supprimer
                        </button>
                        ${rdv.statut === 'planifié' ? `
                            <button class="btn btn-success btn-sm" onclick="updateRendezVousStatut(${rdv.id}, 'confirmé')">
                                <i class="fas fa-check"></i> Confirmer
                            </button>
                        ` : ''}
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

// Gestion des suppressions
function confirmDelete(type, id) {
    let message = '';

    switch(type) {
        case 'patient':
            const patient = patients.find(p => p.id === id);
            message = `Êtes-vous sûr de vouloir supprimer le patient ${patient.prenom} ${patient.nom} ?`;
            break;
        case 'medecin':
            const medecin = medecins.find(m => m.id === id);
            message = `Êtes-vous sûr de vouloir supprimer le médecin Dr. ${medecin.prenom} ${medecin.nom} ?`;
            break;
        case 'rendezvous':
            const rdv = rendezvous.find(r => r.id === id);
            const rdvPatient = patients.find(p => p.id === rdv.patient_id);
            message = `Êtes-vous sûr de vouloir supprimer le rendez-vous du ${formatDate(rdv.date)} à ${rdv.heure} avec ${rdvPatient ? rdvPatient.prenom + ' ' + rdvPatient.nom : 'le patient'} ?`;
            break;
    }

    modalTitle.textContent = 'Confirmation de suppression';
    modalMessage.textContent = message;

    modalConfirm.onclick = function() {
        deleteItem(type, id);
        closeModal();
    };

    modal.style.display = 'block';
}

function deleteItem(type, id) {
    switch(type) {
        case 'patient':
            patients = patients.filter(p => p.id !== id);
            // Supprimer aussi les rendez-vous associés
            rendezvous = rendezvous.filter(r => r.patient_id !== id);
            saveData('patients', patients);
            saveData('rendezvous', rendezvous);
            displayPatients();
            displayRendezVous();
            break;
        case 'medecin':
            medecins = medecins.filter(m => m.id !== id);
            // Supprimer aussi les rendez-vous associés
            rendezvous = rendezvous.filter(r => r.medecin_id !== id);
            saveData('medecins', medecins);
            saveData('rendezvous', rendezvous);
            displayMedecins();
            displayRendezVous();
            break;
        case 'rendezvous':
            rendezvous = rendezvous.filter(r => r.id !== id);
            saveData('rendezvous', rendezvous);
            displayRendezVous();
            break;
    }

    updateStats();
    updateSelectOptions();
    showNotification('Élément supprimé avec succès', 'success');
}

function updateRendezVousStatut(id, newStatut) {
    const rdvIndex = rendezvous.findIndex(r => r.id === id);
    if (rdvIndex !== -1) {
        rendezvous[rdvIndex].statut = newStatut;
        saveData('rendezvous', rendezvous);
        displayRendezVous();
        updateStats();
        showNotification('Statut du rendez-vous mis à jour', 'success');
    }
}

// Mise à jour des sélecteurs
function updateSelectOptions() {
    // Mettre à jour le sélecteur des patients
    const patientSelect = document.getElementById('rendezvous-patient');
    patientSelect.innerHTML = '<option value="">Choisir un patient</option>' +
        patients.map(patient =>
            `<option value="${patient.id}">${patient.prenom} ${patient.nom}</option>`
        ).join('');

    // Mettre à jour le sélecteur des médecins
    const medecinSelect = document.getElementById('rendezvous-medecin');
    medecinSelect.innerHTML = '<option value="">Choisir un médecin</option>' +
        medecins.map(medecin =>
            `<option value="${medecin.id}">Dr. ${medecin.prenom} ${medecin.nom} - ${medecin.specialite}</option>`
        ).join('');
}

// Statistiques et graphiques
function updateStats() {
    document.getElementById('stat-patients').textContent = patients.length;
    document.getElementById('stat-medecins').textContent = medecins.length;
    document.getElementById('stat-rendezvous').textContent = rendezvous.length;
}

function updateCharts() {
    updateAgeChart();
    updateSpecialiteChart();
    updateStatutChart();
    updateMonthlyChart();
}

function updateAgeChart() {
    const ctx = document.getElementById('ageChart').getContext('2d');

    // Calcul des tranches d'âge
    const ageRanges = {
        '0-18': 0,
        '19-30': 0,
        '31-50': 0,
        '51-70': 0,
        '71+': 0
    };

    patients.forEach(patient => {
        if (patient.date_naissance) {
            const birthDate = new Date(patient.date_naissance);
            const age = new Date().getFullYear() - birthDate.getFullYear();

            if (age <= 18) ageRanges['0-18']++;
            else if (age <= 30) ageRanges['19-30']++;
            else if (age <= 50) ageRanges['31-50']++;
            else if (age <= 70) ageRanges['51-70']++;
            else ageRanges['71+']++;
        }
    });

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: Object.keys(ageRanges),
            datasets: [{
                label: 'Nombre de patients',
                data: Object.values(ageRanges),
                backgroundColor: [
                    '#3498db', '#2ecc71', '#f39c12', '#e74c3c', '#9b59b6'
                ]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

function updateSpecialiteChart() {
    const ctx = document.getElementById('specialiteChart').getContext('2d');

    const specialites = {};
    medecins.forEach(medecin => {
        specialites[medecin.specialite] = (specialites[medecin.specialite] || 0) + 1;
    });

    new Chart(ctx, {
        type: 'pie',
        data: {
            labels: Object.keys(specialites),
            datasets: [{
                data: Object.values(specialites),
                backgroundColor: [
                    '#3498db', '#2ecc71', '#f39c12', '#e74c3c', '#9b59b6',
                    '#1abc9c', '#34495e', '#d35400', '#c0392b', '#8e44ad'
                ]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}

function updateStatutChart() {
    const ctx = document.getElementById('statutChart').getContext('2d');

    const statuts = {
        'planifié': 0,
        'confirmé': 0,
        'annulé': 0,
        'terminé': 0
    };

    rendezvous.forEach(rdv => {
        statuts[rdv.statut] = (statuts[rdv.statut] || 0) + 1;
    });

    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(statuts).map(s => capitalizeFirst(s)),
            datasets: [{
                data: Object.values(statuts),
                backgroundColor: [
                    '#3498db', '#2ecc71', '#e74c3c', '#f39c12'
                ]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}

function updateMonthlyChart() {
    const ctx = document.getElementById('monthlyChart').getContext('2d');

    const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
    const currentYear = new Date().getFullYear();
    const monthlyData = new Array(12).fill(0);

    rendezvous.forEach(rdv => {
        const rdvDate = new Date(rdv.date);
        if (rdvDate.getFullYear() === currentYear) {
            monthlyData[rdvDate.getMonth()]++;
        }
    });

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: months,
            datasets: [{
                label: 'Rendez-vous',
                data: monthlyData,
                borderColor: '#3498db',
                backgroundColor: 'rgba(52, 152, 219, 0.1)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}

// Utilitaires
function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR');
}

function getStatutClass(statut) {
    switch(statut) {
        case 'planifié': return 'status-planned';
        case 'confirmé': return 'status-confirmed';
        case 'annulé': return 'status-cancelled';
        case 'terminé': return 'status-completed';
        default: return 'status-planned';
    }
}

function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function closeModal() {
    modal.style.display = 'none';
}

function showNotification(message, type = 'info') {
    // Créer une notification toast
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${type === 'success' ? 'check' : 'info'}"></i>
            <span>${message}</span>
        </div>
    `;

    // Styles pour la notification
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#2ecc71' : '#3498db'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        z-index: 3000;
        animation: slideInRight 0.3s ease;
    `;

    document.body.appendChild(notification);

    // Supprimer après 3 secondes
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Ajouter les animations CSS pour les notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }

    @keyframes slideOutRight {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);