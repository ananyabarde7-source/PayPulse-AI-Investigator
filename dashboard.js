document.addEventListener("DOMContentLoaded", function () {


    /* =====================================================
       HELPERS
    ===================================================== */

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


    function formatCurrency(value) {

        if (
            value === null ||
            value === undefined ||
            isNaN(value)
        ) {
            return "₹0";
        }

        return "₹" + Number(value).toLocaleString(
            "en-IN",
            {
                maximumFractionDigits: 0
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
                "dashboardError"
            );

        error.textContent = message;

        error.style.display = "block";
    }


    function hideError() {

        const error =
            document.getElementById(
                "dashboardError"
            );

        error.textContent = "";

        error.style.display = "none";
    }



    /* =====================================================
       GET FIRST AVAILABLE VALUE
    ===================================================== */

    function firstValue(object, keys, fallback = null) {

        if (!object) {
            return fallback;
        }

        for (const key of keys) {

            if (
                object[key] !== undefined &&
                object[key] !== null
            ) {
                return object[key];
            }
        }

        return fallback;
    }



    /* =====================================================
       SEVERITY
    ===================================================== */

    function setSeverity(value) {

        const element =
            document.getElementById(
                "incidentSeverity"
            );

        const severity =
            String(value || "UNKNOWN")
            .toUpperCase();


        element.textContent =
            severity;


        if (severity === "CRITICAL") {

            element.style.color =
                "#ff7272";

            element.style.background =
                "rgba(255,82,82,0.12)";

        } else if (severity === "HIGH") {

            element.style.color =
                "#ff8d6b";

            element.style.background =
                "rgba(255,141,107,0.12)";

        } else if (severity === "MEDIUM") {

            element.style.color =
                "#f3cf69";

            element.style.background =
                "rgba(243,207,105,0.12)";

        } else {

            element.style.color =
                "#71e6a7";

            element.style.background =
                "rgba(71,214,139,0.12)";
        }
    }



    /* =====================================================
       LOAD DASHBOARD
    ===================================================== */

    async function loadDashboard() {

        hideError();


        try {

            const response =
                await fetch(
                    "/api/dashboard"
                );


            if (!response.ok) {

                throw new Error(
                    "Dashboard API request failed."
                );
            }


            const data =
                await response.json();


            /*
            -------------------------------------------------
            Extract major sections.

            The code supports both:

            data.health
            data.incident
            data.investigation
            data.impact
            data.recommendation
            data.recovery

            and flatter API structures.
            -------------------------------------------------
            */

            const health =
                data.health ||
                data.system_health ||
                data;


            const incident =
                data.incident ||
                data.active_incident ||
                {};


            const investigation =
                data.investigation ||
                data.ai_investigation ||
                data.ai ||
                {};


            const impact =
                data.impact ||
                data.financial_impact ||
                {};


            const recommendation =
                data.recommendation ||
                data.response_recommendation ||
                {};


            const recovery =
                data.recovery ||
                {};



            /* =================================================
               KPI — TOTAL TRANSACTIONS
            ================================================= */

            const totalTransactions =
                firstValue(
                    health,
                    [
                        "total_transactions",
                        "transactions",
                        "total"
                    ],
                    firstValue(
                        data,
                        [
                            "total_transactions"
                        ],
                        0
                    )
                );


            document.getElementById(
                "totalTransactions"
            ).textContent =
                formatNumber(
                    totalTransactions
                );



            /* =================================================
               KPI — SUCCESS RATE
            ================================================= */

            const successRate =
                firstValue(
                    health,
                    [
                        "success_rate",
                        "overall_success_rate"
                    ],
                    firstValue(
                        data,
                        [
                            "success_rate"
                        ],
                        0
                    )
                );


            document.getElementById(
                "successRate"
            ).textContent =
                formatPercentage(
                    successRate
                );



            /* =================================================
               KPI — ACTIVE INCIDENTS
            ================================================= */

            let activeIncidents =
                firstValue(
                    data,
                    [
                        "active_incidents",
                        "incident_count"
                    ],
                    null
                );


            if (
                activeIncidents === null
            ) {

                activeIncidents =
                    incident &&
                    Object.keys(incident).length
                    ? 1
                    : 0;
            }


            document.getElementById(
                "activeIncidents"
            ).textContent =
                formatNumber(
                    activeIncidents
                );



            /* =================================================
               INCIDENT DETAILS
            ================================================= */

            const paymentMethod =
                firstValue(
                    incident,
                    [
                        "payment_method"
                    ],
                    firstValue(
                        data,
                        [
                            "payment_method"
                        ],
                        "Unknown"
                    )
                );


            const bank =
                firstValue(
                    incident,
                    [
                        "bank"
                    ],
                    firstValue(
                        data,
                        [
                            "bank"
                        ],
                        "Unknown"
                    )
                );


            const state =
                firstValue(
                    incident,
                    [
                        "state"
                    ],
                    firstValue(
                        data,
                        [
                            "state"
                        ],
                        "Unknown"
                    )
                );


            const device =
                firstValue(
                    incident,
                    [
                        "device"
                    ],
                    firstValue(
                        data,
                        [
                            "device"
                        ],
                        "Unknown"
                    )
                );


            const incidentName =
                `${paymentMethod} / ${bank} / ${device}`;


            document.getElementById(
                "incidentName"
            ).textContent =
                incidentName;


            const fingerprint =
                firstValue(
                    incident,
                    [
                        "fingerprint",
                        "incident_fingerprint",
                        "id"
                    ],
                    "—"
                );


            document.getElementById(
                "incidentFingerprint"
            ).textContent =
                fingerprint;



            /* =================================================
               INCIDENT METRICS
            ================================================= */

            const failureRate =
                firstValue(
                    incident,
                    [
                        "failure_rate",
                        "current_failure_rate"
                    ],
                    0
                );


            const baselineRate =
                firstValue(
                    incident,
                    [
                        "baseline_failure_rate",
                        "baseline"
                    ],
                    0
                );


            const anomalyScore =
                firstValue(
                    incident,
                    [
                        "anomaly_score",
                        "score"
                    ],
                    0
                );


            const failedTransactions =
                firstValue(
                    incident,
                    [
                        "failed_transactions",
                        "failures"
                    ],
                    0
                );


            const failedRevenue =
                firstValue(
                    incident,
                    [
                        "failed_revenue",
                        "failed_transaction_value"
                    ],
                    0
                );


            const hour =
                firstValue(
                    incident,
                    [
                        "hour",
                        "incident_hour"
                    ],
                    "—"
                );


            document.getElementById(
                "incidentFailureRate"
            ).textContent =
                formatPercentage(
                    failureRate
                );


            document.getElementById(
                "incidentBaseline"
            ).textContent =
                formatPercentage(
                    baselineRate
                );


            document.getElementById(
                "incidentAnomalyScore"
            ).textContent =
                formatNumber(
                    anomalyScore
                );


            document.getElementById(
                "incidentFailedTransactions"
            ).textContent =
                formatNumber(
                    failedTransactions
                );


            document.getElementById(
                "incidentFailedRevenue"
            ).textContent =
                formatCurrency(
                    failedRevenue
                );


            document.getElementById(
                "incidentHour"
            ).textContent =
                hour === "—"
                ? "—"
                : hour + ":00";


            const severity =
                firstValue(
                    incident,
                    [
                        "severity",
                        "impact_level"
                    ],
                    firstValue(
                        impact,
                        [
                            "impact_level"
                        ],
                        "UNKNOWN"
                    )
                );


            setSeverity(
                severity
            );



            /* =================================================
               AI INVESTIGATION
            ================================================= */

            const summary =
                firstValue(
                    investigation,
                    [
                        "incident_summary",
                        "summary",
                        "message"
                    ],
                    "No AI investigation available."
                );


            const rootCause =
                firstValue(
                    investigation,
                    [
                        "root_cause",
                        "probable_root_cause",
                        "cause"
                    ],
                    "Root cause analysis unavailable."
                );


            const aiAction =
                firstValue(
                    investigation,
                    [
                        "recommended_action",
                        "recommendation",
                        "action"
                    ],
                    "No recommended action available."
                );


            document.getElementById(
                "aiSummary"
            ).textContent =
                summary;


            document.getElementById(
                "aiRootCause"
            ).textContent =
                rootCause;


            document.getElementById(
                "aiRecommendedAction"
            ).textContent =
                aiAction;



            /* =================================================
               FINANCIAL IMPACT
            ================================================= */

            const valueAtRisk =
                firstValue(
                    impact,
                    [
                        "estimated_value_at_risk",
                        "value_at_risk"
                    ],
                    firstValue(
                        data,
                        [
                            "estimated_value_at_risk",
                            "value_at_risk"
                        ],
                        0
                    )
                );


            const potentialRecovery =
                firstValue(
                    impact,
                    [
                        "potential_recovery",
                        "recoverable_value"
                    ],
                    0
                );


            const expectedFailures =
                firstValue(
                    impact,
                    [
                        "expected_failures"
                    ],
                    0
                );


            const excessFailures =
                firstValue(
                    impact,
                    [
                        "excess_failures"
                    ],
                    0
                );


            const averageTransactionValue =
                firstValue(
                    impact,
                    [
                        "average_transaction_value"
                    ],
                    0
                );


            document.getElementById(
                "dashboardValueAtRisk"
            ).textContent =
                formatCurrency(
                    valueAtRisk
                );


            document.getElementById(
                "dashboardImpactValue"
            ).textContent =
                formatCurrency(
                    valueAtRisk
                );


            document.getElementById(
                "dashboardPotentialRecovery"
            ).textContent =
                formatCurrency(
                    potentialRecovery
                );


            document.getElementById(
                "expectedFailures"
            ).textContent =
                formatNumber(
                    expectedFailures
                );


            document.getElementById(
                "excessFailures"
            ).textContent =
                formatNumber(
                    excessFailures
                );


            document.getElementById(
                "averageTransactionValue"
            ).textContent =
                formatCurrency(
                    averageTransactionValue
                );



            /* =================================================
               RESPONSE RECOMMENDATION
            ================================================= */

            let recommendedStrategy =
                firstValue(
                    recommendation,
                    [
                        "recommended_strategy",
                        "strategy",
                        "recommended_action"
                    ],
                    null
                );


            /*
            If recommendation is missing,
            use the AI investigation action.
            */

            if (
                !recommendedStrategy
            ) {

                recommendedStrategy =
                    aiAction ||
                    "Review response strategies";
            }


            const recommendationReason =
                firstValue(
                    recommendation,
                    [
                        "reason",
                        "recommendation_reason"
                    ],
                    "PayPulse selected this response based on simulated financial exposure."
                );


            const responseRisk =
                firstValue(
                    recommendation,
                    [
                        "projected_value_at_risk",
                        "value_at_risk"
                    ],
                    0
                );


            const responseAvoided =
                firstValue(
                    recommendation,
                    [
                        "potential_avoided_value",
                        "avoided_value"
                    ],
                    0
                );


            document.getElementById(
                "recommendedStrategy"
            ).textContent =
                recommendedStrategy;


            document.getElementById(
                "recommendationReason"
            ).textContent =
                recommendationReason;


            document.getElementById(
                "responseProjectedRisk"
            ).textContent =
                formatCurrency(
                    responseRisk
                );


            document.getElementById(
                "responseAvoidedValue"
            ).textContent =
                formatCurrency(
                    responseAvoided
                );



            /* =================================================
               RECOVERY
            ================================================= */

            const recoveryStatus =
                firstValue(
                    recovery,
                    [
                        "status"
                    ],
                    firstValue(
                        data,
                        [
                            "recovery_status"
                        ],
                        "MONITORING"
                    )
                );


            const recoveryPercentage =
                firstValue(
                    recovery,
                    [
                        "recovery_percentage",
                        "recovery_progress"
                    ],
                    0
                );


            document.getElementById(
                "recoveryStatus"
            ).textContent =
                String(
                    recoveryStatus
                ).toUpperCase();


            document.getElementById(
                "recoveryPercentage"
            ).textContent =
                Number(
                    recoveryPercentage
                ).toFixed(1) + "%";


            document.getElementById(
                "recoveryProgress"
            ).style.width =
                Math.max(
                    0,
                    Math.min(
                        100,
                        Number(
                            recoveryPercentage
                        )
                    )
                ) + "%";



            /* =================================================
               RECOVERY DOT
            ================================================= */

            const recoveryDot =
                document.getElementById(
                    "recoveryDot"
                );


            const status =
                String(
                    recoveryStatus
                ).toUpperCase();


            if (
                status === "CRITICAL"
            ) {

                recoveryDot.style.background =
                    "#ff6262";

                recoveryDot.style.boxShadow =
                    "0 0 12px rgba(255,98,98,0.55)";

            } else if (
                status === "DEGRADED" ||
                status === "RECOVERING"
            ) {

                recoveryDot.style.background =
                    "#f3cf69";

                recoveryDot.style.boxShadow =
                    "0 0 12px rgba(243,207,105,0.55)";

            } else {

                recoveryDot.style.background =
                    "#63e6a3";

                recoveryDot.style.boxShadow =
                    "0 0 12px rgba(99,230,163,0.55)";
            }



        } catch (error) {

            console.error(
                "Dashboard error:",
                error
            );


            showError(
                "Unable to load dashboard data. " +
                "Make sure the Flask application is running."
            );
        }
    }



    /* =====================================================
       OPEN RESPONSE SIMULATOR
    ===================================================== */

    const simulatorButton =
        document.getElementById(
            "openSimulatorBtn"
        );


    if (simulatorButton) {

        simulatorButton.addEventListener(
            "click",
            function () {

                window.location.href =
                    "/simulator";

            }
        );
    }



    /* =====================================================
       INITIAL LOAD
    ===================================================== */

    loadDashboard();



    /* =====================================================
       AUTO REFRESH
    ===================================================== */

    setInterval(
        loadDashboard,
        30000
    );

});