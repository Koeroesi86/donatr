import type {FC} from "react";
import React from "react";

interface CountryFlagProps {
  code: string;
  width?: string;
  /** pass an empty string where text next to the flag already names it */
  alt?: string;
}

const CountryFlag: FC<CountryFlagProps> = ({ code, width = "30", alt = `${code} flag` }) => {
  return (
    <img
      src={`https://flagcdn.com/${code}.svg`}
      width={width}
      alt={alt}
    />
  );
};

export default CountryFlag;