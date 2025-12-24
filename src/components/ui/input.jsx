export function Input(props) {
  const { className = '', ...rest } = props;
  return (
    <input
      {...rest}
      className={className + ' px-2 py-1 border rounded'}
    />
  );
}
