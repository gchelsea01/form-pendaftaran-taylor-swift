const ticketInputs = document.querySelectorAll('input[name="ticket_type"]');
const quantityInput = document.querySelector('#quantity');
const summaryTicket = document.querySelector('#summary-ticket');
const summaryQuantity = document.querySelector('#summary-quantity');
const summaryTotal = document.querySelector('#summary-total');
const registrationForm = document.querySelector('#registration-form');
const rupiah = new Intl.NumberFormat('id-ID');

function updateSummary() {
    const selectedTicket = document.querySelector('input[name="ticket_type"]:checked');

    if (!selectedTicket) {
        document.querySelectorAll('.ticket-card').forEach((card) => card.classList.remove('is-selected'));
        quantityInput.disabled = true;
        summaryTicket.textContent = 'Tiket habis';
        summaryQuantity.textContent = `${quantityInput.value} tiket`;
        summaryTotal.textContent = `Rp ${rupiah.format(0)}`;
        return;
    }

    quantityInput.disabled = false;

    const maxQuantity = Math.min(4, Number(selectedTicket.dataset.remaining));
    Array.from(quantityInput.options).forEach((option) => {
        option.disabled = Number(option.value) > maxQuantity;
    });

    if (Number(quantityInput.value) > maxQuantity) {
        quantityInput.value = String(maxQuantity);
    }

    const quantity = Number(quantityInput.value);
    summaryTicket.textContent = selectedTicket.dataset.name;
    summaryQuantity.textContent = `${quantity} tiket`;
    summaryTotal.textContent = `Rp ${rupiah.format(Number(selectedTicket.dataset.price) * quantity)}`;

    document.querySelectorAll('.ticket-card').forEach((card) => card.classList.remove('is-selected'));
    selectedTicket.closest('.ticket-card').classList.add('is-selected');
}

function updateTicketAvailability(update) {
    const ticketInput = Array.from(ticketInputs).find((input) => input.value === update.slug);
    const quota = Number(update.quota);
    const sold = Number(update.sold);

    if (!ticketInput || !Number.isFinite(quota) || !Number.isFinite(sold)) {
        console.error('Received an invalid ticket availability update.', update);
        return;
    }

    const remaining = Math.max(0, quota - sold);
    const ticketCard = ticketInput.closest('.ticket-card');
    const availability = ticketCard.querySelector('.ticket-availability');
    ticketInput.dataset.remaining = String(remaining);
    ticketInput.disabled = remaining === 0;
    ticketCard.classList.toggle('is-sold-out', remaining === 0);
    availability.textContent = remaining === 0
        ? 'Habis terjual'
        : `${rupiah.format(remaining)} tiket tersedia`;

    if (ticketInput.checked && ticketInput.disabled) {
        ticketInput.checked = false;
        const nextAvailableTicket = Array.from(ticketInputs).find((input) => !input.disabled);

        if (nextAvailableTicket) {
            nextAvailableTicket.checked = true;
        }
    }

    syncSubmitAvailability();
    updateSummary();
}

ticketInputs.forEach((input) => input.addEventListener('change', updateSummary));
quantityInput.addEventListener('change', updateSummary);
updateSummary();

const supabaseUrl = registrationForm.dataset.supabaseUrl;
const supabaseKey = registrationForm.dataset.supabaseKey;
const supabaseClient = (window.supabase && supabaseUrl && supabaseKey)
    ? window.supabase.createClient(supabaseUrl, supabaseKey)
    : null;

const profileMenu = document.querySelector('#profile-menu');
const profileTrigger = document.querySelector('#profile-trigger');
const profileDropdown = document.querySelector('#profile-dropdown');
const profileLabel = document.querySelector('#profile-label');
const authLoggedOut = document.querySelector('#auth-logged-out');
const authLoggedIn = document.querySelector('#auth-logged-in');
const authTabs = document.querySelectorAll('.auth-tab');
const authNameField = document.querySelector('#auth-name-field');
const authNameInput = document.querySelector('#auth-name');
const authEmailInput = document.querySelector('#auth-email');
const authPasswordInput = document.querySelector('#auth-password');
const authSubmitBtn = document.querySelector('#auth-submit-btn');
const authFeedback = document.querySelector('#auth-feedback');
const authUserEmail = document.querySelector('#auth-user-email');
const authLogoutBtn = document.querySelector('#auth-logout-btn');
const authGuardNotice = document.querySelector('#auth-guard-notice');
const openProfileAuthBtn = document.querySelector('#open-profile-auth-btn');
const accessTokenInput = document.querySelector('#supabase_access_token');
const submitButton = registrationForm.querySelector('button[type="submit"]');

let authMode = 'signin';
let currentSession = null;

function setProfileDropdownOpen(isOpen) {
    if (!profileDropdown || !profileTrigger) return;
    profileDropdown.hidden = !isOpen;
    profileTrigger.setAttribute('aria-expanded', String(isOpen));
    if (isOpen && !currentSession && authEmailInput) {
        authEmailInput.focus();
    }
}

if (profileTrigger) {
    profileTrigger.addEventListener('click', (event) => {
        event.stopPropagation();
        const willOpen = profileDropdown ? profileDropdown.hidden : false;
        setProfileDropdownOpen(willOpen);
    });
}

document.addEventListener('click', (event) => {
    if (profileMenu && !profileMenu.contains(event.target)) {
        setProfileDropdownOpen(false);
    }
});

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        setProfileDropdownOpen(false);
    }
});

if (openProfileAuthBtn) {
    openProfileAuthBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        setProfileDropdownOpen(true);
    });
}

function setAuthFeedback(message, type = '') {
    if (!authFeedback) return;
    authFeedback.textContent = message;
    authFeedback.classList.remove('is-error', 'is-success');
    if (type) {
        authFeedback.classList.add(type);
    }
}

function syncSubmitAvailability() {
    const hasAvailableTicket = Array.from(ticketInputs).some((input) => !input.disabled);
    submitButton.disabled = !hasAvailableTicket;
}

function applyAuthSession(session) {
    currentSession = session || null;
    const user = currentSession?.user || null;

    if (accessTokenInput) {
        accessTokenInput.value = currentSession?.access_token || '';
    }

    if (user) {
        if (authLoggedOut) authLoggedOut.hidden = true;
        if (authLoggedIn) authLoggedIn.hidden = false;
        if (authUserEmail) authUserEmail.textContent = user.email || '';
        if (profileLabel) profileLabel.textContent = user.email || 'Profil';
        if (profileTrigger) profileTrigger.classList.add('is-authenticated');
        if (authGuardNotice) authGuardNotice.hidden = true;
    } else {
        if (authLoggedOut) authLoggedOut.hidden = false;
        if (authLoggedIn) authLoggedIn.hidden = true;
        if (authUserEmail) authUserEmail.textContent = '';
        if (profileLabel) profileLabel.textContent = 'Masuk / Daftar';
        if (profileTrigger) profileTrigger.classList.remove('is-authenticated');
    }

    syncSubmitAvailability();
}

registrationForm.addEventListener('submit', (event) => {
    if (supabaseClient && !currentSession?.access_token) {
        event.preventDefault();
        if (authGuardNotice) {
            authGuardNotice.hidden = false;
            authGuardNotice.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        setAuthFeedback('Silakan masuk atau daftar akun terlebih dahulu untuk membeli tiket.', 'is-error');
        setProfileDropdownOpen(true);
    }
});

authTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
        authMode = tab.dataset.authMode === 'signup' ? 'signup' : 'signin';
        authTabs.forEach((item) => {
            const active = item === tab;
            item.classList.toggle('is-active', active);
            item.setAttribute('aria-selected', String(active));
        });

        if (authNameField) {
            authNameField.hidden = authMode !== 'signup';
        }
        if (authPasswordInput) {
            authPasswordInput.autocomplete = authMode === 'signup' ? 'new-password' : 'current-password';
        }
        if (authSubmitBtn) {
            authSubmitBtn.textContent = authMode === 'signup' ? 'Buat Akun' : 'Masuk';
        }
        setAuthFeedback('');
    });
});

if (authSubmitBtn) {
    authSubmitBtn.addEventListener('click', async () => {
        if (!supabaseClient) {
            setAuthFeedback('Konfigurasi SUPABASE_URL dan SUPABASE_KEY belum diatur di server.', 'is-error');
            return;
        }
        const email = authEmailInput?.value.trim() || '';
        const password = authPasswordInput?.value || '';
        const fullName = authNameInput?.value.trim() || '';

        if (!email || password.length < 6) {
            setAuthFeedback('Masukkan email yang valid dan password minimal 6 karakter.', 'is-error');
            return;
        }

        authSubmitBtn.disabled = true;
        setAuthFeedback('Memproses autentikasi...');

        try {
            if (authMode === 'signup') {
                const { data, error } = await supabaseClient.auth.signUp({
                    email,
                    password,
                    options: {
                        emailRedirectTo: window.location.origin,
                        data: fullName ? { full_name: fullName } : {},
                    },
                });

                if (error) {
                    const msg = error.message.toLowerCase();
                    if (msg.includes('already registered')) {
                        setAuthFeedback('Email sudah terdaftar. Silakan masuk menggunakan tab Masuk.', 'is-error');
                    } else if (msg.includes('rate limit')) {
                        setAuthFeedback('Batas pengiriman email Supabase tercapai (maksimal 2 email/jam pada layanan bawaan). Tunggu sekitar 1 jam atau aktifkan Custom SMTP / matikan Confirm Email di Supabase Dashboard.', 'is-error');
                    } else {
                        setAuthFeedback(error.message, 'is-error');
                    }
                    return;
                }

                if (data.session) {
                    applyAuthSession(data.session);
                    setAuthFeedback('Akun berhasil dibuat dan Anda sudah masuk.', 'is-success');
                    setProfileDropdownOpen(false);
                } else {
                    setAuthFeedback('Akun dibuat! Cek inbox email Anda untuk konfirmasi sebelum masuk.', 'is-success');
                }
            } else {
                const { data, error } = await supabaseClient.auth.signInWithPassword({
                    email,
                    password,
                });

                if (error) {
                    const msg = error.message.toLowerCase();
                    if (msg.includes('invalid login credentials')) {
                        setAuthFeedback('Email belum terdaftar atau password salah. Jika belum punya akun, silakan daftar terlebih dahulu di tab Daftar Akun.', 'is-error');
                    } else if (msg.includes('email not confirmed')) {
                        setAuthFeedback('Email belum dikonfirmasi. Silakan cek inbox email Anda dan klik tautan verifikasi terlebih dahulu.', 'is-error');
                    } else {
                        setAuthFeedback(error.message, 'is-error');
                    }
                    return;
                }

                applyAuthSession(data.session);
                setAuthFeedback('Berhasil masuk.', 'is-success');
                setProfileDropdownOpen(false);
            }
        } catch (err) {
            setAuthFeedback('Terjadi kesalahan saat menghubungi Supabase Auth.', 'is-error');
        } finally {
            authSubmitBtn.disabled = false;
        }
    });
}

async function handleSignOut() {
    if (!supabaseClient) return;
    await supabaseClient.auth.signOut();
    applyAuthSession(null);
    setAuthFeedback('Anda telah keluar.');
    setProfileDropdownOpen(false);
}

if (authLogoutBtn) authLogoutBtn.addEventListener('click', handleSignOut);

if (supabaseClient) {
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const authErrorDesc = hashParams.get('error_description');
    if (authErrorDesc) {
        setAuthFeedback(decodeURIComponent(authErrorDesc.replace(/\+/g, ' ')), 'is-error');
        setProfileDropdownOpen(true);
        window.history.replaceState({}, document.title, window.location.pathname);
    }

    supabaseClient.auth.getSession().then(({ data }) => {
        applyAuthSession(data?.session || null);
    });

    supabaseClient.auth.onAuthStateChange((event, session) => {
        applyAuthSession(session);
        if (event === 'SIGNED_IN' && (window.location.hash.includes('access_token=') || window.location.search.includes('code='))) {
            window.history.replaceState({}, document.title, window.location.pathname);
        }
    });

    supabaseClient
        .channel('realtime-concert-ticket-types')
        .on(
            'postgres_changes',
            { event: 'UPDATE', schema: 'public', table: 'concert_ticket_types' },
            (payload) => {
                if (payload && payload.new) {
                    updateTicketAvailability(payload.new);
                }
            }
        )
        .subscribe((status, error) => {
            if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
                console.error('Supabase realtime subscription failed.', error || status);
            }
        });
} else if (registrationForm.dataset.realtimeUrl) {
    const eventSource = new EventSource(new URL('/events', registrationForm.dataset.realtimeUrl));

    eventSource.addEventListener('ticket-availability', (event) => {
        let update;

        try {
            update = JSON.parse(event.data);
        } catch (error) {
            console.error('Could not read the ticket availability update.', error);
            return;
        }

        updateTicketAvailability(update);
    });

    eventSource.addEventListener('error', () => {
        if (eventSource.readyState === EventSource.CLOSED) {
            console.error('The ticket availability stream was closed.');
        }
    });
}

if (registrationForm.dataset.hasErrors === 'true') {
    document.querySelector('#daftar').scrollIntoView({ behavior: 'smooth' });
}
