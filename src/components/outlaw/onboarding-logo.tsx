import Image from "next/image";
import styles from "./onboarding.module.css";

export function OnboardingLogo({ onComplete }: { onComplete: () => void }) {
  return (
    <div className={styles.intro} data-motion="intro" aria-hidden="true"
      onAnimationEnd={event => { if (event.target === event.currentTarget) onComplete(); }}>
      <div className={styles.mark} data-motion="intro-mark">
        <Image src="/outlaw-logo.png" alt="" width={1106} height={785} priority />
      </div>
    </div>
  );
}
