 // store the google map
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
// each building has a name and four coordinates for its boundaries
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

    // create the map inside the map element from the html
    map = new google.maps.Map(document.getElementById("map"), {

        // set the starting position and zoom level
        center: { lat: 34.2409, lng: -118.5293 },
        zoom: 17,

        // use satellite view so the buildings are easier to see
        mapTypeId: "satellite",

        // keep the map facing straight down
        tilt: 0,
        isFractionalZoomEnabled: true,

        // disable all panning and zooming
        gestureHandling: "none",
        zoomControl: false,
        cameraControl: false,
        disableDoubleClickZoom: true,
        keyboardShortcuts: false,

        // hide the default map controls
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

    // fit the entire campus inside the map
    map.fitBounds(campusBounds, 10);

    // load the previous high score
    loadHighScore();

    // restart button event
    document.getElementById("restart").addEventListener(
        "click", restartQuiz
    );

    // wait for the map to finish loading
    google.maps.event.addListenerOnce(map, "idle", function() {

        // display the first question and start the timer
        showQuestion();
        startTimer();

        // allow the user to restart once the map is ready
        document.getElementById("restart").disabled = false;

        // present: get the coordinates when the user double clicks
        
        map.addListener("dblclick", function(event) {

            // make sure the click contains coordinates
            if (!event.latLng) return;

            // stop accepting answers after the quiz ends
            if (currentQuestion >= locations.length) return;

            // get the latitude and longitude from the event object
            let latitude = event.latLng.lat();
            let longitude = event.latLng.lng();

            // display the coordinates in the console
            // keep the coordinates at seven decimal places
            console.log("Latitude:", latitude.toFixed(7));
            console.log("Longitude:", longitude.toFixed(7));

            // send the coordinates to check if the answer is correct
            checkAnswer(latitude, longitude);
        });
    });
}

// display the current question
function showQuestion() {

    // add one since the first question starts at index zero
    // display the question number and total number of questions
    document.getElementById("progress").textContent =
        "Question " + (currentQuestion + 1) + " of " + locations.length;

    // get the building name from the locations array
    document.getElementById("question").textContent =
        "Where is " + locations[currentQuestion].name + "?";
}

// check if the user selected the correct building
function checkAnswer(latitude, longitude) {

    // get the building for the current question
    let location = locations[currentQuestion];

    // create the boundaries of the building using google maps
    let bounds = new google.maps.LatLngBounds(location.bounds);

    // turn the coordinates from the click into a google maps location
    let clickedPosition = new google.maps.LatLng(
        latitude,
        longitude
    );

    // check if the clicked position is inside the building boundaries
    // returns true if the click is inside and false if it is outside
    let isCorrect = bounds.contains(clickedPosition);

    // store the rectangle color and feedback message
    let color;
    let message;

    // present: update the score
    if (isCorrect) {

        // add one to the correct score and use green
        correct++;
        color = "#00FF00";
        message = "Your answer is correct!";
    } else {

        // add one to the incorrect score and use red
        incorrect++;
        color = "#FF0000";
        message = "Sorry, wrong location.";
    }

    // highlight the correct building
    drawRectangle(location.bounds, color);

    // display the previous answer
    let answer = document.createElement("div");

    // add the css class for the answer box
    answer.classList.add("answer");

    // change the style of the answer depending on the result
    if (isCorrect) {
        answer.classList.add("correct");
    } else {
        answer.classList.add("incorrect");
    }

    // display the building name along with the feedback message
    answer.textContent = location.name + ": " + message;

    // add the answer to the feedback section without removing previous answers
    document.getElementById("feedback").appendChild(answer);

    // move to the next question
    currentQuestion++;

    // check if there are any questions left
    if (currentQuestion < locations.length) {
        showQuestion();
    } else {

        // display the final results after all five questions
        showResults();
    }
}

// draw a green or red rectangle
function drawRectangle(bounds, color) {

    // create a rectangle using the boundaries of the building
    let rectangle = new google.maps.Rectangle({

        // set the color and thickness of the outline
        strokeColor: color,
        strokeOpacity: 0,
        strokeWeight: 3,

        // start with a transparent rectangle for the animation
        fillColor: color,
        fillOpacity: 0,

        // allow the user to click through the rectangle
        clickable: false,

        // place the rectangle on the map
        map: map,
        bounds: bounds
    });

    // save the rectangle so it can be removed later
    rectangles.push(rectangle);

    // gradually fade in the rectangle
    let opacity = 0;

    // update the opacity every 25 milliseconds
    let animation = setInterval(function() {

        // increase the opacity without going above one
        opacity = Math.min(opacity + 0.05, 1);

        // update the outline and fill of the rectangle
        // keep the fill transparent enough to see the building
        rectangle.setOptions({
            strokeOpacity: opacity,
            fillOpacity: opacity * 0.25
        });

        // stop the animation once the outline is fully visible
        if (opacity >= 1) {
            clearInterval(animation);

            // remove the finished animation from the array
            animations = animations.filter(function(id) {
                return id !== animation;
            });
        }
    }, 25);

    // store the animation in case the user restarts during it
    animations.push(animation);
}

// start the timer
function startTimer() {

    // stop the previous timer so there is only one running
    clearInterval(timerInterval);

    // get the current time in milliseconds
    startTime = Date.now();
    elapsedTime = 0;

    // reset the timer displayed on the page
    document.getElementById("timer").textContent = "00:00";

    // update the timer every 100 milliseconds
    timerInterval = setInterval(updateTimer, 100);
}

// update the timer
function updateTimer() {

    // subtract the starting time from the current time
    elapsedTime = Date.now() - startTime;

    // display the amount of time that has passed
    document.getElementById("timer").textContent =
        formatTime(elapsedTime);
}

// stop the timer
function stopTimer() {

    // stop the timer from updating automatically
    clearInterval(timerInterval);

    // update one last time to get the final completion time
    updateTimer();
}

// convert milliseconds into minutes and seconds
function formatTime(milliseconds) {

    // divide by 1000 to convert milliseconds into seconds
    let seconds = Math.floor(milliseconds / 1000);

    // get the number of full minutes
    let minutes = Math.floor(seconds / 60);

    // get the remaining seconds after the minutes
    seconds = seconds % 60;

    // add a zero if the minutes or seconds are only one digit
    // return the time in a minutes and seconds format
    return String(minutes).padStart(2, "0") + ":" +
           String(seconds).padStart(2, "0");
}

// load the saved high score and best time
function loadHighScore() {

    // get the previous score and time saved in the browser
    let savedScore = localStorage.getItem("csunHighScore");
    let savedTime = localStorage.getItem("csunBestTime");

    // check if a previous high score exists
    // convert the saved value from a string to a number
    if (savedScore !== null) {
        highScore = Number(savedScore);
    }

    // check if a previous completion time exists
    if (savedTime !== null) {
        bestTime = Number(savedTime);
    }

    // update the high score displayed on the page
    displayHighScore();
}

// display the high score and best time
function displayHighScore() {

    // display the highest score out of the total questions
    document.getElementById("high-score").textContent =
        highScore + "/" + locations.length;

    // display the best time if the user has completed a game before
    if (bestTime !== null) {
        document.getElementById("best-time").textContent =
            "Best time: " + formatTime(bestTime);
    } else {

        // display dashes if there is no saved time yet
        document.getElementById("best-time").textContent =
            "Best time: --";
    }
}

// check if the user earned a new high score
function saveHighScore() {

    // check if the user got a higher score than before
    // if the scores are the same, check which time is faster
    if (
        correct > highScore ||
        (correct === highScore &&
        (bestTime === null || elapsedTime < bestTime))
    ) {

        // replace the previous record with the new score and time
        highScore = correct;
        bestTime = elapsedTime;

        // save the new record so it stays after refreshing the page
        localStorage.setItem("csunHighScore", highScore);
        localStorage.setItem("csunBestTime", bestTime);

        // update the high score and best time on the page
        displayHighScore();

        // return true if the user earned a new record
        return true;
    }

    // keep the previous record if the user did not beat it
    return false;
}

// display the final score
function showResults() {

    // stop the timer once all five questions are answered
    stopTimer();

    // update the progress to show that all questions are completed
    document.getElementById("progress").textContent =
        locations.length + " of " + locations.length +
        " questions completed";

    // replace the current question with the completion message
    document.getElementById("question").textContent =
        "Quiz Complete!";

    //present: display the score 
    let results = document.getElementById("results");

    // display the total number of correct and incorrect answers
    results.textContent =
        correct + " Correct, " + incorrect + " Incorrect";

    // display the completion time
    let timeResult = document.createElement("p");

    // add the css class for the completion time
    timeResult.classList.add("result-time");

    // format the final time into minutes and seconds
    timeResult.textContent =
        "Completion time: " + formatTime(elapsedTime);

    // add the completion time below the final score
    results.appendChild(timeResult);

    // check for a new record
    if (saveHighScore()) {

        // create a new message if the user beats their record
        let record = document.createElement("p");

        // add the css class and text for the new record
        record.classList.add("new-record");
        record.textContent = "New High Score!";

        // display the new record message below the results
        results.appendChild(record);
    }
}

// restart the quiz
function restartQuiz() {

    // reset the question number and both score counters
    currentQuestion = 0;
    correct = 0;
    incorrect = 0;

    // stop any active rectangle animations
    animations.forEach(function(animation) {
        clearInterval(animation);
    });

    // empty the animations array for the next game
    animations = [];

    // remove all previous rectangles from the map
    rectangles.forEach(function(rectangle) {
        rectangle.setMap(null);
    });

    // empty the rectangles array for the next game
    rectangles = [];

    // clear previous answers and results
    document.getElementById("feedback").textContent = "";
    document.getElementById("results").textContent = "";

    // restart the questions and timer
    // keep the saved high score and best time
    showQuestion();
    startTimer();
}