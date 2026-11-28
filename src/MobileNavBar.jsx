import React from 'react';
import { NavLink } from 'react-router-dom';
import './MobileNavBar.css'; 

export default function MobileNavBar() {
  const scrollToSection = (sectionId, e) => {
    e.preventDefault();

    const element = document.getElementById(sectionId);
    if (element) {
      const headerHeight = 72;
      const supportHeight = 44;
      const extraMargin = 32;       // więcej luzu na iOS (address bar + safe-area)

      const offset = headerHeight + supportHeight + extraMargin; // bez mobileNavHeight, bo fixed

      const elementTop = element.getBoundingClientRect().top + window.scrollY;
      const offsetPosition = elementTop - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });

      // Aktualizuje hash dla active
      window.history.pushState({}, '', `#${sectionId}`);
    }
  };

  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile bottom navigation">
      <NavLink
        to="#presale-section"
        className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
        onClick={(e) => scrollToSection('presale-section', e)}
      >
        PRESALE
      </NavLink>

      <NavLink
        to="#lottery-section"
        className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
        onClick={(e) => scrollToSection('lottery-section', e)}
      >
        LOTTERY
      </NavLink>

      <NavLink
        to="#leaderboard-section"
        className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
        onClick={(e) => scrollToSection('leaderboard-section', e)}
      >
        LEADERBOARD
      </NavLink>
    </nav>
  );
}