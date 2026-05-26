let editingType = null;
const API_BASE = '../api/index.php?entity=';

function apiEntity(type) {
    const map = { social: 'social-links', work: 'work-experience', short_links: 'short-links' };
    return map[type] || type;
}

async function fetchData(entity) {
    const response = await fetch(API_BASE + entity);
    return await response.json();
}

async function postData(entity, data) {
    const response = await fetch(API_BASE + entity, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    return await response.json();
}

async function putData(entity, data) {
    const response = await fetch(API_BASE + entity, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    return await response.json();
}

async function deleteData(entity, id) {
    const response = await fetch(API_BASE + entity + '&id=' + id, {
        method: 'DELETE'
    });
    return await response.json();
}

function showSection(section) {
    document.querySelectorAll('.admin-section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.admin-sidebar-nav a').forEach(a => a.classList.remove('active'));
    document.getElementById(section).classList.add('active');
    event.target.classList.add('active');
    loadSectionData(section);
    if (window.innerWidth <= 768) toggleSidebar();
}

async function loadSectionData(section) {
    switch (section) {
        case 'profile': await loadProfile(); break;
        case 'social': await loadSocialLinks(); break;
        case 'skills': await loadSkills(); break;
        case 'services': await loadServices(); break;
        case 'education': await loadEducation(); break;
        case 'work': await loadWorkExperience(); break;
        case 'achievements': await loadAchievements(); break;
        case 'projects': await loadProjects(); break;
        case 'short_links': await loadShortLinks(); break;
    }
}

const FIELD_CONFIGS = {
    social: [
        { id: 'platform', label: 'Platform', type: 'text', required: true },
        { id: 'url', label: 'URL', type: 'text', required: true },
        { id: 'icon', label: 'Icon Path', type: 'text', required: true, isImage: true },
        { id: 'display_order', label: 'Display Order', type: 'number' },
    ],
    skills: [
        { id: 'name', label: 'Skill Name', type: 'text', required: true },
        { id: 'percentage', label: 'Percentage', type: 'number', required: true },
        { id: 'display_order', label: 'Display Order', type: 'number' },
    ],
    services: [
        { id: 'title', label: 'Title', type: 'text', required: true },
        { id: 'description', label: 'Description', type: 'textarea', required: true },
        { id: 'icon', label: 'Icon Path', type: 'text', required: true, isImage: true },
        { id: 'display_order', label: 'Display Order', type: 'number' },
    ],
    education: [
        { id: 'year_from', label: 'Year From', type: 'text', required: true },
        { id: 'year_to', label: 'Year To', type: 'text', required: true },
        { id: 'title', label: 'Title', type: 'text', required: true },
        { id: 'location', label: 'Location', type: 'text', required: true },
        { id: 'description', label: 'Description', type: 'textarea' },
        { id: 'display_order', label: 'Display Order', type: 'number' },
    ],
    work: [
        { id: 'year_from', label: 'Year From', type: 'text', required: true },
        { id: 'year_to', label: 'Year To', type: 'text', required: true },
        { id: 'title', label: 'Title', type: 'text', required: true },
        { id: 'company', label: 'Company', type: 'text', required: true },
        { id: 'location', label: 'Location', type: 'text', required: true },
        { id: 'description', label: 'Description', type: 'textarea' },
        { id: 'display_order', label: 'Display Order', type: 'number' },
    ],
    achievements: [
        { id: 'title', label: 'Title', type: 'text', required: true },
        { id: 'year', label: 'Year', type: 'text', required: true },
        { id: 'image', label: 'Image Path', type: 'text', required: true, isImage: true },
        { id: 'description', label: 'Description', type: 'textarea' },
        { id: 'display_order', label: 'Display Order', type: 'number' },
    ],
    projects: [
        { id: 'title', label: 'Title', type: 'text', required: true },
        { id: 'category', label: 'Category', type: 'text', required: true },
        { id: 'image', label: 'Image Path', type: 'text', required: true, isImage: true },
        { id: 'url', label: 'URL', type: 'text' },
        { id: 'display_order', label: 'Display Order', type: 'number' },
    ],
    short_links: [
        { id: 'original_url', label: 'Original URL', type: 'text', required: true },
        { id: 'short_code', label: 'Custom Code (Optional)', type: 'text' },
    ],
};

async function loadShortLinks() {
    const links = await fetchData('short-links');
    const tbody = document.getElementById('short_links-table');
    tbody.innerHTML = links.map(link => {
        const fullShortUrl = window.location.origin + '/redirect.php?code=' + link.short_code;
        return `
        <tr>
            <td><a href="${fullShortUrl}" target="_blank" style="color: var(--primary-accent); font-weight: bold;">${link.short_code}</a></td>
            <td><a href="${link.original_url}" target="_blank" style="max-width: 300px; display: inline-block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${link.original_url}</a></td>
            <td>${link.click_count}</td>
            <td>${new Date(link.created_at).toLocaleDateString()}</td>
            <td>
                <button class="btn-edit" onclick="editItem('short_links', ${link.id})">Edit</button>
                <button class="btn-delete" onclick="deleteItem('short_links', ${link.id})">Delete</button>
                <button class="btn-view" onclick="copyToClipboard('${fullShortUrl}')" title="Copy Link">📋</button>
            </td>
        </tr>
    `;
    }).join('');
}

async function loadProfile() {
    const profile = await fetchData('profile');
    if (profile) {
        document.getElementById('profile-logo').value = profile.logo_text || '';
        document.getElementById('profile-greeting').value = profile.greeting || '';
        document.getElementById('profile-name').value = profile.name || '';
        document.getElementById('profile-subtitle').value = profile.subtitle || '';
        document.getElementById('profile-about').value = profile.about_text || '';
        document.getElementById('profile-hero').value = profile.hero_image || '';
        document.getElementById('profile-cv').value = profile.cv_file || '';
    }
}

async function saveProfile(e) {
    e.preventDefault();
    const data = {
        logo_text: document.getElementById('profile-logo').value,
        greeting: document.getElementById('profile-greeting').value,
        name: document.getElementById('profile-name').value,
        subtitle: document.getElementById('profile-subtitle').value,
        about_text: document.getElementById('profile-about').value,
        hero_image: document.getElementById('profile-hero').value,
        cv_file: document.getElementById('profile-cv').value
    };
    await putData('profile', data);
    alert('Profile saved successfully!');
}

async function loadSocialLinks() {
    const links = await fetchData('social-links');
    const tbody = document.getElementById('social-table');
    tbody.innerHTML = links.map(link => {
        const iconPath = (link.icon || '').replace(/'/g, "\\'");
        return `
        <tr>
            <td>${link.platform}</td>
            <td>${link.url}</td>
            <td>
                ${link.icon ? `<button class="btn-view" onclick="previewImage('${iconPath}')" title="View Image"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg></button>` : '-'}
            </td>
            <td>${link.display_order}</td>
            <td>
                <button class="btn-edit" onclick="editItem('social', ${link.id})">Edit</button>
                <button class="btn-delete" onclick="deleteItem('social', ${link.id})">Delete</button>
            </td>
        </tr>
    `;
    }).join('');
}

async function loadSkills() {
    const skills = await fetchData('skills');
    const tbody = document.getElementById('skills-table');
    tbody.innerHTML = skills.map(skill => `
        <tr>
            <td>${skill.name}</td>
            <td>${skill.percentage}%</td>
            <td>${skill.display_order}</td>
            <td>
                <button class="btn-edit" onclick="editItem('skills', ${skill.id})">Edit</button>
                <button class="btn-delete" onclick="deleteItem('skills', ${skill.id})">Delete</button>
            </td>
        </tr>
    `).join('');
}

async function loadServices() {
    const services = await fetchData('services');
    const tbody = document.getElementById('services-table');
    tbody.innerHTML = services.map(service => {
        const iconPath = (service.icon || '').replace(/'/g, "\\'");
        return `
        <tr>
            <td>${service.title}</td>
            <td>${service.description.substring(0, 50)}...</td>
            <td>
                ${service.icon ? `<button class="btn-view" onclick="previewImage('${iconPath}')" title="View Image"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg></button>` : '-'}
            </td>
            <td>${service.display_order}</td>
            <td>
                <button class="btn-edit" onclick="editItem('services', ${service.id})">Edit</button>
                <button class="btn-delete" onclick="deleteItem('services', ${service.id})">Delete</button>
            </td>
        </tr>
    `;
    }).join('');
}

async function loadEducation() {
    const education = await fetchData('education');
    const tbody = document.getElementById('education-table');
    tbody.innerHTML = education.map(edu => `
        <tr>
            <td>${edu.year_from}</td>
            <td>${edu.year_to}</td>
            <td>${edu.title}</td>
            <td>${edu.location}</td>
            <td>
                <button class="btn-edit" onclick="editItem('education', ${edu.id})">Edit</button>
                <button class="btn-delete" onclick="deleteItem('education', ${edu.id})">Delete</button>
            </td>
        </tr>
    `).join('');
}

async function loadWorkExperience() {
    const work = await fetchData('work-experience');
    const tbody = document.getElementById('work-table');
    tbody.innerHTML = work.map(w => `
        <tr>
            <td>${w.year_from}</td>
            <td>${w.year_to}</td>
            <td>${w.title}</td>
            <td>${w.company}</td>
            <td>
                <button class="btn-edit" onclick="editItem('work', ${w.id})">Edit</button>
                <button class="btn-delete" onclick="deleteItem('work', ${w.id})">Delete</button>
            </td>
        </tr>
    `).join('');
}

async function loadAchievements() {
    const achievements = await fetchData('achievements');
    const tbody = document.getElementById('achievements-table');
    tbody.innerHTML = achievements.map(ach => {
        const imagePath = (ach.image || '').replace(/'/g, "\\'");
        return `
        <tr>
            <td>${ach.title}</td>
            <td>${ach.year}</td>
            <td>
                ${ach.image ? `<button class="btn-view" onclick="previewImage('${imagePath}')" title="View Image"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg></button>` : '-'}
            </td>
            <td>
                <button class="btn-edit" onclick="editItem('achievements', ${ach.id})">Edit</button>
                <button class="btn-delete" onclick="deleteItem('achievements', ${ach.id})">Delete</button>
            </td>
        </tr>
    `;
    }).join('');
}

function formatUrl(url) {
    if (!url || url === '#!') return '#!';
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    if (url.startsWith('//')) return 'https:' + url;
    if (url.startsWith('/')) return url;
    return 'https://' + url;
}

async function loadProjects() {
    const projects = await fetchData('projects');
    const tbody = document.getElementById('projects-table');
    tbody.innerHTML = projects.map(project => {
        const imagePath = (project.image || '').replace(/'/g, "\\'");
        const url = formatUrl(project.url);
        return `
        <tr>
            <td>${project.title}</td>
            <td>${project.category}</td>
            <td>
                ${project.image ? `<button class="btn-view" onclick="previewImage('${imagePath}')" title="View Image"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg></button>` : '-'}
            </td>
            <td>
                ${url && url !== '#!' ? `<a href="${url}" target="_blank" style="color: var(--primary-accent); text-decoration: underline;">View Project</a>` : '-'}
            </td>
            <td>
                <button class="btn-edit" onclick="editItem('projects', ${project.id})">Edit</button>
                <button class="btn-delete" onclick="deleteItem('projects', ${project.id})">Delete</button>
            </td>
        </tr>
    `;
    }).join('');
}

function createFormField(config, value) {
    value = value ?? '';
    const requiredAttr = config.required ? 'required' : '';
    let inputAttrs = `id="form-${config.id}" placeholder="${config.placeholder || ''}" ${requiredAttr}`;

    if (config.type !== 'textarea') {
        inputAttrs += ` type="${config.type}"`;
        if (value !== '') {
            inputAttrs += ` value="${value}"`;
        }
        if (config.type === 'number') {
            inputAttrs += ' min="0"';
            if (config.id === 'percentage') inputAttrs += ' max="100"';
        }
    }

    let uploadButton = '';
    if (config.isImage) {
        uploadButton = `
            <div style="margin-top: 5px;">
                <input type="file" id="form-${config.id}-upload" accept="image/*" style="display: none;" onchange="handleImageUpload('form-${config.id}')">
                <button type="button" class="btn-upload" onclick="document.getElementById('form-${config.id}-upload').click()">Upload Image</button>
            </div>
        `;
    }

    const input = config.type === 'textarea'
        ? `<textarea id="form-${config.id}" ${requiredAttr}>${value}</textarea>`
        : `<input ${inputAttrs}>`;

    return `
        <div class="form-group">
            <label>${config.label}</label>
            ${input}
            ${uploadButton}
        </div>
    `;
}

function showAddForm(type) {
    editingType = type;
    document.getElementById('modal-title').textContent = 'Add New ' + type.charAt(0).toUpperCase() + type.slice(1);

    const fields = FIELD_CONFIGS[type] || [];
    document.getElementById('modal-content').innerHTML = fields
        .map(f => createFormField(f, ''))
        .join('');

    document.getElementById('modal-overlay').classList.add('active');
}

async function editItem(type, id) {
    editingType = type;
    const items = await fetchData(apiEntity(type));
    const item = items.find(i => i.id == id);
    if (!item) return;

    document.getElementById('modal-title').textContent = 'Edit ' + type.charAt(0).toUpperCase() + type.slice(1);

    const fields = FIELD_CONFIGS[type] || [];
    const formHtml = `<input type="hidden" id="form-id" value="${item.id}">` +
        fields.map(f => createFormField(f, item[f.id])).join('');

    document.getElementById('modal-content').innerHTML = formHtml;
    document.getElementById('modal-overlay').classList.add('active');
}

async function saveItem(e) {
    e.preventDefault();
    if (!editingType) return;

    const formData = {};
    const formId = document.getElementById('form-id');
    if (formId) formData.id = parseInt(formId.value);

    (FIELD_CONFIGS[editingType] || []).forEach(f => {
        const el = document.getElementById('form-' + f.id);
        if (!el) return;
        formData[f.id] = f.type === 'number' ? parseInt(el.value) || 0 : el.value;
    });

    const entity = apiEntity(editingType);

    if (formData.id) {
        await putData(entity, formData);
    } else {
        await postData(entity, formData);
    }

    closeModal();
    await loadSectionData(editingType);
    alert('Saved successfully!');
}

async function deleteItem(type, id) {
    if (!confirm('Are you sure you want to delete this item?')) return;
    await deleteData(apiEntity(type), id);
    await loadSectionData(type);
    alert('Deleted successfully!');
}

function closeModal() {
    document.getElementById('modal-overlay').classList.remove('active');
    editingType = null;
    const modalForm = document.getElementById('modal-form');
    if (modalForm) modalForm.reset();
}

async function logout() {
    await fetch(API_BASE + 'auth&action=logout');
    window.location.href = '/admin/login.php';
}

function toggleSidebar() {
    const sidebar = document.getElementById('admin-sidebar');
    const overlay = document.getElementById('mobile-overlay');
    if (window.innerWidth <= 768) {
        sidebar.classList.toggle('mobile-hidden');
        overlay.classList.toggle('active');
    }
}

window.addEventListener('resize', function () {
    const sidebar = document.getElementById('admin-sidebar');
    const overlay = document.getElementById('mobile-overlay');
    if (window.innerWidth > 768) {
        sidebar.classList.remove('mobile-hidden');
        overlay.classList.remove('active');
    } else {
        sidebar.classList.add('mobile-hidden');
        overlay.classList.remove('active');
    }
});

async function handleImageUpload(inputId) {
    const fileInput = document.getElementById(inputId + '-upload');
    const pathInput = document.getElementById(inputId);
    if (!fileInput.files || !fileInput.files[0]) return;

    let uploadType = 'general';
    if (inputId === 'form-icon') {
        uploadType = editingType === 'services' ? 'service' : 'social';
    } else if (inputId === 'form-image') {
        uploadType = editingType === 'achievements' ? 'achievement' : 'project';
    } else if (inputId === 'profile-hero') {
        uploadType = 'hero';
    }

    const formData = new FormData();
    formData.append('image', fileInput.files[0]);
    formData.append('type', uploadType);

    try {
        const response = await fetch(API_BASE + 'upload&type=image', {
            method: 'POST',
            body: formData
        });
        const result = await response.json();
        if (result.success) {
            pathInput.value = result.path;
            alert('Image uploaded successfully!');
        } else {
            alert('Upload failed: ' + (result.error || 'Unknown error'));
        }
    } catch (error) {
        alert('Upload failed: ' + error.message);
    }
}

async function handleCvUpload(inputId) {
    const fileInput = document.getElementById(inputId + '-upload');
    const pathInput = document.getElementById(inputId);
    if (!fileInput.files || !fileInput.files[0]) return;

    const formData = new FormData();
    formData.append('file', fileInput.files[0]);

    try {
        const response = await fetch(API_BASE + 'upload&type=cv', {
            method: 'POST',
            body: formData
        });
        const result = await response.json();
        if (result.success) {
            pathInput.value = result.path;
            alert('CV uploaded successfully!');
        } else {
            alert('Upload failed: ' + (result.error || 'Unknown error'));
        }
    } catch (error) {
        alert('Upload failed: ' + error.message);
    }
}

function previewImage(imagePath) {
    if (!imagePath) return;
    const modal = document.getElementById('image-preview-modal');
    document.getElementById('image-preview-img').src = '../' + imagePath;
    modal.classList.add('active');
}

function closeImagePreview() {
    document.getElementById('image-preview-modal').classList.remove('active');
}

window.onload = function () {
    loadProfile();
    const sidebar = document.getElementById('admin-sidebar');
    if (window.innerWidth <= 768) {
        sidebar.classList.add('mobile-hidden');
    } else {
        sidebar.classList.remove('mobile-hidden');
    }
};
