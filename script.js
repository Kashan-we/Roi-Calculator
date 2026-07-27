(function() {
            // --- DOM References ---
            const hoursInput = document.getElementById('hoursInput');
            const hoursSlider = document.getElementById('hoursSlider');
            const videosInput = document.getElementById('videosInput');
            const videosSlider = document.getElementById('videosSlider');
            const costInput = document.getElementById('costInput');
            const costSlider = document.getElementById('costSlider');

            const manualMonthlyEl = document.getElementById('manualMonthly');
            const manualPerVideoEl = document.getElementById('manualPerVideo');
            const manualHoursInfoEl = document.getElementById('manualHoursInfo');
            const aiMonthlyEl = document.getElementById('aiMonthly');
            const aiPerVideoEl = document.getElementById('aiPerVideo');
            const aiHoursInfoEl = document.getElementById('aiHoursInfo');
            const annualSavingsEl = document.getElementById('annualSavings');
            const savingsBadgeEl = document.getElementById('savingsBadge');
            const savingsHighlight = document.getElementById('savingsHighlight');
            const roiValueEl = document.getElementById('roiValue');
            const roiGauge = document.getElementById('roiGauge');
            const timeFreedEl = document.getElementById('timeFreed');
            const timeGauge = document.getElementById('timeGauge');
            const timeInsightText = document.getElementById('timeInsightText');

            const presetButtons = document.querySelectorAll('.preset-btn');
            const stepperButtons = document.querySelectorAll('.btn-stepper');

            // --- Constants ---
            const AI_COST_PER_VIDEO = 500; // ₹500 per video with AI
            const AI_TOOL_MONTHLY = 5000; // ₹5000/month AI tools subscription
            const AI_HOURS_PER_VIDEO = 1.5; // Estimated hours per video with AI

            // --- State ---
            let state = {
                hours: 40,
                videos: 8,
                costPerVideo: 5000,
            };

            // --- Animation state for counting ---
            let animationIds = {};
            let currentDisplayed = {
                manualMonthly: null,
                aiMonthly: null,
                annualSavings: null,
                roiValue: null,
                timeFreed: null,
            };

            // --- Formatting ---
            const formatINR = (value) => {
                const abs = Math.abs(value);
                const formatted = new Intl.NumberFormat('en-IN', {
                    style: 'currency',
                    currency: 'INR',
                    maximumFractionDigits: 0,
                    minimumFractionDigits: 0,
                }).format(abs);
                return value < 0 ? '−' + formatted : formatted;
            };

            const formatINRCompact = (value) => {
                const abs = Math.abs(value);
                if (abs >= 10000000) {
                    return (value < 0 ? '−₹' : '₹') + (abs / 10000000).toFixed(1) + ' Cr';
                }
                if (abs >= 100000) {
                    return (value < 0 ? '−₹' : '₹') + (abs / 100000).toFixed(1) + ' L';
                }
                if (abs >= 1000) {
                    return formatINR(value);
                }
                return (value < 0 ? '−₹' : '₹') + abs.toLocaleString('en-IN');
            };

            const formatNumber = (value) => {
                return new Intl.NumberFormat('en-IN', {
                    maximumFractionDigits: 0,
                }).format(Math.round(value));
            };

            // --- Calculations ---
            function calculate() {
                const { hours, videos, costPerVideo } = state;

                // Manual costs
                const manualMonthly = videos * costPerVideo;
                const manualPerVideo = costPerVideo;
                const manualHoursPerVideo = videos > 0 ? hours / videos : 0;

                // AI costs
                const aiVariableCost = videos * AI_COST_PER_VIDEO;
                const aiMonthlyTotal = aiVariableCost + AI_TOOL_MONTHLY;
                const aiPerVideoEffective = videos > 0 ? Math.round(aiMonthlyTotal / videos) : AI_COST_PER_VIDEO;

                // Savings
                const monthlySavings = manualMonthly - aiMonthlyTotal;
                const annualSavings = monthlySavings * 12;

                // ROI on AI tools (₹5000/month = ₹60000/year)
                const annualToolCost = AI_TOOL_MONTHLY * 12;
                const roi = annualToolCost > 0 ? Math.round((annualSavings / annualToolCost) * 100) : 0;

                // Cost reduction percentage
                const costReduction = manualMonthly > 0 ?
                    Math.round(((manualMonthly - aiMonthlyTotal) / manualMonthly) * 100) :
                    0;

                // Time savings
                const aiTotalHours = videos * AI_HOURS_PER_VIDEO;
                const timeFreedHours = Math.max(0, Math.round(hours - aiTotalHours));
                const timeReductionPercent = hours > 0 ?
                    Math.round((timeFreedHours / hours) * 100) :
                    0;

                return {
                    manualMonthly,
                    manualPerVideo,
                    manualHoursPerVideo,
                    aiMonthlyTotal,
                    aiVariableCost,
                    aiPerVideoEffective,
                    monthlySavings,
                    annualSavings,
                    roi,
                    costReduction,
                    aiTotalHours,
                    timeFreedHours,
                    timeReductionPercent,
                    annualToolCost,
                };
            }

            // --- Animated Number Update ---
            function animateValue(key, targetValue, updateFn, duration = 500) {
                if (animationIds[key]) {
                    cancelAnimationFrame(animationIds[key]);
                }
                const startValue = currentDisplayed[key] !== null ? currentDisplayed[key] : targetValue;
                const startTime = performance.now();
                const diff = targetValue - startValue;

                if (Math.abs(diff) < 0.5) {
                    currentDisplayed[key] = targetValue;
                    updateFn(targetValue);
                    return;
                }

                function easeOutCubic(t) {
                    return 1 - Math.pow(1 - t, 3);
                }

                function step(currentTime) {
                    const elapsed = currentTime - startTime;
                    const progress = Math.min(elapsed / duration, 1);
                    const easedProgress = easeOutCubic(progress);
                    const currentValue = startValue + diff * easedProgress;
                    currentDisplayed[key] = currentValue;
                    updateFn(currentValue);
                    if (progress < 1) {
                        animationIds[key] = requestAnimationFrame(step);
                    } else {
                        currentDisplayed[key] = targetValue;
                        updateFn(targetValue);
                    }
                }
                animationIds[key] = requestAnimationFrame(step);
            }

            // --- Update UI ---
            function updateUI(instant = false) {
                const results = calculate();
                const duration = instant ? 0 : 500;

                // Manual card
                animateValue('manualMonthly', results.manualMonthly, (v) => {
                    manualMonthlyEl.textContent = formatINR(Math.round(v));
                }, duration);
                manualPerVideoEl.textContent = formatINR(results.manualPerVideo);
                manualHoursInfoEl.textContent = results.videos > 0 ?
                    `~${(results.manualHoursPerVideo).toFixed(1)} hrs each` :
                    '—';

                // AI card
                animateValue('aiMonthly', results.aiMonthlyTotal, (v) => {
                    aiMonthlyEl.textContent = formatINR(Math.round(v));
                }, duration);
                aiPerVideoEl.innerHTML =
                    `🤖 Per video: <strong>₹${AI_COST_PER_VIDEO.toLocaleString('en-IN')}</strong> + tools ₹${AI_TOOL_MONTHLY.toLocaleString('en-IN')}/mo`;
                aiHoursInfoEl.textContent =
                    `~${AI_HOURS_PER_VIDEO.toFixed(1)} hrs each`;

                // Savings highlight
                animateValue('annualSavings', results.annualSavings, (v) => {
                    annualSavingsEl.textContent = formatINR(Math.round(v));
                }, duration);
                if (results.costReduction >= 0) {
                    savingsBadgeEl.textContent = `⬇️ ${results.costReduction}% cost reduction`;
                    savingsHighlight.classList.remove('negative');
                } else {
                    savingsBadgeEl.textContent = `⬆️ ${Math.abs(results.costReduction)}% cost increase`;
                    savingsHighlight.classList.add('negative');
                }

                // ROI
                animateValue('roiValue', results.roi, (v) => {
                    const rounded = Math.round(v);
                    roiValueEl.textContent = rounded >= 0 ? `${rounded}%` : `${rounded}%`;
                    roiValueEl.style.color = rounded >= 0 ? '#4ade80' : '#ef4444';
                }, duration);
                const roiClamped = Math.max(-100, Math.min(results.roi, 1000));
                const roiWidth = results.roi >= 0 ?
                    Math.min(95, Math.max(2, (roiClamped / 500) * 100)) :
                    Math.min(30, Math.max(2, Math.abs(roiClamped) / 100 * 30));
                roiGauge.style.width = roiWidth + '%';
                if (results.roi >= 0) {
                    roiGauge.classList.add('positive');
                    roiGauge.classList.remove('negative');
                } else {
                    roiGauge.classList.add('negative');
                    roiGauge.classList.remove('positive');
                }

                // Time freed
                animateValue('timeFreed', results.timeFreedHours, (v) => {
                    timeFreedEl.textContent = Math.round(v) + ' hrs';
                }, duration);
                const timeWidth = Math.min(95, Math.max(3, results.timeReductionPercent));
                timeGauge.style.width = timeWidth + '%';

                // Time insight text
                timeInsightText.innerHTML =
                    `With AI, you could create <strong>${results.videos} videos</strong> in approximately <strong>${Math.round(results.aiTotalHours)} hours</strong> instead of <strong>${results.hours} hours</strong> — freeing up <strong>${results.timeFreedHours} hours</strong> every month for strategy, engagement, or scaling your content.`;
            }

            // --- Sync Inputs & Sliders ---
            function syncAll(source) {
                // Sync hours
                if (source === 'hoursInput') {
                    state.hours = Math.max(2, Math.min(300, parseInt(hoursInput.value) || 2));
                    hoursSlider.value = state.hours;
                } else if (source === 'hoursSlider') {
                    state.hours = parseInt(hoursSlider.value);
                    hoursInput.value = state.hours;
                }

                // Sync videos
                if (source === 'videosInput') {
                    state.videos = Math.max(1, Math.min(60, parseInt(videosInput.value) || 1));
                    videosSlider.value = state.videos;
                } else if (source === 'videosSlider') {
                    state.videos = parseInt(videosSlider.value);
                    videosInput.value = state.videos;
                }

                // Sync cost
                if (source === 'costInput') {
                    state.costPerVideo = Math.max(300, Math.min(100000, parseInt(costInput.value) || 300));
                    costSlider.value = state.costPerVideo;
                } else if (source === 'costSlider') {
                    state.costPerVideo = parseInt(costSlider.value);
                    costInput.value = state.costPerVideo;
                }

                updateUI(false);
            }

            // --- Set all values from state ---
            function setAllFromState() {
                hoursInput.value = state.hours;
                hoursSlider.value = state.hours;
                videosInput.value = state.videos;
                videosSlider.value = state.videos;
                costInput.value = state.costPerVideo;
                costSlider.value = state.costPerVideo;
                updateUI(true);
            }

            // --- Event Listeners ---
            hoursInput.addEventListener('input', () => syncAll('hoursInput'));
            hoursSlider.addEventListener('input', () => syncAll('hoursSlider'));
            videosInput.addEventListener('input', () => syncAll('videosInput'));
            videosSlider.addEventListener('input', () => syncAll('videosSlider'));
            costInput.addEventListener('input', () => syncAll('costInput'));
            costSlider.addEventListener('input', () => syncAll('costSlider'));

            // Stepper buttons
            stepperButtons.forEach(btn => {
                btn.addEventListener('click', () => {
                    const targetId = btn.dataset.target;
                    const dir = parseInt(btn.dataset.dir);
                    const inputEl = document.getElementById(targetId);

                    if (targetId === 'hoursInput') {
                        state.hours = Math.max(2, Math.min(300, state.hours + dir));
                        hoursInput.value = state.hours;
                        hoursSlider.value = state.hours;
                    } else if (targetId === 'videosInput') {
                        state.videos = Math.max(1, Math.min(60, state.videos + (dir > 0 ? 1 : -1)));
                        videosInput.value = state.videos;
                        videosSlider.value = state.videos;
                    } else if (targetId === 'costInput') {
                        state.costPerVideo = Math.max(300, Math.min(100000, state.costPerVideo + dir));
                        costInput.value = state.costPerVideo;
                        costSlider.value = state.costPerVideo;
                    }
                    updateUI(false);
                });
            });

            // Preset buttons
            const presets = {
                youtuber: { hours: 60, videos: 8, costPerVideo: 3000 },
                business: { hours: 20, videos: 4, costPerVideo: 8000 },
                agency: { hours: 120, videos: 20, costPerVideo: 15000 },
                solo: { hours: 30, videos: 4, costPerVideo: 2000 },
            };

            presetButtons.forEach(btn => {
                btn.addEventListener('click', () => {
                    const presetKey = btn.dataset.preset;
                    const preset = presets[presetKey];
                    if (!preset) return;

                    state.hours = preset.hours;
                    state.videos = preset.videos;
                    state.costPerVideo = preset.costPerVideo;

                    // Update active state
                    presetButtons.forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');

                    setAllFromState();
                });
            });

            // --- Keyboard navigation for sliders ---
            document.querySelectorAll('input[type="range"]').forEach(slider => {
                slider.addEventListener('keydown', (e) => {
                    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
                        e.preventDefault();
                        slider.value = Math.min(parseInt(slider.max), parseInt(slider.value) + parseInt(
                            slider.step || 1));
                        slider.dispatchEvent(new Event('input'));
                    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
                        e.preventDefault();
                        slider.value = Math.max(parseInt(slider.min), parseInt(slider.value) - parseInt(
                            slider.step || 1));
                        slider.dispatchEvent(new Event('input'));
                    }
                });
            });

            // --- Initialize ---
            setAllFromState();
            // Set default preset active
            document.querySelector('[data-preset="youtuber"]').classList.add('active');

            console.log('🚀 AI Content ROI Calculator ready!');
            console.log('   Adjust sliders or click presets to see savings.');
            console.log('   AI Tool cost: ₹5,000/month + ₹500/video');
        })();