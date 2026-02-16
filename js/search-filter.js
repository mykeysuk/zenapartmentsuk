// State
const searchState = {
    city: '',
    checkIn: null,
    checkOut: null,
    guests: {
        adults: 1,
        children: 0,
        infants: 0,
        pets: 0
    },
    flexibility: 0
};

// Initialize interactions when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Small delay to ensure elements are rendered
    setTimeout(setupHoverEffects, 100);
});

// Setup Hover & specific event listeners
function setupHoverEffects() {
    ['where', 'when', 'who'].forEach(type => {
        const seg = document.getElementById(`seg-${type}`);
        if (!seg) return;

        // Remove inline onclick to prevent double-firing/conflict
        seg.removeAttribute('onclick');

        // Mouse Enter: Open
        seg.addEventListener('mouseenter', () => {
            openPopup(type);
        });

        // Mouse Leave: Close
        seg.addEventListener('mouseleave', () => {
            closePopup(type);
        });

        // Mobile/Click fallback
        seg.addEventListener('click', (e) => {
            if (e.target.closest('.popup-box')) return;
            // If already active, let it stay (hover handles usage).
            // If not active (mobile tap), open it.
            if (!seg.classList.contains('active')) {
                openPopup(type);
            }
        });
    });
}

function openPopup(type) {
    const el = document.getElementById(`popup-${type}`);
    const seg = document.getElementById(`seg-${type}`);
    if (!el || !seg) return;

    ['where', 'when', 'who'].filter(t => t !== type).forEach(t => closePopup(t));

    if (el.style.display !== 'block') {
        el.style.display = 'block';
        setTimeout(() => el.classList.add('show'), 10);
        seg.classList.add('active');

        if (type === 'where') {
            const input = document.getElementById('input-where');
            if (input) input.focus();
        }
        if (type === 'when') renderCalendar();
    }
}

function closePopup(type) {
    const el = document.getElementById(`popup-${type}`);
    const seg = document.getElementById(`seg-${type}`);
    if (!el || !seg) return;

    el.classList.remove('show');
    seg.classList.remove('active');
    setTimeout(() => {
        // Only hide if we haven't re-opened it (race condition check)
        if (!seg.classList.contains('active')) {
            el.style.display = 'none';
        }
    }, 150);
}

// Preserve existing togglePopup for backward compatibility
function togglePopup(type) {
    const el = document.getElementById(`popup-${type}`);
    if (el && el.style.display === 'block') {
        closePopup(type);
    } else {
        openPopup(type);
    }
}

// ============================
// WHERE Logic
// ============================
const inputWhere = document.getElementById('input-where');
if (inputWhere) {
    inputWhere.addEventListener('input', (e) => {
        searchState.city = e.target.value;
    });
}

function selectLocation(loc) {
    searchState.city = loc;
    if (inputWhere) inputWhere.value = loc;
    closePopup('where');
    openPopup('when');
}

// ============================
// WHO Logic
// ============================
function updateGuest(type, change) {
    const current = searchState.guests[type];
    let newVal = current + change;
    if (newVal < 0) newVal = 0;
    if (type === 'adults' && newVal < 1) newVal = 1;

    searchState.guests[type] = newVal;

    const valEl = document.getElementById(`val-${type}`);
    if (valEl) valEl.innerText = newVal;

    const btnMinus = document.getElementById(`btn-${type}-minus`);
    if (btnMinus) btnMinus.disabled = (newVal === 0) || (type === 'adults' && newVal === 1);

    const total = searchState.guests.adults + searchState.guests.children;
    const infants = searchState.guests.infants;
    let text = `${total} Guest${total !== 1 ? 's' : ''}`;
    if (infants > 0) text += `, ${infants} Infant${infants !== 1 ? 's' : ''}`;

    const inputGuests = document.getElementById('input-guests');
    if (inputGuests) inputGuests.value = text;
}

// ============================
// WHEN Logic (Calendar)
// ============================
let currentMonth = new Date().getMonth();
let currentYear = new Date().getFullYear();
searchState.dateTab = 'dates';

setTimeout(() => {
    const tabs = document.querySelectorAll('.conf-tab');
    if (tabs.length >= 3) {
        tabs[0].onclick = () => switchDateTab('dates', tabs[0]);
        tabs[1].onclick = () => switchDateTab('months', tabs[1]);
        tabs[2].onclick = () => switchDateTab('flexible', tabs[2]);
    }
}, 500);

function switchDateTab(tab, btn) {
    searchState.dateTab = tab;
    document.querySelectorAll('.conf-tab').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    const flexFooter = document.querySelector('.flexibility-options');
    if (flexFooter) flexFooter.style.display = (tab === 'dates') ? 'flex' : 'none';
    renderCalendar();
}

function renderCalendar() {
    const container = document.getElementById('calendar-container');
    if (!container) return;
    container.innerHTML = '';

    if (searchState.dateTab === 'dates' || !searchState.dateTab) {
        renderDates(container);
    } else if (searchState.dateTab === 'months') {
        renderMonths(container);
    } else if (searchState.dateTab === 'flexible') {
        renderFlexible(container);
    }
}

function renderDates(container) {
    for (let i = 0; i < 2; i++) {
        let m = currentMonth + i;
        let y = currentYear;
        if (m > 11) { m -= 12; y++; }

        const monthDiv = document.createElement('div');
        monthDiv.className = 'calendar-month';

        const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
        monthDiv.innerHTML = `<div class="month-header">${monthNames[m]} ${y}</div>`;

        const grid = document.createElement('div');
        grid.className = 'days-grid';

        ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].forEach(d => {
            grid.innerHTML += `<div class="day-name">${d}</div>`;
        });

        const firstDay = new Date(y, m, 1).getDay();
        const daysInMonth = new Date(y, m + 1, 0).getDate();
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        for (let x = 0; x < firstDay; x++) {
            grid.innerHTML += `<div></div>`;
        }

        for (let d = 1; d <= daysInMonth; d++) {
            const dateObj = new Date(y, m, d);
            const isPast = dateObj < today;
            let classes = 'day-btn';

            if (isPast) classes += ' disabled';

            if (!isPast) {
                if (searchState.checkIn && dateObj.getTime() === searchState.checkIn.getTime()) classes += ' selected range-start';
                if (searchState.checkOut && dateObj.getTime() === searchState.checkOut.getTime()) classes += ' selected range-end';
                if (searchState.checkIn && searchState.checkOut && dateObj > searchState.checkIn && dateObj < searchState.checkOut) classes += ' in-range';
            }

            const btn = document.createElement('div');
            btn.className = classes;
            btn.innerText = d;
            if (!isPast) {
                btn.onclick = () => handleDateClick(dateObj);
            }
            grid.appendChild(btn);
        }

        monthDiv.appendChild(grid);
        container.appendChild(monthDiv);
    }
}

function renderMonths(container) {
    container.innerHTML = `<div style="width:100%; text-align:center; padding:20px;">
        <div style="font-weight:600; margin-bottom:15px;">When do you want to go?</div>
        <div style="display:grid; grid-template-columns: repeat(3, 1fr); gap:15px;">
            ${Array.from({ length: 12 }).map((_, i) => {
        const d = new Date();
        d.setMonth(d.getMonth() + i);
        const mName = d.toLocaleString('default', { month: 'short' });
        const y = d.getFullYear();
        return `<button onclick="selectMonth(${i})" class="flex-pill" style="width:100%; justify-content:center; border:1px solid #ddd; padding:15px; border-radius:12px;">${mName} ${y}</button>`
    }).join('')}
        </div>
    </div>`;
}

function renderFlexible(container) {
    container.innerHTML = `<div style="width:100%; text-align:center; padding:20px;">
        <div style="font-weight:600; margin-bottom:15px;">How long would you like to stay?</div>
        <div style="display:flex; justify-content:center; gap:10px; margin-bottom:20px;">
            <button class="flex-pill" onclick="setFlexType('weekend', this)">Weekend</button>
            <button class="flex-pill" onclick="setFlexType('week', this)">Week</button>
            <button class="flex-pill" onclick="setFlexType('month', this)">Month</button>
        </div>
        <div style="font-size:13px; color:#717171;">Select a duration to see availability</div>
    </div>`;
}

function selectMonth(offset) {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() + offset);
    searchState.checkIn = new Date(d.getFullYear(), d.getMonth(), 1);
    searchState.checkOut = new Date(d.getFullYear(), d.getMonth() + 1, 0);
    updateDateInput();
    closePopup('when');
}

function setFlexType(type, btn) {
    document.querySelectorAll('#calendar-container .flex-pill').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    searchState.flexibilityType = type;
    const inputDates = document.getElementById('input-dates');
    if (inputDates) inputDates.value = `Any ${type}`;
}

function handleDateClick(date) {
    if (!searchState.checkIn || (searchState.checkIn && searchState.checkOut)) {
        searchState.checkIn = date;
        searchState.checkOut = null;
    } else if (date < searchState.checkIn) {
        searchState.checkIn = date;
    } else if (date.getTime() === searchState.checkIn.getTime()) {
        searchState.checkIn = null;
    } else {
        searchState.checkOut = date;
        closePopup('when'); // Auto-close on complete selection
    }
    renderCalendar();
    updateDateInput();
}

function updateDateInput() {
    const fmt = (d) => d ? d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '';
    const inputDates = document.getElementById('input-dates');
    if (!inputDates) return;

    if (searchState.checkIn && searchState.checkOut) {
        inputDates.value = `${fmt(searchState.checkIn)} – ${fmt(searchState.checkOut)}`;
    } else if (searchState.checkIn) {
        inputDates.value = `${fmt(searchState.checkIn)} – Add dates`;
    } else {
        inputDates.value = '';
    }
}

function setFlex(days, el) {
    document.querySelectorAll('.flex-pill').forEach(p => p.classList.remove('selected'));
    el.classList.add('selected');
    searchState.flexibility = days;
}

// ============================
// SEARCH EXECUTION
// ============================
function performFinalSearch() {
    const totalGuests = searchState.guests.adults + searchState.guests.children;
    searchShortStayProperties({
        city: searchState.city,
        checkIn: searchState.checkIn,
        checkOut: searchState.checkOut,
        guests: totalGuests,
        flexibilityMode: searchState.flexibility
    });
}

async function searchShortStayProperties({ city, checkIn, checkOut, guests }) {
    console.log("Searching Short Stay:", { city, checkIn, checkOut, guests });

    const criteria = {
        location: city || undefined,
        guests: guests,
        type: 'short-stay',
    };

    if (typeof window.searchProperties === 'function') {
        const grid = document.getElementById('property-grid');
        if (grid) grid.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:50px;"><h3>Searching...</h3></div>';

        const results = await window.searchProperties(criteria);

        if (results.length > 0) {
            grid.innerHTML = results.map(prop => createPropertyCard(prop)).join('');
            if (window.initCardSliders) window.initCardSliders();
            if (window.setInitialHeartState) window.setInitialHeartState();

            document.getElementById('featured')?.scrollIntoView({ behavior: 'smooth' });
        } else {
            grid.innerHTML = `
                <div class="no-results" style="grid-column: 1/-1; text-align: center; padding: 40px;">
                    <h3>No properties found for your search.</h3>
                    <p>Try changing your dates or location.</p>
                    <button class="btn btn-outline" onclick="location.reload()">Clear Filters</button>
                </div>
            `;
        }
    } else {
        console.error("Main search logic not available");
    }
}
