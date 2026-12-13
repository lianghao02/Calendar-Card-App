import { visibleRange, moveCalendarDate } from './calendar-data.js';
import { setupDialogs } from './dialogs.js';
import { setupFamilyControls, setSyncStatus } from './family-controls.js';
import { state } from './state.js';
import { API } from './api.js';
import { formatDateKey, sanitizeLink } from './utils.js';
import { 
    renderCalendar, showLoading, hideLoading, updateHeaderDate, switchView, 
    toggleSelectionMode, selectDay, DOM 
} from './ui.js';
import {
    openAddModal, editEvent, closeModal, saveEvent, deleteEvent,
    updateRecurrenceInfo, shareSchedule, shareSelectedDates, shareSpecificDay, closeShareModal
} from './logic.js';
import { parseSmartInput } from './smart-input.js';

// --- Expose Globals for HTML onclick attributes ---
window.editEvent = editEvent;
window.openAddModal = openAddModal;
window.shareSpecificDay = shareSpecificDay;

document.addEventListener('DOMContentLoaded', () => {
    updateHeaderDate();
    setupFamilyControls();
    setupDialogs({ 'event-modal': closeModal, 'share-modal-overlay': closeShareModal });
    initApp();
    window.addEventListener("calendar-view-change", refreshCalendarRange);
    window.addEventListener("calendar-data-updated", renderCalendar);
    setupEventListeners();
    window.matchMedia('(max-width: 640px)').addEventListener('change', renderCalendar);
});

async function initApp() {
    showLoading();
    try {
        const result = await API.initialize(events => {
            state.events = events;
            renderCalendar();
        }, setSyncStatus);
        if (result?.quota) checkQuotaLimit(result.quota);
        refreshCalendarRange();
    } catch (err) {
        console.error(err);
        state.events = state.events || {};
        setSyncStatus('讀取失敗：' + err.message);
        alert('讀取失敗，未覆寫原資料。\n錯誤：' + err.message);
    } finally {
        hideLoading();
        renderCalendar();
    }
}

function showQuotaWarningNotice(message) {
    let banner = document.getElementById('quota-warning-banner');
    if (!banner) {
        banner = document.createElement('div');
        banner.id = 'quota-warning-banner';
        banner.className = 'quota-warning-banner';
        banner.setAttribute('role', 'status');
        banner.setAttribute('aria-live', 'polite');

        const textEl = document.createElement('span');
        textEl.className = 'quota-warning-text';

        const closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.className = 'quota-warning-close';
        closeBtn.setAttribute('aria-label', '關閉配額警告');
        closeBtn.textContent = '✕';
        closeBtn.addEventListener('click', () => banner.remove());

        banner.append(textEl, closeBtn);
        const header = document.querySelector('header');
        if (header && header.parentNode) {
            header.insertAdjacentElement('afterend', banner);
        } else {
            document.body.prepend(banner);
        }
    }
    const textEl = banner.querySelector('.quota-warning-text');
    if (textEl) textEl.textContent = message;
}

function checkQuotaLimit(quota) {
    if (quota.isBlocked) {
        alert('⚠️ 警告：每日 API 使用量已達 90%，為了保護資料庫，暫時無法新增/修改行程。');
    } else if (quota.isWarning) {
        const message = '⚠️ 注意：每日 API 使用量已達 80%，建議稍後匯出備份並避免頻繁重複操作。';
        console.warn(message);
        showQuotaWarningNotice(message);
    }
}

function setupEventListeners() {
    // Navigation
    document.getElementById('prev-btn').addEventListener('click', () => changeDate(-1));
    document.getElementById('next-btn').addEventListener('click', () => changeDate(1));
    document.getElementById('today-btn').addEventListener('click', () => {
        state.currentDate = new Date();
        state.activeSplitDate = formatDateKey(state.currentDate);
        refreshCalendarRange();
        renderCalendar();
    });
    document.getElementById('add-event-btn').addEventListener('click', () => openAddModal(state.activeSplitDate || formatDateKey(state.currentDate)));
    
    // Share
    document.getElementById('share-btn').addEventListener('click', () => {
        if (state.isSelectionMode && state.selectedDates.size > 0) {
            shareSelectedDates();
        } else {
            shareSchedule(); 
        }
    });

    // View Toggles
    DOM.viewWeekBtn().addEventListener('click', () => switchView('week'));
    DOM.viewMonthBtn().addEventListener('click', () => switchView('month'));
    DOM.selectModeBtn().addEventListener('click', toggleSelectionMode);
    document.getElementById('mobile-select-mode-btn')?.addEventListener('click', toggleSelectionMode);

    // Smart Input
    const smartInput = document.getElementById('smart-input');
    const smartSubmitBtn = document.getElementById('smart-submit-btn');
    
    if (smartSubmitBtn) {
        smartSubmitBtn.addEventListener('click', () => processSmartInput(smartInput));
    }
    smartInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
            e.preventDefault(); 
            processSmartInput(smartInput);
        }
    });

    // Mobile Bottom Bar Actions
    const mobileTodayBtn = document.getElementById('mobile-today-btn');
    if (mobileTodayBtn) {
        mobileTodayBtn.addEventListener('click', () => {
            state.currentDate = new Date();
            state.activeSplitDate = formatDateKey(state.currentDate);
            refreshCalendarRange();
            renderCalendar();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    const mobileAddBtn = document.getElementById('mobile-add-btn');
    if (mobileAddBtn) {
        mobileAddBtn.addEventListener('click', () => {
            openAddModal(state.activeSplitDate || formatDateKey(state.currentDate));
        });
    }

    const mobileViewToggle = document.getElementById('mobile-view-toggle');
    if (mobileViewToggle) {
        mobileViewToggle.addEventListener('click', () => {
            switchView(state.currentView === 'month' ? 'week' : 'month');
        });
    }

    const mobileShareBtn = document.getElementById('mobile-share-btn');
    if (mobileShareBtn) {
        mobileShareBtn.addEventListener('click', () => {
            if (state.isSelectionMode && state.selectedDates.size > 0) {
                shareSelectedDates();
            } else {
                shareSchedule();
            }
        });
    }

    // Mobile Smart Input Dialog
    const mobileSmartBtn = document.getElementById('mobile-smart-btn');
    const mobileSmartDialog = document.getElementById('mobile-smart-dialog');
    const mobileSmartInput = document.getElementById('mobile-smart-input');
    const mobileSmartSubmit = document.getElementById('mobile-smart-submit');
    const closeMobileSmart = document.getElementById('close-mobile-smart');
    const cancelMobileSmart = document.getElementById('cancel-mobile-smart');

    if (mobileSmartBtn && mobileSmartDialog) {
        mobileSmartBtn.addEventListener('click', () => {
            mobileSmartDialog.showModal();
            setTimeout(() => mobileSmartInput?.focus(), 80);
        });
        const closeSmartSheet = () => {
            mobileSmartDialog.close();
            if (mobileSmartInput) mobileSmartInput.value = '';
        };
        closeMobileSmart?.addEventListener('click', closeSmartSheet);
        cancelMobileSmart?.addEventListener('click', closeSmartSheet);
        mobileSmartDialog.addEventListener('click', (e) => {
            if (e.target === mobileSmartDialog) closeSmartSheet();
        });
        if (mobileSmartSubmit && mobileSmartInput) {
            mobileSmartSubmit.addEventListener('click', () => {
                const text = mobileSmartInput.value.trim();
                if (!text) return;
                mobileSmartDialog.close();
                processSmartInput(mobileSmartInput);
            });
            mobileSmartInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                    e.preventDefault();
                    const text = mobileSmartInput.value.trim();
                    if (!text) return;
                    mobileSmartDialog.close();
                    processSmartInput(mobileSmartInput);
                }
            });
        }
    }

    // Modals
    document.getElementById('close-modal').addEventListener('click', closeModal);
    document.getElementById('cancel-btn').addEventListener('click', closeModal);
    document.getElementById('save-btn').addEventListener('click', saveEvent);
    const delBtn = document.getElementById('delete-btn');
    if (delBtn) delBtn.addEventListener('click', deleteEvent);

    // Recurrence & Date Picker
    const datePickerInput = document.getElementById('event-date-picker');
    if (datePickerInput) {
        datePickerInput.addEventListener('change', updateRecurrenceInfo);
    }
    const recInput = document.getElementById('event-recurrence');
    if (recInput) {
        recInput.addEventListener('change', () => {
             updateRecurrenceInfo();          
             const group = document.getElementById('recurrence-end-date-group');
             if (recInput.value === 'custom') {
                 group.hidden = false;
             } else {
                 group.hidden = true;
             }
        });
    }

    // Link Button
    const openLinkBtn = document.getElementById('open-link-btn');
    if (openLinkBtn) {
        openLinkBtn.addEventListener('click', () => {
             const url = sanitizeLink(document.getElementById('event-link').value.trim());
             if (url) window.open(url, '_blank', 'noopener,noreferrer');
             else alert('請輸入有效的 HTTP 或 HTTPS 網址');
        });
    }

    // Share Modal Actions
    document.getElementById('close-share-modal').addEventListener('click', closeShareModal);
    document.getElementById('share-modal-overlay').addEventListener('click', (e) => {
        if (e.target === document.getElementById('share-modal-overlay')) closeShareModal();
    });

    document.getElementById('share-line').addEventListener('click', () => {
        const text = document.getElementById('share-text-preview').value;
        window.open(`https://line.me/R/msg/text/?${encodeURIComponent(text)}`, '_blank');
    });

    document.getElementById('share-messenger').addEventListener('click', async () => {
        const text = document.getElementById('share-text-preview').value;
        try {
            await navigator.clipboard.writeText(text);
            alert('行程文字已複製！\n即將開啟 Messenger，請貼上送出。');
            window.open('https://www.messenger.com/', '_blank'); 
        } catch (err) {
            alert('複製失敗，請手動複製文字。');
        }
    });

    document.getElementById('share-copy').addEventListener('click', async () => {
        const text = document.getElementById('share-text-preview').value;
        try {
            await navigator.clipboard.writeText(text);
            alert('已複製到剪貼簿！');
            closeShareModal();
        } catch (err) {
            alert('複製失敗，請手動選取複製。');
        }
    });
}

function processSmartInput(inputEl) {
    const result = parseSmartInput(inputEl.value);
    if (!result) return;
    
    if (result.error) {
        alert(result.error);
        return;
    }

    const dateKey = formatDateKey(result.date);
    state.currentDate = new Date(result.date);
    state.activeSplitDate = dateKey;
    refreshCalendarRange();
    renderCalendar(); 
    
    openAddModal(dateKey, result.data);
    inputEl.value = '';
}

function refreshCalendarRange() {
    API.watchRange(visibleRange(state.currentDate, state.currentView));
}

function changeDate(direction) {
    state.currentDate = moveCalendarDate(state.currentDate, state.currentView, direction);
    state.activeSplitDate = formatDateKey(state.currentDate);
    refreshCalendarRange();
    renderCalendar();
}


