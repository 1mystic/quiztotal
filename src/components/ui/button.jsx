export function Button({ children, ...props }) {
  return (
    <button
      {...props}
      className={
        (props.className ? props.className + ' ' : '') +
        'rounded-xl px-4 py-2 bg-[#D0E8F2] hover:bg-[#A3D5E0] transition'
      }
    >
      {children}
    </button>
  );
}
