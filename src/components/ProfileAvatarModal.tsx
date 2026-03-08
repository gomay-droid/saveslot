import { useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { GAME_AVATARS } from '../data/avatars';
import './ProfileAvatarModal.css';

interface ProfileAvatarModalProps {
  onClose: () => void;
}

export function ProfileAvatarModal({ onClose }: ProfileAvatarModalProps) {
  const { user, updateProfile } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarSelect = (avatarId: string) => {
    updateProfile({ avatarId, avatarPhotoUrl: undefined });
    onClose();
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      updateProfile({ avatarPhotoUrl: dataUrl, avatarId: undefined });
      onClose();
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleRemovePhoto = () => {
    updateProfile({ avatarPhotoUrl: undefined, avatarId: undefined });
    onClose();
  };

  const hasPhoto = !!user?.avatarPhotoUrl;

  return (
    <div className="avatar-modal" role="dialog" aria-modal="true" aria-labelledby="avatar-modal-title">
      <div className="avatar-modal__backdrop" onClick={onClose} />
      <div className="avatar-modal__box">
        <div className="avatar-modal__head">
          <h2 id="avatar-modal-title" className="avatar-modal__title">Foto de perfil</h2>
          <button type="button" className="avatar-modal__close" onClick={onClose} aria-label="Fechar">
            ×
          </button>
        </div>

        <div className="avatar-modal__section">
          <h3 className="avatar-modal__section-title">Sua foto</h3>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="avatar-modal__file-input"
            onChange={handleFileChange}
            aria-label="Enviar foto"
          />
          <button type="button" className="avatar-modal__btn avatar-modal__btn--upload" onClick={handleUploadClick}>
            Enviar foto
          </button>
          {hasPhoto && (
            <button type="button" className="avatar-modal__btn avatar-modal__btn--remove" onClick={handleRemovePhoto}>
              Remover foto
            </button>
          )}
        </div>

        <div className="avatar-modal__section">
          <h3 className="avatar-modal__section-title">Avatares de jogos</h3>
          <div className="avatar-modal__grid">
            {GAME_AVATARS.map((avatar) => (
              <button
                key={avatar.id}
                type="button"
                className="avatar-modal__avatar-btn"
                onClick={() => handleAvatarSelect(avatar.id)}
                title={avatar.label}
                aria-label={avatar.label}
              >
                <span className="avatar-modal__avatar-emoji">{avatar.emoji}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
