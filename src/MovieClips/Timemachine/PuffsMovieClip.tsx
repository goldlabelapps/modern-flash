import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import {
  resolveTimemachineColors,
  type TimemachineColors,
  type ResolvedTimemachineColors,
} from './types';

export interface PuffsMovieClipProps {
  playAnimationInTest?: boolean;
  colors?: TimemachineColors | ResolvedTimemachineColors;
  /** Active state for bottom vertical thrust cloud (Space / Up / Touch Thrust). */
  isThrusting?: boolean;
  /** Active state for leftward steering puff (Left arrow / A / Touch Left). */
  isSteeringLeft?: boolean;
  /** Active state for rightward steering puff (Right arrow / D / Touch Right). */
  isSteeringRight?: boolean;
  /** Direct aliases for control inputs */
  thrust?: boolean;
  left?: boolean;
  right?: boolean;
}

const SMOKE_CLOUD_PATH = "M520.817,378.691 C502.04,378.691 486.817,363.468 486.817,344.691 C486.817,344.057 486.838,343.427 486.872,342.802 C479.838,344.989 472.359,346.168 464.606,346.168 C458.993,346.168 453.533,345.531 448.273,344.361 C414.777,336.905 389.727,307.032 389.727,271.29 C389.727,229.936 423.251,196.411 464.606,196.411 C465.753,196.411 466.893,196.448 468.028,196.498 C462.768,195.327 457.308,194.691 451.695,194.691 C410.341,194.691 376.817,228.215 376.817,269.569 C376.817,285.445 381.772,300.155 390.2,312.27 C381.324,317.613 370.931,320.691 359.817,320.691 C343.412,320.691 328.575,313.989 317.881,303.182 C309.167,311.542 297.347,316.691 284.317,316.691 C257.531,316.691 235.817,294.976 235.817,268.191 C235.817,258.488 238.677,249.459 243.585,241.878 C227.067,233.745 215.697,216.752 215.697,197.097 C215.697,172.872 232.965,152.687 255.86,148.159 C250.712,140.62 247.697,131.509 247.697,121.691 C247.697,95.733 268.74,74.691 294.697,74.691 C302.298,74.691 309.472,76.506 315.826,79.71 C319.279,66.089 331.618,56.01 346.314,56.01 C353.413,56.01 359.961,58.364 365.226,62.331 C365.07,64.014 364.98,65.715 364.98,67.439 C364.98,79.426 368.838,90.506 375.364,99.53 L375.315,99.655 L375.514,99.739 C377.775,102.836 380.349,105.688 383.196,108.245 C378.917,100.435 376.481,91.472 376.481,81.939 C376.481,51.654 401.031,27.104 431.316,27.104 C445.392,27.104 458.225,32.414 467.935,41.133 C474.179,46.74 479.119,53.761 482.273,61.689 C490.528,51.248 503.296,44.54 517.64,44.54 C535.846,44.54 551.492,55.357 558.605,70.895 C565.254,56.714 579.616,46.871 596.314,46.871 C616.628,46.871 633.526,61.414 637.213,80.654 C644.091,74.387 653.207,70.533 663.246,70.533 C684.623,70.533 701.953,87.863 701.953,109.241 C701.953,112.293 701.564,115.248 700.895,118.097 C697.156,117.425 693.313,117.055 689.38,117.055 C675.808,117.055 663.217,121.239 652.811,128.379 C638.439,102.283 610.679,84.596 578.782,84.596 C532.132,84.596 494.317,122.412 494.317,169.061 C494.317,171.549 494.446,174.006 494.657,176.439 C499.272,134.152 535.091,101.24 578.606,101.24 C605.858,101.24 630.078,114.158 645.522,134.189 C632.694,146.018 624.651,162.959 624.651,181.785 C624.651,184.518 624.84,187.205 625.169,189.849 C629.142,157.908 656.365,133.184 689.38,133.184 C722.397,133.184 749.621,157.908 753.593,189.849 C753.922,187.205 754.111,184.518 754.111,181.785 C754.111,175.707 753.255,169.834 751.689,164.257 C760.32,158.376 770.745,154.934 781.977,154.934 C804.94,154.934 824.535,169.313 832.28,189.553 C827.867,195.84 825.254,203.485 825.254,211.75 C825.254,212.276 825.312,212.79 825.333,213.312 C829.955,197.107 844.839,185.229 862.528,185.229 C883.381,185.229 900.331,201.727 901.161,222.375 C902.121,218.995 902.671,215.439 902.671,211.75 C902.671,190.372 885.341,173.042 863.961,173.042 C852.556,173.042 842.336,178.005 835.252,185.854 C832.644,168.083 821.36,153.14 805.838,145.454 C812.072,141.16 819.617,138.634 827.76,138.634 C842.195,138.634 854.76,146.552 861.414,158.266 C865.741,154.842 871.191,152.782 877.141,152.782 C891.141,152.782 902.501,164.136 902.501,178.143 C902.501,180.876 902.051,183.503 901.251,185.97 C903.681,185.492 906.191,185.229 908.761,185.229 C926.051,185.229 940.691,196.57 945.651,212.216 C949.021,210.663 952.751,209.771 956.711,209.771 C971.311,209.771 983.141,221.607 983.141,236.207 C983.141,250.808 971.311,262.644 956.711,262.644 C953.181,262.644 949.831,261.943 946.761,260.689 C946.681,271.748 937.701,280.691 926.621,280.691 C920.271,280.691 914.611,277.748 910.921,273.16 C908.491,289.413 894.481,301.88 877.551,301.88 C864.083,301.88 852.462,293.992 847.047,282.587 C841.633,293.992 830.012,301.88 816.548,301.88 C807.957,301.88 800.121,298.664 794.163,293.378 C795.437,289.154 796.13,284.677 796.13,280.037 C796.13,254.547 775.465,233.883 749.976,233.883 C747.398,233.883 744.872,234.105 742.409,234.511 C766.373,236.189 785.296,256.147 785.296,280.538 C785.296,303.448 768.597,322.451 746.709,326.063 C744.246,326.469 741.72,326.69 739.142,326.69 C724.228,326.69 710.975,319.61 702.537,308.634 C711.716,295.764 714.049,278.517 707.154,263.031 C706.106,260.675 704.877,258.457 703.503,256.372 C711.717,278.947 701.18,304.352 678.898,314.271 C672.802,316.984 666.433,318.269 660.166,318.269 C649.43,318.269 638.992,314.5 630.735,307.69 C630.349,308.896 629.918,310.081 629.458,311.252 C620.983,332.78 600.021,348.024 575.484,348.024 C571.136,348.024 566.907,347.531 562.832,346.623 C536.887,340.849 517.484,317.709 517.484,290.024 C517.484,257.992 543.451,232.024 575.484,232.024 C576.373,232.024 577.255,232.051 578.135,232.091 C574.061,231.184 569.831,230.691 565.484,230.691 C533.451,230.691 507.484,256.658 507.484,288.691 C507.484,317.069 527.87,340.67 554.791,345.691 C554.262,364.004 539.259,378.691 520.817,378.691";
const SMOKE_BUBBLE_113_PATH = "M183.521,299.691 C171.986,299.691 161.937,293.354 156.646,283.975 C151.619,289.143 144.595,292.357 136.817,292.357 C121.537,292.357 109.15,279.97 109.15,264.691 C109.15,254.354 114.823,245.347 123.222,240.598 C122.87,238.734 122.678,236.814 122.678,234.848 C122.678,217.814 136.488,204.005 153.521,204.005 C169.275,204.005 182.261,215.818 184.125,231.069 C170.278,231.909 158.904,241.883 155.94,255.046 C161.006,244.944 171.45,238.005 183.521,238.005 C200.555,238.005 214.364,251.814 214.364,268.848 C214.364,271.186 214.095,273.46 213.602,275.65 C210.503,289.41 198.216,299.691 183.521,299.691";
const SMOKE_BUBBLE_115_PATH = "M78.568,202 C65,202 54,191 54,177.432 C54,163.862 65,152.864 78.568,152.864 C92.136,152.864 103.136,163.862 103.136,177.432 C103.136,191 92.136,202 78.568,202";
const PUFF_FILL_93_PATH = "M446.510924,213.126 C439.570924,213.126 432.980924,209.027 430.130924,202.224 C428.640924,198.66 428.410924,194.887 429.230924,191.39 L408.380924,189.458 L408.480924,186.923 L427.280924,187.695 L441.830924,188.294 L441.460924,192.524 L433.460924,191.783 C433.070924,194.264 433.330924,196.878 434.370924,199.365 C436.620924,204.75 441.840924,207.994 447.340924,207.994 C449.140924,207.994 450.980924,207.643 452.750924,206.902 C456.610924,205.289 459.350924,202.148 460.610924,198.48 C458.720924,198.019 456.920924,197.259 455.290924,196.204 C456.880924,196.784 458.570924,197.092 460.290924,197.092 C462.140924,197.091 464.020924,196.734 465.830924,195.975 C473.200924,192.89 476.680924,184.414 473.600924,177.042 C471.270924,171.493 465.900924,168.152 460.240924,168.152 C458.380924,168.152 456.490924,168.513 454.660924,169.277 C452.940924,169.996 451.450924,171.017 450.190924,172.241 C452.020924,169.414 454.690924,167.088 458.030924,165.691 C458.190924,165.623 458.360924,165.576 458.520924,165.514 C456.100924,160.614 451.140924,157.69 445.920924,157.69 C444.120924,157.69 442.290924,158.04 440.520924,158.779 C433.780924,161.597 430.400924,169.054 432.530924,175.891 L440.240924,174.125 L441.170924,178.266 L426.390924,180.86 L408.300924,184.036 L407.860924,181.541 L429.560924,176.57 C429.480924,176.399 429.390924,176.237 429.320924,176.062 C425.710924,167.451 429.770924,157.551 438.380924,153.949 C440.520924,153.058 442.720924,152.636 444.900924,152.636 C451.510924,152.636 457.790924,156.539 460.500924,163.017 C460.730924,163.586 460.930924,164.161 461.110924,164.737 C462.310924,164.48 463.520924,164.355 464.710924,164.355 C471.490924,164.355 477.920924,168.346 480.690924,174.987 C484.390924,183.812 480.220924,193.958 471.400924,197.649 C469.220924,198.56 466.970924,198.977 464.750924,198.977 C464.460924,198.977 464.170924,198.97 463.880924,198.956 C462.730924,204.497 458.960924,209.399 453.350924,211.747 C451.110924,212.683 448.790924,213.126 446.510924,213.126";

/**
 * PuffsMovieClip component.
 *
 * Provides reactive particle thrust exhaust and lateral steering puffs
 * extracted directly from puffs_zaps.svg:
 * - Large billowing smoke cloud under the bottom struts when vertical thrust is active.
 * - Reactive lateral side puffs emitted when left or right steering inputs are active.
 * - High-frequency turbulent plume jitter via GSAP while firing.
 * - Smooth dissipation fade-out upon thrust cutoff.
 */
export function PuffsMovieClip({
  playAnimationInTest = false,
  colors,
  isThrusting = false,
  isSteeringLeft = false,
  isSteeringRight = false,
  thrust,
  left,
  right,
}: PuffsMovieClipProps) {
  const resolved = resolveTimemachineColors(colors);
  const bottomPuffRef = useRef<SVGGElement | null>(null);
  const leftPuffRef = useRef<SVGGElement | null>(null);
  const rightPuffRef = useRef<SVGGElement | null>(null);

  const activeThrust = isThrusting || thrust || false;
  const activeLeft = isSteeringLeft || left || false;
  const activeRight = isSteeringRight || right || false;

  const isTestEnv = process.env.NODE_ENV === 'test';
  const shouldAnimate = !isTestEnv || playAnimationInTest;

  // 1. Bottom Vertical Thrust Animation
  useEffect(() => {
    const el = bottomPuffRef.current;
    if (!el) return;

    if (activeThrust || (isTestEnv && playAnimationInTest)) {
      gsap.killTweensOf(el);
      gsap.to(el, { opacity: 1, duration: 0.1, ease: 'power1.out' });

      if (shouldAnimate) {
        gsap.to(el, {
          scaleY: 1.15,
          scaleX: 1.05,
          y: '+=4',
          duration: 0.12,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          transformOrigin: '599px 27px',
        });
      }
    } else {
      gsap.killTweensOf(el);
      gsap.to(el, {
        opacity: 0,
        scaleY: 0.85,
        duration: 0.18,
        ease: 'power2.out',
      });
    }
  }, [activeThrust, shouldAnimate, isTestEnv, playAnimationInTest]);

  // 2. Left Steering Puff Animation
  useEffect(() => {
    const el = leftPuffRef.current;
    if (!el) return;

    if (activeLeft || (isTestEnv && playAnimationInTest)) {
      gsap.killTweensOf(el);
      gsap.to(el, { opacity: 1, duration: 0.08, ease: 'power1.out' });

      if (shouldAnimate) {
        gsap.to(el, {
          scaleX: 1.15,
          duration: 0.09,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          transformOrigin: '408px 186px',
        });
      }
    } else {
      gsap.killTweensOf(el);
      gsap.to(el, {
        opacity: 0,
        duration: 0.15,
        ease: 'power2.out',
      });
    }
  }, [activeLeft, shouldAnimate, isTestEnv, playAnimationInTest]);

  // 3. Right Steering Puff Animation
  useEffect(() => {
    const el = rightPuffRef.current;
    if (!el) return;

    if (activeRight || (isTestEnv && playAnimationInTest)) {
      gsap.killTweensOf(el);
      gsap.to(el, { opacity: 1, duration: 0.08, ease: 'power1.out' });

      if (shouldAnimate) {
        gsap.to(el, {
          scaleX: 1.15,
          duration: 0.09,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          transformOrigin: '408px 186px',
        });
      }
    } else {
      gsap.killTweensOf(el);
      gsap.to(el, {
        opacity: 0,
        duration: 0.15,
        ease: 'power2.out',
      });
    }
  }, [activeRight, shouldAnimate, isTestEnv, playAnimationInTest]);

  const puffColor = resolved.puff;

  return (
    <g
      id="puffs-layer"
      data-testid="puffs-movie-clip"
      transform="translate(178.4612, 211.1376) rotate(-19) translate(-178.4612, -211.1376)translate(44.9612, 52.1376)"
      fill={puffColor}
      className="will-change-transform pointer-events-none select-none"
    >
      {/* 1. Largeish Bottom Vertical Thrust Cloud */}
      <g transform="translate(72.1, 292) scale(0.18)">
        <g
          ref={bottomPuffRef}
          id="bottom-thrust-puff"
          data-testid="bottom-thrust-puff"
          data-active={activeThrust}
          style={{
            opacity: activeThrust || (isTestEnv && playAnimationInTest) ? 1 : 0,
            transformOrigin: '599px 27px',
          }}
          className="will-change-transform"
        >
          <path d={SMOKE_CLOUD_PATH} id="smoke-cloud" />
          <path d={SMOKE_BUBBLE_113_PATH} id="smoke-bubble-1" />
          <path d={SMOKE_BUBBLE_115_PATH} id="smoke-bubble-2" />
        </g>
      </g>

      {/* 2. Left Lateral Steering Puff (discharging leftward from dish/rear strut) */}
      <g transform="translate(233.9, 97) scale(-0.5, 0.5)">
        <g
          ref={leftPuffRef}
          id="left-steer-puff"
          data-testid="left-steer-puff"
          data-active={activeLeft}
          style={{
            opacity: activeLeft || (isTestEnv && playAnimationInTest) ? 1 : 0,
            transformOrigin: '408px 186px',
          }}
          className="will-change-transform"
        >
          <path d={PUFF_FILL_93_PATH} id="puff-left" />
        </g>
      </g>

      {/* 3. Right Lateral Steering Puff (discharging rightward from front strut) */}
      <g transform="translate(31.1, 157) scale(0.5, 0.5)">
        <g
          ref={rightPuffRef}
          id="right-steer-puff"
          data-testid="right-steer-puff"
          data-active={activeRight}
          style={{
            opacity: activeRight || (isTestEnv && playAnimationInTest) ? 1 : 0,
            transformOrigin: '408px 186px',
          }}
          className="will-change-transform"
        >
          <path d={PUFF_FILL_93_PATH} id="puff-right" />
        </g>
      </g>
    </g>
  );
}

export default PuffsMovieClip;
