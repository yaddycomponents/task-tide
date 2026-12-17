import classes from './Logo.module.css';

export function Logo() {
  return (
    <div className={classes.logo}>
      <svg
        className={classes.mark}
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d="M24 0H8C3.58172 0 0 3.58172 0 8V24C0 28.4183 3.58172 32 8 32H24C28.4183 32 32 28.4183 32 24V8C32 3.58172 28.4183 0 24 0Z"
          fill="#0B7A6B"
        />
        <path
          d="M8 13.5C10 10.5 13 10.5 16 12.5S22 14.5 24 11"
          stroke="#FFFFFF"
          strokeOpacity="0.55"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <path
          d="M8 20.5C10 17.5 13 17.5 16 19.5S22 21.5 24 18"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
      <span className={classes.wordmark}>TaskTide</span>
    </div>
  );
}
