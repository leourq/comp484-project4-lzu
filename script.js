let map;
// present: score variables
let currentQuestion = 0;
let correct = 0;
let incorrect = 0;

// timer variables
let startTime = 0;
let elapsedTime = 0;
let timerInterval;

// store the rectangles and their animations
let rectangles = [];
let animations = [];

// high score variables
let highScore = 0;
let bestTime = null;

// store the five building locations
let locations = [
    {
        name: "University Library",
        bounds: {
            north: 34.2403899,
            south: 34.2397834,
            east: -118.5286499,
            west: -118.5300164
        }
    },
    {
        name: "Jacaranda Hall",
        bounds: {
            north: 34.2423062,
            south: 34.2410601,
            east: -118.5278830,
            west: -118.5293850
        }
    },
    {
        name: "Student Recreation Center",
        bounds: {
            north: 34.2406120,
            south: 34.2393468,
            east: -118.524628,
            west: -118.5251864
        }
    },
    {
        name: "Manzanita Hall",
        bounds: {
            north: 34.2378580,
            south: 34.2376008,
            east: -118.5296298,
            west: -118.5306397
        }
    },
    {
        name: "Women's Research and Resource Center",
        bounds: {
            north: 34.2442822,
            south: 34.2441913,
            east: -118.5336627,
            west: -118.5339202
        }
    }
];

// initialize the csun map
function initMap() {
    map = new google.maps.Map(document.getElementById("map"), {
        center: { lat: 34.2409, lng: -118.5293 },
        zoom: 17,
        mapTypeId: "satellite",
        tilt: 0,
        isFractionalZoomEnabled: true,

        // disable all panning and zooming
        gestureHandling: "none",
        zoomControl: false,
        cameraControl: false,
        disableDoubleClickZoom: true,
        keyboardShortcuts: false,
        disableDefaultUI: true,
        clickableIcons: false
    });

    // boundaries of the csun campus
    let campusBounds = {
        north: 34.2447,
        south: 34.2370,
        east: -118.5240,
        west: -118.5345
    };

    map.fitBounds(campusBounds, 10);

    // load the previous high score
    loadHighScore();

    // restart button event
    document.getElementById("restart").addEventListener(
        "click", restartQuiz
    );

    // wait for the map to finish loading
    google.maps.event.addListenerOnce(map, "idle", function() {
        showQuestion();
        startTimer();

        document.getElementById("restart").disabled = false;

        // present: get the coordinates when the user double clicks
        
        map.addListener("dblclick", function(event) {
            if (!event.latLng) return;

            // stop accepting answers after the quiz ends
            if (currentQuestion >= locations.length) return;

            let latitude = event.latLng.lat();
            let longitude = event.latLng.lng();

            console.log("Latitude:", latitude.toFixed(7));
            console.log("Longitude:", longitude.toFixed(7));

            checkAnswer(latitude, longitude);
        });
    });
}

// display the current question
function showQuestion() {
    document.getElementById("progress").textContent =
        "Question " + (currentQuestion + 1) + " of " + locations.length;

    document.getElementById("question").textContent =
        "Where is " + locations[currentQuestion].name + "?";
}

// check if the user selected the correct building
function checkAnswer(latitude, longitude) {
    let location = locations[currentQuestion];

    let bounds = new google.maps.LatLngBounds(location.bounds);

    let clickedPosition = new google.maps.LatLng(
        latitude,
        longitude
    );

    let isCorrect = bounds.contains(clickedPosition);

    let color;
    let message;

    // present: update the score
    if (isCorrect) {
        correct++;
        color = "#00FF00";
        message = "Your answer is correct!";
    } else {
        incorrect++;
        color = "#FF0000";
        message = "Sorry, wrong location.";
    }

    // highlight the correct building
    drawRectangle(location.bounds, color);

    // display the previous answer
    let answer = document.createElement("div");

    answer.classList.add("answer");

    if (isCorrect) {
        answer.classList.add("correct");
    } else {
        answer.classList.add("incorrect");
    }

    answer.textContent = location.name + ": " + message;

    document.getElementById("feedback").appendChild(answer);

    // move to the next question
    currentQuestion++;

    if (currentQuestion < locations.length) {
        showQuestion();
    } else {
        showResults();
    }
}

// draw a green or red rectangle
function drawRectangle(bounds, color) {
    let rectangle = new google.maps.Rectangle({
        strokeColor: color,
        strokeOpacity: 0,
        strokeWeight: 3,
        fillColor: color,
        fillOpacity: 0,
        clickable: false,
        map: map,
        bounds: bounds
    });

    // save the rectangle so it can be removed later
    rectangles.push(rectangle);

    // gradually fade in the rectangle
    let opacity = 0;

    let animation = setInterval(function() {
        opacity = Math.min(opacity + 0.05, 1);

        rectangle.setOptions({
            strokeOpacity: opacity,
            fillOpacity: opacity * 0.25
        });

        if (opacity >= 1) {
            clearInterval(animation);

            animations = animations.filter(function(id) {
                return id !== animation;
            });
        }
    }, 25);

    animations.push(animation);
}

// start the timer
function startTimer() {
    clearInterval(timerInterval);

    startTime = Date.now();
    elapsedTime = 0;

    document.getElementById("timer").textContent = "00:00";

    timerInterval = setInterval(updateTimer, 100);
}

// update the timer
function updateTimer() {
    elapsedTime = Date.now() - startTime;

    document.getElementById("timer").textContent =
        formatTime(elapsedTime);
}

// stop the timer
function stopTimer() {
    clearInterval(timerInterval);
    updateTimer();
}

// convert milliseconds into minutes and seconds
function formatTime(milliseconds) {
    let seconds = Math.floor(milliseconds / 1000);
    let minutes = Math.floor(seconds / 60);

    seconds = seconds % 60;

    return String(minutes).padStart(2, "0") + ":" +
           String(seconds).padStart(2, "0");
}

// load the saved high score and best time
function loadHighScore() {
    let savedScore = localStorage.getItem("csunHighScore");
    let savedTime = localStorage.getItem("csunBestTime");

    if (savedScore !== null) {
        highScore = Number(savedScore);
    }

    if (savedTime !== null) {
        bestTime = Number(savedTime);
    }

    displayHighScore();
}

// display the high score and best time
function displayHighScore() {
    document.getElementById("high-score").textContent =
        highScore + "/" + locations.length;

    if (bestTime !== null) {
        document.getElementById("best-time").textContent =
            "Best time: " + formatTime(bestTime);
    } else {
        document.getElementById("best-time").textContent =
            "Best time: --";
    }
}

// check if the user earned a new high score
function saveHighScore() {
    if (
        correct > highScore ||
        (correct === highScore &&
        (bestTime === null || elapsedTime < bestTime))
    ) {
        highScore = correct;
        bestTime = elapsedTime;

        localStorage.setItem("csunHighScore", highScore);
        localStorage.setItem("csunBestTime", bestTime);

        displayHighScore();

        return true;
    }

    return false;
}

// display the final score
function showResults() {
    stopTimer();

    document.getElementById("progress").textContent =
        locations.length + " of " + locations.length +
        " questions completed";

    document.getElementById("question").textContent =
        "Quiz Complete!";
    //present: display the score 
    let results = document.getElementById("results");

    results.textContent =
        correct + " Correct, " + incorrect + " Incorrect";

    // display the completion time
    let timeResult = document.createElement("p");

    timeResult.classList.add("result-time");

    timeResult.textContent =
        "Completion time: " + formatTime(elapsedTime);

    results.appendChild(timeResult);

    // check for a new record
    if (saveHighScore()) {
        let record = document.createElement("p");

        record.classList.add("new-record");
        record.textContent = "New High Score!";

        results.appendChild(record);
    }
}

// restart the quiz
function restartQuiz() {
    currentQuestion = 0;
    correct = 0;
    incorrect = 0;

    // stop any active rectangle animations
    animations.forEach(function(animation) {
        clearInterval(animation);
    });

    animations = [];

    // remove all previous rectangles from the map
    rectangles.forEach(function(rectangle) {
        rectangle.setMap(null);
    });

    rectangles = [];

    // clear previous answers and results
    document.getElementById("feedback").textContent = "";
    document.getElementById("results").textContent = "";

    // restart the questions and timer
    showQuestion();
    startTimer();
}