function LimitWarning({ isVisible, children }) {
  return (
    <span
      className={`mb-1 pl-1 font-Outfit text-[13px] font-medium text-[#ff0000] md:text-base lg:text-base ${
        isVisible ? 'visible' : 'invisible'
      }`}
    >
      {children}
    </span>
  );
}

export default LimitWarning;
