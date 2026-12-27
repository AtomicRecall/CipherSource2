(function () {
    var carousel = document.querySelector(".home-carousel");
    if (!carousel) return;

    var track = carousel.querySelector(".hc-track");
    var prevBtn = carousel.querySelector(".hc-prev");
    var nextBtn = carousel.querySelector(".hc-next");
    var dotsContainer = carousel.querySelector(".hc-dots");

    var slides = Array.prototype.slice.call(track.querySelectorAll(".hc-slide"));
    var index = 0;
    var timer = null;

    function buildDots() {
        dotsContainer.innerHTML = "";
        slides.forEach(function (_, i) {
            var dot = document.createElement("button");
            dot.type = "button";
            dot.className = i === index ? "active" : "";
            dot.setAttribute("aria-label", "Go to slide " + (i + 1));
            dot.addEventListener("click", function () {
                goTo(i);
                resetTimer();
            });
            dotsContainer.appendChild(dot);
        });
        updateControls();
    }

    function updateControls() {
        var activeDot = dotsContainer.querySelector("button.active");
        if (activeDot) activeDot.classList.remove("active");
        var currentDot = dotsContainer.children[index];
        if (currentDot) currentDot.classList.add("active");
        if (track) {
            track.style.transform = "translateX(-" + index * 100 + "%)";
        }
    }

    function goTo(i) {
        if (i < 0) i = slides.length - 1;
        if (i >= slides.length) i = 0;
        index = i;
        updateControls();
    }

    function nextSlide() {
        goTo(index + 1);
    }

    function prevSlide() {
        goTo(index - 1);
    }

    function removeSlide(slide) {
        if (slide.parentNode) slide.parentNode.removeChild(slide);
        var pos = slides.indexOf(slide);
        if (pos !== -1) slides.splice(pos, 1);
        if (slides.length === 0) {
            carousel.style.display = "none";
            if (timer) clearInterval(timer);
            return;
        }
        if (index >= slides.length) index = slides.length - 1;
        buildDots();
    }

    function initSlide(slide) {
        var img = slide.querySelector("img");
        if (!img) return;
        function checkBroken() {
            if (img.complete && img.naturalWidth === 0) {
                removeSlide(slide);
            }
        }
        if (img.complete) {
            checkBroken();
        } else {
            img.addEventListener("error", function () {
                removeSlide(slide);
            });
            img.addEventListener("load", checkBroken);
        }
    }

    slides.forEach(initSlide);
    buildDots();

    if (prevBtn) prevBtn.addEventListener("click", function () { prevSlide(); resetTimer(); });
    if (nextBtn) nextBtn.addEventListener("click", function () { nextSlide(); resetTimer(); });

    function startTimer() {
        if (timer) clearInterval(timer);
        timer = setInterval(nextSlide, 5000);
    }
    function resetTimer() {
        if (timer) clearInterval(timer);
        startTimer();
    }

    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced) {
        carousel.addEventListener("mouseenter", function () { if (timer) clearInterval(timer); });
        carousel.addEventListener("focusin", function () { if (timer) clearInterval(timer); });
        carousel.addEventListener("mouseleave", startTimer);
        carousel.addEventListener("focusout", startTimer);
        startTimer();
    }

    if (slides.length < 2) {
        if (prevBtn) prevBtn.style.display = "none";
        if (nextBtn) nextBtn.style.display = "none";
        if (dotsContainer) dotsContainer.style.display = "none";
    }
})();
