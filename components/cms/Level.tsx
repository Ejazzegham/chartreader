import { T } from './lang';

// Lesson level as a word plus three rising bars (filled up to the level). Works in server and client components.
export default function Level({ level }: { level: string }) {
  return (
    <span className={'lvl ' + level.toLowerCase()}>
      <span className="bars" aria-hidden="true"><i /><i /><i /></span>
      <T>{level}</T>
    </span>
  );
}
