"use client";

import Image from "next/image";

type Props = {
  name?: string;
  email: string;
  avatar?: string;
};

export default function UserAvatar({ name, email, avatar }: Props) {
  const initials =
    name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase() ||
    email[0].toUpperCase();

  if (avatar) {
    return (
      <Image
        src={avatar}
        alt={name || "User"}
        width={36}
        height={36}
        className="rounded-full"
      />
    );
  }

  return (
    <div className="w-9 h-9 rounded-full bg-yellow-500 text-white flex items-center justify-center font-semibold">
      {initials}
    </div>
  );
}
