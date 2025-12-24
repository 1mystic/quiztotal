export function Switch({ checked, onCheckedChange, className = '', ...props }) {
  // stylable switch: hidden checkbox + track + knob
  return (
    <label className={"ui-switch " + className} {...props}>
      <input
        type="checkbox"
        checked={!!checked}
        onChange={(e) => onCheckedChange && onCheckedChange(e.target.checked)}
      />
      <span className="ui-switch-track" aria-hidden>
        <span className="ui-switch-knob" />
      </span>
    </label>
  );
}
