'use strict';

(function () {
    const gate = document.getElementById('visitor-verification');
    const status = document.getElementById('visitor-verification-status');
    let submitting = false;

    if (!gate || !status) {
        return;
    }

    window.visitorVerificationToken = async function (token) {
        if (submitting) {
            return;
        }

        submitting = true;
        status.textContent = 'Verifying the security check…';

        try {
            const response = await fetch('/portal/visitor-verification', {
                method: 'POST',
                credentials: 'same-origin',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': window.PORTAL_CONFIG.csrf,
                },
                body: JSON.stringify({ token }),
            });
            let result = {};
            try {
                result = await response.json();
            } catch (error) {
                if (response.ok) {
                    throw new Error('The security check returned an invalid response. Please try again.');
                }
            }

            if (!response.ok || result.verified !== true) {
                const tokenError = result.errors && result.errors.token && result.errors.token[0];
                throw new Error(tokenError || result.message || 'The security check could not be completed. Please try again.');
            }

            window.PORTAL_CONFIG.visitor_verification_required = false;
            gate.hidden = true;
            ['portal-loader', 'app', 'modal-root', 'toast'].forEach(function (id) {
                const element = document.getElementById(id);
                if (element) {
                    element.hidden = false;
                }
            });
            window.dispatchEvent(new Event('portal:visitor-verified'));
        } catch (error) {
            status.textContent = error.message || 'The security check could not be completed. Please try again.';
            if (window.turnstile) {
                window.turnstile.reset();
            }
        } finally {
            submitting = false;
        }
    };

    window.visitorVerificationExpired = function () {
        status.textContent = 'The security check expired. Please complete it again.';
    };

    window.visitorVerificationError = function () {
        status.textContent = 'The security check could not be loaded. Please refresh the page to try again.';
    };
}());
