import React from 'react';
import { useNavigate } from 'react-router-dom';

function UserListModal({ isOpen, onClose, type, users, isLoading }) {
  const navigate = useNavigate();

  // Jeśli modal jest zamknięty, nie renderujemy nic
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black bg-opacity-50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative flex w-full max-w-[400px] flex-col rounded-[32px] bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()} // Zapobiega zamykaniu po kliknięciu w środek
      >
        <button
          onClick={onClose}
          className="absolute right-5 top-4 text-3xl font-bold leading-none"
        >
          &times;
        </button>

        <h2 className="mb-6 mt-2 text-center font-Outfit text-2xl font-bold">
          {type === 'followers' ? 'Followers' : 'Following'}
        </h2>

        <div className="flex max-h-[400px] flex-col gap-4 overflow-y-auto pr-2">
          {isLoading ? (
            <p className="text-center font-Outfit font-medium">Loading...</p>
          ) : users.length === 0 ? (
            <p className="text-center font-Outfit font-medium">
              {type === 'followers'
                ? 'No followers yet.'
                : "You aren't following anyone."}
            </p>
          ) : (
            users.map((user, idx) => (
              <div
                key={idx}
                className="flex cursor-pointer items-center gap-4 rounded-xl p-2 transition-colors hover:bg-gray-100"
                onClick={() => {
                  onClose(); // Zamknij modal przed nawigacją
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
