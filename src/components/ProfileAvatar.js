import React from 'react';

export default function ProfileAvatar({ initials, className = '', imageUrl }) {
  return (
    <span className={`avatar ${className}`.trim()} aria-hidden="true">
      {imageUrl ? <img src={imageUrl} alt="" /> : initials}
    </span>
  );
}
