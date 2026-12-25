import { brandMark, personPhoto } from "@/lib/visuals";

export function PersonAvatar({ name, size = "md" }: { name: string; size?: "sm" | "md" | "lg" }) {
  const photo = personPhoto(name);
  const box = size === "lg" ? "size-14" : size === "sm" ? "size-8" : "size-10";
  if (!photo) {
    return (
      <span className={`grid ${box} shrink-0 place-items-center rounded-full bg-muted text-xs font-semibold`}>
        {name.slice(0, 1)}
      </span>
    );
  }
  return <img src={photo} alt="" className={`${box} shrink-0 rounded-full object-cover`} />;
}

export function BrandMark({ name, size = "md" }: { name: string; size?: "sm" | "md" | "lg" }) {
  const mark = brandMark(name);
  const box = size === "lg" ? "size-14" : size === "sm" ? "size-8" : "size-11";
  if (!mark) {
    return (
      <span className={`grid ${box} shrink-0 place-items-center rounded-2xl bg-muted text-sm font-semibold`}>
        {name.slice(0, 1)}
      </span>
    );
  }
  return <img src={mark} alt="" className={`${box} shrink-0 rounded-2xl object-cover`} />;
}
