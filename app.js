document.addEventListener('DOMContentLoaded', () => {
    // --- EMISSION COEFFICIENTS ---
    const EMISSIONS = {
        car: {
            petrol: 0.17,   // kg CO2 per km
            hybrid: 0.10,
            electric: 0.05,
            none: 0
        },
        transit: 0.04,      // kg CO2 per km
        flights: {
            short: 150,     // kg CO2 per flight (average 2h, ~800km)
            medium: 500,    // kg CO2 per flight (average 4.5h, ~2500km)
            long: 1600      // kg CO2 per flight (average 10h, ~8000km)
        },
        electricity: 0.38,  // kg CO2 per kWh
        gas: 0.18,          // kg CO2 per kWh
        water: 0.0003,      // kg CO2 per liter
        diet: {
            heavyMeat: 2.9,   // tons CO2 per year
            averageMeat: 1.7,
            vegetarian: 1.2,
            vegan: 0.9
        },
        foodWaste: {
            none: 0.0,      // tons CO2 per year
            low: 0.07,
            average: 0.18,
            high: 0.32
        },
        shopping: {
            high: 2.5,      // tons CO2 per year
            average: 1.5,
            eco: 0.6
        }
    };

    // --- DOM ELEMENTS ---
    // Tabs
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabPanes = document.querySelectorAll('.tab-pane');
    
    // Core Inputs
    const carDistance = document.getElementById('carDistance');
    const carType = document.getElementById('carType');
    const transitDistance = document.getElementById('transitDistance');
    const flightsShort = document.getElementById('flightsShort');
    const flightsMedium = document.getElementById('flightsMedium');
    const flightsLong = document.getElementById('flightsLong');
    const electricity = document.getElementById('electricity');
    const cleanEnergy = document.getElementById('cleanEnergy');
    const cleanEnergyVal = document.getElementById('cleanEnergyVal');
    const gas = document.getElementById('gas');
    const water = document.getElementById('water');
    const waterVal = document.getElementById('waterVal');
    const dietType = document.getElementById('dietType');
    const foodWaste = document.getElementById('foodWaste');
    const shoppingHabits = document.getElementById('shoppingHabits');
    const recycleRate = document.getElementById('recycleRate');
    const recycleRateVal = document.getElementById('recycleRateVal');

    // What-If Sliders
    const simCommute = document.getElementById('simCommute');
    const simCommuteVal = document.getElementById('simCommuteVal');
    const simClean = document.getElementById('simClean');
    const simCleanVal = document.getElementById('simCleanVal');
    const simDiet = document.getElementById('simDiet');
    const simDietVal = document.getElementById('simDietVal');
    const simRecycle = document.getElementById('simRecycle');
    const simRecycleVal = document.getElementById('simRecycleVal');

    // KPI Displays
    const totalCarbonDisplay = document.getElementById('totalCarbon');
    const projectedCarbonDisplay = document.getElementById('projectedCarbon');
    const comparisonText = document.getElementById('comparisonText');
    const reductionPctDisplay = document.getElementById('reductionPct');
    const ecoRankDisplay = document.getElementById('ecoRank');
    const totalPointsDisplay = document.getElementById('totalPoints');
    const treeCountDisplay = document.getElementById('treeCount');
    const forestVisual = document.getElementById('forestVisual');
    const benchUserBar = document.getElementById('benchUserBar');
    const benchUserVal = document.getElementById('benchUserVal');
    const personalizedInsight = document.getElementById('personalizedInsight');

    // Checklist checkboxes
    const checkboxes = document.querySelectorAll('.checklist-items input[type="checkbox"]');

    // Chart Object Reference
    let footprintChartInstance = null;

    // --- TAB SYSTEM INITIALIZATION ---
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            tabPanes.forEach(p => p.classList.remove('active'));

            btn.classList.add('active');
            const tabId = btn.getAttribute('data-tab');
            document.getElementById(`tab-${tabId}`).classList.add('active');
        });
    });

    // --- UTILS: LOCAL STORAGE & POINTS SYSTEM ---
    let userPoints = 0;
    
    function loadSavedState() {
        const savedInputs = JSON.parse(localStorage.getItem('carbonTrackerState'));
        if (savedInputs) {
            carDistance.value = savedInputs.carDistance ?? 150;
            carType.value = savedInputs.carType ?? 'electric';
            transitDistance.value = savedInputs.transitDistance ?? 80;
            flightsShort.value = savedInputs.flightsShort ?? 2;
            flightsMedium.value = savedInputs.flightsMedium ?? 1;
            flightsLong.value = savedInputs.flightsLong ?? 0;
            electricity.value = savedInputs.electricity ?? 350;
            cleanEnergy.value = savedInputs.cleanEnergy ?? 20;
            gas.value = savedInputs.gas ?? 400;
            water.value = savedInputs.water ?? 150;
            dietType.value = savedInputs.dietType ?? 'averageMeat';
            foodWaste.value = savedInputs.foodWaste ?? 'low';
            shoppingHabits.value = savedInputs.shoppingHabits ?? 'average';
            recycleRate.value = savedInputs.recycleRate ?? 40;
            
            // Simulators
            simCommute.value = savedInputs.simCommute ?? 0;
            simClean.value = savedInputs.simClean ?? 0;
            simDiet.value = savedInputs.simDiet ?? 0;
            simRecycle.value = savedInputs.simRecycle ?? 0;
        }

        // Load checklists
        const savedActions = JSON.parse(localStorage.getItem('carbonActionsState'));
        if (savedActions) {
            checkboxes.forEach(chk => {
                if (savedActions[chk.id]) {
                    chk.checked = true;
                }
            });
        }
        updatePoints();
        updateSliderLabels();
    }

    function saveState() {
        const state = {
            carDistance: Number(carDistance.value),
            carType: carType.value,
            transitDistance: Number(transitDistance.value),
            flightsShort: Number(flightsShort.value),
            flightsMedium: Number(flightsMedium.value),
            flightsLong: Number(flightsLong.value),
            electricity: Number(electricity.value),
            cleanEnergy: Number(cleanEnergy.value),
            gas: Number(gas.value),
            water: Number(water.value),
            dietType: dietType.value,
            foodWaste: foodWaste.value,
            shoppingHabits: shoppingHabits.value,
            recycleRate: Number(recycleRate.value),
            
            simCommute: Number(simCommute.value),
            simClean: Number(simClean.value),
            simDiet: Number(simDiet.value),
            simRecycle: Number(simRecycle.value)
        };
        localStorage.setItem('carbonTrackerState', JSON.stringify(state));

        // Save checklists
        const actions = {};
        checkboxes.forEach(chk => {
            actions[chk.id] = chk.checked;
        });
        localStorage.setItem('carbonActionsState', JSON.stringify(actions));
    }

    function updatePoints() {
        userPoints = 0;
        checkboxes.forEach(chk => {
            if (chk.checked) {
                userPoints += Number(chk.getAttribute('data-pts'));
            }
        });
        totalPointsDisplay.textContent = `${userPoints} pts`;
    }

    function updateSliderLabels() {
        cleanEnergyVal.textContent = `${cleanEnergy.value}%`;
        waterVal.textContent = `${water.value} L`;
        recycleRateVal.textContent = `${recycleRate.value}%`;
        
        simCommuteVal.textContent = `${simCommute.value}%`;
        simCleanVal.textContent = `${simClean.value}%`;
        simDietVal.textContent = `${simDiet.value} days`;
        simRecycleVal.textContent = simRecycle.value > 0 ? `+${simRecycle.value}%` : 'No change';
    }

    // --- CALCULATIONS ENGINE ---
    function calculateFootprint() {
        // --- 1. CURRENT EMISSIONS ---
        // Transport: Car (km/week * factor * 52 weeks) + Transit (km/week * factor * 52 weeks) in Tons
        const transportCurrent = (
            (Number(carDistance.value) * EMISSIONS.car[carType.value] * 52) + 
            (Number(transitDistance.value) * EMISSIONS.transit * 52)
        ) / 1000;

        // Flights: Short, medium, long haul counts
        const flightsCurrent = (
            (Number(flightsShort.value) * EMISSIONS.flights.short) +
            (Number(flightsMedium.value) * EMISSIONS.flights.medium) +
            (Number(flightsLong.value) * EMISSIONS.flights.long)
        ) / 1000;

        // Energy: Elec (kWh/mo * factor * 12 mo * clean energy percentage reduction) + Gas
        const cleanFactor = 1 - (Number(cleanEnergy.value) / 100);
        const energyCurrent = (
            (Number(electricity.value) * EMISSIONS.electricity * 12 * cleanFactor) + 
            (Number(gas.value) * EMISSIONS.gas * 12)
        ) / 1000;

        // Water: Liters/day * factor * 365 days
        const waterCurrent = (Number(water.value) * EMISSIONS.water * 365) / 1000;

        // Diet: Base Diet factor + Food Waste factor
        const dietCurrent = EMISSIONS.diet[dietType.value] + EMISSIONS.foodWaste[foodWaste.value];

        // Shopping & Waste: Consumption factor adjusted by recycling rate
        const wasteCurrent = EMISSIONS.shopping[shoppingHabits.value] * (1 - (0.4 * Number(recycleRate.value) / 100));

        const totalCurrent = transportCurrent + flightsCurrent + energyCurrent + waterCurrent + dietCurrent + wasteCurrent;

        // --- 2. PROJECTED / SIMULATED EMISSIONS ---
        // Commute Sim: replaces % of car/transit travel with bike/walk
        const commuteReduction = Number(simCommute.value) / 100;
        const transportProjected = transportCurrent * (1 - commuteReduction);

        // Flights projected (no flight simulator slider, remains current)
        const flightsProjected = flightsCurrent;

        // Clean Energy Sim: overrides cleanEnergy value if slider is higher
        const simCleanPercent = Math.max(Number(cleanEnergy.value), Number(simClean.value));
        const simCleanFactor = 1 - (simCleanPercent / 100);
        const energyProjected = (
            (Number(electricity.value) * EMISSIONS.electricity * 12 * simCleanFactor) + 
            (Number(gas.value) * EMISSIONS.gas * 12)
        ) / 1000;

        const waterProjected = waterCurrent; // remains current

        // Diet Sim: simulated vegan days per week
        // Each vegan day replaces 1/7th of meat-based diet difference down to vegan diet
        const veganDays = Number(simDiet.value);
        let dietProjected = dietCurrent;
        if (veganDays > 0 && dietType.value !== 'vegan') {
            const currentDietBase = EMISSIONS.diet[dietType.value];
            const veganDietBase = EMISSIONS.diet['vegan'];
            const dietSaving = (veganDays / 7) * (currentDietBase - veganDietBase);
            dietProjected = Math.max(veganDietBase, dietCurrent - dietSaving);
        }

        // Waste Sim: simulated recycling increase
        const simRecyclePercent = Math.min(100, Math.max(Number(recycleRate.value), Number(recycleRate.value) + Number(simRecycle.value)));
        const wasteProjected = EMISSIONS.shopping[shoppingHabits.value] * (1 - (0.4 * simRecyclePercent / 100));

        const totalProjected = transportProjected + flightsProjected + energyProjected + waterProjected + dietProjected + wasteProjected;

        // --- 3. CHECKLIST SAVED OFFSET OVERRIDE ---
        // Subtract any savings from checked items in the checklist
        let checklistSavings = 0;
        checkboxes.forEach(chk => {
            if (chk.checked) {
                checklistSavings += Number(chk.getAttribute('data-saved'));
            }
        });
        
        // Apply checklist offsets to both
        const finalCurrent = Math.max(0.1, totalCurrent - checklistSavings);
        const finalProjected = Math.max(0.1, totalProjected - checklistSavings);

        return {
            current: {
                total: finalCurrent,
                transport: transportCurrent,
                flights: flightsCurrent,
                energy: energyCurrent + waterCurrent,
                diet: dietCurrent,
                waste: wasteCurrent
            },
            projected: {
                total: finalProjected,
                transport: transportProjected,
                flights: flightsProjected,
                energy: energyProjected + waterProjected,
                diet: dietProjected,
                waste: wasteProjected
            }
        };
    }

    // --- UI UPDATER ENGINE ---
    function updateUI() {
        const results = calculateFootprint();
        
        // Update main KPIs
        totalCarbonDisplay.textContent = results.current.total.toFixed(2);
        projectedCarbonDisplay.textContent = results.projected.total.toFixed(2);
        
        // Comparison to country average (Global Average is ~4.7 tons)
        const globalAvg = 4.7;
        const diffPercent = ((results.current.total - globalAvg) / globalAvg * 100).toFixed(0);
        if (results.current.total > globalAvg) {
            comparisonText.textContent = `${diffPercent}% higher than Global Average (${globalAvg}T)`;
            comparisonText.style.color = 'var(--color-red)';
        } else {
            const savingsPercent = Math.abs(diffPercent);
            comparisonText.textContent = `${savingsPercent}% lower than Global Average (${globalAvg}T)`;
            comparisonText.style.color = 'var(--color-green)';
        }

        // Reduction Potential
        const reductionPct = (((results.current.total - results.projected.total) / results.current.total) * 100).toFixed(0);
        reductionPctDisplay.textContent = `${reductionPct}% simulated reduction potential`;

        // Update Eco Rank Badge
        let ecoRank = "Carbon Giant";
        let rankColor = 'var(--color-red)';
        if (results.current.total < 2.0) {
            ecoRank = "Carbon Neutral Hero";
            rankColor = '#F472B6'; // Neon pink
        } else if (results.current.total < 4.0) {
            ecoRank = "Green Guardian";
            rankColor = 'var(--color-green)';
        } else if (results.current.total < 8.0) {
            ecoRank = "Eco Apprentice";
            rankColor = 'var(--color-blue)';
        }
        ecoRankDisplay.textContent = ecoRank;
        ecoRankDisplay.style.color = rankColor;
        ecoRankDisplay.style.textShadow = `0 0 10px ${rankColor}40`;

        // Update Global Benchmark graphic
        // Max value is 16.0T (USA), scale user bar relative to it
        const userBarPercent = Math.min(100, (results.current.total / 16.0) * 100);
        benchUserBar.style.width = `${userBarPercent}%`;
        benchUserVal.textContent = `${results.current.total.toFixed(1)}T`;

        // Update Trees Offset KPI & visual
        // 1 tree absorbs ~22kg of CO2 per year (0.022 tons)
        const treesRequired = Math.ceil(results.current.total / 0.022);
        treeCountDisplay.textContent = treesRequired;

        // Render forest icons (up to max 50 icons to avoid breaking page layouts)
        const numTreeIcons = Math.min(60, Math.ceil(treesRequired / 10)); // 1 tree icon = 10 trees
        forestVisual.innerHTML = '';
        for (let i = 0; i < numTreeIcons; i++) {
            const tree = document.createElement('span');
            tree.className = 'forest-tree';
            tree.textContent = '🌲';
            forestVisual.appendChild(tree);
        }
        if (treesRequired > 600) {
            const overflow = document.createElement('span');
            overflow.style.fontSize = '0.7rem';
            overflow.style.color = 'var(--text-muted)';
            overflow.style.padding = '4px';
            overflow.textContent = `+${treesRequired - 600} more trees needed`;
            forestVisual.appendChild(overflow);
        }

        // Update Badges cabinet
        updateBadges(results.current);

        // Update Insights and Advice Box
        generateInsightsAndAdvice(results.current);

        // Update Chart
        updateChart(results);
    }

    // --- BADGES CABINET LOGIC ---
    function updateBadges(curr) {
        const badges = {
            commute: Number(carDistance.value) === 0 && carType.value === 'none',
            solar: Number(cleanEnergy.value) >= 50,
            plant: dietType.value === 'vegan' || dietType.value === 'vegetarian',
            flights: Number(flightsShort.value) === 0 && Number(flightsMedium.value) === 0 && Number(flightsLong.value) === 0,
            water: Number(water.value) < 90,
            waste: Number(recycleRate.value) >= 80
        };

        for (const [key, unlocked] of Object.entries(badges)) {
            const badgeEl = document.getElementById(`badge-${key}`);
            if (unlocked) {
                badgeEl.classList.remove('locked');
            } else {
                badgeEl.classList.add('locked');
            }
        }
    }

    // --- INSIGHTS & ADVICE SYSTEM ---
    function generateInsightsAndAdvice(curr) {
        // Find highest emissions category
        const categories = [
            { name: 'Transportation', value: curr.transport, tip: '💡 commute tip: Consider cycling, taking public transit, or upgrading to an EV.' },
            { name: 'Aviation', value: curr.flights, tip: '💡 aviation tip: Minimize flights by vacationing locally or using fast trains when possible.' },
            { name: 'Household Utilities', value: curr.energy, tip: '💡 utilities tip: Turn down heating by 1-2 degrees, switch to LEDs, and offset with local solar/wind.' },
            { name: 'Diet & Agriculture', value: curr.diet, tip: '💡 diet tip: Integrating vegan or vegetarian days directly trims agricultural CO2 output.' },
            { name: 'Waste & Consumption', value: curr.waste, tip: '💡 shopping tip: Focus on durable products, thrifting, and maximize paper/plastic recycling.' }
        ];

        categories.sort((a, b) => b.value - a.value);
        const top = categories[0];

        personalizedInsight.innerHTML = `
            <strong>Primary Carbon Contributor: ${top.name}</strong>
            <p>Your emissions in this sector total <strong>${top.value.toFixed(1)}T</strong>. ${top.tip}</p>
        `;
    }

    // --- CHART.JS VISUAL COMPONENT ---
    function initChart() {
        const ctx = document.getElementById('footprintChart').getContext('2d');
        
        // Define Custom Glowing Colors
        const gradCurrent = ctx.createLinearGradient(0, 0, 0, 300);
        gradCurrent.addColorStop(0, '#10B981');
        gradCurrent.addColorStop(1, '#059669');

        const gradProjected = ctx.createLinearGradient(0, 0, 0, 300);
        gradProjected.addColorStop(0, '#3B82F6');
        gradProjected.addColorStop(1, '#1D4ED8');

        footprintChartInstance = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Travel', 'Flights', 'Utilities', 'Diet', 'Shopping'],
                datasets: [
                    {
                        label: 'Current Footprint',
                        data: [0, 0, 0, 0, 0],
                        backgroundColor: gradCurrent,
                        borderRadius: 6,
                        borderWidth: 1,
                        borderColor: '#10B981'
                    },
                    {
                        label: 'Projected Footprint (Simulated)',
                        data: [0, 0, 0, 0, 0],
                        backgroundColor: gradProjected,
                        borderRadius: 6,
                        borderWidth: 1,
                        borderColor: '#3B82F6',
                        borderDash: [5, 5] // Gives dotted look to simulated projection
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: {
                            color: '#9CA3AF',
                            font: {
                                family: 'Inter',
                                size: 11
                            }
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(15, 23, 42, 0.9)',
                        titleColor: '#FFF',
                        bodyColor: '#E2E8F0',
                        borderColor: 'rgba(255,255,255,0.08)',
                        borderWidth: 1,
                        callbacks: {
                            label: function(context) {
                                return ` ${context.dataset.label}: ${context.raw.toFixed(2)} Tons CO₂e`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        grid: {
                            color: 'rgba(255, 255, 255, 0.04)'
                        },
                        ticks: {
                            color: '#9CA3AF',
                            font: { family: 'Outfit' }
                        }
                    },
                    y: {
                        grid: {
                            color: 'rgba(255, 255, 255, 0.04)'
                        },
                        ticks: {
                            color: '#9CA3AF',
                            font: { family: 'Inter' }
                        },
                        title: {
                            display: true,
                            text: 'Tons CO₂e / Year',
                            color: '#6B7280',
                            font: { family: 'Inter', size: 10 }
                        }
                    }
                }
            }
        });
    }

    function updateChart(results) {
        if (!footprintChartInstance) return;

        // Current Dataset
        footprintChartInstance.data.datasets[0].data = [
            results.current.transport,
            results.current.flights,
            results.current.energy,
            results.current.diet,
            results.current.waste
        ];

        // Projected Dataset
        footprintChartInstance.data.datasets[1].data = [
            results.projected.transport,
            results.projected.flights,
            results.projected.energy,
            results.projected.diet,
            results.projected.waste
        ];

        footprintChartInstance.update();
    }

    // --- LISTENERS ---
    const allInputs = [
        carDistance, carType, transitDistance, flightsShort, flightsMedium, flightsLong,
        electricity, cleanEnergy, gas, water, dietType, foodWaste, shoppingHabits, recycleRate,
        simCommute, simClean, simDiet, simRecycle
    ];

    allInputs.forEach(input => {
        input.addEventListener('input', () => {
            updateSliderLabels();
            updateUI();
            saveState();
        });
        input.addEventListener('change', () => {
            updateSliderLabels();
            updateUI();
            saveState();
        });
    });

    checkboxes.forEach(chk => {
        chk.addEventListener('change', () => {
            updatePoints();
            updateUI();
            saveState();
        });
    });

    // --- INITIALIZATION PIPELINE ---
    initChart();
    loadSavedState();
    updateUI();
});
