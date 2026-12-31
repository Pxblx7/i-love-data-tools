import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const eslintConfig = [
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    rules: {
      // Used to show the theme button after the first render.
      "react-hooks/set-state-in-effect": "warn",
    },
  },
  { ignores: [".next/**", "next-env.d.ts", "playwright-report/**", "test-results/**"] },
];

export default eslintConfig;
