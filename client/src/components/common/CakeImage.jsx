const cakeStyles = {
  "black-forest": {
    body: "#532015",
    filling: "#f5d6c6",
    frosting: "#32120c",
    topping: "#49180f",
    fruit: "#c62924",
  },
  "red-velvet": {
    body: "#a82e30",
    filling: "#fff0df",
    frosting: "#fff7eb",
    topping: "#fff7eb",
    fruit: "#b91f2c",
  },
  "white-forest": {
    body: "#f3dfc5",
    filling: "#fff8eb",
    frosting: "#fffaf0",
    topping: "#fffaf0",
    fruit: "#d73532",
  },
  "chocolate-truffle": {
    body: "#5c2c1d",
    filling: "#d49a6d",
    frosting: "#32170f",
    topping: "#482116",
    fruit: "#dc342b",
  },
  "fruit-cake": {
    body: "#e7b45b",
    filling: "#fff0cc",
    frosting: "#fff4d9",
    topping: "#fff4d9",
    fruit: "#d83331",
  },
};

const cakeLabels = {
  "black-forest": "Black Forest cake",
  "red-velvet": "Red Velvet cake",
  "white-forest": "White Forest cake",
  "chocolate-truffle": "Chocolate Truffle cake",
  "fruit-cake": "Fruit cake",
};

export default function CakeImage({ productId = "black-forest", className = "" }) {
  const style = cakeStyles[productId] || cakeStyles["black-forest"];
  const label = cakeLabels[productId] || "Cake";

  return (
    <svg
      viewBox="0 0 96 76"
      role="img"
      aria-label={label}
      className={`shrink-0 ${className}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <ellipse cx="48" cy="68" rx="38" ry="5" fill="#6b351e" opacity=".14" />
      <path d="M10 62c0-3 17-8 38-8s38 5 38 8-17 8-38 8-38-5-38-8Z" fill="#fffdf8" stroke="#ddc4ab" strokeWidth="2" />
      <path d="M19 58h58l-5 5H24l-5-5Z" fill="#e8d1b8" />
      <path d="M25 35h46v22H25z" fill={style.body} />
      <path d="M25 43h46v5H25z" fill={style.filling} />
      <path d="M25 35c4-3 8-2 12 0s8 2 12 0 8-2 12 0 7 2 10 0v5H25v-5Z" fill={style.frosting} />
      <path d="M25 35c4-3 8-2 12 0s8 2 12 0 8-2 12 0 7 2 10 0v5H25v-5Z" fill={style.topping} />
      <path d="M30 35c0 3 3 3 3 0m9 0c0 4 4 4 4 0m10 0c0 3 3 3 3 0m8 0c0 4 4 4 4 0" fill="none" stroke={style.frosting} strokeWidth="3" strokeLinecap="round" />
      <path d="M24 34c0-7 10-12 24-12s24 5 24 12c0 2-4 3-7 1-3 2-6 2-9 0-3 2-7 2-10 0-3 2-7 2-10 0-4 2-12 1-12-1Z" fill={style.topping} />
      <path d="M31 30c4-3 8-4 13-4m7 0c4 0 8 1 12 4" fill="none" stroke="#fff4e6" strokeWidth="2" strokeLinecap="round" opacity=".72" />
      <path d="M42 22c-2-6 3-9 7-7 3 2 2 6-1 8" fill={style.fruit} />
      <path d="M48 17c0-4 3-6 6-7" fill="none" stroke="#57743a" strokeWidth="2" strokeLinecap="round" />
      <circle cx="35" cy="25" r="3" fill={style.fruit} />
      <circle cx="61" cy="26" r="3" fill={style.fruit} />
      <circle cx="36" cy="24" r="1" fill="#fff0d5" opacity=".8" />
      <circle cx="62" cy="25" r="1" fill="#fff0d5" opacity=".8" />
    </svg>
  );
}
