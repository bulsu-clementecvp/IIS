// Global Notification System for AUROVA
// Replaces all alert() calls with beautiful Bootstrap modals

class NotificationSystem {
    constructor() {
        this.createModal();
    }

    createModal() {
        // Create modal HTML if it doesn't exist
        if (!document.getElementById('globalNotificationModal')) {
            const modalHTML = `
                <div class="modal fade" id="globalNotificationModal" tabindex="-1" aria-hidden="true">
                    <div class="modal-dialog modal-dialog-centered">
                        <div class="modal-content">
                            <div class="modal-header" id="notificationHeader">
                                <h5 class="modal-title" id="notificationTitle">Notification</h5>
                                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                            </div>
                            <div class="modal-body" id="notificationBody">
                                <p id="notificationMessage"></p>
                            </div>
                            <div class="modal-footer" id="notificationFooter">
                                <button type="button" class="btn btn-dark" data-bs-dismiss="modal">OK</button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            document.body.insertAdjacentHTML('beforeend', modalHTML);
        }
        
        this.modal = new bootstrap.Modal(document.getElementById('globalNotificationModal'));
    }

    show(message, title = 'Notification', type = 'info') {
        const modalElement = document.getElementById('globalNotificationModal');
        const header = document.getElementById('notificationHeader');
        const titleElement = document.getElementById('notificationTitle');
        const messageElement = document.getElementById('notificationMessage');
        const footer = document.getElementById('notificationFooter');
        const closeBtn = header.querySelector('.btn-close');
        
        // Reset classes
        header.className = 'modal-header';
        closeBtn.className = 'btn-close';
        
        // Set title and message
        titleElement.textContent = title;
        messageElement.innerHTML = message.replace(/\n/g, '<br>');
        
        // Apply styling based on type
        switch(type) {
            case 'success':
                header.classList.add('bg-success', 'text-white');
                closeBtn.classList.add('btn-close-white');
                footer.innerHTML = '<button type="button" class="btn btn-success" data-bs-dismiss="modal">OK</button>';
                break;
            case 'error':
            case 'danger':
                header.classList.add('bg-danger', 'text-white');
                closeBtn.classList.add('btn-close-white');
                footer.innerHTML = '<button type="button" class="btn btn-danger" data-bs-dismiss="modal">OK</button>';
                break;
            case 'warning':
                header.classList.add('bg-warning');
                footer.innerHTML = '<button type="button" class="btn btn-warning" data-bs-dismiss="modal">OK</button>';
                break;
            default:
                header.classList.add('bg-dark', 'text-white');
                closeBtn.classList.add('btn-close-white');
                footer.innerHTML = '<button type="button" class="btn btn-dark" data-bs-dismiss="modal">OK</button>';
        }
        
        this.modal.show();
    }

    success(message, title = 'Success') {
        this.show(message, title, 'success');
    }

    error(message, title = 'Error') {
        this.show(message, title, 'error');
    }

    warning(message, title = 'Warning') {
        this.show(message, title, 'warning');
    }

    info(message, title = 'Information') {
        this.show(message, title, 'info');
    }

    confirm(message, title = 'Confirm', onConfirm, onCancel) {
        const modalHTML = `
            <div class="modal fade" id="confirmModal" tabindex="-1" aria-hidden="true">
                <div class="modal-dialog modal-dialog-centered">
                    <div class="modal-content">
                        <div class="modal-header bg-warning">
                            <h5 class="modal-title">${title}</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                        </div>
                        <div class="modal-body">
                            <p>${message.replace(/\n/g, '<br>')}</p>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-outline-dark" data-bs-dismiss="modal" id="cancelBtn">Cancel</button>
                            <button type="button" class="btn btn-dark" id="confirmBtn">Confirm</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // Remove existing confirm modal if any
        const existingModal = document.getElementById('confirmModal');
        if (existingModal) {
            existingModal.remove();
        }
        
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        const confirmModal = new bootstrap.Modal(document.getElementById('confirmModal'));
        
        document.getElementById('confirmBtn').addEventListener('click', () => {
            confirmModal.hide();
            if (onConfirm) onConfirm();
        });
        
        document.getElementById('cancelBtn').addEventListener('click', () => {
            confirmModal.hide();
            if (onCancel) onCancel();
        });
        
        confirmModal.show();
        
        // Clean up after modal is hidden
        document.getElementById('confirmModal').addEventListener('hidden.bs.modal', function() {
            this.remove();
        });
    }
}

// Create global instance
const notify = new NotificationSystem();

// Export for module usage
export { notify };
