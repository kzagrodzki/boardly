import React from 'react';

function DeletePostModal({
  isOpen,
  onClose,
  onConfirm,
  isDeleting,
  postTitle,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 font-Outfit">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={() => !isDeleting && onClose()}
      />

      <div className="relative z-[101] w-full max-w-md scale-100 rounded-[20px] bg-white p-8 shadow-xl transition-all">
        <div className="flex flex-col items-center text-center">
          <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-red-600">
            <svg
              className="h-9 w-9"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>

          <h3 className="mb-2 text-2xl font-bold text-gray-900">
            Delete post?
          </h3>
          <p className="mb-8 text-base font-medium text-gray-600">
            Are you sure you want to delete{' '}
            <strong className="text-gray-800">{postTitle}</strong>? This action
            cannot be undone, and the image will be permanently removed.
          </p>

          <div className="flex w-full flex-col gap-3 sm:flex-row-reverse sm:justify-center">
            <button
              onClick={onConfirm}
              disabled={isDeleting}
              className="flex w-full items-center justify-center rounded-full bg-red-600 px-6 py-3 text-base font-bold text-white transition-colors hover:bg-red-700 disabled:opacity-50 sm:w-auto sm:flex-1"
            >
              {isDeleting ? (
                <>
                  <svg
                    className="mr-2 h-5 w-5 animate-spin text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Deleting...
                </>
              ) : (
                'Yes, delete post'
              )}
            </button>
            <button
              onClick={onClose}
              disabled={isDeleting}
              className="w-full rounded-full border border-gray-300 bg-white px-6 py-3 text-base font-bold text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-50 sm:w-auto sm:flex-1"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DeletePostModal;
