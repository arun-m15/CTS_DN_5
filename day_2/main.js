console.log("Welcome to the Community Portal");

window.addEventListener('load', () => {
  setTimeout(() => {
    alert("Welcome! CivicEvents Portal is fully loaded and ready.");
  }, 300);
});

class EventModel {
  constructor(id, title, description, category, location, date, seats, maxSeats, fee = 0) {
    this.id = id;
    this.title = title;
    this.description = description;
    this.category = category;
    this.location = location;
    this.date = date;
    this.seats = seats;
    this.maxSeats = maxSeats;
    this.fee = fee;
  }
}

EventModel.prototype.checkAvailability = function() {
  return this.seats > 0;
};

let globalEvents = [];
const registeredUserEmails = new Set();

function makeCategoryTracker() {
  const counts = {};
  return function(category) {
    if (!counts[category]) {
      counts[category] = 0;
    }
    counts[category]++;
    return counts[category];
  };
}
const trackCategoryRegistration = makeCategoryTracker();

function filterEvents(events, callback) {
  const listClone = [...events];
  return listClone.filter(callback);
}

function addEvent(eventInstance) {
  globalEvents.push(eventInstance);
  console.log(`Event added successfully: "${eventInstance.title}"`);
}

async function loadEventsData() {
  const spinner = document.getElementById("loadingSpinner");
  
  if (spinner) spinner.style.display = "flex";

  try {
    await new Promise(resolve => setTimeout(resolve, 1000));

    const response = await fetch("events.json");
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
    const data = await response.json();
    
    globalEvents = data.map(item => {
      return new EventModel(
        item.id,
        item.title,
        item.description,
        item.category,
        item.location,
        item.date,
        item.seats,
        item.maxSeats,
        item.fee
      );
    });

    console.log("Mapped Events using Object.entries:");
    globalEvents.forEach(evt => {
      console.log(`Event Entry Details:`);
      for (const [key, value] of Object.entries(evt)) {
        if (key !== 'description') {
          console.log(`  ${key}: ${value}`);
        }
      }
    });

    const musicOnly = globalEvents.filter(evt => evt.category === "Music");
    console.log("Filtered Music Events (Exercise 6):", musicOnly);

    if (spinner) spinner.style.display = "none";
    renderEventsGrid(globalEvents);
    populateEventSelectDropdown(globalEvents);

  } catch (error) {
    console.error("Failed to load events data:", error);
    if (spinner) {
      spinner.innerHTML = `<p style="color: var(--accent-danger)">Error loading events data. Please make sure you are running a local web server.</p>`;
    }
  }
}

function renderEventsGrid(eventsToRender) {
  const container = document.getElementById("eventsContainer");
  if (!container) return;

  const cards = container.querySelectorAll(".event-card");
  cards.forEach(card => card.remove());

  eventsToRender.forEach(event => {
    const eventDateObj = new Date(event.date);
    const currentDateObj = new Date();
    const isPast = eventDateObj < currentDateObj;

    const cardEl = document.createElement("div");
    cardEl.className = "event-card";
    cardEl.setAttribute("data-event-id", event.id);

    if (isPast) {
      cardEl.style.opacity = "0.6";
    }

    const isAvailable = event.checkAvailability();
    const seatsText = isAvailable ? `${event.seats} / ${event.maxSeats} seats remaining` : "SOLD OUT";
    const seatsClass = isAvailable ? "available" : "full";

    cardEl.innerHTML = `
      <div class="card-image-wrap">
        <div class="category-badge">${event.category}</div>
        <div class="price-badge">₹${event.fee}</div>
        <img src="https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=500&q=80" alt="${event.title}">
      </div>
      <div class="card-content">
        <h3>${event.title}</h3>
        <p class="desc">${event.description}</p>
        <div class="card-meta">
          <span><i class="fa-regular fa-calendar"></i> ${event.date}</span>
          <span><i class="fa-solid fa-location-dot"></i> ${event.location}</span>
        </div>
      </div>
      <div class="card-actions">
        <span class="seats-left ${seatsClass}">${seatsText}</span>
        <button class="btn-primary" onclick="preselectEventForRegistration(${event.id})" ${!isAvailable || isPast ? 'disabled' : ''}>
          ${isPast ? 'Past Event' : (isAvailable ? 'Register Now' : 'Full Capacity')}
        </button>
      </div>
    `;

    container.appendChild(cardEl);
  });
}

function populateEventSelectDropdown(events) {
  const dropdown = document.getElementById("regEvent");
  if (!dropdown) return;

  dropdown.innerHTML = '<option value="">Choose an upcoming event...</option>';

  events.forEach(evt => {
    const eventDate = new Date(evt.date);
    const today = new Date();
    if (eventDate >= today && evt.checkAvailability()) {
      const option = document.createElement("option");
      option.value = evt.id;
      option.textContent = `${evt.title} (Fee: ₹${evt.fee})`;
      dropdown.appendChild(option);
    }
  });
}

window.preselectEventForRegistration = function(eventId) {
  const dropdown = document.getElementById("regEvent");
  const regSection = document.getElementById("register");
  
  if (dropdown && regSection) {
    dropdown.value = eventId;
    regSection.scrollIntoView({ behavior: 'smooth' });
    $(`[data-event-id="${eventId}"]`).fadeOut(100).fadeIn(200).fadeOut(100).fadeIn(200);
  }
};

const regForm = document.getElementById("registrationForm");
if (regForm) {
  regForm.addEventListener("submit", handleFormSubmit);
}

async function handleFormSubmit(e) {
  e.preventDefault();

  const errors = document.querySelectorAll(".error-text");
  errors.forEach(err => err.style.display = "none");
  const successMsg = document.getElementById("formSuccess");
  successMsg.style.display = "none";

  const formElements = e.target.elements;
  const fullName = formElements.fullName.value.trim();
  const email = formElements.email.value.trim();
  const phone = formElements.phone.value.trim();
  const eventDate = formElements.eventDate.value;
  const selectedEventId = formElements.eventSelect.value;
  const message = formElements.message.value.trim();

  let hasError = false;

  try {
    if (!fullName) {
      document.getElementById("nameError").style.display = "block";
      hasError = true;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      document.getElementById("emailError").style.display = "block";
      hasError = true;
    }

    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(phone)) {
      document.getElementById("phoneError").style.display = "block";
      hasError = true;
    }

    if (!eventDate) {
      document.getElementById("dateError").style.display = "block";
      hasError = true;
    } else {
      const selectedDate = new Date(eventDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selectedDate < today) {
        document.getElementById("dateError").textContent = "Event date must be today or in the future.";
        document.getElementById("dateError").style.display = "block";
        hasError = true;
      }
    }

    if (!selectedEventId) {
      document.getElementById("eventSelectError").style.display = "block";
      hasError = true;
    }

    if (hasError) {
      throw new Error("Validation Failed. Please check the inputs.");
    }

    const selectedEvent = globalEvents.find(evt => evt.id === parseInt(selectedEventId));
    if (!selectedEvent) {
      throw new Error("Target event not found in memory.");
    }

    const { title: eventTitle, category: eventCategory, seats: availableSeats } = selectedEvent;
    
    const summaryMsg = `Registering "${fullName}" for "${eventTitle}" scheduled on ${eventDate}.`;
    console.log(summaryMsg);

    const submitBtn = document.getElementById("registerBtn");
    submitBtn.disabled = true;
    submitBtn.textContent = "Processing registration...";

    const response = await fetch("https://jsonplaceholder.typicode.com/posts", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        userName: fullName,
        userEmail: email,
        userPhone: phone,
        eventId: selectedEventId,
        bookingDate: eventDate,
        userMessage: message
      })
    });

    if (!response.ok) {
      throw new Error("Server returned error response.");
    }

    setTimeout(() => {
      if (selectedEvent.seats > 0) {
        selectedEvent.seats--;
      }

      const currentCatCount = trackCategoryRegistration(eventCategory);
      document.getElementById("catCounter").textContent = currentCatCount;

      renderEventsGrid(globalEvents);
      populateEventSelectDropdown(globalEvents);

      successMsg.textContent = `Success! You have registered for "${eventTitle}". Booking confirmation code: CIVIC-${Math.floor(Math.random() * 9000) + 1000}`;
      successMsg.style.display = "block";
      successMsg.style.color = "var(--accent-success)";

      regForm.reset();
      document.getElementById("charCount").textContent = "0";

      submitBtn.disabled = false;
      submitBtn.textContent = "Submit Registration";

      $(successMsg).hide().fadeIn(400);

      console.log("Registration successfully posted payload: ", {
        userName: fullName,
        userEmail: email,
        event: eventTitle,
        category: eventCategory,
        newRemainingSeats: selectedEvent.seats
      });

    }, 1500);

  } catch (err) {
    console.warn("Registration error encountered: ", err.message);
    const submitBtn = document.getElementById("registerBtn");
    submitBtn.disabled = false;
    submitBtn.textContent = "Submit Registration";
  }
}

const clearPrefsBtn = document.getElementById("clearPrefsBtn");
if (clearPrefsBtn) {
  clearPrefsBtn.addEventListener("click", () => {
    localStorage.clear();
    sessionStorage.clear();
    regForm.reset();
    document.getElementById("charCount").textContent = "0";
    alert("Local storage and form fields cleared successfully.");
  });
}

const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");

if (searchInput) {
  searchInput.addEventListener("keyup", handleSearchFilter);
}

if (categoryFilter) {
  categoryFilter.addEventListener("change", handleSearchFilter);
}

function handleSearchFilter() {
  const query = searchInput.value.toLowerCase().trim();
  const selectedCat = categoryFilter.value;

  const filtered = filterEvents(globalEvents, (event) => {
    const matchesName = event.title.toLowerCase().includes(query);
    const matchesCategory = selectedCat === "All" || event.category === selectedCat;
    return matchesName && matchesCategory;
  });

  renderEventsGrid(filtered);
}

const regMsg = document.getElementById("regMsg");
if (regMsg) {
  regMsg.addEventListener("input", (e) => {
    const textLen = e.target.value.length;
    document.getElementById("charCount").textContent = textLen;
  });
}

const videoContainer = document.querySelector(".video-container");
if (videoContainer) {
  videoContainer.addEventListener("dblclick", function() {
    if (this.style.maxWidth === "100%") {
      this.style.maxWidth = "500px";
      this.style.margin = "0 auto";
    } else {
      this.style.maxWidth = "100%";
    }
  });
}

const promoVideo = document.getElementById("promoVideo");
if (promoVideo) {
  promoVideo.addEventListener("canplay", () => {
    document.getElementById("videoStatusMsg").textContent = "Video buffer complete. Promo stream ready to play!";
    document.getElementById("videoStatusMsg").style.color = "var(--accent-success)";
  });
}

window.addEventListener("beforeunload", (e) => {
  const nameVal = document.getElementById("regName")?.value;
  const emailVal = document.getElementById("regEmail")?.value;

  if (nameVal || emailVal) {
    e.preventDefault();
    e.returnValue = "You have unsaved form entries. Are you sure you want to leave?";
    return e.returnValue;
  }
});

const findLocationBtn = document.getElementById("findLocationBtn");
const coordsDisplay = document.getElementById("coordsDisplay");

if (findLocationBtn && coordsDisplay) {
  findLocationBtn.addEventListener("click", () => {
    coordsDisplay.textContent = "Retrieving GPS coordinates...";
    coordsDisplay.style.display = "block";

    if (!navigator.geolocation) {
      coordsDisplay.textContent = "Geolocation is not supported by your browser.";
      coordsDisplay.style.color = "var(--accent-danger)";
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        coordsDisplay.innerHTML = `
          <strong>Location Acquired:</strong><br>
          Latitude: ${latitude.toFixed(6)}°<br>
          Longitude: ${longitude.toFixed(6)}°<br>
          Accuracy: ±${accuracy.toFixed(1)} meters
        `;
        coordsDisplay.style.color = "var(--text-primary)";
      },
      (error) => {
        let msg = "Error retrieving coordinates: ";
        switch (error.code) {
          case error.PERMISSION_DENIED:
            msg += "Permission denied by user.";
            break;
          case error.POSITION_UNAVAILABLE:
            msg += "Coordinates unavailable.";
            break;
          case error.TIMEOUT:
            msg += "Request timed out.";
            break;
          default:
            msg += "Unknown error.";
        }
        coordsDisplay.textContent = msg;
        coordsDisplay.style.color = "var(--accent-danger)";
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  });
}

loadEventsData();
