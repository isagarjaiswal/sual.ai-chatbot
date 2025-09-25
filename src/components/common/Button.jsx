import React from "react";
import PropTypes from "prop-types";

export default function Button({
  children,
  onClick,
  disabled = false,
  className = "",
  variant = "primary",
  ...rest
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`btn ${
        variant === "secondary" ? "btn-secondary" : "btn-primary"
      } ${className}`}
      aria-disabled={disabled}
      {...rest}
    >
      {children}
    </button>
  );
}

Button.propTypes = {
  children: PropTypes.node,
  onClick: PropTypes.func,
  disabled: PropTypes.bool,
  variant: PropTypes.oneOf(["primary", "secondary"]),
};
