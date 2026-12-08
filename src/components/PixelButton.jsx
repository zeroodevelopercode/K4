import PixelText from "./PixelText.jsx";

export default function PixelButton({ children, onClick, primary = false, small = false, className = "", disabled = false, type = "button" }) {
  return (
    <button
      type={type}
      className={`pixel-button ${primary ? "primary" : ""} ${small ? "small" : ""} ${className}`}
      onClick={onClick}
      disabled={disabled}
    >
      {typeof children === "string" ? <PixelText text={children} size={small ? 0.62 : 0.68} tone={primary ? "gold" : "light"} /> : children]
    </button>
  );
}
