const STORAGE_KEYS = {
    groups: 'roscaGroups',
    users: 'roscaUsers',
    currentUser: 'currentUser'
};

let groups = JSON.parse(localStorage.getItem(STORAGE_KEYS.groups)) || [];
let currentUser = JSON.parse(localStorage.getItem(STORAGE_KEYS.currentUser)) || null;

const handleLogoutClick = (event) => {
    event.preventDefault();
    handleLogout();
};

document.addEventListener('DOMContentLoaded', () => {
    setCurrentYear();
    bindNavigation();
    updateAuthLink();
    bindNewsletterForm();
    bindModalDismiss();

    const page = document.body.dataset.page || 'home';

    switch (page) {
        case 'dashboard':
            initDashboardPage();
            break;
        case 'groups':
            initGroupsPage();
            break;
        case 'auth':
            initAuthPage();
            break;
        case 'about':
            initAboutPage();
            break;
        default:
            initHomePage();
            break;
    }
});

function setCurrentYear() {
    const yearEl = document.getElementById('copyrightYear');
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }
}

function bindNavigation() {
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            navMenu.classList.toggle('is-open');
        });

        navMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => navMenu.classList.remove('is-open'));
        });
    }

    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-link').forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPath || (href === 'index.html' && currentPath === '')) {
            link.classList.add('active');
        }
    });
}

function updateAuthLink() {
    const authLink = document.getElementById('loginBtn');
    if (!authLink) return;

    authLink.removeEventListener('click', handleLogoutClick);

    if (currentUser) {
        authLink.textContent = `Logout (${currentUser.username})`;
        authLink.setAttribute('href', '#');
        authLink.classList.add('nav-link--logout');
        authLink.addEventListener('click', handleLogoutClick);
    } else {
        authLink.textContent = 'Login';
        authLink.setAttribute('href', 'auth.html');
        authLink.classList.remove('nav-link--logout');
    }
}

function bindNewsletterForm() {
    const newsletterForm = document.getElementById('newsletterForm');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const input = newsletterForm.querySelector('input[type="email"]');
            if (input && input.value) {
                alert('Thanks for subscribing! We will be in touch soon.');
                input.value = '';
            }
        });
    }
}

function bindModalDismiss() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (event) => {
            if (event.target === modal) {
                modal.classList.remove('is-active');
            }
        });
    });

    document.querySelectorAll('[data-close-modal]').forEach(button => {
        button.addEventListener('click', () => {
            const modalId = button.getAttribute('data-close-modal');
            closeModal(modalId);
        });
    });
}

function initHomePage() {
    // Home page specific interactions can be added here if needed
}

function initAboutPage() {
    document.querySelectorAll('.accordion__trigger').forEach(trigger => {
        trigger.addEventListener('click', () => {
            const item = trigger.closest('.accordion__item');
            const isOpen = item.classList.contains('is-open');

            document.querySelectorAll('.accordion__item').forEach(i => i.classList.remove('is-open'));

            if (!isOpen) {
                item.classList.add('is-open');
            }
        });
    });
}

function initDashboardPage() {
    if (!currentUser) {
        displayAuthPrompt();
    }

    const createGroupTriggers = [
        document.getElementById('createGroupBtn'),
        document.getElementById('createGroupBtnSecondary')
    ].filter(Boolean);

    createGroupTriggers.forEach(trigger => {
        trigger.addEventListener('click', () => {
            if (!ensureAuthenticated()) return;
            showModal('createGroupModal');
        });
    });

    const createGroupForm = document.getElementById('createGroupForm');
    if (createGroupForm) {
        createGroupForm.addEventListener('submit', (event) => {
            event.preventDefault();
            handleCreateGroup();
        });
    }

    loadCollections();
}

function initGroupsPage() {
    loadCollections();

    const filterForm = document.getElementById('groupFilters');
    if (filterForm) {
        filterForm.addEventListener('change', loadCollections);
    }
}

function initAuthPage() {
    const tabs = document.querySelectorAll('.auth__toggle .auth-tab');
    const forms = document.querySelectorAll('.form--auth');

    const switchForm = (target) => {
        tabs.forEach(tab => tab.classList.toggle('active', tab.dataset.target === target));
        forms.forEach(form => form.classList.toggle('active', form.id === target));
    };

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            switchForm(tab.dataset.target);
        });
    });

    document.querySelectorAll('.js-auth-switch').forEach(button => {
        button.addEventListener('click', (event) => {
            event.preventDefault();
            const target = button.dataset.target;
            if (target) {
                switchForm(target);
            }
        });
    });

    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', (event) => {
            event.preventDefault();
            handleLogin();
        });
    }

    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', (event) => {
            event.preventDefault();
            handleRegister();
        });
    }

    if (currentUser) {
        switchForm('loginForm');
    }
}

function ensureAuthenticated() {
    if (!currentUser) {
        alert('Please log in to continue.');
        window.location.href = 'auth.html';
        return false;
    }
    return true;
}

function displayAuthPrompt() {
    const authNotice = document.getElementById('authNotice');
    if (authNotice) {
        authNotice.classList.remove('hidden');
    }
}

function handleLogin() {
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    if (!usernameInput || !passwordInput) return;

    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();

    const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.users)) || [];
    const user = users.find(u => u.username === username && u.password === password);

    if (user) {
        currentUser = { username: user.username, email: user.email };
        localStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(currentUser));
        updateAuthLink();
        alert('Login successful!');
        window.location.href = 'dashboard.html';
    } else {
        alert('Invalid username or password');
    }
}

function handleRegister() {
    const usernameInput = document.getElementById('regUsername');
    const emailInput = document.getElementById('regEmail');
    const passwordInput = document.getElementById('regPassword');

    if (!usernameInput || !emailInput || !passwordInput) return;

    const username = usernameInput.value.trim();
    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();

    if (!username || !email || !password) {
        alert('Please fill in all required fields.');
        return;
    }

    const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.users)) || [];

    if (users.find(user => user.username === username)) {
        alert('Username already exists. Please choose another one.');
        return;
    }

    users.push({ username, email, password });
    localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));

    currentUser = { username, email };
    localStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(currentUser));
    updateAuthLink();

    alert('Registration successful! You are now logged in.');
    window.location.href = 'dashboard.html';
}

function handleLogout() {
    currentUser = null;
    localStorage.removeItem(STORAGE_KEYS.currentUser);
    updateAuthLink();
    alert('Logged out successfully');
    window.location.href = 'index.html';
}

function showModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('is-active');
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('is-active');
    }
}

function handleCreateGroup() {
    if (!ensureAuthenticated()) return;

    const nameInput = document.getElementById('groupName');
    const amountInput = document.getElementById('contributionAmount');
    const periodInput = document.getElementById('rotationPeriod');
    const sizeInput = document.getElementById('groupSize');
    const descriptionInput = document.getElementById('groupDescription');

    if (!nameInput || !amountInput || !periodInput || !sizeInput) return;

    const newGroup = {
        id: Date.now().toString(),
        name: nameInput.value.trim(),
        description: descriptionInput?.value.trim() || 'No description provided.',
        owner: currentUser.username,
        contributionAmount: parseFloat(amountInput.value),
        rotationPeriod: periodInput.value,
        totalMembers: parseInt(sizeInput.value, 10),
        members: [{
            username: currentUser.username,
            email: currentUser.email,
            joinedDate: new Date().toISOString(),
            status: 'active'
        }],
        currentRotation: 0,
        totalRotations: parseInt(sizeInput.value, 10),
        contributions: [],
        payouts: [],
        createdAt: new Date().toISOString(),
        status: 'active'
    };

    if (!newGroup.name || Number.isNaN(newGroup.contributionAmount) || Number.isNaN(newGroup.totalMembers)) {
        alert('Please provide valid group details.');
        return;
    }

    groups.push(newGroup);
    localStorage.setItem(STORAGE_KEYS.groups, JSON.stringify(groups));

    if (document.getElementById('createGroupForm')) {
        document.getElementById('createGroupForm').reset();
    }

    closeModal('createGroupModal');
    loadCollections();
    alert('Group created successfully!');
}

function loadCollections() {
    groups = JSON.parse(localStorage.getItem(STORAGE_KEYS.groups)) || [];
    currentUser = JSON.parse(localStorage.getItem(STORAGE_KEYS.currentUser)) || currentUser;

    const userGroups = currentUser
        ? groups.filter(group => group.members.some(member => member.username === currentUser.username))
        : [];

    updateStats(userGroups);
    displayGroups(userGroups, 'groupsList');

    let groupsForAll = [...groups];
    const filtersForm = document.getElementById('groupFilters');
    if (filtersForm) {
        const statusValue = filtersForm.elements['status']?.value || 'all';
        const cadenceValue = filtersForm.elements['cadence']?.value || 'all';

        if (statusValue !== 'all') {
            groupsForAll = groupsForAll.filter(group => {
                if (statusValue === 'active') return group.status !== 'completed';
                if (statusValue === 'completed') return group.status === 'completed';
                return true;
            });
        }

        if (cadenceValue !== 'all') {
            groupsForAll = groupsForAll.filter(group => group.rotationPeriod === cadenceValue);
        }
    }

    displayGroups(groupsForAll, 'allGroupsList');
}

function updateStats(userGroups) {
    const totalGroupsEl = document.getElementById('totalGroups');
    const totalSavingsEl = document.getElementById('totalSavings');
    const pendingPayoutsEl = document.getElementById('pendingPayouts');
    const completedRotationsEl = document.getElementById('completedRotations');

    if (!totalGroupsEl || !totalSavingsEl || !pendingPayoutsEl || !completedRotationsEl) return;

    const totalGroups = userGroups.length;
    const totalSavings = userGroups.reduce((sum, group) => {
        const totalContributions = group.contributions.length * group.contributionAmount;
        return sum + totalContributions;
    }, 0);

    const pendingPayouts = userGroups.filter(group => {
        const userPayout = group.payouts.find(payout => payout.username === currentUser?.username);
        return !userPayout && group.currentRotation < group.totalRotations;
    }).length;

    const completedRotations = userGroups.reduce((sum, group) => sum + group.currentRotation, 0);

    totalGroupsEl.textContent = totalGroups;
    totalSavingsEl.textContent = `₹${totalSavings.toFixed(2)}`;
    pendingPayoutsEl.textContent = pendingPayouts;
    completedRotationsEl.textContent = completedRotations;
}

function displayGroups(groupsToDisplay, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (!groupsToDisplay.length) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-circle-plus"></i>
                <h4>No groups found</h4>
                <p>Create your first rotational savings group to get started.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = groupsToDisplay.map(group => buildGroupCard(group)).join('');
}

function buildGroupCard(group) {
    const totalPool = group.contributions.length * group.contributionAmount;
    const progress = group.totalRotations ? (group.currentRotation / group.totalRotations) * 100 : 0;
    const nextRotationNumber = group.currentRotation + 1;
    const nextPayoutAmount = group.contributionAmount * group.totalMembers;
    const rotationLabel = group.rotationPeriod.charAt(0).toUpperCase() + group.rotationPeriod.slice(1);

    return `
        <article class="group-card" onclick="showGroupDetail('${group.id}')">
            <div class="group-card__header">
                <div>
                    <h3>${group.name}</h3>
                    <p>${rotationLabel} contributions • ${group.totalMembers} members</p>
                </div>
                <span class="tag">
                    <i class="fas fa-signal"></i>
                    ${group.status === 'completed' ? 'Completed' : 'Active'}
                </span>
            </div>
            <ul class="group-card__meta">
                <li>
                    <span>Current pool</span>
                    <strong>₹${totalPool.toFixed(2)}</strong>
                </li>
                <li>
                    <span>Next payout</span>
                    <strong>₹${nextPayoutAmount.toFixed(2)}</strong>
                </li>
                <li>
                    <span>Rotation</span>
                    <strong>${group.currentRotation}/${group.totalRotations}</strong>
                </li>
            </ul>
            <div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${progress}%"></div>
                </div>
                <small>Rotation ${nextRotationNumber > group.totalRotations ? group.totalRotations : nextRotationNumber} of ${group.totalRotations}</small>
            </div>
        </article>
    `;
}

function showGroupDetail(groupId) {
    const group = groups.find(entry => entry.id === groupId);
    if (!group) return;

    const modal = document.getElementById('groupDetailModal');
    const content = document.getElementById('groupDetailContent');
    if (!modal || !content) return;

    const totalPool = group.contributions.length * group.contributionAmount;
    const progress = group.totalRotations ? (group.currentRotation / group.totalRotations) * 100 : 0;
    const nextRecipient = group.members[group.currentRotation] || null;

    content.innerHTML = `
        <header class="modal__header">
            <div>
                <h2>${group.name}</h2>
                <p class="modal__subtitle">${group.description}</p>
            </div>
            <span class="tag">
                <i class="fas fa-signal"></i>
                ${group.status === 'completed' ? 'Completed' : 'Active'}
            </span>
        </header>

        <div class="grid grid--split">
            <div class="info-card">
                <h4>Group Overview</h4>
                <ul class="info-list">
                    <li><span>Owner</span><strong>${group.owner}</strong></li>
                    <li><span>Contribution</span><strong>₹${group.contributionAmount} / ${group.rotationPeriod}</strong></li>
                    <li><span>Members</span><strong>${group.members.length} of ${group.totalMembers}</strong></li>
                    <li><span>Total pool</span><strong>₹${totalPool.toFixed(2)}</strong></li>
                    <li><span>Rotation</span><strong>${group.currentRotation}/${group.totalRotations}</strong></li>
                    ${nextRecipient ? `<li><span>Next payout</span><strong>${nextRecipient.username}</strong></li>` : ''}
                </ul>
            </div>
            <div class="info-card">
                <h4>Progress</h4>
                <div class="progress-bar" style="margin: 1rem 0;">
                    <div class="progress-fill" style="width: ${progress}%"></div>
                </div>
                <p>${group.currentRotation} of ${group.totalRotations} rotations completed.</p>
                <div class="member-list" style="margin-top: 1.5rem;">
                    ${group.members.map((member, index) => {
                        const hasReceived = group.payouts.some(payout => payout.username === member.username);
                        const isNext = index === group.currentRotation;
                        let statusClass = 'pending';
                        let statusLabel = 'Pending';

                        if (hasReceived) {
                            statusClass = 'received';
                            statusLabel = 'Received';
                        } else if (isNext) {
                            statusClass = 'pending';
                            statusLabel = 'Next';
                        } else if (group.contributions.some(contribution => contribution.username === member.username)) {
                            statusClass = 'paid';
                            statusLabel = 'Paid';
                        }

                        return `
                            <div class="member-item">
                                <div>
                                    <div class="member-name">${member.username}</div>
                                    <small>${member.email || '—'}</small>
                                </div>
                                <span class="member-status ${statusClass}">${statusLabel}</span>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        </div>

        ${currentUser && group.members.some(member => member.username === currentUser.username) ? `
            <div class="form__actions" style="margin-top: 2rem;">
                <button class="btn btn--primary" onclick="recordContribution('${group.id}')">
                    <i class="fas fa-plus"></i> Record Contribution
                </button>
                ${group.currentRotation < group.totalRotations ? `
                <button class="btn btn--ghost" onclick="processPayout('${group.id}')">
                    <i class="fas fa-hand-holding-usd"></i> Process Payout
                </button>` : ''}
            </div>
        ` : ''}
    `;

    modal.classList.add('is-active');
}

function recordContribution(groupId) {
    if (!ensureAuthenticated()) return;

    const group = groups.find(entry => entry.id === groupId);
    if (!group) return;

    if (!group.members.some(member => member.username === currentUser.username)) {
        alert('Only members of this group can record contributions.');
        return;
    }

    const contribution = {
        id: Date.now().toString(),
        username: currentUser.username,
        amount: group.contributionAmount,
        date: new Date().toISOString()
    };

    group.contributions.push(contribution);
    localStorage.setItem(STORAGE_KEYS.groups, JSON.stringify(groups));

    showGroupDetail(groupId);
    loadCollections();
    alert('Contribution recorded successfully!');
}

function processPayout(groupId) {
    if (!ensureAuthenticated()) return;

    const group = groups.find(entry => entry.id === groupId);
    if (!group) return;

    if (group.currentRotation >= group.totalRotations) {
        alert('All rotations have been completed.');
        return;
    }

    const memberUsernames = group.members.map(member => member.username);
    const requiredContributions = group.currentRotation + 1;
    const allContributed = memberUsernames.every(username => {
        const contributionCount = group.contributions.filter(contribution => contribution.username === username).length;
        return contributionCount >= requiredContributions;
    });

    if (!allContributed) {
        alert('Not all members have contributed for this rotation.');
        return;
    }

    const recipient = group.members[group.currentRotation];
    const payoutAmount = group.contributionAmount * group.totalMembers;

    const payout = {
        id: Date.now().toString(),
        username: recipient.username,
        amount: payoutAmount,
        rotation: group.currentRotation + 1,
        date: new Date().toISOString()
    };

    group.payouts.push(payout);
    group.currentRotation += 1;

    if (group.currentRotation >= group.totalRotations) {
        group.status = 'completed';
    }

    localStorage.setItem(STORAGE_KEYS.groups, JSON.stringify(groups));

    showGroupDetail(groupId);
    loadCollections();
    alert(`Payout of ₹${payoutAmount.toFixed(2)} processed for ${recipient.username}!`);
}

// Expose functions for inline handlers
window.showGroupDetail = showGroupDetail;
window.recordContribution = recordContribution;
window.processPayout = processPayout;
window.closeModal = closeModal;

