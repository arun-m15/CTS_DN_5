function checkPhone() {
  let phone = document.getElementById("phone").value.trim();
  let phoneText = document.getElementById("phoneText");

  if (/^[0-9]{10}$/.test(phone)) {
    phoneText.textContent = "Great! Your phone number looks correct.";
    phoneText.style.color = "green";
  } else {
    phoneText.textContent = "Please enter a valid 10 digit phone number.";
    phoneText.style.color = "red";
  }
}

function showFee() {
  let type = document.getElementById("type").value;
  let fee = document.getElementById("fee");

  localStorage.setItem("eventChoice", type);
  sessionStorage.setItem("todayChoice", type);

  let fees = {
    "Music Fest": "₹100",
    "Food Fair": "₹50",
    "Sports Day": "₹80",
    "Art Expo": "₹60"
  };

  if (type === "") {
    fee.textContent = "";
  } else {
    fee.textContent = "Selected event fee: " + fees[type];
  }
}

function sendForm() {
  let name = document.getElementById("name").value.trim();
  let email = document.getElementById("email").value.trim();
  let type = document.getElementById("type").value;
  let out = document.getElementById("out");

  if (name === "" || email === "" || type === "") {
    out.textContent = "Please fill all required details before submitting.";
    out.style.color = "red";
  } else {
    out.textContent = "Registration completed successfully. Thank you for joining our community event!";
    out.style.color = "green";
    alert("Your registration has been saved successfully.");
  }
}

function bigPic(pic) {
  pic.style.width = "250px";
  pic.style.height = "180px";
}

function countText() {
  let msg = document.getElementById("msg").value;
  document.getElementById("count").textContent = msg.length;
}

function videoOk() {
  document.getElementById("videoText").textContent = "Promo video is ready to play.";
}

function clearData() {
  localStorage.removeItem("eventChoice");
  sessionStorage.clear();
  document.getElementById("type").value = "";
  document.getElementById("fee").textContent = "";
  alert("Saved event preference has been cleared.");
}

function findPlace() {
  let place = document.getElementById("place");

  if (!navigator.geolocation) {
    place.textContent = "Your browser does not support geolocation.";
    return;
  }

  navigator.geolocation.getCurrentPosition(
    function(pos) {
      place.innerHTML =
        "Your current location:<br>Latitude: " +
        pos.coords.latitude +
        "<br>Longitude: " +
        pos.coords.longitude;
    },
    function(err) {
      if (err.code === err.PERMISSION_DENIED) {
        place.textContent = "Location permission was denied.";
      } else if (err.code === err.TIMEOUT) {
        place.textContent = "Location request timed out. Please try again.";
      } else {
        place.textContent = "Unable to find your location.";
      }
    },
    {
      enableHighAccuracy: true,
      timeout: 6000
    }
  );
}

function leavePage() {
  return "You may lose your entered form details.";
}

window.onload = function() {
  let saved = localStorage.getItem("eventChoice");

  if (saved) {
    document.getElementById("type").value = saved;
    showFee();
  }
};