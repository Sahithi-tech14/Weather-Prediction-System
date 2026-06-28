/**
 * Weather Prediction System - NO AUTH VERSION
 * Clean guest-mode only (no Supabase, no login)
 */

(function () {
    'use strict';

    let currentUser = null;
    const DOM = {};

    /**
     * Initialize (guest mode only)
     */
    function init() {
        console.log("Running in Guest Mode (No Authentication)");

        cacheDom();
        setupGuestUI();
    }

    /**
     * Cache DOM elements
     */
    function cacheDom() {
        DOM.userMenu = document.getElementById('userMenu');
        DOM.userMenuTrigger = document.getElementById('userMenuTrigger');
        DOM.userDropdown = document.getElementById('userDropdown');
        DOM.userName = document.getElementById('userName');
        DOM.userAvatar = document.getElementById('userAvatar');
        DOM.dropdownHeader = document.getElementById('dropdownHeader');
        DOM.signInLink = document.getElementById('signInLink');
        DOM.profileLink = document.getElementById('profileLink');
        DOM.signOutBtn = document.getElementById('signOutBtn');
    }

    /**
     * Setup guest UI (no login system)
     */
    function setupGuestUI() {
        if (DOM.userName) DOM.userName.textContent = "Guest";

        if (DOM.userAvatar) {
            DOM.userAvatar.innerHTML = `
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
                    <circle cx="12" cy="7" r="4"/>
                </svg>
            `;
        }

        if (DOM.dropdownHeader) {
            DOM.dropdownHeader.innerHTML =
                '<span class="dropdown-email">Guest Mode (Login Disabled)</span>';
        }

        // Hide login-related UI
        DOM.signInLink?.classList.add('hidden');
        DOM.profileLink?.classList.add('hidden');
        DOM.signOutBtn?.classList.add('hidden');

        setupEvents();
    }

    /**
     * Event handling (minimal UI only)
     */
    function setupEvents() {
        DOM.userMenuTrigger?.addEventListener('click', (e) => {
            e.stopPropagation();
            DOM.userDropdown?.classList.toggle('visible');
        });

        document.addEventListener('click', () => {
            DOM.userDropdown?.classList.remove('visible');
        });
    }

    /**
     * Dummy functions (so other files won't crash)
     */
    window.AuthIntegration = {
        getUser: () => null,
        isAuthenticated: () => false,
        addFavoriteToCloud: () => console.warn("Login disabled"),
        removeFavoriteFromCloud: () => console.warn("Login disabled"),
        addToSearchHistory: () => console.warn("Login disabled"),
        logExport: () => console.warn("Login disabled"),
        saveThemePreference: () => console.warn("Login disabled")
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