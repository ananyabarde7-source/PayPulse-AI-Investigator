document.addEventListener("DOMContentLoaded", function () {

    /*
    -------------------------------------------------------
    HELPER FUNCTIONS
    -------------------------------------------------------
    */

    function formatNumber(value) {

        if (
            value === null ||
            value === undefined ||
            isNaN(value)
        ) {
            return "0";
        }

        return Number(value).toLocaleString(
            "en-IN",
            {
                maximumFractionDigits: 2
            }
        );
    }


    function formatPercentage(value) {

        if (
            value === null ||
            value === undefined ||
            isNaN(value)
        ) {
            return "0%";
        }

        return Number(value).toFixed(2) + "%";
    }


    function showError(message) {

        const error =
            document.getElementById(
                "errorMessage"
            );

        error.textContent = message;

        error.style.display = "block";
    }


    function hideError() {

        const error =
            document.getElementById(
                "errorMessage"
            );

        error.textContent = "";

        error.style.display = "none";
    }


    /*
    -------------------------------------------------------
    SEVERITY BADGE
    -------------------------------------------------------
    */

    function severityBadge(severity) {

        if (!severity) {
            return "—";
        }

        const value =
            String(severity).toUpperCase();


        if (
            value === "CRITICAL" ||
            value === "HIGH"
        ) {

            return `
                <span class="badge badge-red">
                    ${value}
                </span>
            `;
        }


        if (value === "MEDIUM") {

            return `
                <span class="badge badge-yellow">
                    ${value}
                </span>
            `;
        }


        return `
            <span class="badge badge-green">
                ${value}
            </span>
        `;
    }


    /*
    -------------------------------------------------------
    RECOVERY STATUS
    -------------------------------------------------------
    */

    function updateStatus(status) {

        const indicator =
            document.getElementById(
                "statusIndicator"
            );

        const text =
            document.getElementById(
                "statusText"
            );


        indicator.classList.remove(
            "degraded",
            "critical"
        );


        const value =
            String(status || "UNKNOWN")
            .toUpperCase();


        if (value === "RECOVERED") {

            text.textContent =
                "System Recovered";

            return;
        }


        if (value === "RECOVERING") {

            indicator.classList.add(
                "degraded"
            );

            text.textContent =
                "System Recovering";

            return;
        }


        if (value === "DEGRADED") {

            indicator.classList.add(
                "degraded"
            );

            text.textContent =
                "System Degraded";

            return;
        }


        if (value === "CRITICAL") {

            indicator.classList.add(
                "critical"
            );

            text.textContent =
                "Critical Incident";

            return;
        }


        text.textContent =
            "Recovery Status Unknown";
    }


    /*
    -------------------------------------------------------
    UPDATE RECOVERY BAR
    -------------------------------------------------------
    */

    function updateRecoveryBar(
        percentage
    ) {

        let value =
            Number(percentage);


        if (isNaN(value)) {
            value = 0;
        }


        value =
            Math.max(
                0,
                Math.min(
                    100,
                    value
                )
            );


        document.getElementById(
            "recoveryProgress"
        ).style.width =
            value + "%";


        document.getElementById(
            "recoveryPercentage"
        ).textContent =
            value.toFixed(1) + "%";


        document.getElementById(
            "metricRecovery"
        ).textContent =
            value.toFixed(1) + "%";
    }


    /*
    -------------------------------------------------------
    LOAD RECOVERY DATA
    -------------------------------------------------------
    */

    async function loadRecovery() {

        hideError();


        try {

            const response =
                await fetch(
                    "/api/recovery"
                );


            if (!response.ok) {

                throw new Error(
                    "Recovery API request failed."
                );
            }


            const data =
                await response.json();


            /*
            The application may return
            recovery information directly
            or inside a recovery object.
            */

            const recovery =
                data.recovery ||
                data;


            /*
            ------------------------------------------------
            STATUS
            ------------------------------------------------
            */

            const status =
                recovery.status ||
                data.status ||
                "UNKNOWN";


            updateStatus(status);


            /*
            ------------------------------------------------
            RECOVERY PERCENTAGE
            ------------------------------------------------
            */

            const recoveryPercentage =
                recovery.recovery_percentage ??
                data.recovery_percentage ??
                0;


            updateRecoveryBar(
                recoveryPercentage
            );


            /*
            ------------------------------------------------
            CURRENT FAILURE RATE
            ------------------------------------------------
            */

            const currentRate =
                recovery.current_failure_rate ??
                data.current_failure_rate ??
                0;


            /*
            ------------------------------------------------
            BASELINE
            ------------------------------------------------
            */

            const baselineRate =
                recovery.baseline_failure_rate ??
                data.baseline_failure_rate ??
                0;


            document.getElementById(
                "currentRate"
            ).textContent =
                formatPercentage(
                    currentRate
                );


            document.getElementById(
                "baselineRate"
            ).textContent =
                formatPercentage(
                    baselineRate
                );


            document.getElementById(
                "metricCurrentRate"
            ).textContent =
                formatPercentage(
                    currentRate
                );


            document.getElementById(
                "metricBaselineRate"
            ).textContent =
                formatPercentage(
                    baselineRate
                );


            /*
            ------------------------------------------------
            FAILURE RATE REDUCTION
            ------------------------------------------------
            */

            let reduction = 0;


            if (currentRate > 0) {

                reduction =
                    Math.max(
                        0,
                        (
                            (
                                currentRate -
                                baselineRate
                            ) /
                            currentRate
                        ) * 100
                    );
            }


            document.getElementById(
                "rateReduction"
            ).textContent =
                formatPercentage(
                    reduction
                );


            /*
            ------------------------------------------------
            INCIDENT DETAILS
            ------------------------------------------------
            */

            const incident =
                data.incident ||
                recovery.incident ||
                {};


            document.getElementById(
                "incidentId"
            ).textContent =
                incident.fingerprint ||
                data.fingerprint ||
                "—";


            document.getElementById(
                "paymentMethod"
            ).textContent =
                incident.payment_method ||
                data.payment_method ||
                "—";


            document.getElementById(
                "bank"
            ).textContent =
                incident.bank ||
                data.bank ||
                "—";


            document.getElementById(
                "state"
            ).textContent =
                incident.state ||
                data.state ||
                "—";


            document.getElementById(
                "device"
            ).textContent =
                incident.device ||
                data.device ||
                "—";


            const severity =
                incident.severity ||
                data.severity ||
                "UNKNOWN";


            document.getElementById(
                "severity"
            ).innerHTML =
                severityBadge(
                    severity
                );


            /*
            ------------------------------------------------
            TIMELINE
            ------------------------------------------------
            */

            const timelineDescription =
                document.querySelector(
                    "#recoveryTimelineItem .timeline-description"
                );


            if (
                String(status).toUpperCase()
                === "RECOVERED"
            ) {

                timelineDescription.textContent =
                    "Failure rate has returned close to the normal baseline. Incident recovery verified.";

            } else if (
                String(status).toUpperCase()
                === "RECOVERING"
            ) {

                timelineDescription.textContent =
                    "Failure rate is moving toward the normal baseline. Continue monitoring.";

            } else {

                timelineDescription.textContent =
                    "The incident remains above the normal baseline and requires monitoring.";
            }


        } catch (error) {

            console.error(
                "Recovery error:",
                error
            );


            showError(
                "Unable to load recovery data. " +
                "Make sure the Flask application is running."
            );
        }
    }


    /*
    -------------------------------------------------------
    INITIAL LOAD
    -------------------------------------------------------
    */

    loadRecovery();


    /*
    -------------------------------------------------------
    AUTO REFRESH
    -------------------------------------------------------
    */

    setInterval(
        loadRecovery,
        30000
    );

});