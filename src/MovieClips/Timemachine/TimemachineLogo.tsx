import { useId, type CSSProperties } from 'react';

export interface TimemachineLogoProps {
  /** Rendered width of the vector logo (CSS length or pixels). */
  width?: number | string;
  /** Rendered height of the vector logo (CSS length or pixels). */
  height?: number | string;
  /** Optional CSS class name for layout or CTA styling. */
  className?: string;
  /** Optional inline styles. */
  style?: CSSProperties;
  /** Accessible label when used as a standalone graphic or CTA. */
  ariaLabel?: string;
  /** Mark true when placed beside an existing heading so screen readers skip duplicate text. */
  decorative?: boolean;
  /** Retained for backwards compatibility with callers. */
  animated?: boolean;
}

/**
 * Reusable pure-vector Time Machine emblem.
 * Left-aligned TIME MACHINE wordmark paired with the inverted man-and-controls graphic.
 */
export function TimemachineLogo({
  width = '100%',
  height = 'auto',
  className,
  style,
  ariaLabel = 'Time Machine',
  decorative = false,
}: TimemachineLogoProps) {
  const uid = useId().replace(/:/g, '');
  const metalId = `${uid}-metal`;
  const wordId = `${uid}-word`;
  const emeraldId = `${uid}-emerald`;

  return (
    <div
      className={className}
      style={{
        position: 'relative',
        display: 'inline-block',
        width,
        height: height === 'auto' ? undefined : height,
        aspectRatio: '480 / 132',
        overflow: 'visible',
        ...style,
      }}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : ariaLabel}
      aria-hidden={decorative ? true : undefined}
    >
      <svg
        viewBox="0 -14 480 132"
        width="100%"
        height="100%"
        style={{ display: 'block', overflow: 'visible', pointerEvents: 'none' }}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={metalId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E2E8F0" />
            <stop offset="35%" stopColor="#94A3B8" />
            <stop offset="70%" stopColor="#475569" />
            <stop offset="100%" stopColor="#F8FAFC" />
          </linearGradient>

          <linearGradient id={wordId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="45%" stopColor="#A7F3D0" />
            <stop offset="100%" stopColor="#22C55E" />
          </linearGradient>

          <linearGradient id={emeraldId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#22C55E" />
            <stop offset="55%" stopColor="#15803D" />
            <stop offset="100%" stopColor="#14532D" />
          </linearGradient>
        </defs>

        {/* "TIME" Wordmark shifted left, centred at x = 150 */}
        <g>
          <text
            x="150"
            y="53"
            textAnchor="middle"
            fill="#000000"
            fillOpacity="0.68"
            transform="translate(0, 3)"
            style={{
              fontFamily: '"Arial Black", "Impact", system-ui, sans-serif',
              fontSize: '56px',
              fontWeight: 900,
              letterSpacing: '0.1em',
            }}
          >
            TIME
          </text>
          <text
            x="150"
            y="53"
            textAnchor="middle"
            fill={`url(#${wordId})`}
            stroke="#050811"
            strokeWidth="5"
            strokeLinejoin="round"
            paintOrder="stroke fill"
            style={{
              fontFamily: '"Arial Black", "Impact", system-ui, sans-serif',
              fontSize: '56px',
              fontWeight: 900,
              letterSpacing: '0.1em',
            }}
          >
            TIME
          </text>
        </g>

        {/* Emerald "MACHINE" Banner Ribbon centred under TIME at x = 150 */}
        <g transform="translate(0, 4)">
          <rect
            x="10"
            y="67"
            width="280"
            height="40"
            rx="10"
            fill="#000000"
            fillOpacity="0.45"
            transform="translate(0, 2)"
          />
          <rect
            x="10"
            y="66"
            width="280"
            height="40"
            rx="10"
            fill={`url(#${emeraldId})`}
            stroke={`url(#${metalId})`}
            strokeWidth="1.8"
          />
          <text
            x="150"
            y="95"
            textAnchor="middle"
            fill="#000000"
            fillOpacity="0.45"
            transform="translate(0, 1.5)"
            style={{
              fontFamily: '"Arial Black", "Impact", system-ui, sans-serif',
              fontSize: '27px',
              fontWeight: 900,
              letterSpacing: '0.14em',
            }}
          >
            MACHINE
          </text>
          <text
            x="150"
            y="95"
            textAnchor="middle"
            fill="#FFFFFF"
            style={{
              fontFamily: '"Arial Black", "Impact", system-ui, sans-serif',
              fontSize: '27px',
              fontWeight: 900,
              letterSpacing: '0.14em',
            }}
          >
            MACHINE
          </text>
        </g>

        {/* Inverted Man and Controls graphic on the right */}
        <g transform="translate(306, -14) scale(1.5)" fillRule="evenodd">
          <g transform="translate(-103.3272, -96.4605)">
            <g transform="translate(161.3299, 134.6341) rotate(-20) translate(-161.3299, -134.6341) translate(123.0195, 108.2441)">
              <path
                d="M28.2365799,8.31905073 C28.4157384,3.54981884 32.3953423,-0.171702898 37.1296988,0.00611594264 C41.8640552,0.184318841 45.5577681,4.19465217 45.3786097,8.96388406 C45.2032631,13.7331159 41.2236592,17.4550217 36.4893027,17.2768188 C31.7549463,17.0986159 28.0612334,13.0882826 28.2365799,8.31905073"
                fill="#FFFFFF"
              />
              <path
                d="M43.1295998,11.4437464 C39.0966295,12.6093623 33.9620255,9.95628986 33.9620255,9.95628986 C37.4918275,17.728471 43.1295998,11.4437464 43.1295998,11.4437464"
                fill="#050811"
              />
              <path
                d="M44.8945007,18.6886159 L69.9309364,12.3362971 C70.8915304,12.0931884 70.7733621,9.93631884 70.1787087,8.28218116 L75.7631146,6.86577536 C76.3692037,6.71176812 76.7389562,6.09074638 76.5864809,5.47894203 C76.4301938,4.86713768 75.8164809,4.49575362 75.2065799,4.65014493 L65.4062334,7.13730435 L65.3109364,7.17225362 L45.5882631,12.1749928 C44.3532136,15.3131304 41.5209859,17.6339928 38.0293027,18.0879493 C37.5108869,18.1551594 36.9810354,18.178971 36.4549958,18.1593841 C33.9315304,18.0645217 31.5986592,16.9853188 29.8795007,15.1203333 C29.357273,14.5530797 28.9112829,13.9335942 28.5453423,13.2749348 L27.8630156,13.1896739 C27.5466295,13.1128623 27.207372,13.0848261 26.8643027,13.1190072 C24.8401938,13.316029 22.52257,14.6064638 20.3955403,16.1688116 C18.5010354,17.562942 16.7513819,19.1736812 15.4934611,20.418029 C10.6409364,18.5979783 4.99172846,17.1086014 2.18237203,18.6344638 C1.05786708,19.2458841 0.303114603,20.2605652 0.0591542073,21.4922391 C-0.268667575,23.1559783 0.798659158,24.7747826 2.45301559,25.1077609 C3.56989678,25.3320507 4.66390668,24.9122754 5.36148094,24.101913 C7.09588688,24.141087 11.3308869,25.3224493 15.1237087,26.864058 C15.4934611,27.0146087 15.8784611,27.0879638 16.2634611,27.0879638 C17.0906394,27.0879638 17.8987582,26.7496087 18.4857879,26.1193696 C19.4578176,25.0762681 20.59757,23.9836232 21.7449463,22.9808478 C22.4348968,22.3744203 23.1286592,21.8044783 23.7919265,21.2979058 L21.2608374,41.8231159 C21.2303423,42.0742899 21.2379661,42.3212391 21.2646493,42.5616594 C21.2760849,43.1196957 21.3790057,43.685413 21.6000948,44.2342319 L25.0041047,52.7799058 L41.7916295,43.8290507 L44.8945007,18.6886159"
                fill="#FFFFFF"
              />
              <path
                d="M34.2441047,23.2984638 L34.3889562,23.2055217 L34.8311344,20.7921014 L33.7447483,20.2882174 L32.6583621,19.7839493 L31.1259859,21.6934855 L31.1488572,21.8651594 C31.4233126,22.4481594 31.8883621,22.8902101 32.437273,23.1463768 C32.9899958,23.4017754 33.6227681,23.4674493 34.2441047,23.2984638"
                fill="#050811"
              />
              <path
                d="M30.4970255,23.0518986 C30.4665304,23.2562174 30.4436592,23.8672536 30.416976,24.0708043 C26.1057384,28.8146884 22.6559859,31.1946957 18.6077681,34.1949565 C18.6153918,36.1893696 17.4908869,40.0387826 17.4908869,40.0387826 C17.4908869,40.0387826 21.5695998,39.1377826 23.6203918,38.7203116 C26.566976,34.4972101 29.8566295,30.7699275 32.7612829,25.029413 C32.9671245,24.8796304 33.1729661,24.724471 33.3749958,24.565087 C32.3610354,24.5282174 31.0535601,24.0784855 30.4970255,23.0518986"
                fill="#050811"
              />
            </g>
            <g transform="translate(159.0559, 148.1968) rotate(-20) translate(-159.0559, -148.1968) translate(107.3264, 128.9275)">
              <g transform="translate(68.7886, 26.0386)">
                <polygon fill="#050811" points="0 2.12985437 2.1447619 2.12985437 2.1447619 0 0 0" />
                <polygon fill="#F4E92A" points="4.0152381 2.12985437 6.15619048 2.12985437 6.15619048 0 4.0152381 0" />
                <polygon fill="#050811" points="8.02666667 2.12985437 10.1714286 2.12985437 10.1714286 0 8.02666667 0" />
                <polygon fill="#F4E92A" points="12.0419048 2.12985437 14.1828571 2.12985437 14.1828571 0 12.0419048 0" />
                <polygon fill="#F4E92A" points="16.0533333 2.12985437 18.1980952 2.12985437 18.1980952 0 16.0533333 0" />
                <polygon fill="#050811" points="20.0685714 2.12985437 22.2095238 2.12985437 22.2095238 0 20.0685714 0" />
                <polygon fill="#050811" points="24.0838095 2.12985437 26.2247619 2.12985437 26.2247619 0 24.0838095 0" />
                <polygon fill="#F4E92A" points="28.0952381 2.12985437 30.24 2.12985437 30.24 0 28.0952381 0" />
              </g>
              <g transform="translate(8.9943, 0)" fill="#FFFFFF">
                <path d="M85.4285714,14.404439 C85.4285714,13.0102837 84.2895238,11.8804196 82.887619,11.8804196 C81.4857143,11.8804196 80.3504762,13.0102837 80.3504762,14.404439 C80.3504762,15.5346817 81.0971429,16.4911283 82.1257143,16.812973 L82.1257143,28.035507 L83.6495238,28.035507 L83.6495238,16.812973 C84.6819048,16.4911283 85.4285714,15.5346817 85.4285714,14.404439" />
                <path d="M76.1904762,14.404439 C76.1904762,13.0102837 75.0514286,11.8804196 73.6495238,11.8804196 C72.247619,11.8804196 71.112381,13.0102837 71.112381,14.404439 C71.112381,15.5346817 71.8590476,16.4911283 72.887619,16.812973 L72.887619,28.035507 L74.4114286,28.035507 L74.4114286,16.812973 C75.4438095,16.4911283 76.1904762,15.5346817 76.1904762,14.404439" />
                <path d="M17.9733333,6.86153609 C18.0380952,5.46927395 16.9561905,4.28715745 15.5580952,4.22165259 C14.1561905,4.15614774 12.967619,5.23224482 12.8990476,6.62450696 C12.8457143,7.75361376 13.5466667,8.74375939 14.5638095,9.11331279 L14.0304762,20.3237303 L15.5542857,20.3949147 L16.0838095,9.18449725 C17.127619,8.91111861 17.92,7.99064288 17.9733333,6.86153609" />
                <path d="M8.79238095,3.59197298 C9.38285714,2.32844871 8.83428571,0.826380746 7.56190476,0.237215698 C6.29333333,-0.351949351 4.78095238,0.194050649 4.18666667,1.45757492 C3.70666667,2.48179822 3.97714286,3.6627788 4.77333333,4.38711861 L0,14.5577885 L1.38285714,15.1976914 L6.15619048,5.02740016 C7.22666667,5.16901181 8.30857143,4.61619628 8.79238095,3.59197298" />
              </g>
              <path
                d="M2.45333333,4.78090502 L0,6.73241958 C6.93333333,14.2650992 18.8419048,21.5789244 32.0952381,27.2570215 L31.2152381,21.4410992 L2.45333333,4.78090502"
                fill="#FFFFFF"
              />
              <path
                d="M48.4228571,33.2016817 C72.6628571,40.5287594 97.0552381,41.3678273 101.615238,28.9768079 C102.350476,26.9745555 102.96381,24.9567788 103.459048,22.9321866 L67.4057143,23.1449827 L48.4228571,33.2016817"
                fill="#FFFFFF"
              />
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
}

export default TimemachineLogo;
