/**
 * Error Handling & Notification System for Car Engineer
 */

class ErrorSystem {
    constructor() {
        this.notificationContainer = null;
        this.init();
    }

    init() {
        // Create notification container if it doesn't exist
        if (!document.getElementById('notification-container')) {
            this.notificationContainer = document.createElement('div');
            this.notificationContainer.id = 'notification-container';
            this.notificationContainer.className = 'notification-container';
            document.body.appendChild(this.notificationContainer);
        } else {
            this.notificationContainer = document.getElementById('notification-container');
        }

        // Global error handlers
        window.onerror = (message, source, lineno, colno, error) => {
            console.error('Global error caught:', { message, source, lineno, colno, error });
            this.showErrorModal('A runtime error occurred', message, error?.stack);
            return false;
        };

        window.onunhandledrejection = (event) => {
            console.error('Unhandled promise rejection:', event.reason);
            this.notify('Promise Rejected', event.reason?.message || 'An async operation failed', 'error');
        };
    }

    /**
     * Show a toast notification
     * @param {string} title 
     * @param {string} message 
     * @param {'error'|'success'|'info'|'warning'} type 
     * @param {number} duration 
     */
    notify(title, message, type = 'info', duration = 5000) {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icons = {
            error: '🔴',
            success: '✅',
            info: 'ℹ️',
            warning: '⚠️'
        };

        toast.innerHTML = `
            <div class="toast-icon">${icons[type] || '🔔'}</div>
            <div class="toast-content">
                <span class="toast-title">${title}</span>
                <span class="toast-message">${message}</span>
            </div>
        `;

        this.notificationContainer.appendChild(toast);
        
        // Trigger animation
        setTimeout(() => toast.classList.add('show'), 10);

        // Remove after duration
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, duration);
    }

    /**
     * Show a critical error modal
     */
    showErrorModal(title, message, details = '') {
        // Remove existing error modals
        const existing = document.querySelector('.error-modal-overlay');
        if (existing) existing.remove();

        const overlay = document.createElement('div');
        overlay.className = 'error-modal-overlay';
        overlay.innerHTML = `
            <div class="error-modal">
                <h2>⚠️ ${title}</h2>
                <p>${message}</p>
                ${details ? `<div class="error-details">${details}</div>` : ''}
                <div class="error-actions">
                    <button class="btn-primary" onclick="location.reload()">RELOAD APP</button>
                    <button class="btn-primary" style="background-color: #334155;" onclick="this.closest('.error-modal-overlay').remove()">DISMISS</button>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);
    }

    /**
     * Safe wrapper for functions
     */
    safeExecute(fn, context = 'Operation') {
        try {
            return fn();
        } catch (error) {
            console.error(`Error in ${context}:`, error);
            this.notify(`${context} Failed`, error.message, 'error');
            return null;
        }
    }

    /**
     * Show a custom confirmation modal
     */
    confirm(title, message, onConfirm) {
        const overlay = document.createElement('div');
        overlay.className = 'error-modal-overlay';
        overlay.style.zIndex = '12000';
        overlay.innerHTML = `
            <div class="error-modal" style="border-color: #3b82f6; box-shadow: 0 0 30px rgba(59, 130, 246, 0.2);">
                <h2 style="color: #3b82f6;">❓ ${title}</h2>
                <p style="color: #f1f5f9; margin-bottom: 2rem;">${message}</p>
                <div class="error-actions" style="display: flex; gap: 1rem; justify-content: center;">
                    <button id="btn-confirm-yes" class="btn-primary" style="flex: 1;">YES, PROCEED</button>
                    <button id="btn-confirm-no" class="btn-primary" style="flex: 1; background-color: #334155;">CANCEL</button>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        overlay.querySelector('#btn-confirm-yes').onclick = () => {
            overlay.remove();
            if (onConfirm) onConfirm();
        };
        overlay.querySelector('#btn-confirm-no').onclick = () => {
            overlay.remove();
        };
    }

    /**
     * Safe element lookup
     */
    safeGetElement(id, context = 'DOM') {
        const el = document.getElementById(id);
        if (!el) {
            console.warn(`Critical element not found: #${id} (Context: ${context})`);
        }
        return el;
    }
}

// Initialize and export to window
window.errorSystem = new ErrorSystem();
window.notify = (title, message, type, duration) => window.errorSystem.notify(title, message, type, duration);
window.confirmAction = (title, message, onConfirm) => window.errorSystem.confirm(title, message, onConfirm);
window.safeExecute = (fn, context) => window.errorSystem.safeExecute(fn, context);
window.safeGetElement = (id, context) => window.errorSystem.safeGetElement(id, context);
