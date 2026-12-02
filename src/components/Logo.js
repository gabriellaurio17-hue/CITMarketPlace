import React from 'react';
import { Link } from 'react-router-dom';

export default function Logo({ light = false }) {
  return (
    <Link className={`brand${light ? ' brand-light' : ''}`} to="/" aria-label="TekSwap CIT Marketplace home">
      <img className="brand-wordmark" src="/images/TekSwapLogo.png" alt="TekSwap CIT Marketplace" />
    </Link>
  );
}
