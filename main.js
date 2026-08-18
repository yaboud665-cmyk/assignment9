// ==========================================
// ContactHub - Main JavaScript Logic
// ==========================================

// Global State
let contacts = JSON.parse(localStorage.getItem('contactHub_data')) || [];
let currentPhotoData = '';

// DOM Elements
let contactsContainer;
let emptyState;
let searchInput;

// Counters
let totalCountEl;
let favoritesCountEl;
let emergencyCountEl;
let contactsSubtitleCount;

// Sidebar Containers
let favoritesList;
let emergencyList;

// Modal & Form Elements
let contactModalElement;
let contactModal;
let contactModalLabel;
let contactForm;
let contactIndexInput;

let fullNameInput;
let phoneNumberInput;
let emailAddressInput;
let addressInput;
let groupSelect;
let notesInput;
let isFavoriteInput;
let isEmergencyInput;

// Photo Elements
let changePhotoBtn;
let photoInput;
let avatarPreviewImg;
let avatarPreviewIcon;

// Action Buttons
let openAddModalBtn;
let saveContactBtn;

// Initialize Application after DOM is fully loaded
document.addEventListener('DOMContentLoaded', () => {
  // Bind Elements
  contactsContainer = document.getElementById('contactsContainer');
  emptyState = document.getElementById('emptyState');
  searchInput = document.getElementById('searchInput');

  totalCountEl = document.getElementById('totalCount');
  favoritesCountEl = document.getElementById('favoritesCount');
  emergencyCountEl = document.getElementById('emergencyCount');
  contactsSubtitleCount = document.getElementById('contactsSubtitleCount');

  favoritesList = document.getElementById('favoritesList');
  emergencyList = document.getElementById('emergencyList');

  contactModalElement = document.getElementById('contactModal');
  if (contactModalElement) {
    contactModal = new bootstrap.Modal(contactModalElement);
  }
  contactModalLabel = document.getElementById('contactModalLabel');
  contactForm = document.getElementById('contactForm');
  contactIndexInput = document.getElementById('contactIndex');

  fullNameInput = document.getElementById('fullName');
  phoneNumberInput = document.getElementById('phoneNumber');
  emailAddressInput = document.getElementById('emailAddress');
  addressInput = document.getElementById('addressInput');
  groupSelect = document.getElementById('groupSelect');
  notesInput = document.getElementById('notesInput');
  isFavoriteInput = document.getElementById('isFavorite');
  isEmergencyInput = document.getElementById('isEmergency');

  changePhotoBtn = document.getElementById('changePhotoBtn');
  photoInput = document.getElementById('photoInput');
  avatarPreviewImg = document.getElementById('avatarPreviewImg');
  avatarPreviewIcon = document.getElementById('avatarPreviewIcon');

  openAddModalBtn = document.getElementById('openAddModalBtn');
  saveContactBtn = document.getElementById('saveContactBtn');

  // Setup Event Listeners
  setupEventListeners();

  // Ensure Grid View Class on Container
  if (contactsContainer) {
    contactsContainer.className = 'row g-3';
  }

  // Initial Render
  renderApp();
});

function setupEventListeners() {
  // 1. Change Photo Button Listener
  if (changePhotoBtn && photoInput) {
    changePhotoBtn.addEventListener('click', (e) => {
      e.preventDefault();
      photoInput.click();
    });

    photoInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = function (evt) {
          currentPhotoData = evt.target.result;
          if (avatarPreviewImg && avatarPreviewIcon) {
            avatarPreviewImg.src = currentPhotoData;
            avatarPreviewImg.classList.remove('d-none');
            avatarPreviewIcon.classList.add('d-none');
          }
        };
        reader.readAsDataURL(file);
      }
    });
  }

  // 2. Open Add Modal Listener
  if (openAddModalBtn) {
    openAddModalBtn.addEventListener('click', () => {
      resetModalForm();
    });
  }

  // 3. Save Contact Listener
  if (saveContactBtn) {
    saveContactBtn.addEventListener('click', handleSaveContact);
  }

  // 4. Search Input Listener
  if (searchInput) {
    searchInput.addEventListener('input', renderMainContacts);
  }
}

// Reset Modal Form to Default State
function resetModalForm() {
  if (contactModalLabel) contactModalLabel.textContent = 'Add New Contact';
  if (contactIndexInput) contactIndexInput.value = '';
  if (contactForm) contactForm.reset();
  if (isFavoriteInput) isFavoriteInput.checked = false;
  if (isEmergencyInput) isEmergencyInput.checked = false;
  
  currentPhotoData = '';
  if (avatarPreviewImg && avatarPreviewIcon) {
    avatarPreviewImg.src = '';
    avatarPreviewImg.classList.add('d-none');
    avatarPreviewIcon.classList.remove('d-none');
  }
}

// Save / Update Contact Logic
function handleSaveContact() {
  const name = fullNameInput ? fullNameInput.value.trim() : '';
  const phone = phoneNumberInput ? phoneNumberInput.value.trim() : '';

  if (!name || !phone) {
    Swal.fire({
      icon: 'warning',
      title: 'Missing Information',
      text: 'Please enter both full name and phone number.',
      confirmButtonColor: '#6366f1'
    });
    return;
  }

  const index = contactIndexInput ? contactIndexInput.value : '';
  const newContact = {
    name: name,
    phone: phone,
    email: emailAddressInput ? emailAddressInput.value.trim() : '',
    address: addressInput ? addressInput.value.trim() : '',
    group: groupSelect ? groupSelect.value : '',
    notes: notesInput ? notesInput.value.trim() : '',
    isFavorite: isFavoriteInput ? isFavoriteInput.checked : false,
    isEmergency: isEmergencyInput ? isEmergencyInput.checked : false,
    photo: currentPhotoData
  };

  if (index === '') {
    contacts.push(newContact);
  } else {
    contacts[index] = newContact;
  }

  if (contactModal) {
    contactModal.hide();
  }

  renderApp();

  // رسالة التأكيد بعد الإضافة / التعديل (شكل الصورة 3)
  Swal.fire({
    icon: 'success',
    title: index === '' ? 'Added!' : 'Updated!',
    text: index === '' ? 'Contact has been added successfully.' : 'Contact has been updated successfully.',
    showConfirmButton: false,
    timer: 2000,
    customClass: {
      popup: 'rounded-4 border-0 p-4',
      title: 'fw-bold text-dark fs-4',
      htmlContainer: 'text-secondary'
    }
  });
}

// Confirm & Delete Contact Logic
window.deleteContact = function (index) {
  const contactName = contacts[index].name;

  // 1. رسالة التأكيد قبل الحذف (شكل الصورة 1)
  Swal.fire({
    title: 'Delete Contact?',
    text: `Are you sure you want to delete ${contactName}?\nThis action cannot be undone.`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Yes, delete it!',
    cancelButtonText: 'Cancel',
    confirmButtonColor: '#dc3545',
    cancelButtonColor: '#6c757d',
    reverseButtons: false,
    customClass: {
      popup: 'rounded-4 border-0 p-4',
      title: 'fw-bold text-dark fs-4',
      htmlContainer: 'text-secondary fs-6',
      confirmButton: 'px-3 py-2 fw-semibold rounded-3',
      cancelButton: 'px-3 py-2 fw-semibold rounded-3 ms-2'
    }
  }).then((result) => {
    // 2. إذا تم الضغط على Yes, delete it!
    if (result.isConfirmed) {
      contacts.splice(index, 1);
      renderApp();

      // رسالة النجاح بعد الحذف (شكل الصورة 2)
      Swal.fire({
        icon: 'success',
        title: 'Deleted!',
        text: 'Contact has been deleted.',
        showConfirmButton: false,
        timer: 2000,
        customClass: {
          popup: 'rounded-4 border-0 p-4',
          title: 'fw-bold text-dark fs-4',
          htmlContainer: 'text-secondary'
        }
      });
    }
  });
};

// Render Application State
function renderApp() {
  saveToLocalStorage();
  updateCounters();
  renderMainContacts();
  renderFavoritesSidebar();
  renderEmergencySidebar();
}

// Save Data to LocalStorage
function saveToLocalStorage() {
  localStorage.setItem('contactHub_data', JSON.stringify(contacts));
}

// Update Counter Displays
function updateCounters() {
  const total = contacts.length;
  const favs = contacts.filter(c => c.isFavorite).length;
  const emerg = contacts.filter(c => c.isEmergency).length;

  if (totalCountEl) totalCountEl.textContent = total;
  if (favoritesCountEl) favoritesCountEl.textContent = favs;
  if (emergencyCountEl) emergencyCountEl.textContent = emerg;
  if (contactsSubtitleCount) contactsSubtitleCount.textContent = total;
}

// Helper: Get Name Initials
function getInitials(name) {
  if (!name) return 'CH';
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
}

// Render Main Contacts List
function renderMainContacts() {
  if (!contactsContainer) return;

  const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
  contactsContainer.innerHTML = '';

  const filtered = contacts.filter(c => 
    c.name.toLowerCase().includes(query) ||
    c.phone.includes(query) ||
    (c.email && c.email.toLowerCase().includes(query)) ||
    (c.address && c.address.toLowerCase().includes(query))
  );

  if (filtered.length === 0) {
    if (emptyState) emptyState.classList.remove('d-none');
    return;
  }

  if (emptyState) emptyState.classList.add('d-none');

  filtered.forEach((contact) => {
    const originalIndex = contacts.indexOf(contact);
    const col = document.createElement('div');
    col.className = 'col-12 col-md-6';

    let avatarContent = contact.photo 
      ? `<img src="${contact.photo}" class="rounded-circle w-100 h-100" style="object-fit: cover;" alt="${escapeHtml(contact.name)}">`
      : `<span class="fw-bold fs-5 text-white">${getInitials(contact.name)}</span>`;

    const favBadge = contact.isFavorite 
      ? `<div class="position-absolute top-0 end-0 bg-warning text-white rounded-circle d-flex align-items-center justify-content-center shadow-sm" style="width: 20px; height: 20px; font-size: 10px; transform: translate(25%, -25%); border: 2px solid #fff;"><i class="fa-solid fa-star"></i></div>` 
      : '';

    const emergBadge = contact.isEmergency 
      ? `<div class="position-absolute bottom-0 end-0 bg-danger text-white rounded-circle d-flex align-items-center justify-content-center shadow-sm" style="width: 20px; height: 20px; font-size: 10px; transform: translate(25%, 25%); border: 2px solid #fff;"><i class="fa-solid fa-heart-pulse"></i></div>` 
      : '';

    col.innerHTML = `
      <div class="card border-0 shadow-sm-soft p-3 rounded-4 bg-white h-100 d-flex flex-column justify-content-between">
        <div>
          <!-- Header Profile Row -->
          <div class="d-flex align-items-start gap-3 mb-3">
            <div class="position-relative flex-shrink-0">
              <div class="rounded-circle bg-primary d-flex align-items-center justify-content-center" style="width: 48px; height: 48px;">
                ${avatarContent}
              </div>
              ${favBadge}
              ${emergBadge}
            </div>
            <div class="overflow-hidden">
              <h6 class="fw-bold text-dark mb-1 text-truncate">${escapeHtml(contact.name)}</h6>
              <div class="text-muted small d-flex align-items-center gap-1">
                <i class="fa-solid fa-phone text-primary extra-small"></i>
                <span>${escapeHtml(contact.phone)}</span>
              </div>
            </div>
          </div>

          <!-- Email Section -->
          ${contact.email ? `
            <div class="text-muted small d-flex align-items-center gap-2 mb-2">
              <span class="rounded-2 p-1 bg-light text-primary"><i class="fa-solid fa-envelope extra-small"></i></span>
              <span class="text-truncate">${escapeHtml(contact.email)}</span>
            </div>
          ` : ''}

          <!-- Address Section -->
          ${contact.address ? `
            <div class="text-muted small d-flex align-items-center gap-2 mb-2">
              <span class="rounded-2 p-1 bg-light text-success"><i class="fa-solid fa-location-dot extra-small"></i></span>
              <span class="text-truncate">${escapeHtml(contact.address)}</span>
            </div>
          ` : ''}

          <!-- Emergency Badge -->
          ${contact.isEmergency ? `
            <div class="mt-2 mb-3">
              <span class="badge bg-danger-subtle text-danger fw-medium rounded-pill px-2.5 py-1 extra-small">
                <i class="fa-solid fa-heart-pulse me-1"></i> Emergency
              </span>
            </div>
          ` : ''}
        </div>

        <!-- Footer Actions Bar -->
        <div class="d-flex align-items-center justify-content-between border-top pt-3 mt-2">
          <!-- Direct Call / Mail Buttons -->
          <div class="d-flex align-items-center gap-2">
            <a href="tel:${contact.phone}" class="btn btn-sm btn-light rounded-circle text-success d-flex align-items-center justify-content-center" style="width: 32px; height: 32px;" title="Call">
              <i class="fa-solid fa-phone extra-small"></i>
            </a>
            ${contact.email ? `
              <a href="mailto:${contact.email}" class="btn btn-sm btn-light rounded-circle text-primary d-flex align-items-center justify-content-center" style="width: 32px; height: 32px;" title="Email">
                <i class="fa-solid fa-envelope extra-small"></i>
              </a>
            ` : ''}
          </div>

          <!-- Quick Action Toggles & Edit/Delete -->
          <div class="d-flex align-items-center gap-1">
            <button class="btn btn-sm btn-light rounded-circle ${contact.isFavorite ? 'text-warning bg-warning-subtle' : 'text-muted'}" style="width: 32px; height: 32px;" onclick="toggleFavorite(${originalIndex})" title="Favorite">
              <i class="${contact.isFavorite ? 'fa-solid' : 'fa-regular'} fa-star extra-small"></i>
            </button>
            <button class="btn btn-sm btn-light rounded-circle ${contact.isEmergency ? 'text-danger bg-danger-subtle' : 'text-muted'}" style="width: 32px; height: 32px;" onclick="toggleEmergency(${originalIndex})" title="Emergency">
              <i class="fa-solid fa-heart-pulse extra-small"></i>
            </button>
            <button class="btn btn-sm btn-light rounded-circle text-secondary" style="width: 32px; height: 32px;" onclick="openEditModal(${originalIndex})" title="Edit">
              <i class="fa-solid fa-pen extra-small"></i>
            </button>
            <button class="btn btn-sm btn-light rounded-circle text-danger" style="width: 32px; height: 32px;" onclick="deleteContact(${originalIndex})" title="Delete">
              <i class="fa-solid fa-trash extra-small"></i>
            </button>
          </div>
        </div>
      </div>
    `;
    contactsContainer.appendChild(col);
  });
}

// Render Favorites Panel
function renderFavoritesSidebar() {
  if (!favoritesList) return;

  const favorites = contacts.filter(c => c.isFavorite);
  if (favorites.length === 0) {
    favoritesList.innerHTML = `<p class="text-muted text-center py-4 extra-small mb-0">No favorites yet</p>`;
    return;
  }

  favoritesList.innerHTML = favorites.map(c => `
    <div class="d-flex align-items-center justify-content-between p-2 rounded-3 bg-white shadow-sm">
      <div class="d-flex align-items-center gap-2 overflow-hidden me-2">
        <div class="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center flex-shrink-0 fw-bold" style="width: 36px; height: 36px; font-size: 12px;">
          ${c.photo ? `<img src="${c.photo}" class="rounded-circle w-100 h-100" style="object-fit:cover;">` : getInitials(c.name)}
        </div>
        <div class="overflow-hidden">
          <p class="mb-0 fw-bold small text-dark text-truncate">${escapeHtml(c.name)}</p>
          <span class="text-muted extra-small text-truncate d-block">${escapeHtml(c.phone)}</span>
        </div>
      </div>
      <a href="tel:${c.phone}" class="btn btn-sm bg-success-subtle text-success rounded-3 d-flex align-items-center justify-content-center p-2" title="Call">
        <i class="fa-solid fa-phone extra-small"></i>
      </a>
    </div>
  `).join('');
}

// Render Emergency Panel
function renderEmergencySidebar() {
  if (!emergencyList) return;

  const emergencies = contacts.filter(c => c.isEmergency);
  if (emergencies.length === 0) {
    emergencyList.innerHTML = `<p class="text-muted text-center py-4 extra-small mb-0">No emergency contacts</p>`;
    return;
  }

  emergencyList.innerHTML = emergencies.map(c => `
    <div class="d-flex align-items-center justify-content-between p-2 rounded-3 bg-white shadow-sm">
      <div class="d-flex align-items-center gap-2 overflow-hidden me-2">
        <div class="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center flex-shrink-0 fw-bold" style="width: 36px; height: 36px; font-size: 12px;">
          ${c.photo ? `<img src="${c.photo}" class="rounded-circle w-100 h-100" style="object-fit:cover;">` : getInitials(c.name)}
        </div>
        <div class="overflow-hidden">
          <p class="mb-0 fw-bold small text-dark text-truncate">${escapeHtml(c.name)}</p>
          <span class="text-muted extra-small text-truncate d-block">${escapeHtml(c.phone)}</span>
        </div>
      </div>
      <a href="tel:${c.phone}" class="btn btn-sm bg-danger-subtle text-danger rounded-3 d-flex align-items-center justify-content-center p-2" title="Call">
        <i class="fa-solid fa-phone extra-small"></i>
      </a>
    </div>
  `).join('');
}

// Global Window Functions for Inline Onclick Handlers
window.toggleFavorite = function (index) {
  contacts[index].isFavorite = !contacts[index].isFavorite;
  renderApp();
};

window.toggleEmergency = function (index) {
  contacts[index].isEmergency = !contacts[index].isEmergency;
  renderApp();
};

window.openEditModal = function (index) {
  const contact = contacts[index];
  if (!contact) return;

  contactModalLabel.textContent = 'Edit Contact';
  contactIndexInput.value = index;

  fullNameInput.value = contact.name;
  phoneNumberInput.value = contact.phone;
  emailAddressInput.value = contact.email || '';
  addressInput.value = contact.address || '';
  groupSelect.value = contact.group || '';
  notesInput.value = contact.notes || '';
  isFavoriteInput.checked = !!contact.isFavorite;
  isEmergencyInput.checked = !!contact.isEmergency;

  currentPhotoData = contact.photo || '';
  if (currentPhotoData) {
    avatarPreviewImg.src = currentPhotoData;
    avatarPreviewImg.classList.remove('d-none');
    avatarPreviewIcon.classList.add('d-none');
  } else {
    avatarPreviewImg.src = '';
    avatarPreviewImg.classList.add('d-none');
    avatarPreviewIcon.classList.remove('d-none');
  }

  if (contactModal) {
    contactModal.show();
  }
};

// Helper: XSS Protection
function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}