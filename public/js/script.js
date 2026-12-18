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

    const submitButton = registrationForm.querySelector('button[type="submit"]');
    submitButton.disabled = !Array.from(ticketInputs).some((input) => !input.disabled);
    updateSummary();
}

ticketInputs.forEach((input) => input.addEventListener('change', updateSummary));
quantityInput.addEventListener('change', updateSummary);
updateSummary();

const supabaseUrl = registrationForm.dataset.supabaseUrl;
const supabaseKey = registrationForm.dataset.supabaseKey;

if (window.supabase && supabaseUrl && supabaseKey) {
    const supabaseClient = window.supabase.createClient(supabaseUrl, supabaseKey);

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
