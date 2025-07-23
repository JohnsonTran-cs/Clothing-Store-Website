// ** Logical = User-facing
// ** Actual = Code-facing

let virtualSlide = 0;                                                   // Slide index number

const slides = document.querySelectorAll('.carousel-slide');            // Real/Cloned slide list 
const track = document.querySelector('.carousel-track');
const dots = document.querySelectorAll('.dot');                         // Slide dots

const totalSlides = slides.length;                                      // Real slides + Cloned slides (First/Last slides are cloned at ends of carousel)
const realSlides = totalSlides - 2;                                     // Real slides



// UPDATE DOTS
// Description:   Update dots such that the dot that corresponds to the current slide is highlighted.
// Inputs:        None
// Outputs:       None
// Side effects:  Re-renders dots to highlight the correct one.
function updateDots() {
    dots.forEach(dot => dot.classList.remove('curr'));                  // Remove current label from all dots
    const currentDotIndex = virtualSlide % realSlides;                  // Identify correct dot number to apply current label to
    dots[currentDotIndex].classList.add('curr');                        // Apply current label to correct dot
}



// SHOW SLIDE   
// Description:   Shifts carousel to the correct slide and correct location while maintaining visual on edge slides.
// Inputs:        virtualIndex (Desired slide position)
// Outputs:       None
// Side effects:  Shifts .carousel-track such that selected slide is centered. Call updateDots.
function showSlide(virtualIndex) {
    const slideWidth = 950;                                               // If changed, update accordingly - (Get directly in next spring)
    const gapWidth = 6 * 16;                                              // 6rem * 16px/rem = 96px
    const totalSlideWidth = slideWidth + gapWidth;                        // Total distance traveled per rotation

    let actualIndex;

    if (virtualIndex < 0) {
        actualIndex = realSlides;                                           // Show first slide clone
    } else if (virtualIndex >= realSlides) {
        actualIndex = 1;                                                    // Show last slide clone
    } else {
        actualIndex = virtualIndex + 1;                                     // Show real slide
    }

    const screenWidth = window.innerWidth;
    const slideCenterOffset = (screenWidth - slideWidth) / 2;             // Offset distance to center of slide

    track.style.transform = `translateX(calc(-${actualIndex * totalSlideWidth}px + ${slideCenterOffset}px))`;

    updateDots();                                                         // Update dots based on new slide location
}



// GO TO SLIDE
// Description:   Update and render logical index then jump to corresponding slide
// Inputs:        Slide index (logical)
// Outputs:       None
// Side effects:  virtualSlide <- slideIndex. Call showSlide.
function goToSlide(slideIndex) {
    virtualSlide = slideIndex;
    showSlide(virtualSlide);
}



// CHANGE SLIDE
// Description:   Go to next slide in carousel
// Inputs:        direction (+1 = forward, -1 = backward)
// Outputs:       None
// Side effects:  virtualSlide += direction. Call showSlide to animate. Disable css when jumping to opposite end of carousel.
function changeSlide(direction) {
    virtualSlide += direction;

    if (virtualSlide < 0) {                                               // Start of carousel - going backward
        showSlide(virtualSlide);

        setTimeout(() => {
            track.style.transition = 'none';
            virtualSlide = realSlides - 1;
            showSlide(virtualSlide);
            setTimeout(() => {
                track.style.transition = 'transform 0.6s ease';
            }, 10);
        }, 600);

    } else if (virtualSlide >= realSlides) {                              // End of carousel - going forward
        showSlide(virtualSlide);

        setTimeout(() => {
            track.style.transition = 'none';
            virtualSlide = 0;
            showSlide(virtualSlide);
            setTimeout(() => {
                track.style.transition = 'transform 0.6s ease';
            }, 10);
        }, 600);

    } else {                                                              // Normal transition
        showSlide(virtualSlide);
    }
}



// Initialize first slide
document.addEventListener('DOMContentLoaded', () => {
    showSlide(virtualSlide);
});
