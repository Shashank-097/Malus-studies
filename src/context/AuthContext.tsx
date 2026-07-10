"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { supabase } from "@/lib/supabase";

/* ---------- Types ---------- */

export type UserRole = "STUDENT" | "TEACHER" | "ADMIN";

export type TeachingAssignment = {
  level: string;
  subject: string;
};

export type User = {
  id: string;
  email: string;
  name?: string;
  avatar?: string;
  role: UserRole;
  assignedCourses?: TeachingAssignment[];
};

type AuthContextType = {
  user: User | null;
  loading: boolean;

  login: (
    email: string,
    password: string
  ) => Promise<{ error: string | null }>;

  register: (
    name: string,
    email: string,
    password: string
  ) => Promise<{ error: string | null }>;

  logout: () => Promise<void>;

  refreshUser: () => Promise<void>;

  updateName: (name: string) => Promise<void>;
  updateAvatar: (avatar: string) => Promise<void>;
};

/* ---------- Context ---------- */

const AuthContext = createContext<AuthContextType | null>(null);

/* ---------- Fetch Profile ---------- */

async function fetchProfile(userId: string): Promise<User | null> {
  try {
    console.log("Fetching profile:", userId);

    const { data: profile, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();

    console.log("PROFILE:", profile);
    console.log("PROFILE ERROR:", error);

    if (error || !profile) return null;

    let assignedCourses: TeachingAssignment[] = [];

    if (
      profile.role === "TEACHER" ||
      profile.role === "ADMIN"
    ) {
      const {
        data: courses,
        error: courseError,
      } = await supabase
        .from("assigned_courses")
        .select("level, subject")
        .eq("user_id", userId);

      console.log("COURSES:", courses);
      console.log("COURSE ERROR:", courseError);

      assignedCourses = courses ?? [];
    }

    return {
      id: profile.id,
      email: profile.email,
      name: profile.name ?? "",
      avatar: profile.avatar_url ?? "",
      role: profile.role,
      assignedCourses,
    };
  } catch (err) {
    console.error("FETCH PROFILE ERROR", err);
    return null;
  }
}

/* ---------- Provider ---------- */

export function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function initialize() {
      try {
        console.log("Checking session...");

        const {
          data: { session },
        } = await supabase.auth.getSession();

        console.log("SESSION:", session);

        if (session?.user) {
          const profile = await fetchProfile(session.user.id);

          if (mounted) {
            setUser(profile);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    initialize();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log("AUTH EVENT:", event);

        try {
          if (session?.user) {
            const profile = await fetchProfile(
              session.user.id
            );

            setUser(profile);
          } else {
            setUser(null);
          }
        } catch (err) {
          console.error(err);
          setUser(null);
        } finally {
          setLoading(false);
        }
      }
    );

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  /* ---------- Login ---------- */

  const login = async (
    email: string,
    password: string
  ) => {
    try {
      console.log("Signing in...");

      const { data, error } =
        await supabase.auth.signInWithPassword({
          email,
          password,
        });

      console.log("LOGIN DATA:", data);
      console.log("LOGIN ERROR:", error);

      if (error) {
        return { error: error.message };
      }

      return { error: null };
    } catch (err: any) {
      console.error(err);

      return {
        error: err.message,
      };
    }
  };

  /* ---------- Register ---------- */

  const register = async (
    name: string,
    email: string,
    password: string
  ) => {
    try {
      const { data, error } =
        await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              name,
            },
          },
        });

      if (error)
        return {
          error: error.message,
        };

      if (data.user) {
        await supabase
          .from("profiles")
          .update({
            name,
          })
          .eq("id", data.user.id);
      }

      return {
        error: null,
      };
    } catch (err: any) {
      return {
        error: err.message,
      };
    }
  };

  /* ---------- Logout ---------- */

  const logout = async () => {
    await supabase.auth.signOut();

    setUser(null);

    window.location.href = "/login";
  };

  /* ---------- Refresh ---------- */

  const refreshUser = useCallback(async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.user) return;

    const profile = await fetchProfile(session.user.id);

    setUser(profile);
  }, []);

  /* ---------- Update ---------- */

  const updateName = async (name: string) => {
    if (!user) return;

    await supabase
      .from("profiles")
      .update({
        name,
      })
      .eq("id", user.id);

    setUser({
      ...user,
      name,
    });
  };

  const updateAvatar = async (avatar: string) => {
    if (!user) return;

    await supabase
      .from("profiles")
      .update({
        avatar_url: avatar,
      })
      .eq("id", user.id);

    setUser({
      ...user,
      avatar,
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        refreshUser,
        updateName,
        updateAvatar,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/* ---------- Hook ---------- */

export function useAuth() {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return ctx;
}