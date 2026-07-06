//Clear after Refresh
window.addEventListener("beforeunload", function () {
  sessionStorage.clear();
});

//GO to Dashboard
document.addEventListener("click", function (e) {

  if (e.target.closest(".go-dashboard-btn")) {

    document.querySelector(".nav-item.active").classList.remove("active");

    let views = document.querySelectorAll(".view");

    for (let i = 0; i < views.length; i++) {
      views[i].classList.remove("active");
    }

    document.querySelector('[data-view="dashboard"]').classList.add("active");
    document.getElementById("dashboard-view").classList.add("active");

    countrySelect.focus();

  }

});

// ====================================================================================
// ====================================================================================

//Date & Time

let countryClock;

const currentDateTime = document.getElementById("current-datetime");

function updateDateTime() {
  const dateTime = new Date();

  const options = {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true
  };

  currentDateTime.textContent = dateTime.toLocaleString("en-US", options);
}

updateDateTime();

setInterval(updateDateTime, 1000);

// ====================================================================================
//Sidebar Navigation

var navItems = document.querySelectorAll(".nav-item");
var views = document.querySelectorAll(".view");

for (var i = 0; i < navItems.length; i++) {
  navItems[i].addEventListener("click", function () {

    for (let i = 0; i < navItems.length; i++) {
      navItems[i].classList.remove("active");
    }

    for (let i = 0; i < views.length; i++) {
      views[i].classList.remove("active");
    }

    this.classList.add("active");

    let viewId = this.getAttribute("data-view") + "-view";
    document.getElementById(viewId).classList.add("active");
  });
}

// ====================================================================================
// Select Country

const countrySelect = document.getElementById("global-country");
const citySelect = document.getElementById("global-city");
const yearSelect = document.getElementById("global-year");
const countryInfo = document.getElementById("dashboard-country-info");
const selectedDestination = document.getElementById("selected-destination");

countrySelect.addEventListener("change", function () {
  sessionStorage.setItem("country", countrySelect.value);
});

citySelect.addEventListener("change", function () {
  sessionStorage.setItem("city", citySelect.value);
});

yearSelect.addEventListener("change", function () {
  sessionStorage.setItem("year", yearSelect.value);
});

async function loadCountries() {
  try {
    let response = await fetch("https://date.nager.at/api/v3/AvailableCountries");
    let countries = await response.json();

    countrySelect.innerHTML = `<option value="">Select Country</option>`;

    for (let i = 0; i < countries.length; i++) {
      countrySelect.innerHTML += `
        <option value="${countries[i].name}"
                data-code="${countries[i].countryCode}">
          ${countries[i].countryCode} - ${countries[i].name}
        </option>
      `;
    }

    const savedCountry = sessionStorage.getItem("country");
    const savedYear = sessionStorage.getItem("year");

    if (savedCountry) {
      countrySelect.value = savedCountry;

      countrySelect.dispatchEvent(new Event("change"));
    }

    if (savedYear) {
      yearSelect.value = savedYear;
    }

  } catch (error) {
    console.log(error.message);
  }
}

loadCountries();
// ====================================================================================
//Select City
citySelect.innerHTML = `<option value="">Select City</option>`;

countrySelect.addEventListener("change", async function () {
  const countryCode =
    countrySelect.options[countrySelect.selectedIndex].dataset.code;

  citySelect.innerHTML = `<option value="">Select City</option>`;

  if (!countryCode) {
    return;
  }

  try {
    citySelect.innerHTML = `<option value="">Loading cities...</option>`;

    const response = await fetch(
      `https://public.opendatasoft.com/api/explore/v2.1/catalog/datasets/geonames-all-cities-with-a-population-1000/records?where=country_code%3D%22${countryCode.toUpperCase()}%22&order_by=population%20desc&limit=100`
    );
    const data = await response.json();
    console.log(data);

    citySelect.innerHTML = `<option value="">Select City</option>`;

    if (!data.results || data.results.length === 0) {
      citySelect.innerHTML = `<option value="">No cities found</option>`;
      return;
    }

    for (let i = 0; i < data.results.length; i++) {

      citySelect.innerHTML += `
        <option value="${data.results[i].name}">
            ${data.results[i].name}
        </option>
    `;

    }

    const savedCity = sessionStorage.getItem("city");

if (savedCity) {
  citySelect.value = savedCity;
}

  } catch (error) {
    console.log(error.message);
    citySelect.innerHTML = `<option value="">Error loading cities</option>`;
  }
});
// ====================================================================================
// Country Information
async function countryInformation(countryName, countryCode) {
  try {
    const response = await fetch(
      `https://api.restcountries.com/countries/v5?q=${countryName}`,
      {
        headers: { Authorization: "Bearer rc_live_e19e406590ba4b0eb0c54b8664057837" }
      }
    );
    const data = await response.json();
    const country = data.data.objects[0];

    const timeResponse = await fetch(
      `https://timeapi.io/api/Time/current/coordinate?latitude=${country.coordinates.lat}&longitude=${country.coordinates.lng}`
    );
    const timeData = await timeResponse.json();
    let currentTime = new Date(timeData.dateTime);
    //============================================================================
    countryInfo.innerHTML = `
      <div class="dashboard-country-header">
        <img src="https://flagcdn.com/w160/${countryCode.toLowerCase()}.png" alt="${country.names.common}" class="dashboard-country-flag">
        <div class="dashboard-country-title">
          <h3>${country.names.common}</h3>
          <p class="official-name">${country.names.official}</p>
          <span class="region">
            <i class="fa-solid fa-location-dot"></i>
            ${country.region} • ${country.subregion}
          </span>
        </div>
      </div>

      <div class="dashboard-local-time">
        <div class="local-time-display">
          <i class="fa-solid fa-clock"></i>
          <span class="local-time-value" id="country-local-time">
            ${currentTime.toLocaleTimeString("en-US")}
          </span>
          <span class="local-time-zone">${timeData.timeZone}</span>
        </div>
      </div>

      <div class="dashboard-country-grid">
        <div class="dashboard-country-detail">
          <i class="fa-solid fa-building-columns"></i>
          <span class="label">Capital</span>
          <span class="value">${country.capitals[0].name}</span>
        </div>
        <div class="dashboard-country-detail">
          <i class="fa-solid fa-users"></i>
          <span class="label">Population</span>
          <span class="value">${country.population.toLocaleString()}</span>
        </div>
        <div class="dashboard-country-detail">
          <i class="fa-solid fa-ruler-combined"></i>
          <span class="label">Area</span>
          <span class="value">${country.area.kilometers.toLocaleString()} km²</span>
        </div>
        <div class="dashboard-country-detail">
          <i class="fa-solid fa-globe"></i>
          <span class="label">Continent</span>
          <span class="value">${country.continents[0]}</span>
        </div>
        <div class="dashboard-country-detail">
          <i class="fa-solid fa-phone"></i>
          <span class="label">Calling Code</span>
          <span class="value">+${country.calling_codes[0]}</span>
        </div>
        <div class="dashboard-country-detail">
          <i class="fa-solid fa-car"></i>
          <span class="label">Driving Side</span>
          <span class="value">${country.cars.driving_side}</span>
        </div>
        <div class="dashboard-country-detail">
          <i class="fa-solid fa-calendar-week"></i>
          <span class="label">Week Starts</span>
          <span class="value">${country.date.start_of_week}</span>
        </div>
      </div>

      <div class="dashboard-country-extras">
        <div class="dashboard-country-extra">
          <h4><i class="fa-solid fa-coins"></i> Currency</h4>
          <div class="extra-tags">
            <span class="extra-tag">
              ${country.currencies[0].name} (${country.currencies[0].code} ${country.currencies[0].symbol})
            </span>
          </div>
        </div>
        <div class="dashboard-country-extra">
          <h4><i class="fa-solid fa-language"></i> Languages</h4>
          <div class="extra-tags">
            <span class="extra-tag">
              ${country.languages.map(lang => lang.name).join(", ")}
            </span>
          </div>
        </div>
        <div class="dashboard-country-extra">
          <h4><i class="fa-solid fa-map-location-dot"></i> Neighbors</h4>
          <div class="extra-tags">
            <span class="extra-tag border-tag">
              ${country.borders.length ? country.borders.join(", ") : "None"}
            </span>
          </div>
        </div>
      </div>

      <div class="dashboard-country-actions">
        <a href="${country.links.google_maps}" target="_blank" class="btn-map-link">
          <i class="fa-solid fa-map"></i> View on Google Maps
        </a>
      </div>
    `;
    //============================================================================
    selectedDestination.innerHTML = `
      <div class="selected-flag">
        <img src="https://flagcdn.com/w80/${countryCode.toLowerCase()}.png" alt="${country.names.common}">
      </div>
      <div class="selected-info">
        <span class="selected-country-name">${country.names.common}</span>
        <span class="selected-city-name">• ${country.capitals[0].name}</span>
      </div>
      <button class="clear-selection-btn" id="clear-selection-btn">
        <i class="fa-solid fa-xmark"></i>
      </button>
    `;
    //============================================================================
    const localTime = document.getElementById("country-local-time");
    clearInterval(countryClock);
    countryClock = setInterval(() => {
      currentTime.setSeconds(currentTime.getSeconds() + 1);
      localTime.textContent = currentTime.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
      });
    }, 1000);
    //============================================================================
    const clearBtn = document.getElementById("clear-selection-btn");

    clearBtn.addEventListener("click", function () {

      countrySelect.value = "";
      citySelect.innerHTML = `<option value="">Select City</option>`;
      yearSelect.value = "2026";
      selectedDestination.innerHTML = "";
      countryInfo.innerHTML = "";
      clearInterval(countryClock);
      holidays.innerHTML = "";
      longWeekends.innerHTML = "";
      eventsContent.innerHTML = "";
      weatherContent.innerHTML = "";
      sunTimesContent.innerHTML = "";
      resultBox.innerHTML = "";

      sessionStorage.clear();

    });

  } catch (error) {
    console.log(error.message);
  }
}
// ====================================================================================
//Explore Button 

const exploreBtn = document.getElementById("global-search-btn");

exploreBtn.addEventListener("click", async function () {

  const countryName = countrySelect.value;

  const countryCode =
    countrySelect.options[countrySelect.selectedIndex].dataset.code;

  const year = yearSelect.value;
  const city = citySelect.value;

  if (!countryName) {
    alert("Please select a country");
    return;
  }

 await Promise.allSettled([
  countryInformation(countryName, countryCode),
  publicHolidays(countryCode, year),
  longWeekendsFinder(countryCode, year),
  eventsByCity(city, countryCode),
  weatherByCity(city),
  sunTimesByCity(city),
  currencyConverter()
]);

});

// ====================================================================================
// ====================================================================================

//Public Holidays

const holidays = document.getElementById("holidays-content");
const holidaysStat = document.getElementById("stat-holidays");

holidays.innerHTML = `
<div class="empty-state">

    <div class="empty-icon">
        <i class="fa-solid fa-calendar-xmark"></i>
    </div>

    <h3>No Country Selected</h3>

    <p>
        Select a country from the dashboard to explore public holidays
    </p>

    <button class="btn-primary go-dashboard-btn">
        <i class="fa-solid fa-globe"></i>
        Go to Dashboard
    </button>

</div>
`;

document.getElementById("start-exploring-btn").addEventListener("click", function () {

  document.querySelector(".nav-item.active").classList.remove("active");
  document.querySelectorAll(".view").forEach(view => view.classList.remove("active"));

  document.querySelector('[data-view="dashboard"]').classList.add("active");
  document.getElementById("dashboard-view").classList.add("active");

  countrySelect.focus();

});

async function publicHolidays(countryCode, yearSelect) {

  try {
    let response = await fetch(
      `https://date.nager.at/api/v3/PublicHolidays/${yearSelect}/${countryCode}`);
    let holidaysData = await response.json();
    // ====================================================================================

    holidays.innerHTML = "";

    for (let i = 0; i < holidaysData.length; i++) {

      const date = new Date(holidaysData[i].date);

      const dayNumber = date.getDate();

      const month = date.toLocaleString("en-US", {
        month: "short"
      });

      const weekDay = date.toLocaleString("en-US", {
        weekday: "long"
      });

      holidays.innerHTML += `
    <div class="holiday-card">

      <div class="holiday-card-header">

        <div class="holiday-date-box">
          <span class="day">${dayNumber}</span>
          <span class="month">${month}</span>
        </div>

        <button class="holiday-action-btn">
          <i class="fa-regular fa-heart"></i>
        </button>

      </div>

      <h3>${holidaysData[i].localName}</h3>

      <p class="holiday-name">${holidaysData[i].name}</p>

      <div class="holiday-card-footer">

        <span class="holiday-day-badge">
          <i class="fa-regular fa-calendar"></i>
          ${weekDay}
        </span>

        <span class="holiday-type-badge">
          ${holidaysData[i].types[0]}
        </span>

      </div>

    </div>
  `;
    }
    // ====================================================================================
    let holidayButtons = holidays.querySelectorAll(".holiday-action-btn");

    for (let i = 0; i < holidayButtons.length; i++) {

      holidayButtons[i].dataset.title = holidaysData[i].localName;

      const plan = {
        type: "holiday",
        title: holidaysData[i].localName,
        date: holidaysData[i].date,
        description: holidaysData[i].name
      };

      if (isPlanSaved(plan.type, plan.title)) {
        holidayButtons[i].innerHTML = `<i class="fa-solid fa-heart"></i>`;
        holidayButtons[i].classList.add("saved");
      }

      holidayButtons[i].addEventListener("click", function () {

        const nowSaved = savePlan(plan);

        if (nowSaved) {
          holidayButtons[i].innerHTML = `<i class="fa-solid fa-heart"></i>`;
          holidayButtons[i].classList.add("saved");
        } else {
          holidayButtons[i].innerHTML = `<i class="fa-regular fa-heart"></i>`;
          holidayButtons[i].classList.remove("saved");
        }

      });

    }

  } catch (error) {
    console.log(error.message);
  }
}

// ====================================================================================
// ====================================================================================

//ُEvents Explorer

const TICKETMASTER_API_KEY = "HTJKFQzgDqAWGHePf8WQnjKiS80cEHXP";
const eventsContent = document.getElementById("events-content");

eventsContent.innerHTML = `
<div class="empty-state">

    <div class="empty-icon">
        <i class="fa-solid fa-ticket"></i>
    </div>

    <h3>No City Selected</h3>

    <p>
        Select a country and city from the dashboard to discover events
    </p>

    <button class="btn-primary go-dashboard-btn">
        <i class="fa-solid fa-globe"></i>
        Go to Dashboard
    </button>

</div>
`;

async function eventsByCity(city, countryCode) {
  try {
    const response = await fetch(
      `https://app.ticketmaster.com/discovery/v2/events.json?apikey=${TICKETMASTER_API_KEY}&city=${encodeURIComponent(city)}&countryCode=${countryCode}&size=20`
    );

    const data = await response.json();

    console.log(data);

    eventsContent.innerHTML = "";

    if (!data._embedded || !data._embedded.events) {
      eventsContent.innerHTML = `
<div class="empty-state">

    <div class="empty-icon">
        <i class="fa-solid fa-ticket"></i>
    </div>

    <h3>No Events Found</h3>

    <p>
        No events found for this location
    </p>


</div>
`;
      return;
    }

    const events = data._embedded.events;

    for (let i = 0; i < events.length; i++) {
      const event = events[i];

      const venue = event._embedded?.venues?.[0];
      const category = event.classifications?.[0]?.segment?.name || "Event";
      const image = event.images?.[0]?.url || "https://via.placeholder.com/400x200?text=No+Image";
      const time = event.dates?.start?.localTime ? event.dates.start.localTime.slice(0, 5) : "";
      let date = "";

      if (event.dates?.start?.localDate) {
        date = new Date(event.dates.start.localDate).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric"
        });
      }

      eventsContent.innerHTML += `
        <div class="event-card">
          <div class="event-card-image">
            <img src="${image}" alt="${event.name}">
            <span class="event-card-category">${category}</span>
            <button class="event-card-save"><i class="fa-regular fa-heart"></i></button>
          </div>
          <div class="event-card-body">
            <h3>${event.name}</h3>
            <div class="event-card-info">
              <div><i class="fa-regular fa-calendar"></i>${date}${time ? ` at ${time}` : ""}</div>
              <div><i class="fa-solid fa-location-dot"></i>${venue ? venue.name + ", " + venue.city.name : city}</div>
            </div>
            <div class="event-card-footer">
              <button class="btn-event"><i class="fa-regular fa-heart"></i> Save</button>
              <a href="${event.url}" target="_blank" class="btn-buy-ticket"><i class="fa-solid fa-ticket"></i> Buy Tickets</a>
            </div>
          </div>
        </div>
      `;
    }

    let eventButtons = eventsContent.querySelectorAll(".event-card-save");

    for (let i = 0; i < eventButtons.length; i++) {

      eventButtons[i].dataset.title = events[i].name;

      const plan = {
        type: "event",
        title: events[i].name,
        date: events[i].dates?.start?.localDate || "",
        description: events[i]._embedded?.venues?.[0]?.name || city
      };

      if (isPlanSaved(plan.type, plan.title)) {
        eventButtons[i].innerHTML = `<i class="fa-solid fa-heart"></i>`;
        eventButtons[i].classList.add("saved");
      }

      eventButtons[i].addEventListener("click", function () {

        const nowSaved = savePlan(plan);

        if (nowSaved) {
          eventButtons[i].innerHTML = `<i class="fa-solid fa-heart"></i>`;
          eventButtons[i].classList.add("saved");
        } else {
          eventButtons[i].innerHTML = `<i class="fa-regular fa-heart"></i>`;
          eventButtons[i].classList.remove("saved");
        }

      });

    }
  } catch (error) {
    console.log(error.message);

  }
}

// ====================================================================================
// ====================================================================================

//ُWeather Forecast

const weatherContent = document.getElementById("weather-content");

weatherContent.innerHTML = `
<div class="empty-state">

    <div class="empty-icon">
        <i class="fa-regular fa-circle-question"></i>
    </div>

    <h3>No City Selected</h3>

    <p>
        Select a country and city from the dashboard to see the weather forecast
    </p>

    <button class="btn-primary go-dashboard-btn">
        <i class="fa-solid fa-globe"></i>
        Go to Dashboard
    </button>

</div>
`;


async function weatherByCity(city) {

  try {

    const geoResponse = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`
    );

    const geoData = await geoResponse.json();

    if (!geoData.results) {
      weatherContent.innerHTML = 
      `<div class="empty-state">

    <div class="empty-icon">
        <i class="fa-solid fa-ticket"></i>
    </div>

    <h3>No Data Found</h3>

    <p>
        No Weather data found for this location
    </p>


</div>
`;
      return;
    }

    const { latitude, longitude } = geoData.results[0];

    const weatherResponse = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
      `&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,precipitation,uv_index` +
      `&hourly=temperature_2m` +
      `&daily=temperature_2m_max,temperature_2m_min` +
      `&forecast_days=7&timezone=auto`
    );

    const weather = await weatherResponse.json();

    weatherContent.innerHTML = `
<div class="weather-hero-card weather-sunny" id="weather-hero"></div>

<div class="weather-details-grid"></div>

<div class="weather-section hourly-forecast"></div>

<div class="weather-section day-forecast"></div>
`;


    const hero = document.getElementById("weather-hero");

    hero.innerHTML = `
      <div class="weather-location">
        <i class="fa-solid fa-location-dot"></i>
        <span>${city}</span>
      </div>

      <div class="weather-hero-main">

        <div class="weather-hero-left">

          <div class="weather-hero-icon">
            <i class="fa-solid fa-sun"></i>
          </div>

          <div class="weather-hero-temp">
            <span class="temp-value">${Math.round(weather.current.temperature_2m)}</span>
            <span class="temp-unit">°C</span>
          </div>

        </div>

        <div class="weather-hero-right">

          <div class="weather-feels">
            Feels like ${Math.round(weather.current.apparent_temperature)}°C
          </div>

          <div class="weather-high-low">
            <span class="high">
              <i class="fa-solid fa-arrow-up"></i>
              ${Math.round(weather.daily.temperature_2m_max[0])}°
            </span>

            <span class="low">
              <i class="fa-solid fa-arrow-down"></i>
              ${Math.round(weather.daily.temperature_2m_min[0])}°
            </span>
          </div>

        </div>

      </div>
    `;

    const weatherDetails = document.querySelector(".weather-details-grid");

    weatherDetails.innerHTML = `
   <div class="weather-detail-card">
                <div class="detail-icon humidity"><i class="fa-solid fa-droplet"></i></div>
                <div class="detail-info">
                  <span class="detail-label">Humidity</span>
                  <span class="detail-value">${weather.current.relative_humidity_2m}%</span>
                </div>
              </div>


      <div class="weather-detail-card">
        <div class="detail-icon wind"> <i class="fa-solid fa-wind"></i></div>
        <div class="detail-info">
          <span class="detail-label">Wind</span>
          <span class="detail-value">${weather.current.wind_speed_10m} km/h</span>
        </div>
      </div>

    
      <div class="weather-detail-card">
                <div class="detail-icon uv"><i class="fa-solid fa-sun"></i></div>

               <div class="detail-info">
                  <span class="detail-label">UV Index</span>
                  <span class="detail-value">${weather.current.uv_index}</span>
                </div>
                </div>

      <div class="weather-detail-card">
        <div class="detail-icon precip">
          <i class="fa-solid fa-cloud-rain"></i>
        </div>


        <div class="detail-info">
          <span class="detail-label">Precipitation</span>
          <span class="detail-value">${weather.current.precipitation} mm</span>
        </div>
      </div>
    `;

const weatherHourly = document.querySelector(".hourly-forecast");

weatherHourly.innerHTML = `
<h3 class="weather-section-title">
  <i class="fa-solid fa-clock"></i>
  Hourly Forecast
</h3>

<div class="hourly-scroll"></div>
`;

const hourlyForecast = weatherHourly.querySelector(".hourly-scroll");

hourlyForecast.innerHTML="";
for (let i = 0; i < 8; i++) {

  hourlyForecast.innerHTML += `
    <div class="hourly-item">
      <span class="hourly-time">
        ${weather.hourly.time[i].split("T")[1].slice(0,5)}
      </span>

      <div class="hourly-icon">
        <i class="fa-solid fa-sun"></i>
      </div>

      <span class="hourly-temp">
        ${Math.round(weather.hourly.temperature_2m[i])}°
      </span>
    </div>
  `;
}

const daysForecast = document.querySelector(".day-forecast");

daysForecast.innerHTML = `
<h3 class="weather-section-title">
  <i class="fa-solid fa-calendar-week"></i>
 7-Day Forecast
</h3>

<div class="forecast-list"></div>
`;

const sevenDayForecast = daysForecast.querySelector(".forecast-list");

for (let i = 0; i < 7; i++) {

  let date = new Date(weather.daily.time[i]);

  sevenDayForecast.innerHTML += `
    <div class="forecast-day">

      <div class="forecast-day-name">
        ${date.toLocaleDateString("en-US", { weekday: "short" })}
      </div>

      <div class="forecast-icon">
        <i class="fa-solid fa-cloud-sun"></i>
      </div>

      <div class="forecast-temps">
        <span>${Math.round(weather.daily.temperature_2m_max[i])}°</span>
        <span>${Math.round(weather.daily.temperature_2m_min[i])}°</span>
      </div>

    </div>
  `;
}

  } catch (error) {
    console.log(error.message);
  }

}

// ====================================================================================
// ====================================================================================

//Long Weekends

const longWeekends = document.getElementById("lw-content");

longWeekends.innerHTML = `
<div class="empty-state">

    <div class="empty-icon">
        <i class="fa-solid fa-umbrella-beach"></i>
    </div>

    <h3>No City Selected</h3>

    <p>
        Select a country from the dashboard to discover long weekend opportunities
    </p>

    <button class="btn-primary go-dashboard-btn">
        <i class="fa-solid fa-globe"></i>
        Go to Dashboard
    </button>

</div>
`;



async function longWeekendsFinder(countryCode, yearSelect) {

  try {
    let response = await fetch(`https://date.nager.at/api/v3/LongWeekend/${yearSelect}/${countryCode}`);
    let longWeekendsData = await response.json();

    console.log(longWeekendsData);

    longWeekends.innerHTML = "";
    for (let i = 0; i < longWeekendsData.length; i++) {
      longWeekends.innerHTML += `  <div class="lw-card">
              <div class="lw-card-header">
                <span class="lw-badge"><i class="fa-solid fa-calendar-days"></i>${longWeekendsData[i].dayCount}</span>
                <button class="holiday-action-btn"><i class="fa-regular fa-heart"></i></button>
              </div>
              <h3>Long Weekend #${i + 1}</h3>
              <div class="lw-dates"><i class="fa-regular fa-calendar"></i> ${longWeekendsData[i].startDate} - ${longWeekendsData[i].endDate}</div>
              <div class="lw-info-box success"><i class="fa-solid fa-check-circle"></i>${longWeekendsData[i].needBridgeDay}</div>
              <div class="lw-days-visual">
                <div class="lw-day"><span class="name">Thu</span><span class="num">1</span></div>
                <div class="lw-day weekend"><span class="name">Fri</span><span class="num">2</span></div>
                <div class="lw-day weekend"><span class="name">Sat</span><span class="num">3</span></div>
                <div class="lw-day weekend"><span class="name">Sun</span><span class="num">4</span></div>
              </div>
            </div> `
    }

    let weekendButtons = longWeekends.querySelectorAll(".holiday-action-btn");

    for (let i = 0; i < weekendButtons.length; i++) {

      weekendButtons[i].dataset.title = `Long Weekend #${i + 1}`;

      const plan = {
        type: "longweekend",
        title: `Long Weekend #${i + 1}`,
        date: `${longWeekendsData[i].startDate} - ${longWeekendsData[i].endDate}`,
        description: longWeekendsData[i].needBridgeDay
          ? "Bridge day needed"
          : "No bridge day needed"
      };

      if (isPlanSaved(plan.type, plan.title)) {
        weekendButtons[i].innerHTML = `<i class="fa-solid fa-heart"></i>`;
        weekendButtons[i].classList.add("saved");
      }

      weekendButtons[i].addEventListener("click", function () {

        const nowSaved = savePlan(plan);

        if (nowSaved) {
          weekendButtons[i].innerHTML = `<i class="fa-solid fa-heart"></i>`;
          weekendButtons[i].classList.add("saved");
        } else {
          weekendButtons[i].innerHTML = `<i class="fa-regular fa-heart"></i>`;
          weekendButtons[i].classList.remove("saved");
        }

      });

    }

  } catch (error) {
    console.log(error.message);
  }
}

// ====================================================================================
// ====================================================================================

//Currency Converter

const API_KEY = "2a2299083e2fb72cf920e8e3";

const amountInput = document.getElementById("currency-amount");
const fromCurrency = document.getElementById("currency-from");
const toCurrency = document.getElementById("currency-to");
const convertBtn = document.getElementById("convert-btn");
const swapBtn = document.getElementById("swap-currencies-btn");
const resultBox = document.getElementById("currency-result");
const popularCurrencies = document.getElementById("popular-currencies");

//============================================================================
async function loadCurrencies() {

  try {

    const response = await fetch(
      `https://v6.exchangerate-api.com/v6/${API_KEY}/latest/USD`
    );

    const data = await response.json();

    const currencies = Object.keys(data.conversion_rates);

    fromCurrency.innerHTML = `<option value="">Select Currency</option>`;
    toCurrency.innerHTML = `<option value="">Select Currency</option>`;

    currencies.forEach(code => {

      fromCurrency.innerHTML += `
        <option value="${code}">
          ${code}
        </option>
      `;

      toCurrency.innerHTML += `
        <option value="${code}">
          ${code}
        </option>
      `;

    });

  } catch (error) {
    console.log(error.message);
  }

}

loadCurrencies();
//============================================================================
async function currencyConverter() {

  const amount = Number(amountInput.value);
  const from = fromCurrency.value;
  const to = toCurrency.value;

  if (!from || !to) {

    resultBox.innerHTML = `
      <p>Please select both currencies.</p>
    `;
    return;
  }

  if (amount <= 0) {

    resultBox.innerHTML = `
      <p>Please enter a valid amount.</p>
    `;
    return;
  }

  try {

    const response = await fetch(
      `https://v6.exchangerate-api.com/v6/${API_KEY}/pair/${from}/${to}/${amount}`
    );

    const currency = await response.json();

    console.log(currency);

    resultBox.innerHTML = `
      <div class="conversion-display">

        <div class="conversion-from">
          <span class="amount">${amount.toFixed(2)}</span>
          <span class="currency-code">${from}</span>
        </div>

        <div class="conversion-equals">
          <i class="fa-solid fa-equals"></i>
        </div>

        <div class="conversion-to">
          <span class="amount">
            ${currency.conversion_result.toFixed(2)}
          </span>
          <span class="currency-code">${to}</span>
        </div>

      </div>

      <div class="exchange-rate-info">

        <p>
          1 ${from} = ${currency.conversion_rate.toFixed(4)} ${to}
        </p>

        <small>
          Last Updated:
          ${new Date(currency.time_last_update_unix * 1000).toLocaleString("en-US", {
      dateStyle: "medium",
      timeStyle: "short"
    })}
        </small>

      </div>
    `;

    loadPopularCurrencies(from);

  } catch (error) {
    console.log(error.message);
  }

}
//============================================================================
async function loadPopularCurrencies(baseCurrency) {

  try {

    const response = await fetch(
      `https://v6.exchangerate-api.com/v6/${API_KEY}/latest/${baseCurrency}`
    );

    const data = await response.json();

    const currencies = [
      { code: "EUR", name: "Euro", flag: "eu" },
      { code: "GBP", name: "British Pound", flag: "gb" },
      { code: "EGP", name: "Egyptian Pound", flag: "eg" },
      { code: "AED", name: "UAE Dirham", flag: "ae" },
      { code: "SAR", name: "Saudi Riyal", flag: "sa" },
      { code: "JPY", name: "Japanese Yen", flag: "jp" },
      { code: "CAD", name: "Canadian Dollar", flag: "ca" },
      { code: "INR", name: "Indian Rupee", flag: "in" }
    ];

    popularCurrencies.innerHTML = "";

    currencies.forEach(currency => {

      popularCurrencies.innerHTML += `
        <div class="popular-currency-card">

          <img
            src="https://flagcdn.com/w40/${currency.flag}.png"
            alt="${currency.code}"
            class="flag"
          >

          <div class="info">
            <div class="code">${currency.code}</div>
            <div class="name">${currency.name}</div>
          </div>

          <div class="rate">
            ${data.conversion_rates[currency.code].toFixed(4)}
          </div>

        </div>
      `;

    });

  } catch (error) {
    console.log(error.message);
  }

}

//============================================================================
convertBtn.addEventListener("click", currencyConverter);

fromCurrency.addEventListener("change", function () {

  if (fromCurrency.value) {
    loadPopularCurrencies(fromCurrency.value);
  }

});

swapBtn.addEventListener("click", function () {

  if (!fromCurrency.value || !toCurrency.value) return;

  let temp = fromCurrency.value;
  fromCurrency.value = toCurrency.value;
  toCurrency.value = temp;

  currencyConverter();

});

//============================================================================
//============================================================================

//Sun Times

const sunTimesContent = document.getElementById("sun-times-content");

sunTimesContent.innerHTML = `
<div class="empty-state">

    <div class="empty-icon">
        <i class="fa-solid fa-gear"></i>
    </div>

    <h3>No City Selected</h3>

    <p>
        Select a country and city from the dashboard to see sunrise and sunset times
    </p>

    <button class="btn-primary go-dashboard-btn">
        <i class="fa-solid fa-globe"></i>
        Go to Dashboard
    </button>

</div>
`;
async function sunTimesByCity(city) {

  try {

    const geoResponse = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`
    );

    const geoData = await geoResponse.json();

    if (!geoData.results) {
      sunTimesContent.innerHTML = `
      <div class="empty-state">

        <div class="empty-icon">
          <i class="fa-solid fa-sun"></i>
        </div>

        <h3>No Data Found</h3>

        <p>No sunrise and sunset data found for this location.</p>

      </div>
      `;
      return;
    }

    const { latitude, longitude } = geoData.results[0];

    const response = await fetch(
      `https://api.sunrise-sunset.org/json?lat=${latitude}&lng=${longitude}&formatted=0`
    );

    const sunTimes = await response.json();

    const result = sunTimes.results;

    // ==========================================================
    // Create Layout
    // ==========================================================

    sunTimesContent.innerHTML = `
      <div class="sun-times-layout">

        <div class="sun-main-card">

          <div class="sun-main-header">

            <div class="sun-location">
              <h2>
                <i class="fa-solid fa-location-dot"></i>
                ${city}
              </h2>
              <p>Sun times for your selected location</p>
            </div>

            <div class="sun-date-display">

              <div class="date">
                ${new Date().toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric"
                })}
              </div>

              <div class="day">
                ${new Date().toLocaleDateString("en-US", {
                  weekday: "long"
                })}
              </div>

            </div>

          </div>

          <div class="sun-times-grid"></div>

        </div>

        <div class="day-length-card"></div>

      </div>
    `;

    const sunGrid = sunTimesContent.querySelector(".sun-times-grid");
    const dayLengthCard = sunTimesContent.querySelector(".day-length-card");

    // ==========================================================

    const daySeconds = result.day_length;

    const dayHours = Math.floor(daySeconds / 3600);
    const dayMinutes = Math.floor((daySeconds % 3600) / 60);

    const darknessSeconds = 86400 - daySeconds;

    const darkHours = Math.floor(darknessSeconds / 3600);
    const darkMinutes = Math.floor((darknessSeconds % 3600) / 60);

    const percent = (daySeconds / 86400) * 100;

    // ==========================================================
    // Sun Cards
    // ==========================================================

    sunGrid.innerHTML = `

<div class="sun-time-card dawn">
    <div class="icon"><i class="fa-solid fa-moon"></i></div>
    <div class="label">Dawn</div>
    <div class="time">
      ${new Date(result.civil_twilight_begin).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
      })}
    </div>
    <div class="sub-label">Civil Twilight</div>
</div>

<div class="sun-time-card sunrise">
    <div class="icon"><i class="fa-solid fa-sun"></i></div>
    <div class="label">Sunrise</div>
    <div class="time">
      ${new Date(result.sunrise).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
      })}
    </div>
    <div class="sub-label">Golden Hour Start</div>
</div>

<div class="sun-time-card noon">
    <div class="icon"><i class="fa-solid fa-sun"></i></div>
    <div class="label">Solar Noon</div>
    <div class="time">
      ${new Date(result.solar_noon).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
      })}
    </div>
    <div class="sub-label">Sun at Highest</div>
</div>

<div class="sun-time-card sunset">
    <div class="icon"><i class="fa-solid fa-sun"></i></div>
    <div class="label">Sunset</div>
    <div class="time">
      ${new Date(result.sunset).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
      })}
    </div>
    <div class="sub-label">Golden Hour End</div>
</div>

<div class="sun-time-card dusk">
    <div class="icon"><i class="fa-solid fa-moon"></i></div>
    <div class="label">Dusk</div>
    <div class="time">
      ${new Date(result.civil_twilight_end).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
      })}
    </div>
    <div class="sub-label">Civil Twilight</div>
</div>

<div class="sun-time-card daylight">
    <div class="icon">
      <i class="fa-solid fa-hourglass-half"></i>
    </div>

    <div class="label">Day Length</div>

    <div class="time">
      ${dayHours}h ${dayMinutes}m
    </div>

    <div class="sub-label">
      Total Daylight
    </div>

</div>
`;

    // ==========================================================
    // Day Length Card
    // ==========================================================

    dayLengthCard.innerHTML = `

<h3>
  <i class="fa-solid fa-chart-pie"></i>
  Daylight Distribution
</h3>

<div class="day-progress">

    <div class="day-progress-bar">

        <div
          class="day-progress-fill"
          style="width:${percent}%">
        </div>

    </div>

</div>

<div class="day-length-stats">

    <div class="day-stat">
        <div class="value">${dayHours}h ${dayMinutes}m</div>
        <div class="label">Daylight</div>
    </div>

    <div class="day-stat">
        <div class="value">${percent.toFixed(1)}%</div>
        <div class="label">of 24 Hours</div>
    </div>

    <div class="day-stat">
        <div class="value">${darkHours}h ${darkMinutes}m</div>
        <div class="label">Darkness</div>
    </div>

</div>
`;

  } catch (error) {
    console.log(error.message);
  }

}

//============================================================================
//============================================================================

//Saved Plans

const plansContent = document.getElementById("plans-content");
const plansCountBadge = document.getElementById("plans-count");
const statSaved = document.getElementById("stat-saved");
const filterAllCount = document.getElementById("filter-all-count");
const filterHolidayCount = document.getElementById("filter-holiday-count");
const filterEventCount = document.getElementById("filter-event-count");
const filterLwCount = document.getElementById("filter-lw-count");
const planFilterButtons = document.querySelectorAll(".plan-filter");

let savedPlans = JSON.parse(localStorage.getItem("savedPlans")) || [];
let currentFilter = "all";
//============================================================================
function isPlanSaved(type, title) {

  for (let i = 0; i < savedPlans.length; i++) {

    if (
      savedPlans[i].type === type &&
      savedPlans[i].title === title
    ) {
      return true;
    }
  }
  return false;

}
//============================================================================
function savePlan(plan) {

  let index = -1;

  for (let i = 0; i < savedPlans.length; i++) {

    if (
      savedPlans[i].type === plan.type &&
      savedPlans[i].title === plan.title
    ) {
      index = i;
      break;
    }

  }

  let nowSaved = false;

  if (index != -1) {

    savedPlans.splice(index, 1);
    nowSaved = false;

  } else {

    savedPlans.push(plan);
    nowSaved = true;

  }

  localStorage.setItem("savedPlans", JSON.stringify(savedPlans));

  updateCounts();
  displayPlans();

  return nowSaved;

}
//==========================================================

function deletePlan(index) {

  const deletedPlan = savedPlans[index];

  savedPlans.splice(index, 1);

  localStorage.setItem("savedPlans", JSON.stringify(savedPlans));

  updateCounts();
  displayPlans();

  const buttons = document.querySelectorAll(".saved");

  for (let i = 0; i < buttons.length; i++) {

    if (buttons[i].dataset.title === deletedPlan.title) {

      buttons[i].innerHTML = `<i class="fa-regular fa-heart"></i>`;

      buttons[i].classList.remove("saved");

    }

  }

}
//==========================================================
function updateCounts() {

  let holiday = 0;
  let event = 0;
  let weekend = 0;

  for (let i = 0; i < savedPlans.length; i++) {

    if (savedPlans[i].type == "holiday") {
      holiday++;
    }

    else if (savedPlans[i].type == "event") {
      event++;
    }

    else if (savedPlans[i].type == "longweekend") {
      weekend++;
    }

  }

  let total = savedPlans.length;

  statSaved.textContent = total;
  plansCountBadge.textContent = total;

  filterAllCount.textContent = total;
  filterHolidayCount.textContent = holiday;
  filterEventCount.textContent = event;
  filterLwCount.textContent = weekend;

}
//==========================================================
function displayPlans() {

  plansContent.innerHTML = "";

  let filteredPlans = [];

  if (currentFilter == "all") {

    filteredPlans = savedPlans;

  } else {

    for (let i = 0; i < savedPlans.length; i++) {

      if (savedPlans[i].type == currentFilter) {
        filteredPlans.push(savedPlans[i]);
      }

    }

  }

  if (filteredPlans.length == 0) {

    plansContent.innerHTML = `
        
        <div class="empty-state">

            <div class="empty-icon">
                <i class="fa-solid fa-heart-crack"></i>
            </div>

            <h3>No Saved Plans Yet</h3>

            <p>
                Start exploring and save holidays,
                events and long weekends.
            </p>

            <button class="btn-primary" id="start-exploring-btn">
                <i class="fa-solid fa-compass"></i>
                Start Exploring
            </button>

        </div>
        
        `;

    document.getElementById("start-exploring-btn").onclick = function () {

      document.querySelector(".nav-item.active").classList.remove("active");

      let views = document.querySelectorAll(".view");

      for (let i = 0; i < views.length; i++) {
        views[i].classList.remove("active");
      }

      document.querySelector('[data-view="dashboard"]').classList.add("active");
      document.getElementById("dashboard-view").classList.add("active");

    };

    return;

  }

  for (let i = 0; i < filteredPlans.length; i++) {

    let plan = filteredPlans[i];

    let realIndex = savedPlans.indexOf(plan);

    let badge = "";
    let info = "";

    if (plan.type == "holiday") {

      badge = "HOLIDAY";
      info = "holiday";

    }

    else if (plan.type == "event") {

      badge = "EVENT";
      info = "event";

    }

    else {

      badge = "LONG WEEKEND";
      info = "weekend";

    }

    plansContent.innerHTML += `

        <div class="plan-card">

            <span class="plan-type ${info}">
                ${badge}
            </span>

            <h3>${plan.title}</h3>

<p>
  <i class="fa-regular fa-calendar"></i>
  ${plan.date}
</p>

<p>
  <i class="fa-solid fa-circle-info"></i>
  ${plan.description}
</p>

            <button
                class="remove-plan delete-plan"
                data-index="${realIndex}">

                <i class="fa-solid fa-trash"></i>
                Remove

            </button>

        </div>

        `;

  }

  let deleteButtons = document.querySelectorAll(".delete-plan");

  for (let i = 0; i < deleteButtons.length; i++) {

    deleteButtons[i].onclick = function () {

      deletePlan(Number(this.dataset.index));

    };

  }

}
//==========================================================
for (let i = 0; i < planFilterButtons.length; i++) {

  planFilterButtons[i].onclick = function () {

    for (let j = 0; j < planFilterButtons.length; j++) {

      planFilterButtons[j].classList.remove("active");

    }

    this.classList.add("active");

    currentFilter = this.dataset.filter;

    displayPlans();

  };

}
//==========================================================
updateCounts();
displayPlans();
//==========================================================

document.getElementById("clear-all-plans-btn").addEventListener("click", function () {

  savedPlans = [];

  localStorage.removeItem("savedPlans");

  updateCounts();
  displayPlans();

  let hearts = document.querySelectorAll(".holiday-action-btn, .event-card-save");

  for (let i = 0; i < hearts.length; i++) {
    hearts[i].innerHTML = `<i class="fa-regular fa-heart"></i>`;
    hearts[i].classList.remove("saved");
  }

});
