document.addEventListener("DOMContentLoaded", function () {

    const rerouteSlider =
        document.getElementById("rerouteSlider");

    const durationSlider =
        document.getElementById("durationSlider");

    const growthSlider =
        document.getElementById("growthSlider");

    const rerouteValue =
        document.getElementById("rerouteValue");

    const durationValue =
        document.getElementById("durationValue");

    const growthValue =
        document.getElementById("growthValue");

    const simulateBtn =
        document.getElementById("simulateBtn");

    const errorMessage =
        document.getElementById("errorMessage");


    /*
    -------------------------------------------------------
    UPDATE SLIDER LABELS
    -------------------------------------------------------
    */

    function updateSliderLabels() {

        rerouteValue.textContent =
            rerouteSlider.value + "%";

        durationValue.textContent =
            durationSlider.value + " min";

        growthValue.textContent =
            growthSlider.value + "%";
    }


    rerouteSlider.addEventListener(
        "input",
        updateSliderLabels
    );

    durationSlider.addEventListener(
        "input",
        updateSliderLabels
    );

    growthSlider.addEventListener(
        "input",
        updateSliderLabels
    );


    /*
    -------------------------------------------------------
    FORMAT CURRENCY
    -------------------------------------------------------
    */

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


    /*
    -------------------------------------------------------
    FORMAT NUMBER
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


    /*
    -------------------------------------------------------
    SHOW ERROR
    -------------------------------------------------------
    */

    function showError(message) {

        errorMessage.textContent = message;

        errorMessage.style.display = "block";
    }


    /*
    -------------------------------------------------------
    HIDE ERROR
    -------------------------------------------------------
    */

    function hideError() {

        errorMessage.style.display = "none";

        errorMessage.textContent = "";
    }


    /*
    -------------------------------------------------------
    CUSTOMER IMPACT BADGE
    -------------------------------------------------------
    */

    function impactBadge(impact) {

        if (!impact) {
            return "";
        }

        const value =
            String(impact).toUpperCase();


        if (value === "LOW") {

            return `
                <span class="badge badge-green">
                    LOW
                </span>
            `;
        }


        if (value === "MEDIUM") {

            return `
                <span class="badge badge-yellow">
                    MEDIUM
                </span>
            `;
        }


        if (
            value === "HIGH" ||
            value === "CRITICAL"
        ) {

            return `
                <span class="badge badge-red">
                    ${value}
                </span>
            `;
        }


        return `
            <span class="badge badge-yellow">
                ${value}
            </span>
        `;
    }


    /*
    -------------------------------------------------------
    LOAD STRATEGY COMPARISON
    -------------------------------------------------------
    */

    async function loadComparison() {

        try {

            const response =
                await fetch("/api/simulator");

            if (!response.ok) {

                throw new Error(
                    "Unable to load simulator data."
                );
            }


            const data =
                await response.json();


            /*
            API may return:

            {
                strategies: {...},
                recommendation: {...}
            }

            */

            const strategies =
                data.strategies ||
                data.results ||
                {};


            const recommendation =
                data.recommendation ||
                {};


            renderStrategyTable(
                strategies,
                recommendation
            );


            renderRecommendation(
                recommendation
            );


        } catch (error) {

            console.error(error);

            showError(
                "Could not load response simulation. " +
                "Please check that the Flask server is running."
            );
        }
    }


    /*
    -------------------------------------------------------
    RENDER STRATEGY TABLE
    -------------------------------------------------------
    */

    function renderStrategyTable(
        strategies,
        recommendation
    ) {

        const table =
            document.getElementById(
                "strategyTable"
            );


        table.innerHTML = "";


        const recommended =
            recommendation.recommended_strategy ||
            recommendation.strategy ||
            "";


        const entries =
            Object.entries(strategies);


        if (entries.length === 0) {

            table.innerHTML = `
                <tr>
                    <td colspan="5"
                        style="text-align:center;color:#8f96a8;">
                        No simulation results available.
                    </td>
                </tr>
            `;

            return;
        }


        entries.forEach(
            function ([name, result]) {

                const isRecommended =
                    name === recommended;


                const row =
                    document.createElement("tr");


                if (isRecommended) {

                    row.classList.add(
                        "recommended-row"
                    );
                }


                const projectedFailures =
                    result.projected_failures ??
                    result.failures ??
                    0;


                const valueAtRisk =
                    result.projected_value_at_risk ??
                    result.value_at_risk ??
                    0;


                const avoidedValue =
                    result.potential_avoided_value ??
                    result.avoided_value ??
                    0;


                const customerImpact =
                    result.customer_impact ||
                    result.impact ||
                    "UNKNOWN";


                row.innerHTML = `

                    <td>

                        <strong>
                            ${name}
                        </strong>

                        ${
                            isRecommended
                            ? `
                                <span
                                    class="badge badge-green"
                                    style="margin-left:7px;">
                                    RECOMMENDED
                                </span>
                              `
                            : ""
                        }

                    </td>

                    <td>
                        ${formatNumber(
                            projectedFailures
                        )}
                    </td>

                    <td>
                        ${formatCurrency(
                            valueAtRisk
                        )}
                    </td>

                    <td>
                        ${formatCurrency(
                            avoidedValue
                        )}
                    </td>

                    <td>
                        ${impactBadge(
                            customerImpact
                        )}
                    </td>

                `;


                table.appendChild(row);

            }
        );
    }


    /*
    -------------------------------------------------------
    RENDER RECOMMENDATION
    -------------------------------------------------------
    */

    function renderRecommendation(
        recommendation
    ) {

        const strategy =
            recommendation.recommended_strategy ||
            recommendation.strategy ||
            "No recommendation";


        const reason =
            recommendation.reason ||
            recommendation.recommendation_reason ||
            "No recommendation reason available.";


        document.getElementById(
            "recommendedStrategy"
        ).textContent = strategy;


        document.getElementById(
            "recommendationReason"
        ).textContent = reason;
    }


    /*
    -------------------------------------------------------
    CUSTOM SIMULATION
    -------------------------------------------------------
    */

    async function simulateCustomScenario() {

        hideError();


        const reroute =
            Number(rerouteSlider.value);

        const duration =
            Number(durationSlider.value);

        const growth =
            Number(growthSlider.value);


        simulateBtn.disabled = true;

        simulateBtn.textContent =
            "Simulating...";


        document.body.classList.add(
            "loading"
        );


        try {

            const url =
                `/api/simulate` +
                `?reroute_percentage=${reroute}` +
                `&duration_minutes=${duration}` +
                `&traffic_growth=${growth}`;


            const response =
                await fetch(url);


            if (!response.ok) {

                throw new Error(
                    "Simulation request failed."
                );
            }


            const data =
                await response.json();


            /*
            Expected API response:

            {
                projected_transactions,
                projected_failures,
                projected_value_at_risk,
                potential_avoided_value,
                customer_impact
            }

            */


            document.getElementById(
                "projectedTransactions"
            ).textContent =
                formatNumber(
                    data.projected_transactions
                );


            document.getElementById(
                "projectedFailures"
            ).textContent =
                formatNumber(
                    data.projected_failures
                );


            document.getElementById(
                "projectedRisk"
            ).textContent =
                formatCurrency(
                    data.projected_value_at_risk
                );


            document.getElementById(
                "avoidedValue"
            ).textContent =
                formatCurrency(
                    data.potential_avoided_value
                );


        } catch (error) {

            console.error(error);

            showError(
                "The custom simulation could not be completed."
            );


        } finally {

            simulateBtn.disabled = false;

            simulateBtn.textContent =
                "Simulate Response";

            document.body.classList.remove(
                "loading"
            );
        }
    }


    /*
    -------------------------------------------------------
    BUTTON
    -------------------------------------------------------
    */

    simulateBtn.addEventListener(
        "click",
        simulateCustomScenario
    );


    /*
    -------------------------------------------------------
    INITIAL LOAD
    -------------------------------------------------------
    */

    updateSliderLabels();

    loadComparison();

});