
// DOM Elements
const loginSection = document.getElementById('login-section');
const dashboardSection = document.getElementById('dashboard-section');
const loginForm = document.getElementById('login-form');
const logoutBtn = document.getElementById('logout-btn');

// --- CONFIGURATION ---
const ALLOWED_EMAIL = "mixagripflu911@gmail.com"; // Ganti dengan email Supabase Anda yang valid

// --- AUTH & INIT ---
async function checkAuth() {
    const { data: { session } } = await supabaseClient.auth.getSession();
    if (session) {
        if (session.user.email !== ALLOWED_EMAIL) {
            await supabaseClient.auth.signOut();
            alert(`ACCESS DENIED: Email ${session.user.email} tidak terdaftar sebagai Administrator.`);
            showLogin();
        } else {
            showDashboard();
        }
    } else {
        showLogin();
    }
}

function showLogin() {
    loginSection.style.display = 'flex';
    dashboardSection.style.display = 'none';
}

function showDashboard() {
    loginSection.style.display = 'none';
    dashboardSection.style.display = 'block';

    // Set email
    supabaseClient.auth.getUser().then(({ data }) => {
        if (data.user) {
            const emailDisplay = document.getElementById('admin-email-display');
            if (emailDisplay) emailDisplay.textContent = data.user.email;
        }
    });

    initDashboard();
}

function initDashboard() {
    fetchRequests();
    fetchProjects();
    fetchExperience();
    fetchSkills();
}

// Login
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const btn = loginForm.querySelector('button');

        try {
            btn.textContent = 'Logging in...';
            btn.disabled = true;

            const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
            if (error) throw error;
            showDashboard();

        } catch (error) {
            alert('Login failed: ' + error.message);
        } finally {
            btn.textContent = 'Sign In to Dashboard';
            btn.disabled = false;
        }
    });
}

// Logout
if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
        await supabaseClient.auth.signOut();
        showLogin();
    });
}

// Auth Listener
supabaseClient.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_IN') showDashboard();
    else if (event === 'SIGNED_OUT') showLogin();
});


// --- TAB MANAGEMENT ---
window.switchTab = function (tabName) {
    document.querySelectorAll('.tab-content').forEach(el => el.style.display = 'none');
    document.querySelectorAll('.tab-btn').forEach(el => el.classList.remove('active'));

    document.getElementById(`${tabName}-tab`).style.display = 'block';

    // Update button active state
    const btns = document.querySelectorAll('.tab-btn');
    btns.forEach(btn => {
        if (btn.innerHTML.toLowerCase().includes(tabName)) btn.classList.add('active');
    });

    if (tabName === 'requests') fetchRequests();
    if (tabName === 'projects') fetchProjects();
    if (tabName === 'experience') fetchExperience();
    if (tabName === 'skills') fetchSkills();
}


// --- MODAL MANAGEMENT ---
window.openModal = function (modalId, isEdit = false) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
        if (!isEdit) {
            const form = modal.querySelector('form');
            if (form) {
                form.reset();
                const hid = form.querySelector('input[type="hidden"]');
                if (hid) hid.value = '';

                // Reset file inputs
                const files = form.querySelectorAll('input[type="file"]');
                files.forEach(f => f.value = '');

                // Reset Preview
                const previewContainer = modal.querySelector('#p-image-preview-container');
                if (previewContainer) previewContainer.style.display = 'none';

                // Reset Gallery if project modal
                if (modalId === 'project-modal') {
                    window.currentGallery = [];
                    if (typeof renderGalleryPreviews === 'function') renderGalleryPreviews();
                }
            }
            const h2 = modal.querySelector('h2');
            if (h2) {
                if (modalId === 'project-modal') h2.textContent = 'Add New Project';
                if (modalId === 'experience-modal') h2.textContent = 'Add Experience';
                if (modalId === 'skill-modal') h2.textContent = 'Add Skill';
            }
            // Logic for Skill Modal specific
            if (modalId === 'skill-modal') {
                toggleIconInput(); // Reset to default
            }
        }
    }
}

window.closeModal = function (modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.remove('active');
}


// --- UPLOAD HELPER ---
async function uploadImage(file) {
    if (!file) return null;
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}.${fileExt}`;
    const filePath = `${fileName}`;

    const { data, error } = await supabaseClient.storage
        .from('portfolio-images')
        .upload(filePath, file);

    if (error) {
        console.error('Upload Error:', error);
        throw error;
    }

    const { data: { publicUrl } } = supabaseClient.storage
        .from('portfolio-images')
        .getPublicUrl(filePath);

    return publicUrl;
}

// --- HELPER FOR PREVIEW ---
function updateProjectPreview(src) {
    const previewContainer = document.getElementById('p-image-preview-container');
    const previewImg = document.getElementById('p-image-preview');
    if (previewContainer && previewImg) {
        if (src) {
            previewImg.src = src;
            previewContainer.style.display = 'block';
        } else {
            previewContainer.style.display = 'none';
            previewImg.src = '';
        }
    }
}

// Project File Input Change Listener
const pFileInput = document.getElementById('p-image-file');
if (pFileInput) {
    pFileInput.addEventListener('change', function (e) {
        if (this.files && this.files[0]) {
            const file = this.files[0];

            if (file.type === 'application/pdf') {
                // Handle PDF Preview
                const previewContainer = document.getElementById('p-image-preview-container');
                const previewImg = document.getElementById('p-image-preview');

                if (previewContainer && previewImg) {
                    // Use a placeholder or icon for PDF
                    // Here we replace the src with a placeholder image or similar
                    previewImg.src = 'https://upload.wikimedia.org/wikipedia/commons/8/87/PDF_file_icon.svg';
                    previewContainer.style.display = 'block';
                }
            } else {
                // Handle Image Preview
                const reader = new FileReader();
                reader.onload = function (e) {
                    updateProjectPreview(e.target.result);
                }
                reader.readAsDataURL(file);
            }
        }
    });
}

// Project URL Input Change Listener
const pUrlInput = document.getElementById('p-image');
if (pUrlInput) {
    pUrlInput.addEventListener('input', function (e) {
        if (!pFileInput || !pFileInput.files || pFileInput.files.length === 0) {
            updateProjectPreview(this.value);
        }
    });
}


// --- 1. REQUESTS LOGIC ---
async function fetchRequests() {
    const container = document.getElementById('requests-container');
    if (!container) return;

    container.innerHTML = '<div style="text-align:center; padding: 2rem;">Loading...</div>';

    const { data, error } = await supabaseClient
        .from('cv_requests')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {
        container.innerHTML = `<div style="color: red;">Error: ${error.message}</div>`;
        return;
    }

    updateStats(data);

    if (data.length === 0) {
        container.innerHTML = '<div style="text-align:center; padding: 2rem;">No requests found.</div>';
        return;
    }

    container.innerHTML = data.map(r => `
        <div class="request-card status-${r.status}">
            <div class="req-header">
                <strong>${r.name}</strong>
                <span class="req-date">${new Date(r.created_at).toLocaleDateString()}</span>
            </div>
            <div style="font-size: 0.9rem; margin-bottom: 5px;">${r.email}</div>
            <div style="font-size: 0.85rem; color: var(--text-light); margin-bottom: 10px;">${r.company || 'No Company'}</div>
            <p style="font-size: 0.9rem; color: #d1d5db; margin-bottom: 15px; background: rgba(0,0,0,0.2); padding: 10px; border-radius: 8px;">
                "${r.message || ''}"
            </p>
            <div class="action-buttons">
                 ${r.status === 'pending' ? `
                <button class="btn-icon-small btn-approve" onclick="approveRequest('${r.id}', '${r.email}', '${r.name}')" title="Approve"><i class="fas fa-check"></i></button>
                <button class="btn-icon-small btn-delete" onclick="updateStatus('${r.id}', 'rejected')" title="Reject"><i class="fas fa-times"></i></button>
                ` : `<span class="status-badge status-${r.status}">${r.status.toUpperCase()}</span>`}
            </div>
        </div>
    `).join('');
}

window.approveRequest = async function (id, email, name) {
    if (!confirm(`Approve request from ${name}?`)) return;
    await supabaseClient.from('cv_requests').update({ status: 'approved' }).eq('id', id);

    const subject = "CV Access Granted";
    const body = `Hi ${name},\n\nHere is the CV you requested.\n\nBest,\nKalistowen`;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    fetchRequests();
}

window.updateStatus = async function (id, status) {
    if (!confirm(`Mark as ${status}?`)) return;
    await supabaseClient.from('cv_requests').update({ status: status }).eq('id', id);
    fetchRequests();
}

function updateStats(data) {
    if (!data) return;
    const elT = document.getElementById('total-requests');
    const elA = document.getElementById('approved-requests');
    const elP = document.getElementById('pending-requests');
    if (elT) elT.textContent = data.length;
    if (elA) elA.textContent = data.filter(r => r.status === 'approved').length;
    if (elP) elP.textContent = data.filter(r => r.status === 'pending').length;
}


// --- 2. PROJECTS LOGIC ---
window.currentGallery = []; // Store existing gallery URLs

function renderGalleryPreviews() {
    const container = document.getElementById('p-gallery-preview-container');
    if (!container) return;
    container.innerHTML = '';

    // Render Existing Images
    window.currentGallery.forEach((url, index) => {
        const div = document.createElement('div');
        div.style.position = 'relative';
        div.style.width = '80px';
        div.style.height = '80px';
        div.style.borderRadius = '8px';
        div.style.overflow = 'hidden';
        div.style.border = '1px solid rgba(255,255,255,0.2)';

        const img = document.createElement('img');
        img.src = url;
        img.style.width = '100%';
        img.style.height = '100%';
        img.style.objectFit = 'cover';

        const btn = document.createElement('button');
        btn.innerHTML = '×';
        btn.style.position = 'absolute';
        btn.style.top = '0';
        btn.style.right = '0';
        btn.style.background = 'rgba(239, 68, 68, 0.9)';
        btn.style.color = 'white';
        btn.style.border = 'none';
        btn.style.width = '20px';
        btn.style.height = '20px';
        btn.style.cursor = 'pointer';
        btn.style.display = 'flex';
        btn.style.alignItems = 'center';
        btn.style.justifyContent = 'center';

        btn.onclick = (e) => {
            e.preventDefault(); // Prevent form submit
            window.currentGallery.splice(index, 1);
            renderGalleryPreviews();
        };

        div.appendChild(img);
        div.appendChild(btn);
        container.appendChild(div);
    });
}

async function fetchProjects() {
    const container = document.getElementById('projects-container');
    if (!container) return;

    container.innerHTML = '<div style="text-align: center;">Loading...</div>';
    const { data, error } = await supabaseClient.from('projects').select('*').order('created_at', { ascending: false });

    if (error) {
        container.innerHTML = `<div>Error: ${error.message}</div>`;
        return;
    }

    const stat = document.getElementById('total-projects');
    if (stat) stat.textContent = data.length;

    container.innerHTML = data.map(p => `
        <div class="admin-project-card">
            <div class="ap-img-wrapper">
                <img src="${p.image_url}" onerror="this.src='https://via.placeholder.com/400x300?text=No+Image'">
                <div class="ap-actions">
                    <button class="btn-icon-small btn-edit" onclick="editProject('${p.id}')"><i class="fas fa-pen"></i></button>
                    <button class="btn-icon-small btn-delete" onclick="deleteItem('projects', '${p.id}')"><i class="fas fa-trash"></i></button>
                </div>
            </div>
            <div class="ap-content">
                <span class="status-badge" style="background: rgba(255,255,255,0.1); color: var(--primary-color); font-size: 0.75rem;">${p.category}</span>
                <h3 style="font-size: 1.1rem; margin: 10px 0;">${p.title}</h3>
                <p style="font-size: 0.85rem; color: #9ca3af; line-height: 1.5; margin-bottom: 15px;">
                    ${p.short_desc || 'No description'}
                </p>
                <div style="font-size: 0.8rem; color: #6b7280;">
                    ${p.tech_stack ? p.tech_stack.slice(0, 3).join(' • ') : ''}
                </div>
            </div>
        </div>
    `).join('');
}

const pForm = document.getElementById('project-form');
if (pForm) {
    pForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = pForm.querySelector('button[type="submit"]');
        const originalText = btn.textContent;
        btn.textContent = 'Saving...';
        btn.disabled = true;

        try {
            const id = document.getElementById('project-id').value;
            let imageUrl = document.getElementById('p-image').value;
            const imageFile = document.getElementById('p-image-file').files[0];

            if (imageFile) {
                imageUrl = await uploadImage(imageFile);
            }

            // 2. Handle Gallery Images (Upload New)
            const galleryFiles = document.getElementById('p-gallery-files').files;
            let newGalleryUrls = [];
            if (galleryFiles && galleryFiles.length > 0) {
                for (let i = 0; i < galleryFiles.length; i++) {
                    const url = await uploadImage(galleryFiles[i]);
                    if (url) newGalleryUrls.push(url);
                }
            }
            // Combine existing and new
            const finalGallery = [...window.currentGallery, ...newGalleryUrls];

            // Handle potentially missing/hidden fields safely
            const featuresEl = document.getElementById('p-features');
            const featuresRaw = featuresEl ? featuresEl.value : '';
            const featuresList = featuresRaw ? featuresRaw.split('\n').map(f => f.trim()).filter(f => f.length > 0) : [];

            // prepare main project payload (NO GALLERY COLUMN)
            const payload = {
                title: document.getElementById('p-title').value,
                category: document.getElementById('p-category').value,
                image_url: imageUrl,
                short_desc: document.getElementById('p-short-desc').value,
                description: document.getElementById('p-full-desc').value,
                features: featuresList,
                tech_stack: document.getElementById('p-tech').value.split(',').map(s => s.trim()).filter(s => s),
                github_url: document.getElementById('p-github').value,
                live_url: document.getElementById('p-demo').value,
                layout: document.getElementById('p-layout') ? document.getElementById('p-layout').value : 'standard',
                date_completed: document.getElementById('p-date') ? (document.getElementById('p-date').value || null) : null,
                client: document.getElementById('p-client') ? document.getElementById('p-client').value : ''
            };

            // 3. Save Project (Get ID)
            let projectId = id;
            if (projectId) {
                // Update
                const { error } = await supabaseClient.from('projects').update(payload).eq('id', projectId);
                if (error) throw error;
            } else {
                // Insert
                const { data, error } = await supabaseClient.from('projects').insert([payload]).select().single();
                if (error) throw error;
                projectId = data.id;
            }

            // 4. Save Gallery Logic (Delete Old -> Insert New Strategy)
            if (projectId) {
                // Delete all existing images for this project
                await supabaseClient.from('project_images').delete().eq('project_id', projectId);

                // Insert new batch if any
                if (finalGallery.length > 0) {
                    const imageRows = finalGallery.map(url => ({
                        project_id: projectId,
                        image_url: url
                    }));

                    const { error: imgError } = await supabaseClient.from('project_images').insert(imageRows);
                    if (imgError) {
                        console.error('Error saving gallery images:', imgError);
                        alert('Warning: Gallery images could not be saved. ' + imgError.message + ' (Did you create the project_images table?)');
                    }
                }
            }

            closeModal('project-modal');
            fetchProjects();
        } catch (err) {
            console.error(err);
            alert('Error saving project: ' + err.message);
        } finally {
            btn.textContent = originalText;
            btn.disabled = false;
        }
    });
}

window.editProject = async function (id) {
    const { data } = await supabaseClient.from('projects').select('*').eq('id', id).single();
    if (data) {
        document.getElementById('project-id').value = data.id;
        document.getElementById('p-title').value = data.title;
        document.getElementById('p-category').value = data.category;
        document.getElementById('p-image').value = data.image_url;
        document.getElementById('p-short-desc').value = data.short_desc || '';
        document.getElementById('p-full-desc').value = data.description || '';
        document.getElementById('p-tech').value = data.tech_stack ? data.tech_stack.join(', ') : '';
        document.getElementById('p-github').value = data.github_url || '';
        document.getElementById('p-demo').value = data.live_url || '';
        if (document.getElementById('p-layout')) document.getElementById('p-layout').value = data.layout || 'standard';
        if (document.getElementById('p-date')) document.getElementById('p-date').value = data.date_completed || '';
        if (document.getElementById('p-client')) document.getElementById('p-client').value = data.client || '';

        // Handle features (array to newline string)
        if (Array.isArray(data.features)) {
            const fEl = document.getElementById('p-features');
            if (fEl) fEl.value = data.features.join('\n');
        } else {
            const fEl = document.getElementById('p-features');
            if (fEl) fEl.value = '';
        }

        // Handle Gallery: Fetch from project_images table
        const { data: images } = await supabaseClient
            .from('project_images')
            .select('image_url')
            .eq('project_id', id);

        if (images && images.length > 0) {
            window.currentGallery = images.map(img => img.image_url);
        } else {
            window.currentGallery = [];
        }

        renderGalleryPreviews();

        // Update Preview
        if (typeof updateProjectPreview === 'function') updateProjectPreview(data.image_url);

        const h2 = document.querySelector('#project-modal h2');
        if (h2) h2.textContent = 'Edit Project';
        openModal('project-modal', true);
    }
}


// --- 3. EXPERIENCE LOGIC ---
async function fetchExperience() {
    const container = document.getElementById('experience-container');
    if (!container) return;

    container.innerHTML = '<div style="text-align: center;">Loading...</div>';
    const { data, error } = await supabaseClient.from('experience').select('*').order('id', { ascending: false });

    if (error) {
        container.innerHTML = `<div>Error: ${error.message}</div>`;
        return;
    }

    const stat = document.getElementById('total-experience');
    if (stat) stat.textContent = data.length;

    container.innerHTML = data.map(e => `
        <div class="admin-exp-item">
            <div class="admin-exp-icon">
                <i class="${e.type === 'education' ? 'fas fa-graduation-cap' : 'fas fa-briefcase'}"></i>
            </div>
            <div style="flex: 1;">
                <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                    <div>
                        <h4 style="margin: 0; font-size: 1.1rem;">${e.title}</h4>
                        <div style="color: var(--primary-color); font-size: 0.9rem; margin-top: 4px;">${e.company}</div>
                    </div>
                    <div style="text-align: right;">
                        <span style="font-size: 0.85rem; background: rgba(255,255,255,0.1); padding: 4px 8px; border-radius: 4px;">${e.period}</span>
                    </div>
                </div>
                <p style="margin-top: 10px; font-size: 0.9rem; color: #9ca3af; line-height: 1.5;">${e.description || ''}</p>
            </div>
            <div style="display: flex; flex-direction: column; gap: 5px;">
                <button class="btn-icon-small btn-edit" onclick="editExperience('${e.id}')"><i class="fas fa-pen"></i></button>
                <button class="btn-icon-small btn-delete" onclick="deleteItem('experience', '${e.id}')"><i class="fas fa-trash"></i></button>
            </div>
        </div>
    `).join('');
}

const eForm = document.getElementById('experience-form');
if (eForm) {
    eForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('exp-id').value;
        const payload = {
            title: document.getElementById('e-title').value,
            company: document.getElementById('e-company').value,
            period: document.getElementById('e-period').value,
            description: document.getElementById('e-desc').value,
            type: document.getElementById('e-type').value
        };

        const { error } = id
            ? await supabaseClient.from('experience').update(payload).eq('id', id)
            : await supabaseClient.from('experience').insert([payload]);

        if (error) alert('Error: ' + error.message);
        else {
            closeModal('experience-modal');
            fetchExperience();
        }
    });
}

window.editExperience = async function (id) {
    const { data } = await supabaseClient.from('experience').select('*').eq('id', id).single();
    if (data) {
        document.getElementById('exp-id').value = data.id;
        document.getElementById('e-title').value = data.title;
        document.getElementById('e-company').value = data.company;
        document.getElementById('e-period').value = data.period;
        document.getElementById('e-desc').value = data.description;
        document.getElementById('e-type').value = data.type;

        const h2 = document.querySelector('#experience-modal h2');
        if (h2) h2.textContent = 'Edit Experience';
        openModal('experience-modal', true);
    }
}


// --- 4. SKILLS LOGIC ---
async function fetchSkills() {
    const container = document.getElementById('skills-container');
    if (!container) return;

    container.innerHTML = '<div style="text-align: center;">Loading...</div>';
    const { data, error } = await supabaseClient.from('skills').select('*').order('id', { ascending: true });

    if (error) {
        container.innerHTML = `<div>Error: ${error.message} (Is 'skills' table created?)</div>`;
        return;
    }

    // Group by Category to structure nicely
    const categories = {};
    data.forEach(s => {
        if (!categories[s.category]) categories[s.category] = [];
        categories[s.category].push(s);
    });

    let html = '';
    for (const [cat, skills] of Object.entries(categories)) {
        html += `<div style="width: 100%; margin-bottom: 20px;">
            <h4 style="margin-bottom: 10px; color: var(--text-light); border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 5px;">${cat}</h4>
            <div style="display: flex; flex-wrap: wrap;">`;

        html += skills.map(s => {
            let iconHtml = '';
            if (s.icon_type === 'icon') {
                iconHtml = `<i class="${s.icon_value}"></i>`;
            } else {
                iconHtml = `<img src="${s.icon_value}" style="width: 16px; height: 16px; object-fit: contain;">`;
            }

            return `
            <div class="admin-skill-item">
                ${iconHtml}
                <span>${s.name}</span>
                <span style="font-size: 0.8em; opacity: 0.5; margin-left: 5px; cursor: pointer; color: #f87171;" onclick="deleteItem('skills', '${s.id}')">×</span>
                <span style="font-size: 0.8em; opacity: 0.5; margin-left: 5px; cursor: pointer; color: #60a5fa;" onclick="editSkill('${s.id}')">✎</span>
            </div>
            `;
        }).join('');

        html += `</div></div>`;
    }

    container.innerHTML = html || 'No skills found.';
}

const sForm = document.getElementById('skill-form');
if (sForm) {
    sForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = sForm.querySelector('button[type="submit"]');
        const originalText = btn.textContent;
        btn.textContent = 'Saving...';
        btn.disabled = true;

        try {
            const id = document.getElementById('skill-id').value;
            const iconType = document.getElementById('s-icon-type').value;
            let iconValue = '';

            if (iconType === 'icon') {
                iconValue = document.getElementById('s-icon-class').value;
            } else {
                // Image handling: prioritize URL if no file, but file if provided
                iconValue = document.getElementById('s-image-url').value;
                const imageFile = document.getElementById('s-image-file').files[0];
                if (imageFile) {
                    iconValue = await uploadImage(imageFile);
                }
            }

            const payload = {
                name: document.getElementById('s-name').value,
                category: document.getElementById('s-category').value,
                icon_type: iconType,
                icon_value: iconValue
            };

            const { error } = id
                ? await supabaseClient.from('skills').update(payload).eq('id', id)
                : await supabaseClient.from('skills').insert([payload]);

            if (error) throw error;

            closeModal('skill-modal');
            fetchSkills();

        } catch (err) {
            alert('Error saving skill: ' + err.message);
        } finally {
            btn.textContent = originalText;
            btn.disabled = false;
        }
    });
}


// --- SKILL HELPERS ---
window.toggleIconInput = function () {
    const type = document.getElementById('s-icon-type').value;
    const iconGroup = document.getElementById('icon-input-group');
    const imageGroup = document.getElementById('image-input-group');

    if (type === 'icon') {
        iconGroup.style.display = 'block';
        imageGroup.style.display = 'none';
    } else {
        iconGroup.style.display = 'none';
        imageGroup.style.display = 'block';
    }
}

// Skill Image Preview
const sFileInput = document.getElementById('s-image-file');
if (sFileInput) {
    sFileInput.addEventListener('change', function (e) {
        if (this.files && this.files[0]) {
            const reader = new FileReader();
            reader.onload = function (e) {
                const img = document.getElementById('s-image-preview');
                const cont = document.getElementById('s-image-preview-container');
                if (img && cont) {
                    img.src = e.target.result;
                    cont.style.display = 'block';
                }
            }
            reader.readAsDataURL(this.files[0]);
        }
    });
}

window.editSkill = async function (id) {
    const { data } = await supabaseClient.from('skills').select('*').eq('id', id).single();
    if (data) {
        document.getElementById('skill-id').value = data.id;
        document.getElementById('s-name').value = data.name;
        document.getElementById('s-category').value = data.category;
        document.getElementById('s-icon-type').value = data.icon_type;

        toggleIconInput(); // Show correct inputs

        if (data.icon_type === 'icon') {
            document.getElementById('s-icon-class').value = data.icon_value;
        } else {
            document.getElementById('s-image-url').value = data.icon_value;
            // Show preview for existing image
            const img = document.getElementById('s-image-preview');
            const cont = document.getElementById('s-image-preview-container');
            if (img && cont && data.icon_value) {
                img.src = data.icon_value;
                cont.style.display = 'block';
            }
        }

        const h2 = document.querySelector('#skill-modal h2');
        if (h2) h2.textContent = 'Edit Skill';
        openModal('skill-modal', true);
    }
}

window.toggleIconInput = function () {
    const type = document.getElementById('s-icon-type').value;
    const iconGroup = document.getElementById('icon-input-group');
    const imageGroup = document.getElementById('image-input-group');

    if (type === 'icon') {
        iconGroup.style.display = 'block';
        imageGroup.style.display = 'none';
        document.getElementById('s-icon-class').setAttribute('required', 'true');
        document.getElementById('s-image-url').removeAttribute('required');
    } else {
        iconGroup.style.display = 'none';
        imageGroup.style.display = 'block';
        document.getElementById('s-icon-class').removeAttribute('required');
        // We can't strict require URL because file might be uploaded, but let's handle validation in submit
    }
}


// --- UTILITY ---
window.deleteItem = async function (table, id) {
    if (!confirm('Are you sure?')) return;
    const { error } = await supabaseClient.from(table).delete().eq('id', id);
    if (error) alert('Error: ' + error.message);
    else {
        if (table === 'projects') fetchProjects();
        if (table === 'experience') fetchExperience();
        if (table === 'skills') fetchSkills();
    }
}

// Start
checkAuth();
