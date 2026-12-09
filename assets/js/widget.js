/**
 * Інтерактивний віджет розрахунку вартості оренди суперкара Lux Rent
 * Реалізовано за принципами Defensive Programming та ізоляції області видимості (IIFE)
 */
(() => {
    'use strict';

    document.addEventListener('DOMContentLoaded', () => {
        const form = document.getElementById('rentalCalculatorForm');
        const carSelect = document.getElementById('car-model');
        const durationInput = document.getElementById('rent-duration');
        const durationLabel = document.getElementById('durationLabel');
        const durationError = document.getElementById('durationError');
        const deliveryCheckbox = document.getElementById('delivery-option');
        const formatRadios = document.querySelectorAll('input[name="rentFormat"]');
        const insuranceRadios = document.querySelectorAll('input[name="insurancePackage"]');

        const rentBreakdownLabel = document.getElementById('rent-breakdown-label');
        const rentSubtotalEl = document.getElementById('rent-subtotal');
        const insuranceSubtotalEl = document.getElementById('insurance-subtotal');
        const deliverySubtotalEl = document.getElementById('delivery-subtotal');
        const totalPriceEl = document.getElementById('total-price');
        const submitBtn = document.getElementById('calcSubmitBtn');

        // Захист від відсутності DOM-елементів
        if (!form || !carSelect || !durationInput || !totalPriceEl) {
            return;
        }

        const LIMITS = {
            hourly: { min: 1, max: 72, unit: 'год', label: 'Тривалість (годин, від 1 до 72)' },
            daily: { min: 1, max: 30, unit: 'діб', label: 'Тривалість (діб, від 1 до 30)' }
        };

        const DELIVERY_FEE = 50;
        const HOURS_PER_DAY_EQUIVALENT = 8;
        const DAILY_DISCOUNT = 0.8; // Знижка 20% при подобовій оренді

        function getSelectedRadioValue(nodeList, fallback) {
            for (const radio of nodeList) {
                if (radio.checked) return radio.value;
            }
            return fallback;
        }

        function setValidationError(message) {
            durationInput.setAttribute('aria-invalid', 'true');
            durationInput.classList.add('border-red-500');
            if (durationError) {
                durationError.textContent = message;
                durationError.classList.remove('hidden');
            }
            if (submitBtn) {
                submitBtn.disabled = true;
            }
            // Безпечне відображення стану помилки без NaN або від'ємних чисел
            if (rentSubtotalEl) rentSubtotalEl.textContent = '—';
            if (insuranceSubtotalEl) insuranceSubtotalEl.textContent = '—';
            if (deliverySubtotalEl) deliverySubtotalEl.textContent = '—';
            totalPriceEl.textContent = '0 $';
        }

        function clearValidationError() {
            durationInput.setAttribute('aria-invalid', 'false');
            durationInput.classList.remove('border-red-500');
            if (durationError) {
                durationError.textContent = '';
                durationError.classList.add('hidden');
            }
            if (submitBtn) {
                submitBtn.disabled = false;
            }
        }

        function updateFormatConstraints() {
            const format = getSelectedRadioValue(formatRadios, 'hourly');
            const config = LIMITS[format] || LIMITS.hourly;

            durationInput.min = String(config.min);
            durationInput.max = String(config.max);
            if (durationLabel) {
                durationLabel.textContent = config.label;
            }
        }

        function calculateRental() {
            const format = getSelectedRadioValue(formatRadios, 'hourly');
            const config = LIMITS[format] || LIMITS.hourly;

            // 1. Захисна перевірка тривалості (Defensive Programming)
            const rawValue = durationInput.value.trim();

            if (rawValue === '') {
                setValidationError(`Введіть тривалість оренди від ${config.min} до ${config.max} ${config.unit}.`);
                return;
            }

            const numericValue = Number(rawValue);

            if (!Number.isFinite(numericValue) || Number.isNaN(numericValue)) {
                setValidationError('Некоректне числове значення. Введіть ціле число.');
                return;
            }

            if (!Number.isInteger(numericValue)) {
                setValidationError('Допускаються лише цілі числа (без дробової частини).');
                return;
            }

            if (numericValue < config.min || numericValue > config.max) {
                setValidationError(`Допустимий діапазон для обраного тарифу: від ${config.min} до ${config.max} ${config.unit}.`);
                return;
            }

            // 2. Перевірка ставки автомобіля та страховки
            const hourlyRate = Number(carSelect.value);
            if (!Number.isFinite(hourlyRate) || hourlyRate <= 0) {
                setValidationError('Оберіть коректну модель автомобіля зі списку.');
                return;
            }

            const insuranceRaw = Number(getSelectedRadioValue(insuranceRadios, '0'));
            const insuranceCost = Number.isFinite(insuranceRaw) && insuranceRaw >= 0 ? insuranceRaw : 0;

            clearValidationError();

            // 3. Обчислення вартості
            const effectiveRate = format === 'daily'
                ? Math.round(hourlyRate * HOURS_PER_DAY_EQUIVALENT * DAILY_DISCOUNT)
                : hourlyRate;

            const rentSubtotal = effectiveRate * numericValue;
            const deliveryCost = deliveryCheckbox && deliveryCheckbox.checked ? DELIVERY_FEE : 0;
            const total = rentSubtotal + insuranceCost + deliveryCost;

            // 4. Безпечне оновлення DOM через textContent
            if (rentBreakdownLabel) {
                rentBreakdownLabel.textContent = `Оренда (${numericValue} ${config.unit} × ${effectiveRate}$)`;
            }
            if (rentSubtotalEl) {
                rentSubtotalEl.textContent = `${rentSubtotal} $`;
            }
            if (insuranceSubtotalEl) {
                insuranceSubtotalEl.textContent = `${insuranceCost} $`;
            }
            if (deliverySubtotalEl) {
                deliverySubtotalEl.textContent = deliveryCost > 0 ? `${deliveryCost} $` : '0 $ (Самовивіз)';
            }

            totalPriceEl.textContent = `${total} $`;
        }

        // Слухачі подій для миттєвого перерахунку в реальному часі
        durationInput.addEventListener('input', calculateRental);
        carSelect.addEventListener('change', calculateRental);

        if (deliveryCheckbox) {
            deliveryCheckbox.addEventListener('change', calculateRental);
        }

        formatRadios.forEach((radio) => {
            radio.addEventListener('change', () => {
                updateFormatConstraints();
                calculateRental();
            });
        });

        insuranceRadios.forEach((radio) => {
            radio.addEventListener('change', calculateRental);
        });

        // Початкова ініціалізація при завантаженні сторінки
        updateFormatConstraints();
        calculateRental();
    });
})();