
const variants = {
  primary: "bg-brand text-charcoal hover:brightness-95",
  secondary:
    "border border-charcoal bg-white text-charcoal hover:bg-input",
};

function Button({
  children,
  variant = "primary",
  type = "button",
  disabled = false,
  onClick,
  className = "",
}) {
  const variantClass = variants[variant] ?? variants.primary;

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`
        w-full
        min-h-12
        px-6
        py-3
        font-semibold
        text-sm
        transition
        duration-200
        focus-visible:outline-none
        focus-visible:ring-2
        focus-visible:ring-charcoal
        focus-visible:ring-offset-2
        disabled:cursor-not-allowed
        disabled:opacity-50
        ${variantClass}
        ${className}
      `}
    >
      {children}
    </button>
  );
}

export default Button;
