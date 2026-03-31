function StyledInput({ hasError, className = '', ...props }) {
  return (
    <input
      {...props} // Wrzuca tutaj onChange, onKeyDown, value, placeholder itd.
      className={`h-16 rounded-[20px] border-red-700 bg-[#EBEBEB] pl-4 font-Outfit text-[24px] font-medium placeholder:text-[#747474] focus:outline-none md:text-[36px] lg:mx-0 ${hasError ? 'animate-pulseRed' : ''}`}
    />
  );
}

export default StyledInput;
