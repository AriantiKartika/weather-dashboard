// ===========================================
// SECTION 1: CONFIGURATION AND GLOBAL VARIABLES
// ===========================================

// REPLACE WITH YOUR API KEY
const API_KEY = '5c0f99c410f1f3ae68cd41171b13cbb7'; 
const BASE_URL = 'https://api.openweathermap.org/data/2.5/';

// Global Application State
let currentCity = 'Bandar Lampung'; // Default city
let isMetric = true; // true = Celsius, false = Fahrenheit
let updateIntervalId = null; // setInterval ID
const REAL_TIME_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes

// ** NEW: VARIABLES FOR REAL-TIME CHART **
let tempHistory = []; // Array to store [temp, time]
const MAX_HISTORY_POINTS = 10; // Max 10 points (50 minutes history)

// Note: Weather descriptions are often returned in English by default, 
// so we use a simple translation/capitalization map for consistency.
const weatherTranslations = {
    'clear sky': 'Clear Sky',
    'few clouds': 'Few Clouds',
    'scattered clouds': 'Scattered Clouds',
    'broken clouds': 'Broken Clouds',
    'overcast clouds': 'Overcast Clouds',
    'light rain': 'Light Rain',
    'moderate rain': 'Moderate Rain',
    'heavy intensity rain': 'Heavy Rain',
    'thunderstorm': 'Thunderstorm',
    'snow': 'Snow',
    'mist': 'Mist',
    'fog': 'Fog'
};

function standardizeDescription(description) {
    const lowerDesc = description.toLowerCase();
    // Use the translation map, or capitalize if not found
    const translated = weatherTranslations[lowerDesc] || description;
    
    // Capitalize each word for aesthetic consistency
    return translated.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}


// ===========================================
// SECTION 2: UTILITY AND THEME FUNCTIONS
// ===========================================

// Function to Toggle Dark/Light Theme
function toggleTheme() {
    document.body.classList.toggle('dark-theme');
    const isDark = document.body.classList.contains('dark-theme');
    document.getElementById('themeToggle').innerHTML = isDark ? 
        '<i class="fas fa-sun"></i> Light Mode' : 
        '<i class="fas fa-moon"></i> Dark Mode';
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
}

// Function to display loading state
function setLoading(isLoading) {
    const indicator = document.getElementById('loadingIndicator');
    const status = document.getElementById('statusMessage');
    if (isLoading) {
        indicator.style.display = 'block';
        status.innerHTML = '';
    } else {
        indicator.style.display = 'none';
    }
}

// ===========================================
// SECTION 3: DISPLAY FUNCTIONS (UI UPDATE)
// ===========================================

// ** NEW FUNCTION: CHART RENDERING **
function updateTemperatureChart(currentTemp) {
    const now = new Date();
    
    // 1. Add new data point
    tempHistory.push({ 
        temp: currentTemp, 
        time: now.toLocaleTimeString().slice(0, 5) // Get HH:MM
    });

    // 2. Limit array size
    if (tempHistory.length > MAX_HISTORY_POINTS) {
        tempHistory.shift(); // Remove oldest element
    }

    const chartDiv = document.getElementById('tempTrendChart');
    if (!chartDiv) return; // Exit if chart container is not found

    // 3. Check if there is enough data
    if (tempHistory.length < 2) {
        chartDiv.innerHTML = '<p style="font-size: 0.8em;">Collecting trend data...</p>';
        return; 
    }
    
    // 4. Calculate normalization range
    const temps = tempHistory.map(p => p.temp);
    const minTemp = Math.min(...temps);
    const maxTemp = Math.max(...temps);
    // Ensure the range is visible, min 4 degrees difference
    const range = Math.max(4, maxTemp - minTemp); 

    chartDiv.innerHTML = '';
    
    // 5. Redraw chart (Simple Bar Chart Visualization)
    tempHistory.forEach((point, index) => {
        // Calculate height (Scale 10% - 100%)
        let relativeHeight = ((point.temp - minTemp) / range) * 80 + 20; 
        relativeHeight = Math.min(100, Math.max(10, relativeHeight)); // Cap between 10% and 100%

        const bar = document.createElement('div');
        bar.className = 'chart-point';
        bar.style.height = `${relativeHeight}%`;
        bar.title = `${point.time}: ${point.temp}°`; 
        
        // Highlight the newest point
        if (index === tempHistory.length - 1) {
             bar.style.backgroundColor = 'var(--primary-color)'; 
        }

        chartDiv.appendChild(bar);
    });
}


// Update Current Weather UI (Including Dynamic Coloring & Dynamic Favorite Button)
function updateCurrentUI(data) {
    const unitSymbol = isMetric ? '°C' : '°F';
    const windUnit = isMetric ? 'm/s' : 'mph';
    const saveButton = document.getElementById('saveFavorite'); 

    document.getElementById('currentLocation').textContent = data.name;
    document.querySelector('.unit-symbol').textContent = unitSymbol;
    
    // Use standardized description
    document.getElementById('weatherDescription').textContent = standardizeDescription(data.weather[0].description);

    document.getElementById('currentHumidity').textContent = `${data.main.humidity}%`;
    document.getElementById('currentWind').textContent = `${data.wind.speed.toFixed(1)} ${windUnit}`;

    // Timestamp
    const date = new Date(data.dt * 1000);
    document.getElementById('currentTimestamp').textContent = `Last Updated: ${date.toLocaleTimeString()} (${date.toLocaleDateString()})`;

    // Logic for Dynamic Temperature Coloring (CURRENT TEMP)
    const tempElement = document.getElementById('currentTemp');
    const tempValue = parseFloat(data.main.temp);
    
    tempElement.textContent = tempValue.toFixed(1); 
    tempElement.classList.remove('temp-hot', 'temp-cold'); 
    
    if (tempValue >= 30) {
        tempElement.classList.add('temp-hot'); 
    } else if (tempValue <= 10 && isMetric) {
        tempElement.classList.add('temp-cold'); 
    }
    // End Dynamic Coloring

    // ** CHART INTEGRATION POINT **
    updateTemperatureChart(tempValue); 

    // Weather Icon (Simple Example)
    const iconCode = data.weather[0].icon;
    let iconClass = 'fas fa-question-circle'; 
    if (iconCode.includes('01')) iconClass = 'fas fa-sun';
    else if (iconCode.includes('09') || iconCode.includes('10')) iconClass = 'fas fa-cloud-showers-heavy';
    else if (iconCode.includes('03') || iconCode.includes('04')) iconClass = 'fas fa-cloud';
    else if (iconCode.includes('13')) iconClass = 'fas fa-snowflake';

    document.getElementById('weatherIcon').className = iconClass;

    // LOGIC FOR DYNAMIC FAVORITE BUTTON TEXT (Uses currentCity for robust check)
    const favorites = JSON.parse(localStorage.getItem('favoriteCities') || '[]');
    const isFavorite = favorites.includes(data.name); 

    if (isFavorite) {
        saveButton.innerHTML = '<i class="fas fa-star"></i> Unfavorite';
        saveButton.classList.remove('favorite-button');
        saveButton.classList.add('danger-button'); 
    } else {
        saveButton.innerHTML = '<i class="far fa-star"></i> Save Favorite';
        saveButton.classList.add('favorite-button');
        saveButton.classList.remove('danger-button'); 
    }
}

// Process and display 5-Day Forecast (Including Min/Max, Symbols, and Dynamic Coloring)
function processAndDisplayForecast(data) {
    const forecastContainer = document.getElementById('forecastContainer');
    forecastContainer.innerHTML = ''; 
    const unitSymbol = isMetric ? '°C' : '°F';
    
    const groupedForecast = {};
    
    // 1. Group and Aggregate Data
    data.list.forEach(item => {
        const dateKey = item.dt_txt.split(' ')[0];
        
        if (!groupedForecast[dateKey]) {
            groupedForecast[dateKey] = {
                temps: [],
                icon: item.weather[0].icon,
                description: item.weather[0].description
            };
        }
        
        groupedForecast[dateKey].temps.push(item.main.temp_min, item.main.temp_max);
        
        if (item.dt_txt.includes("12:00:00")) {
             groupedForecast[dateKey].icon = item.weather[0].icon;
             groupedForecast[dateKey].description = item.weather[0].description;
        }
    });

    // 2. Create Forecast Cards
    const fiveDayForecast = Object.keys(groupedForecast).slice(0, 5);

    fiveDayForecast.forEach(dateKey => {
        const dayData = groupedForecast[dateKey];
        const date = new Date(dateKey);
        
        const minTemp = Math.min(...dayData.temps).toFixed(0);
        const maxTemp = Math.max(...dayData.temps).toFixed(0);
        
        const iconCode = dayData.icon;
        let iconClass = 'fas fa-question-circle'; 
        if (iconCode.includes('01')) iconClass = 'fas fa-sun';
        else if (iconCode.includes('09') || iconCode.includes('10')) iconClass = 'fas fa-cloud-showers-heavy';
        else if (iconCode.includes('03') || iconCode.includes('04')) iconClass = 'fas fa-cloud';
        else if (iconCode.includes('13')) iconClass = 'fas fa-snowflake';
        
        const card = document.createElement('div');
        card.className = 'forecast-card';

        // --- Logic for Dynamic Coloring (MAX TEMP) ---
        const maxTempSpan = document.createElement('span');
        maxTempSpan.textContent = `${maxTemp}${unitSymbol}`;
        maxTempSpan.className = 'max-temp-display'; 
        
        const tempMaxValue = parseFloat(maxTemp);
        if (tempMaxValue >= 30) {
            maxTempSpan.classList.add('temp-hot');
        } else if (tempMaxValue <= 10 && isMetric) {
            maxTempSpan.classList.add('temp-cold');
        }
        // --- End Dynamic Coloring ---

        // NEW: Min/Max Symbols and Standardized Description
        card.innerHTML = `
            <div class="forecast-day">${date.toLocaleDateString('en-US', { weekday: 'short' })}</div>
            <i class="${iconClass}" style="font-size: 2rem; margin: 5px 0;"></i>
            <div class="forecast-desc">${standardizeDescription(dayData.description)}</div>
            
            <div class="forecast-temp">
                <span style="font-size: 0.8em; vertical-align: super;">▲</span> ${maxTempSpan.outerHTML} / <span style="font-size: 0.8em; vertical-align: sub;">▼</span> ${minTemp}${unitSymbol}
            </div>
        `;
        forecastContainer.appendChild(card);
    });

    if (fiveDayForecast.length === 0) {
         forecastContainer.innerHTML = `<p style="text-align: center;">No forecast data available.</p>`;
    }
}


// ===========================================
// SECTION 4: FETCH FUNCTIONS (AJAX)
// ===========================================

// Function to fetch current weather
async function fetchCurrentWeather() {
    setLoading(true);
    const units = isMetric ? 'metric' : 'imperial';
    const url = `${BASE_URL}weather?q=${currentCity}&appid=${API_KEY}&units=${units}`;
    
    try {
        const response = await fetch(url);
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(`(${response.status}) ${errorData.message}`);
        }
        
        const data = await response.json();
        updateCurrentUI(data); 
        
    } catch (error) {
        document.getElementById('statusMessage').innerHTML = `<div class="error">X Error fetching current weather: ${error.message}</div>`;
        document.getElementById('currentLocation').textContent = 'Error';
    } finally {
        setLoading(false);
    }
}

// Function to fetch 5-day forecast
async function fetchForecast() {
    const units = isMetric ? 'metric' : 'imperial';
    const url = `${BASE_URL}forecast?q=${currentCity}&appid=${API_KEY}&units=${units}`;
    
    try {
        const response = await fetch(url);
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(`(${response.status}) ${errorData.message}`);
        }
        
        const data = await response.json();
        processAndDisplayForecast(data); 
        
    } catch (error) {
        document.getElementById('forecastContainer').innerHTML = `<p class="error">Failed to retrieve forecast: ${error.message}</p>`;
    }
}

// Function to run both fetches
function fetchAllData() {
    document.getElementById('statusMessage').innerHTML = ''; 
    fetchCurrentWeather();
    fetchForecast();
}

// ===========================================
// SECTION 5: TIME CONTROL (Real-time Updates)
// ===========================================

// Function to start automatic updates
function startRealTimeUpdates() {
    stopRealTimeUpdates(); 
    updateIntervalId = setInterval(fetchAllData, REAL_TIME_INTERVAL_MS);
    console.log(`Real-time updates started for ${currentCity} every 5 minutes.`);
}

// Function to stop automatic updates
function stopRealTimeUpdates() {
    if (updateIntervalId) {
        clearInterval(updateIntervalId);
        updateIntervalId = null;
        console.log('Real-time updates stopped.');
    }
}

// ===========================================
// SECTION 6: EVENT LISTENERS (Search, Toggle, Auto-complete)
// ===========================================

// Theme Toggle Button
document.getElementById('themeToggle').addEventListener('click', toggleTheme);

// C/F Toggle Button
document.getElementById('tempToggle').addEventListener('click', () => {
    isMetric = !isMetric; 
    
    document.getElementById('tempUnit').textContent = isMetric ? '°C / °F' : '°F / °C';
    
    stopRealTimeUpdates(); 
    fetchAllData();
    startRealTimeUpdates();
});

// City Search Form
document.getElementById('searchForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const newCity = document.getElementById('cityInput').value.trim();
    if (newCity) {
        currentCity = newCity;
        stopRealTimeUpdates();
        fetchAllData(); 
        startRealTimeUpdates();
        document.getElementById('cityInput').value = ''; 
    }
});

// Manual Refresh Button
document.getElementById('refreshButton').addEventListener('click', fetchAllData);

// Auto-complete Suggestions
document.getElementById('cityInput').addEventListener('keyup', function() {
    const input = this.value.trim().toLowerCase();
    const dropdown = document.getElementById('autocompleteSuggestions');
    dropdown.innerHTML = ''; 

    if (input.length === 0) {
        dropdown.style.display = 'none';
        return;
    }

    const favorites = JSON.parse(localStorage.getItem('favoriteCities') || '[]');
    
    const suggestions = favorites.filter(city => 
        city.toLowerCase().startsWith(input)
    ).slice(0, 5); 

    if (suggestions.length > 0) {
        suggestions.forEach(city => {
            const item = document.createElement('div');
            item.textContent = city;
            item.className = 'suggestion-item';
            item.onclick = () => {
                document.getElementById('cityInput').value = city;
                document.getElementById('searchForm').dispatchEvent(new Event('submit')); 
                dropdown.innerHTML = ''; 
                dropdown.style.display = 'none';
            };
            dropdown.appendChild(item);
        });
        dropdown.style.display = 'block';
    } else {
        dropdown.style.display = 'none';
    }
});

// Hide suggestions when user clicks outside
document.addEventListener('click', function(e) {
    if (!e.target.closest('.search-section')) {
        document.getElementById('autocompleteSuggestions').style.display = 'none';
    }
});

// ===========================================
// SECTION 7: INITIALIZATION
// ===========================================

window.onload = function() {
    // 1. Check theme preference from local storage
    if (localStorage.getItem('theme') === 'dark') {
        document.body.classList.add('dark-theme');
    }
    toggleTheme(); 
    
    // 2. Load Favorite Cities
    loadFavoriteCities(); 

    // 3. Fetch initial data and start auto-updates
    fetchAllData(); 
    startRealTimeUpdates(); 
};

// ===========================================
// SECTION 8: FAVORITE FEATURES (Local Storage & Dynamic Button)
// ===========================================

// Function to load and display favorite city buttons
function loadFavoriteCities() {
    const favorites = JSON.parse(localStorage.getItem('favoriteCities') || '[]');
    const container = document.getElementById('favoriteCities');
    container.innerHTML = '<span style="font-size: small; font-weight: bold; margin-right: 10px;">Favorite Cities: </span>';

    if (favorites.length === 0) {
        container.innerHTML += '<span style="font-size: small;">No favorite cities yet.</span>';
    }

    favorites.forEach(city => {
        const btn = document.createElement('button');
        btn.textContent = city;
        btn.className = 'fav-btn secondary'; 
        btn.onclick = () => {
            document.getElementById('cityInput').value = city;
            document.getElementById('searchForm').dispatchEvent(new Event('submit'));
        };
        container.appendChild(btn);
    });
}

// Event Listener for the "Save Favorite" button (Toggle Save/Unfavorite)
document.getElementById('saveFavorite').addEventListener('click', function() {
    const cityToSave = currentCity;
    let favorites = JSON.parse(localStorage.getItem('favoriteCities') || '[]');

    if (!cityToSave || cityToSave === 'Error') {
        document.getElementById('statusMessage').innerHTML = `<div class="error">X Cannot save an invalid city.</div>`;
        return;
    }

    if (!favorites.includes(cityToSave)) {
        // Save (Favorite)
        favorites.push(cityToSave);
        localStorage.setItem('favoriteCities', JSON.stringify(favorites));
        
        document.getElementById('statusMessage').innerHTML = `<div class="success">⭐ ${cityToSave} saved to favorites!</div>`;
    } else {
        // Remove (Unfavorite)
        favorites = favorites.filter(city => city !== cityToSave);
        localStorage.setItem('favoriteCities', JSON.stringify(favorites));
        document.getElementById('statusMessage').innerHTML = `<div class="error">🗑️ ${cityToSave} removed from favorites.</div>`;
    }

    // Update button list and the main button text
    loadFavoriteCities();
    fetchCurrentWeather();
});