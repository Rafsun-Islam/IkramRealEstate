export default function Facade({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 350 128"
      fill="none"
      stroke="currentColor"
      strokeWidth=".85"
      aria-hidden="true"
    >
      <path d="M6 99 95 69v59 M35 128V88 M39 128V87 M170 128V62l70-22 91 30v58 M240 40v88 M316 65v63" />
      {[0, 1, 2, 3].map((i) => (
        <path
          key={i}
          d={`M8 ${106 + i * 14} 95 ${78 + i * 17} M240 ${48 + i * 20} 331 ${77 + i * 17} M240 ${60 + i * 20} 331 ${86 + i * 17}`}
        />
      ))}
      <path fill="#0d0c0b" d="M69 128V46L157 9l104 39v80" />
      <path d="M61 49 157 9l110 41 M69 51l88-37 104 39 M157 14v114 M146 19v109 M81 46v82 M87 45v83 M109 35v93 M211 36v92 M244 47v81" />
      {[0, 1, 2, 3, 4].map((i) => (
        <path
          key={i}
          d={`M65 ${58 + i * 17} 157 ${23 + i * 22}l108 ${36 - i * 5}v5l-108 -${35 - i * 5} -92 ${34 - i * 5}z`}
        />
      ))}
      <path d="M175 22v106m4 0V24m4 1v103m4 0V26m4 2v100m4 0V29m4 2v97 M121 128V32m4-1v97m4 0V29m4-1v100" />
    </svg>
  );
}
