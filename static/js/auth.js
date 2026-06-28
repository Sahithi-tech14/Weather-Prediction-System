/**
 * Weather Prediction System - NO AUTH MODE
 * All login functionality disabled (guest mode only)
 */

(function () {
    'use strict';

    const DOM = {};

    /**
     * Initialize (guest mode only)
     */
    function init() {
        console.log("Auth disabled: Running in Guest Mode");

        cacheDom();
        disableAuthUI();
        setupBasicEvents();
    }

    /**
     * Cache DOM elements
     */
    function cacheDom() {
        DOM.loginForm = document.getElementById('loginForm');
        DOM.registerForm = document.getElementById('registerForm');
        DOM.forgotForm = document.getElementById('forgotForm');
        DOM.authTabs = document.querySelectorAll('.auth-tab');
        DOM.authMessage = document.getElementById('authMessage');
        DOM.messageText = document.getElementById('messageText');
        DOM.closeMessage = document.getElementById('closeMessage');
    }

    /**
     * Disable all authentication UI
     */
    function disableAuthUI() {
        // Hide all forms safely
        DOM.loginForm?.classList.add('hidden');
        DOM.registerForm?.classList.add('hidden');
        DOM.forgotForm?.classList.add('hidden');

        // Hide tabs if exist
        DOM.authTabs?.forEach(tab => tab.classList.add('hidden'));

        // Show message instead of login system
        if (DOM.authMessage) {
            DOM.authMessage.className = 'auth-message info';
            DOM.messageText.textContent = "Login system disabled. You are using Guest Mode.";
            DOM.authMessage.classList.remove('hidden');
        }
    }

    /**
     * Basic UI events only (no auth logic)
     */
    function setupBasicEvents() {
        // Tab clicks (disabled but safe)
        DOM.authTabs?.forEach(tab => {
            tab.addEventListener('click', (e) => {
                e.preventDefault();
                showInfo("Login is disabled in this version.");
            });
        });

        // Close message
        DOM.closeMessage?.addEventListener('click', hideMessage);
    }

    /**
     * Show info message
     */
    function showInfo(message) {
        if (!DOM.authMessage) return;

        DOM.authMessage.className = 'auth-message info';
        DOM.messageText.textContent = message;
        DOM.authMessage.classList.remove('hidden');
    }

    /**
     * Hide message
     */
    function hideMessage() {
        DOM.authMessage?.classList.add('hidden');
    }

    /**
     * Safe dummy exports (prevents errors in other files)
     */
    window.AuthModule = {
        supabase: null,
        showSuccess: showInfo,
        showError: showInfo,
        hideMessage
    };

    /**
     * Init
     */
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();