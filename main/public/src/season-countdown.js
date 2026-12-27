(function () {
  var TARGET = new Date("2027-01-07T04:00:00-05:00").getTime();

  var container = document.getElementById("season-countdown");

  var title = document.createElement("div");
  title.textContent = "ESEA Season 60 starts in";

  var boxes = document.createElement("div");

  var dayBox = document.createElement("div");
  var dayNum = document.createElement("div");
  var dayLabel = document.createElement("div");
  dayLabel.textContent = "Days";

  var hourBox = document.createElement("div");
  var hourNum = document.createElement("div");
  var hourLabel = document.createElement("div");
  hourLabel.textContent = "Hours";

  var minuteBox = document.createElement("div");
  var minuteNum = document.createElement("div");
  var minuteLabel = document.createElement("div");
  minuteLabel.textContent = "Minutes";

  var secondBox = document.createElement("div");
  var secondNum = document.createElement("div");
  var secondLabel = document.createElement("div");
  secondLabel.textContent = "Seconds";

  boxes.appendChild(dayBox);
  boxes.appendChild(hourBox);
  boxes.appendChild(minuteBox);
  boxes.appendChild(secondBox);

  dayBox.appendChild(dayNum);
  dayBox.appendChild(dayLabel);
  hourBox.appendChild(hourNum);
  hourBox.appendChild(hourLabel);
  minuteBox.appendChild(minuteNum);
  minuteBox.appendChild(minuteLabel);
  secondBox.appendChild(secondNum);
  secondBox.appendChild(secondLabel);

  container.appendChild(title);
  container.appendChild(boxes);

  function pad(n) {
    return n < 10 ? "0" + n : n;
  }

  function update() {
    var now = new Date().getTime();
    var remaining = TARGET - now;

    if (remaining <= 0) {
      container.innerHTML = "";
      var live = document.createElement("div");
      live.textContent = "ESEA Season 60 is live!";
      container.appendChild(live);
      clearInterval(timer);
      return;
    }

    var seconds = Math.floor((remaining / 1000) % 60);
    var minutes = Math.floor((remaining / 1000 / 60) % 60);
    var hours = Math.floor((remaining / (1000 * 60 * 60)) % 24);
    var days = Math.floor(remaining / (1000 * 60 * 60 * 24));

    dayNum.textContent = days;
    hourNum.textContent = pad(hours);
    minuteNum.textContent = pad(minutes);
    secondNum.textContent = pad(seconds);
  }

  update();
  var timer = setInterval(update, 1000);
})();
