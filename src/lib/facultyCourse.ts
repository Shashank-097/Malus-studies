export type Lecture = {
  id: string;
  title: string;
  duration: string;
};

export type Module = {
  id: string;
  title: string;
  lectures: Lecture[];
};

export type FacultyCourse = {
  status: "draft" | "published";
  modules: Module[];
};

const KEY = "facultyCourse";

export function getFacultyCourse(
  courseKey: string,
  fallbackModules: Module[]
): FacultyCourse {
  if (typeof window === "undefined") {
    return { status: "draft", modules: fallbackModules };
  }

  const raw = localStorage.getItem(`${KEY}:${courseKey}`);

  if (!raw) {
    const initial: FacultyCourse = {
      status: "draft",
      modules: fallbackModules,
    };

    localStorage.setItem(
      `${KEY}:${courseKey}`,
      JSON.stringify(initial)
    );

    return initial;
  }

  return JSON.parse(raw);
}

export function saveFacultyCourse(
  courseKey: string,
  data: FacultyCourse
) {
  localStorage.setItem(
    `${KEY}:${courseKey}`,
    JSON.stringify(data)
  );
}
