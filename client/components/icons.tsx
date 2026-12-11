export function PostXMark({ size = 20, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="2"
        y="2"
        width="20"
        height="20"
        rx="4"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <path
        d="M7.5 7L16.5 17M16.5 7L7.5 17"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="square"
      />
    </svg>
  );
}

export function XLogo({ size = 16, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function GoogleIcon({ size = 16, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M21.805 10.023H12v3.977h5.617c-.242 1.29-.977 2.383-2.08 3.117v2.586h3.367c1.969-1.812 3.101-4.484 3.101-7.68 0-.664-.062-1.305-.2-1.999z"
        fill="currentColor"
        fillOpacity="0.9"
      />
      <path
        d="M12 22c2.7 0 4.969-.898 6.625-2.422l-3.367-2.586c-.898.602-2.047.961-3.258.961-2.508 0-4.633-1.695-5.391-3.977H3.148v2.664C4.805 19.93 8.18 22 12 22z"
        fill="currentColor"
        fillOpacity="0.72"
      />
      <path
        d="M6.609 13.977A5.975 5.975 0 0 1 6.297 12c0-.687.117-1.352.312-1.977V7.359H3.148A9.963 9.963 0 0 0 2 12c0 1.617.391 3.141 1.148 4.641l3.461-2.664z"
        fill="currentColor"
        fillOpacity="0.58"
      />
      <path
        d="M12 6.047c1.469 0 2.789.508 3.828 1.5l2.867-2.867C16.961 3.07 14.695 2 12 2 8.18 2 4.805 4.07 3.148 7.359l3.461 2.664C7.367 7.742 9.492 6.047 12 6.047z"
        fill="currentColor"
        fillOpacity="0.85"
      />
    </svg>
  );
}

export function GithubIcon({ size = 16, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
      />
    </svg>
  );
}
