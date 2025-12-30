// Global state
let jsonData = null;
let currentEditTarget = null;

// DOM Elements
const fileInput = document.getElementById('fileInput');
const uploadBtn = document.getElementById('uploadBtn');
const downloadBtn = document.getElementById('downloadBtn');
const emptyState = document.getElementById('emptyState');
const mainContent = document.getElementById('mainContent');
const editModal = document.getElementById('editModal');
const modalTitle = document.getElementById('modalTitle');
const modalBody = document.getElementById('modalBody');
const closeModal = document.getElementById('closeModal');
const cancelBtn = document.getElementById('cancelBtn');
const saveBtn = document.getElementById('saveBtn');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
});

// Event Listeners
function setupEventListeners() {
    uploadBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', handleFileUpload);
    downloadBtn.addEventListener('click', handleFileDownload);
    closeModal.addEventListener('click', hideModal);
    cancelBtn.addEventListener('click', hideModal);
    saveBtn.addEventListener('click', handleSave);

    // Tab navigation
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            switchTab(e.target.dataset.tab);
        });
    });

    // Add buttons
    document.getElementById('addDegreeBtn').addEventListener('click', () => showAddModal('degree'));
    document.getElementById('addMasterBtn').addEventListener('click', () => showAddModal('master'));
    document.getElementById('addDegreeFamilyBtn').addEventListener('click', () => showAddModal('degreeFamily'));
    document.getElementById('addMasterCategoryBtn').addEventListener('click', () => showAddModal('masterCategory'));

    // Close modal on outside click
    editModal.addEventListener('click', (e) => {
        if (e.target === editModal) hideModal();
    });
}

// File Upload
function handleFileUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            jsonData = JSON.parse(e.target.result);
            showMainContent();
            renderAllSections();
            downloadBtn.disabled = false;
        } catch (error) {
            alert('Error al leer el archivo JSON. Por favor, verifica que sea un archivo JSON válido.');
            console.error('JSON parse error:', error);
        }
    };
    reader.readAsText(file);
}

// File Download (minified for optimal transport)
function handleFileDownload() {
    if (!jsonData) return;

    const dataStr = JSON.stringify(jsonData);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'info.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// UI Functions
function showMainContent() {
    emptyState.style.display = 'none';
    mainContent.style.display = 'block';
}

function switchTab(tabId) {
    // Update buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tabId);
    });

    // Update panes
    document.querySelectorAll('.tab-pane').forEach(pane => {
        pane.classList.toggle('active', pane.id === `tab-${tabId}`);
    });
}

function showModal() {
    editModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function hideModal() {
    editModal.classList.remove('active');
    document.body.style.overflow = 'auto';
    currentEditTarget = null;
}

// Render Functions
function renderAllSections() {
    renderDegrees();
    renderMasters();
    renderDegreeFamilies();
    renderMasterCategories();
    renderMatrix();
}

function renderDegrees() {
    const grid = document.getElementById('degreesGrid');
    grid.innerHTML = '';

    if (!jsonData.degrees) {
        jsonData.degrees = {};
    }

    Object.entries(jsonData.degrees).forEach(([id, degree]) => {
        const card = createDegreeCard(id, degree);
        grid.appendChild(card);
    });
}

function createDegreeCard(id, degree) {
    const card = document.createElement('div');
    card.className = 'card';

    const familyName = jsonData.degree_families?.[degree.family]?.es || degree.family;

    card.innerHTML = `
        <div class="card-header">
            <div>
                <div class="card-title">${degree.es?.name || 'Sin nombre'}</div>
                <div class="card-id">${id}</div>
            </div>
            <div class="card-actions">
                <button class="icon-btn reorder" onclick="moveDegreeUp('${id}')" title="Mover arriba">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="18 15 12 9 6 15"></polyline>
                    </svg>
                </button>
                <button class="icon-btn reorder" onclick="moveDegreeDown('${id}')" title="Mover abajo">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="6 9 12 15 18 9"></polyline>
                    </svg>
                </button>
                <button class="icon-btn edit" onclick="editDegree('${id}')">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                    </svg>
                </button>
                <button class="icon-btn delete" onclick="deleteDegree('${id}')">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                </button>
            </div>
        </div>
        <div class="card-content">
            <div class="card-field">
                <div class="card-field-label">Familia</div>
                <div class="card-field-value">
                    <span class="badge badge-primary">${familyName}</span>
                </div>
            </div>
            <div class="card-field">
                <div class="card-field-label">Nombre (EN)</div>
                <div class="card-field-value">${degree.en?.name || 'N/A'}</div>
            </div>
            <div class="card-field">
                <div class="card-field-label">URL (ES)</div>
                <div class="card-field-value" style="word-break: break-all;">${degree.es?.url || 'N/A'}</div>
            </div>
            <div class="card-field" style="margin-top: 0.5rem;">
                <button class="btn btn-secondary" style="width: 100%; font-size: 0.8125rem;" onclick="editDegreeAccess('${id}')">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 1rem; height: 1rem;">
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                        <circle cx="9" cy="7" r="4"></circle>
                        <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                        <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                    </svg>
                    Editar másteres accesibles
                </button>
            </div>
        </div>
    `;

    return card;
}

function renderMasters() {
    const grid = document.getElementById('mastersGrid');
    grid.innerHTML = '';

    if (!jsonData.masters) {
        jsonData.masters = {};
    }

    Object.entries(jsonData.masters).forEach(([id, master]) => {
        const card = createMasterCard(id, master);
        grid.appendChild(card);
    });
}

function createMasterCard(id, master) {
    const card = document.createElement('div');
    card.className = 'card';

    const categoryName = jsonData.master_categories?.[master.category]?.es || master.category;
    const languageBadges = master.languages?.map(lang => {
        const badges = { 'es': 'Español', 'en': 'Inglés', 'bi': 'Bilingüe' };
        return `<span class="badge badge-secondary">${badges[lang] || lang}</span>`;
    }).join(' ') || '';

    card.innerHTML = `
        <div class="card-header">
            <div>
                <div class="card-title">${master.name?.es || 'Sin nombre'}</div>
                <div class="card-id">${id}</div>
            </div>
            <div class="card-actions">
                <button class="icon-btn reorder" onclick="moveMasterUp('${id}')" title="Mover arriba">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="18 15 12 9 6 15"></polyline>
                    </svg>
                </button>
                <button class="icon-btn reorder" onclick="moveMasterDown('${id}')" title="Mover abajo">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="6 9 12 15 18 9"></polyline>
                    </svg>
                </button>
                <button class="icon-btn edit" onclick="editMaster('${id}')">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                    </svg>
                </button>
                <button class="icon-btn delete" onclick="deleteMaster('${id}')">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                </button>
            </div>
        </div>
        <div class="card-content">
            <div class="card-field">
                <div class="card-field-label">Categoría</div>
                <div class="card-field-value">
                    <span class="badge badge-primary">${categoryName}</span>
                </div>
            </div>
            <div class="card-field">
                <div class="card-field-label">Idiomas</div>
                <div class="card-field-value">${languageBadges || 'N/A'}</div>
            </div>
            <div class="card-field">
                <div class="card-field-label">Nombre (EN)</div>
                <div class="card-field-value">${master.name?.en || 'N/A'}</div>
            </div>
            <div class="card-field" style="margin-top: 0.5rem;">
                <button class="btn btn-secondary" style="width: 100%; font-size: 0.8125rem;" onclick="editMasterAccess('${id}')">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 1rem; height: 1rem;">
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                        <circle cx="9" cy="7" r="4"></circle>
                        <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                        <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                    </svg>
                    Editar grados de acceso
                </button>
            </div>
        </div>
    `;

    return card;
}

function renderDegreeFamilies() {
    const grid = document.getElementById('degreeFamiliesGrid');
    grid.innerHTML = '';

    if (!jsonData.degree_families) {
        jsonData.degree_families = {};
    }

    Object.entries(jsonData.degree_families).forEach(([id, family]) => {
        const card = createSimpleCard(id, family, 'degreeFamily');
        grid.appendChild(card);
    });
}

function renderMasterCategories() {
    const grid = document.getElementById('masterCategoriesGrid');
    grid.innerHTML = '';

    if (!jsonData.master_categories) {
        jsonData.master_categories = {};
    }

    Object.entries(jsonData.master_categories).forEach(([id, category]) => {
        const card = createSimpleCard(id, category, 'masterCategory');
        grid.appendChild(card);
    });
}

function createSimpleCard(id, data, type) {
    const card = document.createElement('div');
    card.className = 'card';

    const editFunc = type === 'degreeFamily' ? 'editDegreeFamily' : 'editMasterCategory';
    const deleteFunc = type === 'degreeFamily' ? 'deleteDegreeFamily' : 'deleteMasterCategory';
    const moveUpFunc = type === 'degreeFamily' ? 'moveDegreeFamilyUp' : 'moveMasterCategoryUp';
    const moveDownFunc = type === 'degreeFamily' ? 'moveDegreeFamilyDown' : 'moveMasterCategoryDown';

    card.innerHTML = `
        <div class="card-header">
            <div>
                <div class="card-title">${data.es || 'Sin nombre'}</div>
                <div class="card-id">${id}</div>
            </div>
            <div class="card-actions">
                <button class="icon-btn reorder" onclick="${moveUpFunc}('${id}')" title="Mover arriba">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="18 15 12 9 6 15"></polyline>
                    </svg>
                </button>
                <button class="icon-btn reorder" onclick="${moveDownFunc}('${id}')" title="Mover abajo">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="6 9 12 15 18 9"></polyline>
                    </svg>
                </button>
                <button class="icon-btn edit" onclick="${editFunc}('${id}')">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                    </svg>
                </button>
                <button class="icon-btn delete" onclick="${deleteFunc}('${id}')">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                </button>
            </div>
        </div>
        <div class="card-content">
            <div class="card-field">
                <div class="card-field-label">Nombre (EN)</div>
                <div class="card-field-value">${data.en || 'N/A'}</div>
            </div>
        </div>
    `;

    return card;
}

function renderMatrix() {
    const container = document.getElementById('matrixContent');
    container.innerHTML = '';

    if (!jsonData.matrix) {
        jsonData.matrix = {};
    }

    Object.entries(jsonData.matrix).forEach(([degreeId, accesses]) => {
        const degreeName = jsonData.degrees?.[degreeId]?.es?.name || degreeId;

        const section = document.createElement('div');
        section.className = 'matrix-table';

        section.innerHTML = `
            <h3>${degreeName}</h3>
            <div class="matrix-grid" id="matrix-${degreeId}"></div>
        `;

        container.appendChild(section);

        const grid = section.querySelector(`#matrix-${degreeId}`);
        accesses.forEach(access => {
            const masterName = jsonData.masters?.[access.master]?.name?.es || access.master;
            const chip = document.createElement('div');
            chip.className = 'matrix-chip';

            const accessBadge = access.access === 'DIRECT'
                ? '<span class="badge badge-success">Directo</span>'
                : '<span class="badge badge-warning">Complementos</span>';

            chip.innerHTML = `
                <span>${masterName}</span>
                ${accessBadge}
            `;
            grid.appendChild(chip);
        });
    });
}

// CRUD Operations - Degrees
function editDegree(id) {
    const degree = jsonData.degrees[id];
    currentEditTarget = { type: 'degree', id, data: degree };

    modalTitle.textContent = 'Editar Grado';
    modalBody.innerHTML = `
        <div class="form-group">
            <label class="form-label">ID <span class="required">*</span></label>
            <input type="text" class="form-input" id="edit-id" value="${id}" readonly>
        </div>
        <div class="form-group">
            <label class="form-label">Familia <span class="required">*</span></label>
            <select class="form-select" id="edit-family">
                ${Object.entries(jsonData.degree_families || {}).map(([fId, fam]) =>
        `<option value="${fId}" ${degree.family === fId ? 'selected' : ''}>${fam.es}</option>`
    ).join('')}
            </select>
        </div>
        <div class="language-fields">
            <div class="language-section">
                <div class="language-title">🇪🇸 Español</div>
                <div class="form-group">
                    <label class="form-label">Nombre</label>
                    <input type="text" class="form-input" id="edit-name-es" value="${degree.es?.name || ''}">
                </div>
                <div class="form-group">
                    <label class="form-label">URL</label>
                    <input type="url" class="form-input" id="edit-url-es" value="${degree.es?.url || ''}">
                </div>
            </div>
            <div class="language-section">
                <div class="language-title">🇬🇧 English</div>
                <div class="form-group">
                    <label class="form-label">Name</label>
                    <input type="text" class="form-input" id="edit-name-en" value="${degree.en?.name || ''}">
                </div>
                <div class="form-group">
                    <label class="form-label">URL</label>
                    <input type="url" class="form-input" id="edit-url-en" value="${degree.en?.url || ''}">
                </div>
            </div>
        </div>
    `;

    showModal();
}

function deleteDegree(id) {
    if (confirm(`¿Estás seguro de eliminar el grado "${jsonData.degrees[id].es?.name}"?`)) {
        delete jsonData.degrees[id];

        // Also remove from matrix
        if (jsonData.matrix?.[id]) {
            delete jsonData.matrix[id];
        }

        renderDegrees();
        renderMatrix();
    }
}

function showAddModal(type) {
    currentEditTarget = { type, id: null, data: null };

    const titles = {
        degree: 'Añadir Grado',
        master: 'Añadir Máster',
        degreeFamily: 'Añadir Familia de Grado',
        masterCategory: 'Añadir Categoría de Máster'
    };

    modalTitle.textContent = titles[type];

    if (type === 'degree') {
        modalBody.innerHTML = `
            <div class="form-group">
                <label class="form-label">ID <span class="required">*</span></label>
                <input type="text" class="form-input" id="edit-id" placeholder="ej: nuevo-grado">
                <div class="form-help">Identificador único sin espacios (usa guiones)</div>
            </div>
            <div class="form-group">
                <label class="form-label">Familia <span class="required">*</span></label>
                <select class="form-select" id="edit-family">
                    ${Object.entries(jsonData.degree_families || {}).map(([fId, fam]) =>
            `<option value="${fId}">${fam.es}</option>`
        ).join('')}
                </select>
            </div>
            <div class="language-fields">
                <div class="language-section">
                    <div class="language-title">🇪🇸 Español</div>
                    <div class="form-group">
                        <label class="form-label">Nombre</label>
                        <input type="text" class="form-input" id="edit-name-es">
                    </div>
                    <div class="form-group">
                        <label class="form-label">URL</label>
                        <input type="url" class="form-input" id="edit-url-es">
                    </div>
                </div>
                <div class="language-section">
                    <div class="language-title">🇬🇧 English</div>
                    <div class="form-group">
                        <label class="form-label">Name</label>
                        <input type="text" class="form-input" id="edit-name-en">
                    </div>
                    <div class="form-group">
                        <label class="form-label">URL</label>
                        <input type="url" class="form-input" id="edit-url-en">
                    </div>
                </div>
            </div>
        `;
    } else if (type === 'master') {
        modalBody.innerHTML = `
            <div class="form-group">
                <label class="form-label">ID <span class="required">*</span></label>
                <input type="text" class="form-input" id="edit-id" placeholder="ej: nuevo-master">
                <div class="form-help">Identificador único sin espacios (usa guiones)</div>
            </div>
            <div class="form-group">
                <label class="form-label">Categoría <span class="required">*</span></label>
                <select class="form-select" id="edit-category">
                    ${Object.entries(jsonData.master_categories || {}).map(([cId, cat]) =>
            `<option value="${cId}">${cat.es}</option>`
        ).join('')}
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">Idiomas <span class="required">*</span></label>
                <div style="display: flex; gap: 1rem; margin-top: 0.5rem;">
                    <label style="display: flex; align-items: center; gap: 0.5rem;">
                        <input type="checkbox" value="es" class="language-checkbox"> Español
                    </label>
                    <label style="display: flex; align-items: center; gap: 0.5rem;">
                        <input type="checkbox" value="en" class="language-checkbox"> Inglés
                    </label>
                    <label style="display: flex; align-items: center; gap: 0.5rem;">
                        <input type="checkbox" value="bi" class="language-checkbox"> Bilingüe
                    </label>
                </div>
            </div>
            <div class="language-fields">
                <div class="language-section">
                    <div class="language-title">🇪🇸 Español</div>
                    <div class="form-group">
                        <label class="form-label">Nombre</label>
                        <input type="text" class="form-input" id="edit-name-es">
                    </div>
                    <div class="form-group">
                        <label class="form-label">URL</label>
                        <input type="url" class="form-input" id="edit-url-es">
                    </div>
                </div>
                <div class="language-section">
                    <div class="language-title">🇬🇧 English</div>
                    <div class="form-group">
                        <label class="form-label">Name</label>
                        <input type="text" class="form-input" id="edit-name-en">
                    </div>
                    <div class="form-group">
                        <label class="form-label">URL</label>
                        <input type="url" class="form-input" id="edit-url-en">
                    </div>
                </div>
            </div>
        `;
    } else if (type === 'degreeFamily' || type === 'masterCategory') {
        modalBody.innerHTML = `
            <div class="form-group">
                <label class="form-label">ID <span class="required">*</span></label>
                <input type="text" class="form-input" id="edit-id" placeholder="ej: nueva-categoria">
                <div class="form-help">Identificador único sin espacios (usa guiones)</div>
            </div>
            <div class="form-group">
                <label class="form-label">Nombre (Español) <span class="required">*</span></label>
                <input type="text" class="form-input" id="edit-name-es">
            </div>
            <div class="form-group">
                <label class="form-label">Name (English) <span class="required">*</span></label>
                <input type="text" class="form-input" id="edit-name-en">
            </div>
        `;
    }

    showModal();
}

// CRUD Operations - Masters
function editMaster(id) {
    const master = jsonData.masters[id];
    currentEditTarget = { type: 'master', id, data: master };

    modalTitle.textContent = 'Editar Máster';
    modalBody.innerHTML = `
        <div class="form-group">
            <label class="form-label">ID <span class="required">*</span></label>
            <input type="text" class="form-input" id="edit-id" value="${id}" readonly>
        </div>
        <div class="form-group">
            <label class="form-label">Categoría <span class="required">*</span></label>
            <select class="form-select" id="edit-category">
                ${Object.entries(jsonData.master_categories || {}).map(([cId, cat]) =>
        `<option value="${cId}" ${master.category === cId ? 'selected' : ''}>${cat.es}</option>`
    ).join('')}
            </select>
        </div>
        <div class="form-group">
            <label class="form-label">Idiomas <span class="required">*</span></label>
            <div style="display: flex; gap: 1rem; margin-top: 0.5rem;">
                <label style="display: flex; align-items: center; gap: 0.5rem;">
                    <input type="checkbox" value="es" class="language-checkbox" ${master.languages?.includes('es') ? 'checked' : ''}> Español
                </label>
                <label style="display: flex; align-items: center; gap: 0.5rem;">
                    <input type="checkbox" value="en" class="language-checkbox" ${master.languages?.includes('en') ? 'checked' : ''}> Inglés
                </label>
                <label style="display: flex; align-items: center; gap: 0.5rem;">
                    <input type="checkbox" value="bi" class="language-checkbox" ${master.languages?.includes('bi') ? 'checked' : ''}> Bilingüe
                </label>
            </div>
        </div>
        <div class="language-fields">
            <div class="language-section">
                <div class="language-title">🇪🇸 Español</div>
                <div class="form-group">
                    <label class="form-label">Nombre</label>
                    <input type="text" class="form-input" id="edit-name-es" value="${master.name?.es || ''}">
                </div>
                <div class="form-group">
                    <label class="form-label">URL</label>
                    <input type="url" class="form-input" id="edit-url-es" value="${master.url?.es || ''}">
                </div>
            </div>
            <div class="language-section">
                <div class="language-title">🇬🇧 English</div>
                <div class="form-group">
                    <label class="form-label">Name</label>
                    <input type="text" class="form-input" id="edit-name-en" value="${master.name?.en || ''}">
                </div>
                <div class="form-group">
                    <label class="form-label">URL</label>
                    <input type="url" class="form-input" id="edit-url-en" value="${master.url?.en || ''}">
                </div>
            </div>
        </div>
    `;

    showModal();
}

function deleteMaster(id) {
    if (confirm(`¿Estás seguro de eliminar el máster "${jsonData.masters[id].name?.es}"?`)) {
        delete jsonData.masters[id];

        // Also remove from matrix
        if (jsonData.matrix) {
            Object.values(jsonData.matrix).forEach(accesses => {
                const index = accesses.findIndex(a => a.master === id);
                if (index !== -1) {
                    accesses.splice(index, 1);
                }
            });
        }

        renderMasters();
        renderMatrix();
    }
}

// CRUD Operations - Degree Families
function editDegreeFamily(id) {
    const family = jsonData.degree_families[id];
    currentEditTarget = { type: 'degreeFamily', id, data: family };

    modalTitle.textContent = 'Editar Familia de Grado';
    modalBody.innerHTML = `
        <div class="form-group">
            <label class="form-label">ID <span class="required">*</span></label>
            <input type="text" class="form-input" id="edit-id" value="${id}" readonly>
        </div>
        <div class="form-group">
            <label class="form-label">Nombre (Español) <span class="required">*</span></label>
            <input type="text" class="form-input" id="edit-name-es" value="${family.es || ''}">
        </div>
        <div class="form-group">
            <label class="form-label">Name (English) <span class="required">*</span></label>
            <input type="text" class="form-input" id="edit-name-en" value="${family.en || ''}">
        </div>
    `;

    showModal();
}

function deleteDegreeFamily(id) {
    if (confirm(`¿Estás seguro de eliminar la familia "${jsonData.degree_families[id].es}"?`)) {
        delete jsonData.degree_families[id];
        renderDegreeFamilies();
    }
}

// CRUD Operations - Master Categories
function editMasterCategory(id) {
    const category = jsonData.master_categories[id];
    currentEditTarget = { type: 'masterCategory', id, data: category };

    modalTitle.textContent = 'Editar Categoría de Máster';
    modalBody.innerHTML = `
        <div class="form-group">
            <label class="form-label">ID <span class="required">*</span></label>
            <input type="text" class="form-input" id="edit-id" value="${id}" readonly>
        </div>
        <div class="form-group">
            <label class="form-label">Nombre (Español) <span class="required">*</span></label>
            <input type="text" class="form-input" id="edit-name-es" value="${category.es || ''}">
        </div>
        <div class="form-group">
            <label class="form-label">Name (English) <span class="required">*</span></label>
            <input type="text" class="form-input" id="edit-name-en" value="${category.en || ''}">
        </div>
    `;

    showModal();
}

function deleteMasterCategory(id) {
    if (confirm(`¿Estás seguro de eliminar la categoría "${jsonData.master_categories[id].es}"?`)) {
        delete jsonData.master_categories[id];
        renderMasterCategories();
    }
}

// Save Handler
function handleSave() {
    if (!currentEditTarget) return;

    const { type, id } = currentEditTarget;

    if (type === 'degree') {
        saveDegree(id);
    } else if (type === 'master') {
        saveMaster(id);
    } else if (type === 'degreeFamily') {
        saveDegreeFamily(id);
    } else if (type === 'masterCategory') {
        saveMasterCategory(id);
    } else if (type === 'degreeAccess' || type === 'masterAccess') {
        saveAccessMatrix();
    }

    hideModal();
}

function saveDegree(oldId) {
    const newId = document.getElementById('edit-id').value.trim();
    const family = document.getElementById('edit-family').value;
    const nameEs = document.getElementById('edit-name-es').value.trim();
    const urlEs = document.getElementById('edit-url-es').value.trim();
    const nameEn = document.getElementById('edit-name-en').value.trim();
    const urlEn = document.getElementById('edit-url-en').value.trim();

    if (!newId || !family) {
        alert('Por favor, completa los campos requeridos (ID y Familia)');
        return;
    }

    const newDegree = {
        family,
        es: { name: nameEs, url: urlEs },
        en: { name: nameEn, url: urlEn }
    };

    // If ID changed, delete old and create new
    if (oldId && oldId !== newId) {
        delete jsonData.degrees[oldId];
        // Update matrix
        if (jsonData.matrix?.[oldId]) {
            jsonData.matrix[newId] = jsonData.matrix[oldId];
            delete jsonData.matrix[oldId];
        }
    }

    jsonData.degrees[newId] = newDegree;
    renderDegrees();
    renderMatrix();
}

function saveMaster(oldId) {
    const newId = document.getElementById('edit-id').value.trim();
    const category = document.getElementById('edit-category').value;
    const nameEs = document.getElementById('edit-name-es').value.trim();
    const urlEs = document.getElementById('edit-url-es').value.trim();
    const nameEn = document.getElementById('edit-name-en').value.trim();
    const urlEn = document.getElementById('edit-url-en').value.trim();

    const languageCheckboxes = document.querySelectorAll('.language-checkbox:checked');
    const languages = Array.from(languageCheckboxes).map(cb => cb.value);

    if (!newId || !category || languages.length === 0) {
        alert('Por favor, completa los campos requeridos (ID, Categoría e Idiomas)');
        return;
    }

    const newMaster = {
        category,
        name: { es: nameEs, en: nameEn },
        languages,
        url: { es: urlEs, en: urlEn }
    };

    // If ID changed, delete old and create new
    if (oldId && oldId !== newId) {
        delete jsonData.masters[oldId];
        // Update matrix references
        if (jsonData.matrix) {
            Object.values(jsonData.matrix).forEach(accesses => {
                accesses.forEach(access => {
                    if (access.master === oldId) {
                        access.master = newId;
                    }
                });
            });
        }
    }

    jsonData.masters[newId] = newMaster;
    renderMasters();
    renderMatrix();
}

function saveDegreeFamily(oldId) {
    const newId = document.getElementById('edit-id').value.trim();
    const nameEs = document.getElementById('edit-name-es').value.trim();
    const nameEn = document.getElementById('edit-name-en').value.trim();

    if (!newId || !nameEs || !nameEn) {
        alert('Por favor, completa todos los campos requeridos');
        return;
    }

    const newFamily = { es: nameEs, en: nameEn };

    // If ID changed, delete old and create new
    if (oldId && oldId !== newId) {
        delete jsonData.degree_families[oldId];
        // Update degree references
        Object.values(jsonData.degrees).forEach(degree => {
            if (degree.family === oldId) {
                degree.family = newId;
            }
        });
    }

    jsonData.degree_families[newId] = newFamily;
    renderDegreeFamilies();
    renderDegrees();
}

function saveMasterCategory(oldId) {
    const newId = document.getElementById('edit-id').value.trim();
    const nameEs = document.getElementById('edit-name-es').value.trim();
    const nameEn = document.getElementById('edit-name-en').value.trim();

    if (!newId || !nameEs || !nameEn) {
        alert('Por favor, completa todos los campos requeridos');
        return;
    }

    const newCategory = { es: nameEs, en: nameEn };

    // If ID changed, delete old and create new
    if (oldId && oldId !== newId) {
        delete jsonData.master_categories[oldId];
        // Update master references
        Object.values(jsonData.masters).forEach(master => {
            if (master.category === oldId) {
                master.category = newId;
            }
        });
    }

    jsonData.master_categories[newId] = newCategory;
    renderMasterCategories();
    renderMasters();
}

// Access Matrix Editing
function editDegreeAccess(degreeId) {
    const degree = jsonData.degrees[degreeId];
    currentEditTarget = { type: 'degreeAccess', id: degreeId };

    // Ensure matrix exists
    if (!jsonData.matrix) {
        jsonData.matrix = {};
    }
    if (!jsonData.matrix[degreeId]) {
        jsonData.matrix[degreeId] = [];
    }

    const currentAccesses = jsonData.matrix[degreeId];
    const degreeName = degree.es?.name || degreeId;

    modalTitle.textContent = `Editar Accesos - ${degreeName}`;

    // Create form HTML with all masters
    let mastersList = '';
    Object.entries(jsonData.masters || {}).forEach(([masterId, master]) => {
        // Find current access type for this master
        const currentAccess = currentAccesses.find(a => a.master === masterId);
        const accessType = currentAccess ? currentAccess.access : 'NONE';

        const masterName = master.name?.es || masterId;
        const categoryName = jsonData.master_categories?.[master.category]?.es || '';

        mastersList += `
            <div class="access-item">
                <div style="flex: 1;">
                    <div style="font-weight: 600; color: var(--text-primary);">${masterName}</div>
                    <div style="font-size: 0.75rem; color: var(--text-tertiary);">${categoryName}</div>
                </div>
                <select class="form-select" data-master-id="${masterId}" style="width: 160px;">
                    <option value="NONE" ${accessType === 'NONE' ? 'selected' : ''}>Sin acceso</option>
                    <option value="DIRECT" ${accessType === 'DIRECT' ? 'selected' : ''}>Directo</option>
                    <option value="COMP" ${accessType === 'COMP' ? 'selected' : ''}>Complementos</option>
                </select>
            </div>
        `;
    });

    modalBody.innerHTML = `
        <div class="form-help" style="margin-bottom: 1rem;">
            Selecciona el tipo de acceso desde este grado a cada máster:
        </div>
        <div class="access-list" style="max-height: 500px; overflow-y: auto;">
            ${mastersList}
        </div>
    `;

    showModal();
}

function editMasterAccess(masterId) {
    const master = jsonData.masters[masterId];
    currentEditTarget = { type: 'masterAccess', id: masterId };

    // Ensure matrix exists
    if (!jsonData.matrix) {
        jsonData.matrix = {};
    }

    const masterName = master.name?.es || masterId;

    modalTitle.textContent = `Editar Accesos - ${masterName}`;

    // Create form HTML with all degrees
    let degreesList = '';
    Object.entries(jsonData.degrees || {}).forEach(([degreeId, degree]) => {
        // Ensure degree has matrix entry
        if (!jsonData.matrix[degreeId]) {
            jsonData.matrix[degreeId] = [];
        }

        // Find current access type for this degree to this master
        const currentAccess = jsonData.matrix[degreeId].find(a => a.master === masterId);
        const accessType = currentAccess ? currentAccess.access : 'NONE';

        const degreeName = degree.es?.name || degreeId;
        const familyName = jsonData.degree_families?.[degree.family]?.es || '';

        degreesList += `
            <div class="access-item">
                <div style="flex: 1;">
                    <div style="font-weight: 600; color: var(--text-primary);">${degreeName}</div>
                    <div style="font-size: 0.75rem; color: var(--text-tertiary);">${familyName}</div>
                </div>
                <select class="form-select" data-degree-id="${degreeId}" style="width: 160px;">
                    <option value="NONE" ${accessType === 'NONE' ? 'selected' : ''}>Sin acceso</option>
                    <option value="DIRECT" ${accessType === 'DIRECT' ? 'selected' : ''}>Directo</option>
                    <option value="COMP" ${accessType === 'COMP' ? 'selected' : ''}>Complementos</option>
                </select>
            </div>
        `;
    });

    modalBody.innerHTML = `
        <div class="form-help" style="margin-bottom: 1rem;">
            Selecciona qué grados tienen acceso a este máster y el tipo de acceso:
        </div>
        <div class="access-list" style="max-height: 500px; overflow-y: auto;">
            ${degreesList}
        </div>
    `;

    showModal();
}

function saveAccessMatrix() {
    if (!currentEditTarget) return;

    const { type, id } = currentEditTarget;

    if (type === 'degreeAccess') {
        // Save accesses from degree to masters
        const selects = modalBody.querySelectorAll('select[data-master-id]');
        const newAccesses = [];

        selects.forEach(select => {
            const masterId = select.getAttribute('data-master-id');
            const accessType = select.value;

            if (accessType !== 'NONE') {
                newAccesses.push({
                    master: masterId,
                    access: accessType
                });
            }
        });

        jsonData.matrix[id] = newAccesses;
        renderMatrix();

    } else if (type === 'masterAccess') {
        // Save accesses from degrees to this master
        const selects = modalBody.querySelectorAll('select[data-degree-id]');

        selects.forEach(select => {
            const degreeId = select.getAttribute('data-degree-id');
            const accessType = select.value;

            if (!jsonData.matrix[degreeId]) {
                jsonData.matrix[degreeId] = [];
            }

            // Remove existing access for this master
            jsonData.matrix[degreeId] = jsonData.matrix[degreeId].filter(a => a.master !== id);

            // Add new access if not NONE
            if (accessType !== 'NONE') {
                jsonData.matrix[degreeId].push({
                    master: id,
                    access: accessType
                });
            }
        });

        renderMatrix();
    }
}

// ===== Reordering Functions =====

// Helper function to reorder object keys
function reorderObjectKeys(obj, oldIndex, newIndex) {
    const entries = Object.entries(obj);
    const [movedEntry] = entries.splice(oldIndex, 1);
    entries.splice(newIndex, 0, movedEntry);
    
    const newObj = {};
    entries.forEach(([key, value]) => {
        newObj[key] = value;
    });
    return newObj;
}

// Degree reordering
function moveDegreeUp(id) {
    const entries = Object.entries(jsonData.degrees);
    const currentIndex = entries.findIndex(([key]) => key === id);
    
    if (currentIndex > 0) {
        jsonData.degrees = reorderObjectKeys(jsonData.degrees, currentIndex, currentIndex - 1);
        renderDegrees();
    }
}

function moveDegreeDown(id) {
    const entries = Object.entries(jsonData.degrees);
    const currentIndex = entries.findIndex(([key]) => key === id);
    
    if (currentIndex < entries.length - 1 && currentIndex !== -1) {
        jsonData.degrees = reorderObjectKeys(jsonData.degrees, currentIndex, currentIndex + 1);
        renderDegrees();
    }
}

// Master reordering
function moveMasterUp(id) {
    const entries = Object.entries(jsonData.masters);
    const currentIndex = entries.findIndex(([key]) => key === id);
    
    if (currentIndex > 0) {
        jsonData.masters = reorderObjectKeys(jsonData.masters, currentIndex, currentIndex - 1);
        renderMasters();
    }
}

function moveMasterDown(id) {
    const entries = Object.entries(jsonData.masters);
    const currentIndex = entries.findIndex(([key]) => key === id);
    
    if (currentIndex < entries.length - 1 && currentIndex !== -1) {
        jsonData.masters = reorderObjectKeys(jsonData.masters, currentIndex, currentIndex + 1);
        renderMasters();
    }
}

// Degree Family reordering
function moveDegreeFamilyUp(id) {
    const entries = Object.entries(jsonData.degree_families);
    const currentIndex = entries.findIndex(([key]) => key === id);
    
    if (currentIndex > 0) {
        jsonData.degree_families = reorderObjectKeys(jsonData.degree_families, currentIndex, currentIndex - 1);
        renderDegreeFamilies();
    }
}

function moveDegreeFamilyDown(id) {
    const entries = Object.entries(jsonData.degree_families);
    const currentIndex = entries.findIndex(([key]) => key === id);
    
    if (currentIndex < entries.length - 1 && currentIndex !== -1) {
        jsonData.degree_families = reorderObjectKeys(jsonData.degree_families, currentIndex, currentIndex + 1);
        renderDegreeFamilies();
    }
}

// Master Category reordering
function moveMasterCategoryUp(id) {
    const entries = Object.entries(jsonData.master_categories);
    const currentIndex = entries.findIndex(([key]) => key === id);
    
    if (currentIndex > 0) {
        jsonData.master_categories = reorderObjectKeys(jsonData.master_categories, currentIndex, currentIndex - 1);
        renderMasterCategories();
    }
}

function moveMasterCategoryDown(id) {
    const entries = Object.entries(jsonData.master_categories);
    const currentIndex = entries.findIndex(([key]) => key === id);
    
    if (currentIndex < entries.length - 1 && currentIndex !== -1) {
        jsonData.master_categories = reorderObjectKeys(jsonData.master_categories, currentIndex, currentIndex + 1);
        renderMasterCategories();
    }
}
