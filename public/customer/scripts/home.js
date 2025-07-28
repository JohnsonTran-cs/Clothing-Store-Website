// Home.js

class Home {
    static virtualSlide = 0;
    static slides = null;
    static track = null;
    static dots = null;
    static totalSlides = 0;
    static actualSlides = 0;

    // init
    // Description: Initialize carousel variables and show the first slide
    // Input: None
    // Output: None
    static init() {
        Home.slides = document.querySelectorAll('.carousel-slide');
        Home.track = document.querySelector('.carousel-track');
        Home.dots = document.querySelectorAll('.dot');
        Home.totalSlides = Home.slides.length;
        Home.actualSlides = Home.totalSlides - 2;
        Home.virtualSlide = 0;
        Home.showSlide(Home.virtualSlide);

        Home.setupArrowListeners();
        Home.setupDotListeners();
    }

    // updateDots
    // Description: Update dots such that the dot that corresponds to the current slide is highlighted
    // Input: None
    // Output: None
    static updateDots() {
        Home.dots.forEach(dot => dot.classList.remove('curr'));
        const currentDotIndex = Home.virtualSlide % Home.actualSlides;
        Home.dots[currentDotIndex].classList.add('curr');
    }

    // showSlide
    // Description: Shifts slides to the correct slide and shows edges of next/prev slides
    // Input: virtualIndex
    // Output: None
    static showSlide(virtualIndex) {
        const slideWidth = 950;
        const gapWidth = 6 * 16;
        const totalSlideWidth = slideWidth + gapWidth;
        let actualIndex;
        if (virtualIndex < 0) {
            actualIndex = Home.actualSlides;
        } else if (virtualIndex >= Home.actualSlides) {
            actualIndex = 1;
        } else {
            actualIndex = virtualIndex + 1;
        }
        const screenWidth = window.innerWidth;
        const slideCenterOffset = (screenWidth - slideWidth) / 2;
        Home.track.style.transform = `translateX(calc(-${actualIndex * totalSlideWidth}px + ${slideCenterOffset}px))`;
        Home.updateDots();
    }

    // goToSlide
    // Description: Go to a specific slide
    // Input: slideIndex
    // Output: None
    static goToSlide(slideIndex) {
        Home.virtualSlide = slideIndex;
        Home.showSlide(Home.virtualSlide);
    }

    // changeSlide
    // Description: Go to next/prev slide
    // Input: direction (+1 = forward, -1 = backward)
    // Output: None
    static changeSlide(direction) {
        Home.virtualSlide += direction;
        if (Home.virtualSlide < 0) {
            Home.showSlide(Home.virtualSlide);
            setTimeout(() => {
                Home.track.style.transition = 'none';
                Home.virtualSlide = Home.actualSlides - 1;
                Home.showSlide(Home.virtualSlide);
                setTimeout(() => {
                    Home.track.style.transition = 'transform 0.6s ease';
                }, 10);
            }, 600);
        } else if (Home.virtualSlide >= Home.actualSlides) {
            Home.showSlide(Home.virtualSlide);
            setTimeout(() => {
                Home.track.style.transition = 'none';
                Home.virtualSlide = 0;
                Home.showSlide(Home.virtualSlide);
                setTimeout(() => {
                    Home.track.style.transition = 'transform 0.6s ease';
                }, 10);
            }, 600);
        } else {
            Home.showSlide(Home.virtualSlide);
        }
    }

    // setupArrowListeners
    // Description: Carousel arrows event listeners
    // Input: None
    // Output: None
    static setupArrowListeners() {
        const prevBtn = document.querySelector('.carousel-button.prev');
        const nextBtn = document.querySelector('.carousel-button.next');
        if (prevBtn) prevBtn.onclick = () => Home.changeSlide(-1);
        if (nextBtn) nextBtn.onclick = () => Home.changeSlide(1);
    }

    // setupDotListeners
    // Description: Carousel dots event listeners
    // Input: None
    // Output: None
    static setupDotListeners() {
        Home.dots.forEach((dot, idx) => {
            dot.onclick = () => Home.goToSlide(idx);
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    Home.init();
});

