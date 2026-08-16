import React from "react";
import  "../styles/Home.css";
import Cards from "../components/Cards.jsx";

import carousel1 from "../assets/images/carousel1.jpg";
import carousel2 from "../assets/images/carousel2.jpg";
import carousel3 from "../assets/images/carousel3.jpg";
function Home() {
  return (
  <>

   <div
  id="homeCarousel"
  className="carousel slide home-carousel"
  data-bs-ride="carousel"
  data-bs-interval="3000"
>
  {/* Indicators */}
  <div className="carousel-indicators">
    <button
      type="button"
      data-bs-target="#homeCarousel"
      data-bs-slide-to="0"
      className="active"
      aria-current="true"
      aria-label="Slide 1"
    />

    <button
      type="button"
      data-bs-target="#homeCarousel"
      data-bs-slide-to="1"
      aria-label="Slide 2"
    />

    <button
      type="button"
      data-bs-target="#homeCarousel"
      data-bs-slide-to="2"
      aria-label="Slide 3"
    />
  </div>

  {/* Slides */}
  <div className="carousel-inner">

    <div className="carousel-item active">
      <img
        src={carousel1}
        className="d-block w-100"
        alt="Shopping"
      />
    </div>

    <div className="carousel-item">
      <img
        src={carousel2}
        className="d-block w-100"
        alt="Shopping products"
      />
    </div>

    <div className="carousel-item">
      <img
        src={carousel3}
        className="d-block w-100"
        alt="Online shopping"
      />
    </div>

  </div>

  {/* Previous */}
  <button
    className="carousel-control-prev"
    type="button"
    data-bs-target="#homeCarousel"
    data-bs-slide="prev"
  >
    <span
      className="carousel-control-prev-icon"
      aria-hidden="true"
    />

    <span className="visually-hidden">
      Previous
    </span>
  </button>

  {/* Next */}
  <button
    className="carousel-control-next"
    type="button"
    data-bs-target="#homeCarousel"
    data-bs-slide="next"
  >
    <span
      className="carousel-control-next-icon"
      aria-hidden="true"
    />

    <span className="visually-hidden">
      Next
    </span>
  </button>
</div>
<Cards/>
    </>
  );
}

export default Home;