export function Card({ children, ...props }) {
  return (
    <div {...props} className={(props.className ? props.className + ' ' : '') + 'bg-white rounded-xl shadow p-4'}>
      {children}
    </div>
  );
}

export function CardContent({ children, ...props }) {
  return (
    <div {...props} className={(props.className ? props.className + ' ' : '') + 'p-2'}>
      {children}
    </div>
  );
}
