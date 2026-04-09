import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function UserListModal({ isOpen, onClose, type, users, isLoading }) {
  const navigate = useNavigate();

  // --- ZMIANA 1: Blokowanie scrolla na stronie pod spodem ---
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black bg-opacity-50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      {/* ZMIANA 2: Modal ma teraz stałą wysokość (h-[500px]) z limitem dla telefonów (max-h-[85vh]) */}
      <div
        className="relative flex h-[500px] max-h-[85vh] w-full max-w-[400px] flex-col rounded-[32px] bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Nagłówek (shrink-0 chroni przed zgnieceniem) */}
        <button
          onClick={onClose}
          className="absolute right-5 top-4 z-10 shrink-0 text-3xl font-bold leading-none"
        >
          &times;
        </button>

        <h2 className="mb-6 mt-2 shrink-0 text-center font-Outfit text-2xl font-bold">
          {type === 'followers' ? 'Followers' : 'Following'}
        </h2>

        {/* ZMIANA 3: flex-1 sprawia, że lista zajmuje CAŁĄ resztę sztywnej wysokości modala */}
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto pr-2">
          {isLoading ? (
            <div className="flex h-full items-center justify-center">
              <p className="font-Outfit font-medium text-gray-500">
                Loading...
              </p>
            </div>
          ) : users.length === 0 ? (
            <div className="flex h-full items-center justify-center">
              <p className="text-center font-Outfit font-medium text-gray-500">
                {type === 'followers'
                  ? 'No followers yet.'
                  : "You aren't following anyone."}
              </p>
            </div>
          ) : (
            users.map((user, idx) => (
              <div
                key={idx}
                // Dodane shrink-0, żeby elementy listy nie zgniatały się w pionie przy dużej liczbie followersów
                className="flex shrink-0 cursor-pointer items-center gap-4 rounded-xl p-2 transition-colors hover:bg-gray-100"
                onClick={() => {
                  onClose();
                  navigate(`/user/${user.username}`);
                }}
              >
                <img
                  src={user.photoURL || '/icons/defaultProfilePic.svg'}
                  alt={user.username}
                  className="h-12 w-12 rounded-full object-cover shadow-sm"
                />
                <span className="font-Outfit text-lg font-semibold">
                  @{user.username}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default UserListModal;
