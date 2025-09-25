import React from "react";
import PropTypes from "prop-types";

/*
  Small reusable controlled input with basic styling.
*/
export default function TextInput({
  id,
  value,
  onChange,
  placeholder,
  onKeyDown,
  ...rest
}) {
  return (
    <input
      id={id}
      type="text"
      className="text-input"
      value={value}
      onChange={onChange}
      onKeyDown={onKeyDown}
      placeholder={placeholder}
      {...rest}
    />
  );
}

TextInput.propTypes = {
  id: PropTypes.string,
  value: PropTypes.string,
  onChange: PropTypes.func,
  placeholder: PropTypes.string,
  onKeyDown: PropTypes.func,
};
