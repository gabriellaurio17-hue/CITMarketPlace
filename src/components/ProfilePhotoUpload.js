import React, { useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export default function ProfilePhotoUpload({ avatarUrl }) {
  const { user, updateProfile } = useAuth();
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [uploading, setUploading] = useState(false);

  const uploadProfilePhoto = async event => {
    const file = event.target.files?.[0];
    event.target.value = '';
    setError('');
    setNotice('');
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Choose a JPG, PNG, or WebP image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Profile photos must be 5 MB or smaller.');
      return;
    }

    setUploading(true);
    try {
      let avatarUrl;
      if (isSupabaseConfigured) {
        const path = `${user.id}/avatar`;
        const { error: uploadError } = await supabase.storage
          .from('profile-photos')
          .upload(path, file, {
            cacheControl: '0',
            contentType: file.type,
            upsert: true,
          });
        if (uploadError) throw uploadError;
        avatarUrl = `${supabase.storage.from('profile-photos').getPublicUrl(path).data.publicUrl}?v=${Date.now()}`;
      } else {
        avatarUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => reject(new Error('Could not read the selected photo.'));
          reader.readAsDataURL(file);
        });
      }

      const result = await updateProfile({ avatar_url: avatarUrl });
      if (result.error) throw result.error;
      setNotice('Profile photo updated.');
    } catch (uploadError) {
      setError(`Could not update your profile photo. ${uploadError.message || 'Please try again.'}`);
    } finally {
      setUploading(false);
    }
  };

  return <>
    <label className={`profile-photo-button${uploading ? ' is-uploading' : ''}`}>
      {uploading ? 'Uploading photo…' : avatarUrl ? 'Change profile photo' : 'Upload profile photo'}
      <input type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadProfilePhoto} disabled={uploading} />
    </label>
    {error && <span className="profile-photo-message profile-photo-error" role="alert">{error}</span>}
    {notice && <span className="profile-photo-message" role="status">{notice}</span>}
  </>;
}
